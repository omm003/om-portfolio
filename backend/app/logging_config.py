"""Process-wide logging setup."""

from __future__ import annotations

import logging
import os

_CONFIGURED = False


def configure_logging(level: str = "INFO") -> None:
    global _CONFIGURED
    if _CONFIGURED:
        return
    logging.basicConfig(
        level=level.upper(),
        format="%(asctime)s %(levelname)-7s %(name)s: %(message)s",
    )
    # Quieten chatty third-party loggers.
    for noisy in ("httpx", "httpx2", "huggingface_hub", "chromadb", "sentence_transformers", "transformers", "urllib3", "google_genai"):
        logging.getLogger(noisy).setLevel(logging.WARNING)
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    os.environ.setdefault("ANONYMIZED_TELEMETRY", "False")
    os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
    _CONFIGURED = True
