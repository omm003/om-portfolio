"""Chat orchestration: guardrails -> retrieval -> grounded generation -> response mapping."""

from __future__ import annotations

import asyncio
import logging
import time

from langchain_core.runnables import Runnable
from starlette.concurrency import run_in_threadpool

from ..config import Settings
from ..schemas import ChatRequest, ChatResponse, Source
from .guardrails import (
    GREETING_MESSAGE,
    NO_INFORMATION_MESSAGE,
    OUT_OF_SCOPE_MESSAGE,
    is_greeting,
    looks_like_prompt_injection,
    sanitize_user_text,
)
from .prompts import GroundedAnswer, build_messages, order_for_prompt
from .retriever import RetrievedChunk, Retriever

logger = logging.getLogger(__name__)


class ChatError(Exception):
    """Base class for errors surfaced to the API layer."""

    code = "chat_error"
    status_code = 500
    public_message = "Something went wrong while generating the answer."


class MessageTooLongError(ChatError):
    code = "message_too_long"
    status_code = 422

    def __init__(self, limit: int) -> None:
        super().__init__(f"Message exceeds {limit} characters")
        self.public_message = f"Please keep your message under {limit} characters."


class AssistantUnavailableError(ChatError):
    code = "assistant_unavailable"
    status_code = 503
    public_message = "The assistant is temporarily unavailable. Please try again shortly."


class ChatService:
    def __init__(self, settings: Settings, retriever: Retriever | None, llm: Runnable | None) -> None:
        self.settings = settings
        self.retriever = retriever
        self.llm = llm

    @property
    def ready(self) -> bool:
        return self.retriever is not None and self.llm is not None

    # ------------------------------------------------------------------ helpers

    def _prepare_history(self, request: ChatRequest) -> list[tuple[str, str]]:
        limit = self.settings.max_history_messages
        turns = request.history[-limit:] if limit > 0 else []
        cap = self.settings.max_history_message_chars
        return [(t.role, sanitize_user_text(t.content)[:cap]) for t in turns if t.content.strip()]

    @staticmethod
    def _retrieval_queries(question: str, history: list[tuple[str, str]]) -> list[str]:
        """Current question plus a follow-up-aware variant that includes the previous user turn."""
        queries = [question]
        previous_user = next((c for r, c in reversed(history) if r == "user"), None)
        if previous_user:
            queries.append(f"{previous_user[:300]}\n{question}")
        return queries

    @staticmethod
    def _sources(chunks: list[RetrievedChunk], cited: list[int]) -> list[Source]:
        selected = [chunks[i - 1] for i in cited if 1 <= i <= len(chunks)] or chunks[:3]
        seen: set[tuple] = set()
        sources: list[Source] = []
        for chunk in sorted(selected, key=lambda c: (c.priority, c.page or 0)):
            key = (chunk.source, chunk.page, None if chunk.page else chunk.section)
            if key in seen:
                continue
            seen.add(key)
            sources.append(Source(document=chunk.source, page=chunk.page, section=chunk.section))
        return sources

    # --------------------------------------------------------------------- main

    async def answer(self, request: ChatRequest) -> ChatResponse:
        started = time.perf_counter()
        question = sanitize_user_text(request.message)
        if len(question) > self.settings.max_message_chars:
            raise MessageTooLongError(self.settings.max_message_chars)

        if looks_like_prompt_injection(question):
            logger.warning("Prompt-injection pattern detected; returning scope message.")
            return ChatResponse(answer=OUT_OF_SCOPE_MESSAGE, sources=[], in_scope=False)

        if is_greeting(question):
            return ChatResponse(answer=GREETING_MESSAGE, sources=[], in_scope=True)

        if not self.ready:
            raise AssistantUnavailableError("Retriever or LLM not configured")

        history = self._prepare_history(request)
        try:
            chunks = await run_in_threadpool(
                self.retriever.retrieve, self._retrieval_queries(question, history)
            )
        except Exception as exc:  # vector store / embedding failure
            logger.exception("Retrieval failed")
            raise AssistantUnavailableError(str(exc)) from exc

        chunks = order_for_prompt(chunks)
        messages = build_messages(question, chunks, history)

        try:
            result = await asyncio.wait_for(
                self.llm.ainvoke(messages), timeout=self.settings.gemini_timeout_seconds + 5
            )
        except Exception as exc:
            logger.error("LLM call failed: %s: %s", type(exc).__name__, exc)
            raise AssistantUnavailableError(str(exc)) from exc

        if not isinstance(result, GroundedAnswer):
            try:
                result = GroundedAnswer.model_validate(result)
            except Exception as exc:
                logger.error("LLM returned an unparseable structure: %r", result)
                raise AssistantUnavailableError("Invalid LLM output") from exc

        response = self._to_response(result, chunks)
        logger.info(
            "chat category=%s chunks=%d sources=%d latency=%.2fs",
            result.category, len(chunks), len(response.sources), time.perf_counter() - started,
        )
        return response

    def _to_response(self, result: GroundedAnswer, chunks: list[RetrievedChunk]) -> ChatResponse:
        if result.category == "out_of_scope":
            return ChatResponse(answer=OUT_OF_SCOPE_MESSAGE, sources=[], in_scope=False)
        answer = result.answer.strip()
        # An "answerable" verdict without any retrieved evidence cannot be grounded.
        if result.category == "no_information" or not chunks or not answer:
            return ChatResponse(answer=NO_INFORMATION_MESSAGE, sources=[], in_scope=True)
        return ChatResponse(
            answer=answer, sources=self._sources(chunks, result.cited_blocks), in_scope=True
        )
