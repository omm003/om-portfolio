"""Token-aware chunking with RecursiveCharacterTextSplitter and stable chunk IDs."""

from __future__ import annotations

import hashlib
import json
import logging
from collections.abc import Callable, Iterable

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from .loaders import SourceSection

logger = logging.getLogger(__name__)

SEPARATORS = ["\n\n", "\n- ", "\n", ". ", "; ", ", ", " ", ""]
SUBJECT = "Om Prakash Pradhan"


def make_token_counter(tokenizer) -> Callable[[str], int]:
    """Count tokens with the embedding model's own tokenizer (no special tokens)."""

    def count(text: str) -> int:
        return len(tokenizer.encode(text, add_special_tokens=False, verbose=False))

    return count


def build_splitter(
    length_function: Callable[[str], int], chunk_size: int, chunk_overlap: int
) -> RecursiveCharacterTextSplitter:
    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be smaller than chunk_size")
    return RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=length_function,
        separators=SEPARATORS,
        keep_separator="start",
        strip_whitespace=True,
    )


def chunk_id(content: str, metadata: dict) -> str:
    """Deterministic ID: identical content + metadata always maps to the same ID."""
    meta = {k: v for k, v in metadata.items() if k not in {"chunk_index", "chunk_id"}}
    payload = content + "\x00" + json.dumps(meta, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:32]


def chunk_sections(
    sections: Iterable[SourceSection],
    length_function: Callable[[str], int],
    chunk_size: int = 650,
    chunk_overlap: int = 100,
    max_embed_tokens: int | None = None,
) -> list[Document]:
    """Split sections into chunks, attach metadata and drop exact duplicates.

    Each chunk is prefixed with a short context header (heading + subject) so
    the embedding captures what the chunk is about even when the text itself
    never names Om or the section.
    """
    splitter = build_splitter(length_function, chunk_size, chunk_overlap)
    documents: dict[str, Document] = {}
    per_source_index: dict[str, int] = {}

    for section in sections:
        # Short contextual header: measured to retrieve better than a long
        # "[subject | source | page | heading]" prefix with bge-small-en-v1.5.
        header = f"{section.heading.split(' > ')[-1]} ({SUBJECT})"
        header_tokens = length_function(header + "\n")
        body_budget = max(chunk_size - header_tokens, chunk_overlap + 50)
        body_splitter = (
            splitter
            if body_budget == chunk_size
            else build_splitter(length_function, body_budget, min(chunk_overlap, body_budget - 1))
        )

        for piece in body_splitter.split_text(section.text):
            content = f"{header}\n{piece.strip()}"
            metadata: dict[str, str | int] = {
                "source": section.source,
                "source_type": section.source_type,
                "section": section.heading,
                "priority": section.priority,
                "priority_label": section.priority_label,
            }
            if section.page is not None:
                metadata["page"] = section.page
            cid = chunk_id(content, metadata)
            if cid in documents:
                logger.debug("Skipping duplicate chunk %s", cid)
                continue
            index = per_source_index.get(section.source, 0)
            per_source_index[section.source] = index + 1
            metadata["chunk_index"] = index
            metadata["chunk_id"] = cid
            metadata["token_count"] = length_function(content)
            if max_embed_tokens and metadata["token_count"] > max_embed_tokens:
                logger.warning(
                    "Chunk %s (%s / %s) has %d tokens; the embedding model only reads the first %d.",
                    cid, section.source, section.heading, metadata["token_count"], max_embed_tokens,
                )
            documents[cid] = Document(id=cid, page_content=content, metadata=metadata)

    return list(documents.values())
