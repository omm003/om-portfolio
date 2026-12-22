"""Rebuild / refresh the ChromaDB index from OM.pdf and OM_PROFILE_NOTES.md.

Usage (from the backend/ directory):
    python -m scripts.ingest            # incremental sync (default)
    python -m scripts.ingest --rebuild  # drop the collection and re-embed everything
    python -m scripts.ingest --dry-run  # show the chunks without writing
"""

from __future__ import annotations

import argparse
import json
import logging
import sys

from app.config import get_settings
from app.logging_config import configure_logging
from app.rag.embeddings import get_embeddings
from app.rag.ingest import build_documents, ingest
from app.rag.vectorstore import get_vector_store

logger = logging.getLogger("ingest")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--rebuild", action="store_true", help="delete the collection first")
    parser.add_argument("--dry-run", action="store_true", help="print chunks, do not write")
    args = parser.parse_args(argv)

    settings = get_settings()
    configure_logging(settings.log_level)
    embeddings = get_embeddings(settings.embedding_model, settings.embedding_query_instruction)

    if args.dry_run:
        for doc in build_documents(settings, embeddings):
            meta = {k: doc.metadata[k] for k in ("source", "page", "section", "priority_label", "token_count") if k in doc.metadata}
            print(json.dumps(meta, ensure_ascii=False))
            print(doc.page_content, "\n" + "-" * 80)
        return 0

    store = get_vector_store(settings.chroma_dir, settings.chroma_collection, embeddings)
    if args.rebuild:
        logger.info("Rebuilding collection %s", settings.chroma_collection)
        store.delete_collection()
        store = get_vector_store(settings.chroma_dir, settings.chroma_collection, embeddings)

    report = ingest(settings, embeddings, store)
    print(json.dumps(report.as_dict(), indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
