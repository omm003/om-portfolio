"""Sentence-Transformers embeddings (BAAI/bge-small-en-v1.5) behind LangChain's interface."""

from __future__ import annotations

import logging
import threading
from functools import lru_cache

from langchain_core.embeddings import Embeddings

logger = logging.getLogger(__name__)

# Optional BGE retrieval instruction for queries. BGE v1.5 works without it, and
# on this knowledge base retrieval was measurably better without it, so it is
# off by default (see Settings.embedding_query_instruction).
BGE_QUERY_INSTRUCTION = "Represent this sentence for searching relevant passages: "


class BGEEmbeddings(Embeddings):
    """Normalised embeddings, so cosine similarity == dot product."""

    def __init__(
        self, model_name: str, query_instruction: str = "", device: str = "cpu", batch_size: int = 32
    ) -> None:
        from sentence_transformers import SentenceTransformer  # heavy import, keep lazy

        logger.info("Loading embedding model %s on %s", model_name, device)
        self.model_name = model_name
        self.batch_size = batch_size
        self.query_instruction = query_instruction
        self._model = SentenceTransformer(model_name, device=device)
        self._lock = threading.Lock()

    @property
    def tokenizer(self):
        return self._model.tokenizer

    @property
    def max_seq_length(self) -> int:
        return int(self._model.max_seq_length)

    def _encode(self, texts: list[str]) -> list[list[float]]:
        with self._lock:  # SentenceTransformer is not guaranteed thread-safe
            vectors = self._model.encode(
                texts,
                batch_size=self.batch_size,
                normalize_embeddings=True,
                show_progress_bar=False,
                convert_to_numpy=True,
            )
        return vectors.tolist()

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return self._encode(list(texts)) if texts else []

    def embed_query(self, text: str) -> list[float]:
        return self._encode([self.query_instruction + text])[0]


@lru_cache(maxsize=2)
def get_embeddings(model_name: str, query_instruction: str = "") -> BGEEmbeddings:
    return BGEEmbeddings(model_name, query_instruction=query_instruction)
