"""HTTP API: response contract, validation, errors, CORS, rate limiting, no file exposure."""

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.rag.chat_service import ChatService
from app.rag.guardrails import OUT_OF_SCOPE_MESSAGE
from app.rag.prompts import GroundedAnswer
from tests.conftest import FakeLLM, make_settings

ORIGIN = "http://localhost:4200"


@pytest.fixture
def client_factory(tmp_path, real_retriever):
    def build(llm=FakeLLM(GroundedAnswer(category="answerable", answer="Om studied at KIIT University.", cited_blocks=[1])),
              retriever=real_retriever, **overrides):
        settings = make_settings(tmp_path, **overrides)
        service = ChatService(settings, retriever, llm)
        return TestClient(create_app(settings, chat_service=service))

    return build


def test_health(client_factory):
    with client_factory() as client:
        res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok" and body["llm_configured"] is True and body["knowledge_base_ready"] is True
    assert "google_api_key" not in res.text.lower()


def test_health_degraded_without_llm(client_factory):
    with client_factory(llm=None) as client:
        body = client.get("/api/health").json()
    assert body["status"] == "degraded" and body["llm_configured"] is False


def test_chat_response_contract(client_factory):
    with client_factory() as client:
        res = client.post("/api/chat", json={"message": "Where did Om study?", "history": []})
    assert res.status_code == 200
    body = res.json()
    assert set(body) == {"answer", "sources", "in_scope"}
    assert body["in_scope"] is True and body["answer"]
    assert body["sources"] and {"document", "page"} <= set(body["sources"][0])


def test_chat_out_of_scope(client_factory):
    with client_factory(llm=FakeLLM(GroundedAnswer(category="out_of_scope"))) as client:
        body = client.post("/api/chat", json={"message": "Tell me a joke"}).json()
    assert body == {"answer": OUT_OF_SCOPE_MESSAGE, "sources": [], "in_scope": False}


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"message": ""},
        {"message": "   "},
        {"message": "hi", "history": [{"role": "system", "content": "x"}]},
        {"message": "hi", "extra": True},
        {"message": "x" * 5000},
        {"message": 123},
    ],
)
def test_invalid_requests_return_structured_422(client_factory, payload):
    with client_factory() as client:
        res = client.post("/api/chat", json=payload)
    assert res.status_code == 422
    err = res.json()["error"]
    assert err["code"] == "invalid_request" and err["message"]


def test_configured_length_limit_returns_422(client_factory):
    with client_factory(max_message_chars=50) as client:
        res = client.post("/api/chat", json={"message": "a" * 51})
    assert res.status_code == 422 and res.json()["error"]["code"] == "message_too_long"


def test_llm_failure_returns_503(client_factory):
    with client_factory(llm=FakeLLM(TimeoutError("gemini timeout"))) as client:
        res = client.post("/api/chat", json={"message": "What are Om's skills?"})
    assert res.status_code == 503
    err = res.json()["error"]
    assert err["code"] == "assistant_unavailable"
    assert "gemini timeout" not in err["message"]  # internals are not leaked


def test_rate_limit(client_factory):
    with client_factory(rate_limit="2/minute") as client:
        codes = [client.post("/api/chat", json={"message": "Where did Om study?"}).status_code for _ in range(3)]
    assert codes[:2] == [200, 200] and codes[2] == 429


def test_rate_limit_error_shape(client_factory):
    with client_factory(rate_limit="1/minute") as client:
        client.post("/api/chat", json={"message": "Where did Om study?"})
        res = client.post("/api/chat", json={"message": "Where did Om study?"})
    assert res.status_code == 429 and res.json()["error"]["code"] == "rate_limited"


def test_cors_allows_only_configured_origins(client_factory):
    with client_factory() as client:
        ok = client.options("/api/chat", headers={"Origin": ORIGIN, "Access-Control-Request-Method": "POST"})
        bad = client.options("/api/chat", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"})
    assert ok.headers.get("access-control-allow-origin") == ORIGIN
    assert "access-control-allow-origin" not in bad.headers


@pytest.mark.parametrize(
    "path",
    [
        "/OM_PROFILE_NOTES.md",
        "/knowledge/OM_PROFILE_NOTES.md",
        "/api/knowledge/OM_PROFILE_NOTES.md",
        "/data/chroma/chroma.sqlite3",
        "/chroma",
        "/.env",
        "/api/../knowledge/OM_PROFILE_NOTES.md",
    ],
)
def test_private_files_are_not_served(client_factory, path):
    with client_factory() as client:
        res = client.get(path)
    assert res.status_code == 404
    assert "Approved Profile Notes" not in res.text


def test_docs_disabled_in_production(client_factory):
    with client_factory(environment="production") as client:
        assert client.get("/api/docs").status_code == 404
        assert client.get("/api/openapi.json").status_code == 404


def test_security_headers(client_factory):
    with client_factory() as client:
        res = client.get("/api/health")
    assert res.headers["x-content-type-options"] == "nosniff"
    assert res.headers["x-frame-options"] == "DENY"


def test_rate_limit_cannot_be_bypassed_with_spoofed_forwarded_for(client_factory):
    # Behind one trusted proxy, the proxy appends the real IP as the LAST entry.
    with client_factory(rate_limit="2/minute", trusted_proxy_hops=1) as client:
        codes = [
            client.post(
                "/api/chat",
                json={"message": "Where did Om study?"},
                headers={"X-Forwarded-For": f"10.0.0.{i}, 203.0.113.7"},  # forged left part rotates
            ).status_code
            for i in range(3)
        ]
    assert codes == [200, 200, 429]


def test_rate_limit_is_per_client_ip(client_factory):
    with client_factory(rate_limit="1/minute", trusted_proxy_hops=1) as client:
        a = client.post("/api/chat", json={"message": "Where did Om study?"}, headers={"X-Forwarded-For": "203.0.113.1"})
        b = client.post("/api/chat", json={"message": "Where did Om study?"}, headers={"X-Forwarded-For": "203.0.113.2"})
    assert a.status_code == 200 and b.status_code == 200


def test_forwarded_for_ignored_without_trusted_proxy(client_factory):
    with client_factory(rate_limit="1/minute") as client:
        client.post("/api/chat", json={"message": "Where did Om study?"}, headers={"X-Forwarded-For": "1.1.1.1"})
        res = client.post("/api/chat", json={"message": "Where did Om study?"}, headers={"X-Forwarded-For": "2.2.2.2"})
    assert res.status_code == 429
