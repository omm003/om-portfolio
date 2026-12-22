"""Retrieval returns the right sources; unrelated queries score low; notes override the CV."""

import asyncio

import pytest

from app.rag.chat_service import ChatService
from app.rag.ingest import ingest
from app.rag.prompts import GroundedAnswer, build_messages, order_for_prompt
from app.rag.retriever import Retriever
from app.rag.vectorstore import get_vector_store
from app.schemas import ChatRequest
from tests.conftest import FakeLLM, make_settings


@pytest.mark.parametrize(
    ("question", "expected_text", "expected_section_word"),
    [
        ("Where did Om do his industrial training?", "CTTC", "Experience"),
        ("What is Om's CGPA at KIIT?", "7.68", "Education"),
        ("Which sports medals has Om won?", "Athlete of the Year", "Achievements"),
        ("Tell me about the KIIT-GPT project", "KIIT-GPT", "KIIT-GPT"),
        ("What certifications does Om have?", "Krish Naik", "Certifications"),
        ("Did Om hold any leadership positions in school?", "Deputy Head Boy", "Leadership"),
        ("Which vector databases has he worked with?", "ChromaDB", "Skills"),
    ],
)
def test_relevant_questions_retrieve_correct_sources(real_retriever, question, expected_text, expected_section_word):
    chunks = real_retriever.retrieve([question])
    assert chunks, f"nothing retrieved for {question!r}"
    top3 = chunks[:3]
    assert any(expected_text in c.content for c in top3), [c.section for c in top3]
    assert any(expected_section_word.lower() in (c.section or "").lower() for c in chunks)


def test_pdf_chunks_carry_page_numbers(real_retriever):
    chunks = real_retriever.retrieve(["What is Om's email address?"])
    pdf = [c for c in chunks if c.source == "OM.pdf"]
    assert pdf and all(c.page == 1 for c in pdf)


def test_unrelated_queries_score_below_relevant_ones(real_retriever):
    store_search = real_retriever._search
    relevant = store_search("What projects has Om built with LangChain?", 1)[0].score
    for q in ["What is the weather in Paris tomorrow?", "Give me a recipe for chocolate cake"]:
        unrelated = store_search(q, 1)[0].score
        assert unrelated < relevant - 0.1, (q, unrelated, relevant)


class TestConflictResolution:
    @pytest.fixture
    def conflict_retriever(self, tmp_path, embeddings, conflict_kb):
        settings = make_settings(tmp_path, knowledge_dir=conflict_kb)
        store = get_vector_store(settings.chroma_dir, settings.chroma_collection, embeddings)
        ingest(settings, embeddings, store)
        return settings, Retriever(store, top_k=6, min_score=settings.retrieval_min_score)

    def test_both_versions_retrieved_and_notes_ranked_first(self, conflict_retriever):
        _, retriever = conflict_retriever
        chunks = order_for_prompt(retriever.retrieve(["What is Om's CGPA?"]))
        sources = [c.source for c in chunks]
        assert "OM_PROFILE_NOTES.md" in sources and "OM.pdf" in sources
        assert chunks[0].source == "OM_PROFILE_NOTES.md" and "8.12" in chunks[0].content

        prompt = build_messages("What is Om's CGPA?", chunks, [])
        context = prompt[-1].content
        assert context.index("8.12") < context.index("7.68")
        assert 'source="OM_PROFILE_NOTES.md"' in context and 'priority="primary"' in context
        assert "If they conflict, state the primary value" in prompt[0].content

    def test_placeholder_comments_not_indexed(self, conflict_retriever):
        _, retriever = conflict_retriever
        everything = retriever.store.get(include=["documents"])["documents"]
        assert not any("editing instructions" in d for d in everything)

    def test_sources_returned_prefer_notes(self, conflict_retriever):
        settings, retriever = conflict_retriever

        def respond(messages):
            ctx = messages[-1].content
            # Simulate a compliant model: cite every block that mentions a CGPA.
            blocks = [i for i, part in enumerate(ctx.split("<context ")[1:], start=1) if "CGPA" in part]
            return GroundedAnswer(category="answerable", answer="Om's latest CGPA is 8.12 / 10.0.", cited_blocks=blocks)

        service = ChatService(settings, retriever, FakeLLM(respond))
        result = asyncio.run(service.answer(ChatRequest(message="What is Om's CGPA?")))
        assert result.in_scope
        assert result.sources[0].document == "OM_PROFILE_NOTES.md"
        assert result.sources[0].section == "Education > B.Tech, KIIT University"
