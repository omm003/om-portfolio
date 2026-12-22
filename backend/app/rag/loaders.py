"""Load the approved knowledge sources into heading-aware sections.

* OM.pdf is read with PyMuPDF, page by page, so every section keeps its page
  number. ALL-CAPS lines (e.g. "EXPERIENCE") are treated as section headings.
* OM_PROFILE_NOTES.md is parsed with markdown-it-py. HTML comments (editing
  instructions / placeholders) are stripped and empty sections are skipped.
"""

from __future__ import annotations

import hashlib
import logging
import re
from dataclasses import dataclass, field
from pathlib import Path

import pymupdf
from markdown_it import MarkdownIt

from .text_utils import clean_text, normalize_unicode, unwrap_pdf_lines

logger = logging.getLogger(__name__)

# Lower number = higher priority. Profile notes override the CV on conflicts.
PRIORITY_NOTES = 1
PRIORITY_CV = 2
PRIORITY_LABELS = {PRIORITY_NOTES: "primary", PRIORITY_CV: "secondary"}

_PDF_HEADING = re.compile(r"^[A-Z][A-Z0-9 &/,\-()]{2,48}$")
_HTML_COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)
_MD_LINK = re.compile(r"\[([^\]]+)\]\((https?://[^)\s]+)\)")
_MD_EMPHASIS = re.compile(r"(\*\*|__)(.+?)\1")
_EMPTY_REVIEW_LINE = re.compile(r"^\s*Last reviewed:\s*$", re.MULTILINE | re.IGNORECASE)


@dataclass(frozen=True)
class SourceSection:
    """A contiguous, heading-scoped piece of a source document."""

    source: str
    source_type: str  # "pdf" | "markdown"
    heading: str
    text: str
    priority: int
    page: int | None = None
    extra: dict[str, str | int] = field(default_factory=dict)

    @property
    def priority_label(self) -> str:
        return PRIORITY_LABELS.get(self.priority, "secondary")


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


# --------------------------------------------------------------------------- PDF


def _is_pdf_heading(line: str) -> bool:
    letters = [c for c in line if c.isalpha()]
    return bool(_PDF_HEADING.match(line)) and len(letters) >= 3 and line.upper() == line


def _page_lines(page: pymupdf.Page) -> list[tuple[str, float, bool]]:
    """Return (text, right_edge_x, is_bold) for every visual line, in reading order."""
    lines: list[tuple[str, float, bool]] = []
    for block in page.get_text("dict", sort=True)["blocks"]:
        for line in block.get("lines", []):
            spans = [s for s in line["spans"] if s["text"].strip()]
            if not spans:
                continue
            text = normalize_unicode("".join(s["text"] for s in line["spans"])).strip()
            # PyMuPDF flag bit 4 (16) = bold; also trust the font name.
            bold = bool(spans[0]["flags"] & 16) or "bold" in spans[0]["font"].lower()
            lines.append((text, float(line["bbox"][2]), bold))
    return lines


def load_pdf(path: Path, priority: int = PRIORITY_CV) -> list[SourceSection]:
    """Extract text per page and split it on ALL-CAPS section headings."""
    if not path.is_file():
        raise FileNotFoundError(f"PDF not found: {path}")

    sections: list[SourceSection] = []
    with pymupdf.open(path) as doc:
        for page_index, page in enumerate(doc):
            page_number = page_index + 1
            heading = "Header" if page_number == 1 else f"Page {page_number}"
            buffer: list[tuple[str, float, bool]] = []
            page_lines = _page_lines(page)
            right_margin = max((x1 for _, x1, _ in page_lines), default=0.0)

            def flush(current: str) -> None:
                body = clean_text("\n".join(unwrap_pdf_lines(buffer, right_margin)))
                if body:
                    sections.append(
                        SourceSection(
                            source=path.name,
                            source_type="pdf",
                            heading=current,
                            text=body,
                            priority=priority,
                            page=page_number,
                        )
                    )

            for i, item in enumerate(page_lines):
                text = item[0]
                # The very first line of the CV (the name in caps) is content, not a heading.
                if _is_pdf_heading(text) and not (page_number == 1 and i == 0):
                    flush(heading)
                    buffer = []
                    heading = text.title()
                else:
                    buffer.append(item)
            flush(heading)

    logger.info("Loaded %d sections from %s", len(sections), path.name)
    return sections


# ---------------------------------------------------------------------- Markdown


def _clean_markdown_body(body: str) -> str:
    body = _MD_LINK.sub(r"\1 (\2)", body)
    body = _MD_EMPHASIS.sub(r"\2", body)
    body = re.sub(r"^\s*[*+]\s+", "- ", body, flags=re.MULTILINE)
    return clean_text(body)


def load_markdown(path: Path, priority: int = PRIORITY_NOTES) -> list[SourceSection]:
    """Split a Markdown file into sections keyed by their heading path."""
    if not path.is_file():
        raise FileNotFoundError(f"Markdown file not found: {path}")

    raw = normalize_unicode(path.read_text(encoding="utf-8"))
    # Replace comments with the same number of newlines so line maps stay valid.
    text = _HTML_COMMENT.sub(lambda m: "\n" * m.group(0).count("\n"), raw)
    text = _EMPTY_REVIEW_LINE.sub("", text)
    lines = text.split("\n")

    tokens = MarkdownIt("commonmark").parse(text)
    headings: list[tuple[int, int, str]] = []  # (line_index, level, title)
    for i, tok in enumerate(tokens):
        if tok.type == "heading_open" and tok.map:
            level = int(tok.tag[1])
            title = tokens[i + 1].content.strip()
            headings.append((tok.map[0], level, title))

    sections: list[SourceSection] = []
    stack: dict[int, str] = {}

    def emit(start: int, end: int, heading_path: str) -> None:
        body = _clean_markdown_body("\n".join(lines[start:end]))
        if body:
            sections.append(
                SourceSection(
                    source=path.name,
                    source_type="markdown",
                    heading=heading_path,
                    text=body,
                    priority=priority,
                )
            )

    if not headings:
        emit(0, len(lines), path.stem)
    else:
        if headings[0][0] > 0:
            emit(0, headings[0][0], path.stem)
        for idx, (line_no, level, title) in enumerate(headings):
            stack = {lvl: t for lvl, t in stack.items() if lvl < level}
            stack[level] = title
            # Skip the H1 document title in the path; it adds no information.
            path_parts = [stack[lvl] for lvl in sorted(stack) if lvl > 1] or [title]
            end = headings[idx + 1][0] if idx + 1 < len(headings) else len(lines)
            emit(line_no + 1, end, " > ".join(path_parts))

    logger.info("Loaded %d non-empty sections from %s", len(sections), path.name)
    return sections


def load_knowledge_sources(cv_path: Path, notes_path: Path) -> list[SourceSection]:
    """Load both approved sources. Missing notes are tolerated; a missing CV is not."""
    sections = load_pdf(cv_path, priority=PRIORITY_CV)
    if notes_path.is_file():
        sections.extend(load_markdown(notes_path, priority=PRIORITY_NOTES))
    else:
        logger.warning("Profile notes not found at %s; indexing CV only.", notes_path)
    return sections
