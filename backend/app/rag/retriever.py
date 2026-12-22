"""Semantic retrieval with relevance validation."""

from __future__ import annotations

import logging
from dataclasses import dataclass

from langchain_chroma import Chroma

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class RetrievedChunk:
    id: str
    content: str
    metadata: dict
    score: float  # cosine similarity, higher is better

    @property
    def source(self) -> str:
        return str(self.metadata.get("source", "unknown"))

    @property
    def page(self) -> int | None:
        page = self.metadata.get("page")
        return int(page) if page is not None else None

    @property
    def section(self) -> str | None:
        return self.metadata.get("section")

    @property
    def priority(self) -> int:
        return int(self.metadata.get("priority", 99))


class Retriever:
    """Top-k cosine retrieval, score threshold, and a relative-score cut-off."""

    def __init__(
        self,
        store: Chroma,
        top_k: int = 6,
        min_score: float = 0.55,
        relative_margin: float = 0.18,
    ) -> None:
        self.store = store
        self.top_k = top_k
        self.min_score = min_score
        self.relative_margin = relative_margin

    def _search(self, query: str, k: int) -> list[RetrievedChunk]:
        results = self.store.similarity_search_with_score(query, k=k)
        chunks = []
        for doc, distance in results:
            score = 1.0 - float(distance)  # collection uses cosine distance
            chunks.append(
                RetrievedChunk(
                    id=doc.id or doc.metadata.get("chunk_id", ""),
                    content=doc.page_content,
                    metadata=dict(doc.metadata),
                    score=round(score, 4),
                )
            )
        return chunks

    def retrieve(self, queries: list[str]) -> list[RetrievedChunk]:
        """Run every query, keep each chunk's best score, then validate relevance."""
        best: dict[str, RetrievedChunk] = {}
        for query in queries:
            if not query.strip():
                continue
            for chunk in self._search(query, self.top_k):
                if chunk.id not in best or chunk.score > best[chunk.id].score:
                    best[chunk.id] = chunk

        ranked = sorted(best.values(), key=lambda c: c.score, reverse=True)
        if not ranked:
            return []
        top = ranked[0].score
        relevant = [
            c for c in ranked
            if c.score >= self.min_score and c.score >= top - self.relative_margin
        ][: self.top_k]
        logger.info(
            "Retrieval: %d candidates, %d relevant (top=%.3f, threshold=%.2f)",
            len(ranked), len(relevant), top, self.min_score,
        )
        return relevant
