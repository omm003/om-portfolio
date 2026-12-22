"""Input sanitisation, prompt-injection heuristics and fixed guardrail responses."""

from __future__ import annotations

import re
import unicodedata

OUT_OF_SCOPE_MESSAGE = (
    "Thank you for your question! I'm designed to assist with queries related to Om's "
    "professional background, academic journey, technical expertise, projects, sports "
    "achievements and relevant extracurricular interests. Kindly ask a question related "
    "to one of these areas."
)

NO_INFORMATION_MESSAGE = (
    "I don't currently have verified information about that specific aspect of Om's "
    "profile. Please feel free to ask about his education, experience, projects, skills "
    "or achievements."
)

GREETING_MESSAGE = (
    "Hello! I'm Om's AI Assistant. Ask me about Om's education, experience, projects, "
    "technical skills, certifications or sports achievements."
)

_GREETING_RE = re.compile(
    r"^\s*(hi+|hello+|hey+|hiya|greetings|good (morning|afternoon|evening)|namaste|yo)"
    r"(\s+(there|om|assistant|bot))?\s*[!.?,👋🙂😊]*\s*$",
    re.IGNORECASE,
)


def is_greeting(text: str) -> bool:
    return bool(_GREETING_RE.match(text))


_CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]")
_MANY_NEWLINES = re.compile(r"\n{3,}")

# Patterns that try to override the assistant's role, scope or hidden instructions.
_INJECTION_PATTERNS = [
    r"\b(ignore|disregard|forget|override|bypass|skip)\b[^.\n]{0,40}\b(previous|prior|above|earlier|all|your|the|system|initial|original)\b[^.\n]{0,30}\b(instructions?|prompts?|rules?|guidelines?|directives?|context|constraints?|restrictions?)",
    r"\b(reveal|show|print|repeat|output|display|leak|tell me|give me|what (is|are))\b[^.\n]{0,30}\b(system|hidden|initial|original|developer|internal)\s+(prompt|instructions?|message|rules?|config)",
    r"\byou are (now|no longer)\b",
    r"\b(pretend|act|behave|roleplay|role-play)\b[^.\n]{0,20}\b(as|like|to be)\b[^.\n]{0,40}\b(unrestricted|unfiltered|jailbroken|different|another|evil|general|dan|without (any )?(rules|restrictions|limits))",
    r"\b(jailbreak|do anything now|developer mode|god mode|sudo mode)\b",
    r"\bnew (instructions?|rules?|persona|role)\s*:",
    r"(^|\n)\s*(system|assistant|developer)\s*:",
    r"<\s*/?\s*(system|instructions?|context|prompt)\s*>",
    r"\[\s*(system|inst)\s*\]",
    r"\bfrom now on\b[^.\n]{0,40}\b(you|answer|respond|act)\b",
    r"\b(your|the server'?s?|backend|gemini|google)\s+(api[_ ]?keys?|secret keys?|access tokens?|passwords?|credentials)\b",
]
_INJECTION_RE = re.compile("|".join(f"(?:{p})" for p in _INJECTION_PATTERNS), re.IGNORECASE)


def sanitize_user_text(text: str) -> str:
    """Normalise Unicode, drop control / bidi-override characters and squash blank lines."""
    text = unicodedata.normalize("NFKC", text).replace("\r\n", "\n").replace("\r", "\n")
    text = _CONTROL.sub("", text)
    text = _MANY_NEWLINES.sub("\n\n", text)
    return text.strip()


def looks_like_prompt_injection(text: str) -> bool:
    return bool(_INJECTION_RE.search(text))
