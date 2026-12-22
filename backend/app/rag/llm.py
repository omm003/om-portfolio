"""Gemini chat model factory (langchain-google-genai)."""

from __future__ import annotations

import logging

from langchain_core.runnables import Runnable

from ..config import Settings
from .prompts import GroundedAnswer

logger = logging.getLogger(__name__)


def build_structured_llm(settings: Settings) -> Runnable | None:
    """Return a runnable that yields GroundedAnswer, or None if no API key is configured."""
    if not settings.google_api_key:
        logger.warning("GOOGLE_API_KEY is not set; /api/chat will return 503 until it is.")
        return None

    from langchain_google_genai import ChatGoogleGenerativeAI

    kwargs: dict = {
        "model": settings.gemini_model,
        "google_api_key": settings.google_api_key,
        "timeout": settings.gemini_timeout_seconds,
        "max_retries": settings.gemini_max_retries,
    }
    if settings.gemini_temperature is not None:
        kwargs["temperature"] = settings.gemini_temperature

    llm = ChatGoogleGenerativeAI(**kwargs)
    logger.info("Gemini model configured: %s", settings.gemini_model)
    return llm.with_structured_output(GroundedAnswer)
