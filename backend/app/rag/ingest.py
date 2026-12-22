"""Ingestion pipeline: load -> clean -> chunk -> embed -> upsert into ChromaDB.

Re-indexing is incremental and idempotent. Chunk IDs are content hashes, so:
* unchanged chunks are left alone (no re-embedding),
* new or edited chunks are added,
* chunks that no longer exist in the sources are deleted.
"""

from __future__ import annotations

import logging
import time
from dataclasses import asdict, dataclass

from langchain_chroma import Chroma
from langchain_core.documents import Document

from ..config import Settings
from .chunking import chunk_sections, make_token_counter
from .embeddings import BGEEmbeddings
from .loaders import load_knowledge_sources
from .vectorstore import count_chunks, existing_ids

logger = logging.getLogger(__name__)


@dataclass
class IngestReport:
    total_chunks: int
    added: int
    deleted: int
    unchanged: int
    seconds: float

    def as_dict(self) -> dict:
        return asdict(self)


def build_documents(settings: Settings, embeddings: BGEEmbeddings) -> list[Document]:
    sections = load_knowledge_sources(settings.cv_path, settings.notes_path)
    return chunk_sections(
        sections,
        length_function=make_token_counter(embeddings.tokenizer),
        chunk_size=settings.chunk_size_tokens,
        chunk_overlap=settings.chunk_overlap_tokens,
        max_embed_tokens=embeddings.max_seq_length,
    )


def sync_documents(store: Chroma, documents: list[Document]) -> IngestReport:
    start = time.perf_counter()
    wanted = {doc.id: doc for doc in documents}
    present = existing_ids(store)

    stale = sorted(present - wanted.keys())
    fresh = [doc for cid, doc in wanted.items() if cid not in present]

    if stale:
        store.delete(ids=stale)
    if fresh:
        store.add_documents(fresh, ids=[doc.id for doc in fresh])

    report = IngestReport(
        total_chunks=count_chunks(store),
        added=len(fresh),
        deleted=len(stale),
        unchanged=len(wanted) - len(fresh),
        seconds=round(time.perf_counter() - start, 3),
    )
    logger.info("Ingestion complete: %s", report.as_dict())
    return report


def ingest(settings: Settings, embeddings: BGEEmbeddings, store: Chroma) -> IngestReport:
    documents = build_documents(settings, embeddings)
    if not documents:
        raise RuntimeError("No content extracted from the knowledge sources.")
    return sync_documents(store, documents)
