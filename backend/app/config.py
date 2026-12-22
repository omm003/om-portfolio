"""Application settings loaded from environment variables (and an optional .env file)."""

from __future__ import annotations

import json
from functools import lru_cache
from typing import Annotated
from pathlib import Path

from pydantic import AliasChoices, Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
    )

    # --- Runtime ---
    environment: str = Field(default="development", description="development | production")
    log_level: str = "INFO"
    docs_enabled: bool = True

    # --- LLM (Gemini) ---
    google_api_key: str | None = Field(
        default=None, repr=False, validation_alias=AliasChoices("GOOGLE_API_KEY", "GEMINI_API_KEY", "google_api_key")
    )
    gemini_model: str = "gemini-3.8-flash"
    gemini_temperature: float | None = None  # None = model default (recommended for Gemini 3)
    gemini_timeout_seconds: float = 30.0
    gemini_max_retries: int = 2

    # --- Knowledge base ---
    knowledge_dir: Path = BACKEND_DIR / "knowledge"
    cv_filename: str = "OM.pdf"
    notes_filename: str = "OM_PROFILE_NOTES.md"
    chroma_dir: Path = BACKEND_DIR / "data" / "chroma"
    chroma_collection: str = "om_profile"
    auto_ingest_on_startup: bool = True

    # --- Embeddings / chunking ---
    embedding_model: str = "BAAI/bge-small-en-v1.5"
    embedding_query_instruction: str = ""
    chunk_size_tokens: int = 650
    chunk_overlap_tokens: int = 100

    # --- Retrieval ---
    retrieval_top_k: int = 6
    # Cosine similarity floor. With bge-small, unrelated questions still score
    # ~0.40-0.57 against this small corpus, so this only drops clear noise;
    # the LLM makes the final in-scope / no-information decision.
    retrieval_min_score: float = 0.50

    # --- API protection ---
    allowed_origins: Annotated[list[str], NoDecode] = ["http://localhost:4200", "http://127.0.0.1:4200"]
    allowed_origin_regex: str | None = None
    rate_limit: str = "12/minute;150/day"
    # Number of reverse proxies in front of the app that append to X-Forwarded-For.
    # 0 = use the socket peer address (local dev). Render: 1.
    trusted_proxy_hops: int = Field(default=0, ge=0, le=5)
    max_message_chars: int = 1000
    max_history_messages: int = 10
    max_history_message_chars: int = 2000

    @field_validator("allowed_origins", mode="before")
    @classmethod
    def _split_origins(cls, value: object) -> object:
        # Accept a comma-separated string from env vars as well as a JSON list.
        if isinstance(value, str):
            text = value.strip()
            items = json.loads(text) if text.startswith("[") else text.split(",")
            return [str(o).strip().rstrip("/") for o in items if str(o).strip()]
        return value

    @property
    def cv_path(self) -> Path:
        return self.knowledge_dir / self.cv_filename

    @property
    def notes_path(self) -> Path:
        return self.knowledge_dir / self.notes_filename

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
