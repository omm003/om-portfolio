"""Environment-variable parsing for deployment settings."""

import pytest

from app.config import Settings


@pytest.fixture(autouse=True)
def _clean_env(monkeypatch):
    for name in ("ALLOWED_ORIGINS", "GOOGLE_API_KEY", "GEMINI_API_KEY", "ENVIRONMENT"):
        monkeypatch.delenv(name, raising=False)


def test_comma_separated_origins(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", "https://om.vercel.app, https://www.example.com/")
    assert Settings(_env_file=None).allowed_origins == ["https://om.vercel.app", "https://www.example.com"]


def test_json_origins(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", '["https://om.vercel.app"]')
    assert Settings(_env_file=None).allowed_origins == ["https://om.vercel.app"]


def test_default_origins_are_local_only():
    origins = Settings(_env_file=None).allowed_origins
    assert origins and all("localhost" in o or "127.0.0.1" in o for o in origins)


@pytest.mark.parametrize("var", ["GOOGLE_API_KEY", "GEMINI_API_KEY"])
def test_api_key_env_aliases(monkeypatch, var):
    monkeypatch.setenv(var, "test-key")
    assert Settings(_env_file=None).google_api_key == "test-key"


def test_api_key_hidden_from_repr():
    assert "zzz-secret" not in repr(Settings(_env_file=None, google_api_key="zzz-secret"))


def test_production_flag(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "production")
    assert Settings(_env_file=None).is_production
