"""Shared fixtures.

Tests use the real embedding model (BAAI/bge-small-en-v1.5, downloaded on first
run) and a real ChromaDB in a temporary directory. The LLM is replaced with a
deterministic fake, except in test_live_gemini.py which runs only when
GOOGLE_API_KEY and RUN_LIVE_TESTS=1 are set.
"""

from __future__ import annotations

import os
import shutil
from collections.abc import Callable
from pathlib import Path

import pymupdf
import pytest

os.environ.setdefault("ANONYMIZED_TELEMETRY", "False")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

from app.config import BACKEND_DIR, Settings  # noqa: E402
from app.rag.chat_service import ChatService  # noqa: E402
from app.rag.embeddings import BGEEmbeddings, get_embeddings  # noqa: E402
from app.rag.ingest import ingest  # noqa: E402
from app.rag.prompts import GroundedAnswer  # noqa: E402
from app.rag.retriever import Retriever  # noqa: E402
from app.rag.vectorstore import get_vector_store  # noqa: E402

REAL_KNOWLEDGE_DIR = BACKEND_DIR / "knowledge"


class FakeLLM:
    """Stands in for the structured Gemini runnable. Records every call."""

    def __init__(self, responder: Callable[[list], GroundedAnswer] | GroundedAnswer | Exception):
        self.responder = responder
        self.calls: list[list] = []

    async def ainvoke(self, messages, *args, **kwargs):
        self.calls.append(messages)
        if isinstance(self.responder, Exception):
            raise self.responder
        if isinstance(self.responder, GroundedAnswer):
            return self.responder
        return self.responder(messages)


def make_settings(tmp_path: Path, knowledge_dir: Path = REAL_KNOWLEDGE_DIR, **overrides) -> Settings:
    base = dict(
        knowledge_dir=knowledge_dir,
        chroma_dir=tmp_path / "chroma",
        chroma_collection="test_collection",
        google_api_key=None,
        auto_ingest_on_startup=False,
        rate_limit="1000/minute",
        allowed_origins=["http://localhost:4200"],
        _env_file=None,
    )
    base.update(overrides)
    return Settings(**base)


@pytest.fixture(scope="session")
def embeddings() -> BGEEmbeddings:
    return get_embeddings("BAAI/bge-small-en-v1.5")


@pytest.fixture(scope="session")
def real_index(tmp_path_factory, embeddings):
    """Index of the real OM.pdf + OM_PROFILE_NOTES.md, built once per session."""
    tmp = tmp_path_factory.mktemp("real_index")
    settings = make_settings(tmp)
    store = get_vector_store(settings.chroma_dir, settings.chroma_collection, embeddings)
    report = ingest(settings, embeddings, store)
    return settings, store, report


@pytest.fixture(scope="session")
def real_retriever(real_index) -> Retriever:
    settings, store, _ = real_index
    return Retriever(store, top_k=settings.retrieval_top_k, min_score=settings.retrieval_min_score)


@pytest.fixture
def service_factory(real_index, real_retriever):
    settings, _, _ = real_index

    def build(llm) -> ChatService:
        return ChatService(settings, real_retriever, llm)

    return build


def write_pdf(path: Path, pages: list[str]) -> Path:
    doc = pymupdf.open()
    for text in pages:
        page = doc.new_page()
        page.insert_textbox(pymupdf.Rect(50, 50, 560, 800), text, fontsize=10)
    doc.save(path)
    doc.close()
    return path


@pytest.fixture
def conflict_kb(tmp_path: Path) -> Path:
    """A knowledge dir where the CV and the notes disagree on the CGPA."""
    kb = tmp_path / "kb"
    kb.mkdir()
    write_pdf(
        kb / "OM.pdf",
        [
            "OM PRAKASH PRADHAN\nAI/ML Engineer\nEDUCATION\nB.Tech Computer Science, KIIT University | 2022-2026 | CGPA: 7.68 / 10.0\n"
            "EXPERIENCE\nAI / ML Engineer Trainee, CTTC | Jun 2024 - Aug 2024",
            "ACHIEVEMENTS\n- Athlete of the Year",
        ],
    )
    (kb / "OM_PROFILE_NOTES.md").write_text(
        "<!-- editing instructions that must never be indexed -->\n"
        "# Notes\n\n## Education\n\n### B.Tech, KIIT University\n\n- CGPA: 8.12 / 10.0 (updated after the final semester)\n\n"
        "## Hobbies\n\n<!-- placeholder -->\n",
        encoding="utf-8",
    )
    return kb


@pytest.fixture
def copy_real_kb(tmp_path: Path) -> Path:
    kb = tmp_path / "kb_copy"
    shutil.copytree(REAL_KNOWLEDGE_DIR, kb)
    return kb
