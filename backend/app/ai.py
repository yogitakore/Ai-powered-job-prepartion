import json
import os
from typing import Any

from groq import Groq

PREFERRED_CHAT_MODELS = [
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-20b",
    "llama-3.3-70b-versatile",
    "allam-2-7b",
]

EXCLUDED_MODEL_SUBSTRINGS = [
    "whisper",
    "orpheus",
    "prompt-guard",
    "safeguard",
    "tts",
]

_cached_client: Groq | None = None
_cached_model: str | None = os.getenv("GROQ_MODEL") or None


def _get_groq_client() -> Groq:
    global _cached_client
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured in backend/.env")
    if _cached_client is None:
        _cached_client = Groq(api_key=api_key)
    return _cached_client


def _list_available_chat_models(groq_client: Groq) -> list[str]:
    try:
        listing = groq_client.models.list()
        ids = [m.id for m in (getattr(listing, "data", None) or []) if getattr(m, "id", None)]
        filtered = [
            mid
            for mid in ids
            if not any(bad in mid.lower() for bad in EXCLUDED_MODEL_SUBSTRINGS)
        ]
        ordered = [pref for pref in PREFERRED_CHAT_MODELS if pref in filtered]
        for mid in filtered:
            if mid not in ordered:
                ordered.append(mid)
        return ordered or PREFERRED_CHAT_MODELS
    except Exception:
        return PREFERRED_CHAT_MODELS


def _resolve_chat_model(groq_client: Groq, force_refresh: bool = False) -> str:
    global _cached_model
    if _cached_model and not force_refresh:
        return _cached_model
    available = _list_available_chat_models(groq_client)
    _cached_model = available[0]
    return _cached_model


def run_chat_completion(
    messages: list[dict[str, Any]],
    system_prompt: str = "You are an expert career coach and technical interviewer.",
    temperature: float = 0.7,
    json_mode: bool = False,
) -> str:
    global _cached_model
    groq_client = _get_groq_client()
    model = _resolve_chat_model(groq_client)

    def _attempt(target_model: str, use_json_format: bool) -> str:
        kwargs: dict[str, Any] = {
            "model": target_model,
            "messages": [{"role": "system", "content": system_prompt}, *messages],
            "temperature": temperature,
        }
        if use_json_format:
            kwargs["response_format"] = {"type": "json_object"}
        completion = groq_client.chat.completions.create(**kwargs)
        return (completion.choices[0].message.content or "") if completion.choices else ""

    try:
        return _attempt(model, json_mode)
    except Exception as err:
        msg = str(err)
        status_code = getattr(err, "status_code", None)
        if (
            status_code in (404, 413, 429)
            or "model_not_found" in msg
            or "rate_limit_exceeded" in msg
        ):
            available = _list_available_chat_models(groq_client)
            next_model = next((m for m in available if m != model), model)
            _cached_model = next_model
            try:
                return _attempt(next_model, json_mode)
            except Exception as retry_err:
                if json_mode and getattr(retry_err, "status_code", None) == 400:
                    return _attempt(next_model, False)
                raise
        if json_mode and status_code == 400:
            return _attempt(model, False)
        raise


def extract_json(raw_text: str) -> dict[str, Any]:
    trimmed = str(raw_text or "").strip()
    try:
        return json.loads(trimmed)
    except json.JSONDecodeError:
        start = trimmed.find("{")
        end = trimmed.rfind("}")
        if start != -1 and end > start:
            return json.loads(trimmed[start : end + 1])
        raise ValueError("Failed to parse structured JSON response from AI")
