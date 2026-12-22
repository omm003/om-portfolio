"""Persistent ChromaDB vector store (cosine space)."""

from __future__ import annotations

import logging
from pathlib import Path

import chromadb
from chromadb.config import Settings as ChromaSettings
from langchain_chroma import Chroma
from langchain_core.embeddings import Embeddings

logger = logging.getLogger(__name__)


def get_vector_store(persist_dir: Path, collection: str, embeddings: Embeddings) -> Chroma:
    persist_dir.mkdir(parents=True, exist_ok=True)
    client = chromadb.PersistentClient(
        path=str(persist_dir),
        settings=ChromaSettings(anonymized_telemetry=False, allow_reset=False),
    )
    return Chroma(
        client=client,
        collection_name=collection,
        embedding_function=embeddings,
        collection_metadata={"hnsw:space": "cosine"},
    )


def count_chunks(store: Chroma) -> int:
    return store._collection.count()  # public API has no count helper


def existing_ids(store: Chroma) -> set[str]:
    return set(store.get(include=[])["ids"])
