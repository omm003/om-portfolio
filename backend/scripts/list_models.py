"""List Gemini models available to the configured key (never prints the key).

Usage (from backend/):  python -m scripts.list_models
"""

from google import genai

from app.config import get_settings


def main() -> None:
    client = genai.Client(api_key=get_settings().google_api_key)
    for model in client.models.list():
        actions = getattr(model, "supported_actions", None) or []
        if "generateContent" in actions and "flash" in model.name:
            print(model.name.removeprefix("models/"))


if __name__ == "__main__":
    main()
