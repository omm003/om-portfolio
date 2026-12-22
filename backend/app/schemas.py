"""Pydantic v2 request/response models for the public API."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

# Hard upper bounds enforced by the schema. Tighter, configurable limits are
# applied in the chat service (see Settings.max_message_chars etc.).
MAX_MESSAGE_CHARS = 4000
MAX_HISTORY_ITEMS = 50


class ChatTurn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=MAX_MESSAGE_CHARS)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    message: str = Field(min_length=1, max_length=MAX_MESSAGE_CHARS)
    history: list[ChatTurn] = Field(default_factory=list, max_length=MAX_HISTORY_ITEMS)

    @field_validator("message")
    @classmethod
    def _not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("message must not be blank")
        return value


class Source(BaseModel):
    document: str
    page: int | None = None
    section: str | None = None


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source] = Field(default_factory=list)
    in_scope: bool


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    version: str
    knowledge_base_ready: bool
    indexed_chunks: int
    llm_configured: bool


class ErrorBody(BaseModel):
    code: str
    message: str
    details: list[dict] | None = None


class ErrorResponse(BaseModel):
    error: ErrorBody
