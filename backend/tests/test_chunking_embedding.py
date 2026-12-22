"""Chunk creation, metadata, de-duplication, embeddings and idempotent re-indexing."""

import math

from app.rag.chunking import chunk_sections, make_token_counter
from app.rag.ingest import ingest
from app.rag.loaders import SourceSection, load_knowledge_sources
from app.rag.vectorstore import get_vector_store
from tests.conftest import REAL_KNOWLEDGE_DIR, make_settings


def _section(text: str, heading="Long", source="OM_PROFILE_NOTES.md", page=None, priority=1):
    return SourceSection(source=source, source_type="markdown" if page is None else "pdf",
                         heading=heading, text=text, priority=priority, page=page)


class TestChunking:
    def test_long_text_is_split_with_token_limit_and_overlap(self, embeddings):
        count = make_token_counter(embeddings.tokenizer)
        sentences = [f"Sentence number {i} describes a distinct achievement of Om in detail." for i in range(250)]
        docs = chunk_sections([_section(" ".join(sentences))], count, chunk_size=650, chunk_overlap=100)
        assert len(docs) >= 3
        for doc in docs:
            assert doc.metadata["token_count"] <= 650
        # Overlap: the end of chunk N re-appears at the start of chunk N+1.
        first_body = docs[0].page_content.split("\n", 1)[1]
        second_body = docs[1].page_content.split("\n", 1)[1]
        tail = first_body[-60:]
        assert tail.split()[-3] in second_body[:800]

    def test_metadata_is_preserved(self, embeddings):
        count = make_token_counter(embeddings.tokenizer)
        sections = load_knowledge_sources(REAL_KNOWLEDGE_DIR / "OM.pdf", REAL_KNOWLEDGE_DIR / "OM_PROFILE_NOTES.md")
        docs = chunk_sections(sections, count)
        pdf_docs = [d for d in docs if d.metadata["source"] == "OM.pdf"]
        md_docs = [d for d in docs if d.metadata["source"] == "OM_PROFILE_NOTES.md"]
        assert pdf_docs and md_docs
        assert all(d.metadata["page"] == 1 and d.metadata["priority_label"] == "secondary" for d in pdf_docs)
        assert all("page" not in d.metadata and d.metadata["priority_label"] == "primary" for d in md_docs)
        for d in docs:
            assert {"source", "section", "priority", "chunk_id", "chunk_index"} <= d.metadata.keys()
            assert d.page_content.split("\n", 1)[0].endswith("(Om Prakash Pradhan)")
            assert d.metadata["token_count"] <= 512, "real sections should fit the embedder window"

    def test_duplicates_removed_and_ids_deterministic(self, embeddings):
        count = make_token_counter(embeddings.tokenizer)
        s = _section("Om won the 100m gold medal.", heading="Sports")
        first = chunk_sections([s, s], count)
        second = chunk_sections([s], count)
        assert len(first) == 1
        assert first[0].id == second[0].id


class TestEmbeddings:
    def test_dimension_and_normalisation(self, embeddings):
        vec = embeddings.embed_query("What is Om's CGPA?")
        docs = embeddings.embed_documents(["CGPA 7.68", "Gold medal in long jump"])
        assert len(vec) == 384 and len(docs) == 2
        assert math.isclose(sum(v * v for v in vec), 1.0, rel_tol=1e-3)

    def test_semantic_similarity_orders_correctly(self, embeddings):
        q = embeddings.embed_query("Which university did Om attend?")
        good, bad = embeddings.embed_documents(
            ["B.Tech Computer Science, KIIT University, 2022-2026", "Gold medal in the 4x400m relay"]
        )
        dot = lambda a, b: sum(x * y for x, y in zip(a, b))  # noqa: E731
        assert dot(q, good) > dot(q, bad)


class TestReindexing:
    def test_reingest_is_idempotent_and_tracks_changes(self, tmp_path, embeddings, copy_real_kb):
        settings = make_settings(tmp_path, knowledge_dir=copy_real_kb)
        store = get_vector_store(settings.chroma_dir, settings.chroma_collection, embeddings)

        first = ingest(settings, embeddings, store)
        assert first.added == first.total_chunks > 0 and first.deleted == 0

        second = ingest(settings, embeddings, store)
        assert second.added == 0 and second.deleted == 0
        assert second.total_chunks == first.total_chunks

        notes = copy_real_kb / "OM_PROFILE_NOTES.md"
        notes.write_text(
            notes.read_text(encoding="utf-8").replace("Score: 88.6%", "Score: 90.0%"), encoding="utf-8"
        )
        third = ingest(settings, embeddings, store)
        assert third.added == 1 and third.deleted == 1
        assert third.total_chunks == first.total_chunks

        contents = store.get(include=["documents"])["documents"]
        assert len(contents) == len(set(contents)), "no duplicate chunks after re-indexing"
        assert any("90.0%" in c for c in contents) and not any("Score: 88.6%" in c and "OM_PROFILE_NOTES" in c for c in contents)
