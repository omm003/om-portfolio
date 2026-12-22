"""PDF (PyMuPDF) and Markdown extraction."""

from pathlib import Path

import pytest

from app.rag.loaders import (
    PRIORITY_CV,
    PRIORITY_NOTES,
    load_knowledge_sources,
    load_markdown,
    load_pdf,
)
from tests.conftest import REAL_KNOWLEDGE_DIR, write_pdf

CV = REAL_KNOWLEDGE_DIR / "OM.pdf"
NOTES = REAL_KNOWLEDGE_DIR / "OM_PROFILE_NOTES.md"


def _by_heading(sections):
    return {s.heading: s for s in sections}


class TestPdf:
    def test_extracts_sections_with_page_numbers(self):
        sections = load_pdf(CV)
        headings = _by_heading(sections)
        for expected in ["Professional Summary", "Technical Skills", "Experience", "Projects",
                         "Education", "Certifications", "Achievements & Leadership"]:
            assert expected in headings, f"missing section {expected}"
        assert all(s.page == 1 for s in sections)
        assert all(s.source == "OM.pdf" and s.source_type == "pdf" for s in sections)
        assert all(s.priority == PRIORITY_CV for s in sections)

    def test_header_keeps_name_and_contact(self):
        header = _by_heading(load_pdf(CV))["Header"].text
        assert "OM PRAKASH PRADHAN" in header
        assert "ommprakashpradhan1@gmail.com" in header

    def test_wrapped_lines_are_rejoined_and_bullets_normalised(self):
        exp = _by_heading(load_pdf(CV))["Experience"].text
        assert "CTTC" in exp
        # The CV wraps "...achieving" / ">92% accuracy" across two lines.
        assert any("achieving >92% accuracy" in line for line in exp.split("\n"))
        assert "•" not in exp and exp.count("\n- ") >= 2

    def test_page_numbers_preserved_across_pages(self, tmp_path: Path):
        pdf = write_pdf(tmp_path / "two.pdf", ["NAME LINE\nFIRST\nalpha content", "SECOND\nbeta content"])
        sections = load_pdf(pdf)
        pages = {s.heading: s.page for s in sections}
        assert pages == {"Header": 1, "First": 1, "Second": 2}

    def test_missing_pdf_raises(self, tmp_path: Path):
        with pytest.raises(FileNotFoundError):
            load_pdf(tmp_path / "nope.pdf")


class TestMarkdown:
    def test_heading_paths_and_priority(self):
        sections = _by_heading(load_markdown(NOTES))
        assert "Projects > KIIT-GPT" in sections
        assert "Education > B.Tech in Computer Science and Engineering, KIIT University" in sections
        assert all(s.priority == PRIORITY_NOTES and s.page is None for s in sections.values())

    def test_comments_are_stripped_and_empty_sections_skipped(self):
        sections = load_markdown(NOTES)
        everything = "\n".join(s.text for s in sections)
        assert "HOW THIS FILE IS USED" not in everything
        assert "<!--" not in everything
        headings = {s.heading for s in sections}
        assert "Academic Journey" not in headings  # placeholder-only section
        assert "Projects > SAIL Tender AI RAG" not in headings
        assert "Personal Interests > Hobbies" not in headings

    def test_links_are_flattened(self, tmp_path: Path):
        md = tmp_path / "n.md"
        md.write_text("# T\n\n## Links\n\nSee **[repo](https://github.com/omm003/x)**.\n", encoding="utf-8")
        (section,) = load_markdown(md)
        assert section.text == "See repo (https://github.com/omm003/x)."

    def test_combined_loader(self):
        sections = load_knowledge_sources(CV, NOTES)
        assert {s.source for s in sections} == {"OM.pdf", "OM_PROFILE_NOTES.md"}

    def test_missing_notes_is_tolerated(self, tmp_path: Path):
        sections = load_knowledge_sources(CV, tmp_path / "missing.md")
        assert {s.source for s in sections} == {"OM.pdf"}
