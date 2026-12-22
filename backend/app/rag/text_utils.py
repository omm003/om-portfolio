"""Text cleaning and normalisation shared by the PDF and Markdown loaders."""

from __future__ import annotations

import re
import unicodedata

_BULLETS = "•●▪◦‣∙·*"
_BULLET_LINE = re.compile(rf"^\s*[{re.escape(_BULLETS)}\-–]\s+")
_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u2028\u2029\ufeff]")
_MULTI_SPACE = re.compile(r"[ \t\u00a0]+")
_MULTI_NEWLINE = re.compile(r"\n{3,}")


def normalize_unicode(text: str) -> str:
    """NFKC-normalise and drop invisible/control characters (keeps \\n and \\t)."""
    text = unicodedata.normalize("NFKC", text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    return _CONTROL_CHARS.sub("", text)


def is_bullet(line: str) -> bool:
    return bool(_BULLET_LINE.match(line))


def normalize_bullet(line: str) -> str:
    return _BULLET_LINE.sub("- ", line, count=1)


def clean_text(text: str) -> str:
    """Normalise whitespace while keeping line structure (lists, paragraphs)."""
    text = normalize_unicode(text)
    lines = [_MULTI_SPACE.sub(" ", line).strip() for line in text.split("\n")]
    text = "\n".join(lines)
    text = _MULTI_NEWLINE.sub("\n\n", text)
    return text.strip()


def unwrap_pdf_lines(
    lines: list[tuple[str, float, bool]], right_margin: float | None = None, margin_tolerance: float = 25.0
) -> list[str]:
    """Re-join lines that the PDF renderer hard-wrapped mid-sentence.

    ``lines`` are ``(text, right_edge_x, is_bold)`` tuples. A line continues
    the previous one when the previous line reached the page's right text
    margin, and the current line is neither a new bullet nor a bold title.
    """
    if not lines:
        return []
    if right_margin is None:
        right_margin = max(x1 for _, x1, _ in lines)
    merged: list[str] = []
    prev_x1 = 0.0
    for raw, x1, bold in lines:
        line = raw.strip()
        if not line:
            continue
        wrapped = merged and prev_x1 >= right_margin - margin_tolerance
        if wrapped and not is_bullet(line) and not bold:
            merged[-1] = f"{merged[-1]} {line}"
        else:
            merged.append(normalize_bullet(line) if is_bullet(line) else line)
        prev_x1 = x1
    return merged
