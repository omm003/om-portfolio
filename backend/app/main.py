"""FastAPI application: GET /api/health and POST /api/chat."""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import __version__
from .config import Settings, get_settings
from .logging_config import configure_logging
from .rag.chat_service import ChatError, ChatService
from .schemas import ChatRequest, ChatResponse, ErrorResponse, HealthResponse

logger = logging.getLogger(__name__)


def _error(status: int, code: str, message: str, details: list | None = None) -> JSONResponse:
    body = {"error": {"code": code, "message": message}}
    if details:
        body["error"]["details"] = details
    return JSONResponse(status_code=status, content=body)


def client_ip(request: Request, trusted_hops: int) -> str:
    """Client IP for rate limiting.

    With ``trusted_hops == 0`` the TCP peer address is used. Behind N trusted
    proxies (Render's load balancer = 1) we take the N-th entry from the right
    of X-Forwarded-For: entries further left are supplied by the client and can
    be forged to dodge the limit.
    """
    if trusted_hops > 0:
        forwarded = [p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip()]
        if len(forwarded) >= trusted_hops:
            return forwarded[-trusted_hops]
    return get_remote_address(request)


def build_chat_service(settings: Settings) -> tuple[ChatService, int]:
    """Load embeddings + Chroma, auto-ingest if the index is empty, configure Gemini."""
    from .rag.embeddings import get_embeddings
    from .rag.ingest import ingest
    from .rag.llm import build_structured_llm
    from .rag.retriever import Retriever
    from .rag.vectorstore import count_chunks, get_vector_store

    embeddings = get_embeddings(settings.embedding_model, settings.embedding_query_instruction)
    store = get_vector_store(settings.chroma_dir, settings.chroma_collection, embeddings)
    if count_chunks(store) == 0 and settings.auto_ingest_on_startup:
        logger.info("Vector store is empty; running ingestion.")
        ingest(settings, embeddings, store)
    retriever = Retriever(store, top_k=settings.retrieval_top_k, min_score=settings.retrieval_min_score)
    service = ChatService(settings, retriever, build_structured_llm(settings))
    return service, count_chunks(store)


def create_app(settings: Settings | None = None, chat_service: ChatService | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        if chat_service is not None:
            app.state.chat_service = chat_service
            app.state.indexed_chunks = -1
        else:
            try:
                app.state.chat_service, app.state.indexed_chunks = build_chat_service(settings)
            except Exception:
                logger.exception("Failed to initialise the RAG pipeline; running degraded.")
                app.state.chat_service = ChatService(settings, None, None)
                app.state.indexed_chunks = 0
        yield

    docs = settings.docs_enabled and not settings.is_production
    app = FastAPI(
        title="Om's AI Assistant API",
        version=__version__,
        lifespan=lifespan,
        docs_url="/api/docs" if docs else None,
        redoc_url=None,
        openapi_url="/api/openapi.json" if docs else None,
    )

    # ------------------------------------------------------------ middleware
    limiter = Limiter(key_func=lambda request: client_ip(request, settings.trusted_proxy_hops), headers_enabled=False)
    app.state.limiter = limiter

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_origin_regex=settings.allowed_origin_regex,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
        max_age=600,
    )

    @app.middleware("http")
    async def security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        response.headers.setdefault("Cache-Control", "no-store")
        return response

    # ------------------------------------------------------- error handlers
    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        details = [
            {"field": ".".join(str(p) for p in e.get("loc", []) if p != "body"), "issue": e.get("msg")}
            for e in exc.errors()
        ]
        return _error(422, "invalid_request", "The request body is invalid.", details)

    @app.exception_handler(RateLimitExceeded)
    async def _rate_limited(_: Request, exc: RateLimitExceeded) -> JSONResponse:
        return _error(429, "rate_limited", "Too many messages. Please wait a moment and try again.")

    @app.exception_handler(ChatError)
    async def _chat_error(_: Request, exc: ChatError) -> JSONResponse:
        return _error(exc.status_code, exc.code, exc.public_message)

    @app.exception_handler(StarletteHTTPException)
    async def _http(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = {404: "not_found", 405: "method_not_allowed"}.get(exc.status_code, "http_error")
        return _error(exc.status_code, code, str(exc.detail))

    @app.exception_handler(Exception)
    async def _unhandled(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error")
        return _error(500, "internal_error", "An unexpected error occurred.")

    # ---------------------------------------------------------------- routes
    error_responses = {
        422: {"model": ErrorResponse},
        429: {"model": ErrorResponse},
        503: {"model": ErrorResponse},
    }

    @app.get("/api/health", response_model=HealthResponse)
    async def health(request: Request) -> HealthResponse:
        service: ChatService = request.app.state.chat_service
        indexed = int(getattr(request.app.state, "indexed_chunks", 0))
        kb_ready = service.retriever is not None
        return HealthResponse(
            status="ok" if service.ready else "degraded",
            version=__version__,
            knowledge_base_ready=kb_ready,
            indexed_chunks=max(indexed, 0),
            llm_configured=service.llm is not None,
        )

    @app.post("/api/chat", response_model=ChatResponse, responses=error_responses)
    @limiter.limit(settings.rate_limit)
    async def chat(request: Request, payload: ChatRequest) -> ChatResponse:
        service: ChatService = request.app.state.chat_service
        return await service.answer(payload)

    return app


app = create_app()
