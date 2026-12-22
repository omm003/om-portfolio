"""Check that backend/.env is picked up and the Gemini key works, without printing it.

Usage (from backend/):  python -m scripts.check_env
"""

import asyncio

from app.config import get_settings


async def main() -> None:
    s = get_settings()
    key = s.google_api_key or ""
    print(f"key loaded      : {bool(key)}")
    print(f"key length      : {len(key)}")
    print(f"starts with AIza: {key.startswith('AIza')}")
    print(f"has whitespace  : {any(c.isspace() for c in key)}")
    print(f"model           : {s.gemini_model}")
    if not key:
        return

    from langchain_google_genai import ChatGoogleGenerativeAI

    llm = ChatGoogleGenerativeAI(model=s.gemini_model, google_api_key=key, timeout=30, max_retries=0)
    try:
        reply = await llm.ainvoke("Reply with the single word: OK")
        print(f"Gemini call     : SUCCESS ({str(reply.content)[:40]!r})")
    except Exception as exc:  # report the error type and message, never the key
        print(f"Gemini call     : FAILED, {type(exc).__name__}: {str(exc)[:300]}")


if __name__ == "__main__":
    asyncio.run(main())
