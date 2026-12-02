import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Any

from fastapi import Header, HTTPException

from .store import find_user_by_id

TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000


def _get_token_secret() -> bytes:
    secret = os.getenv("AUTH_SECRET")
    if not secret:
        seed = os.getenv("GROQ_API_KEY") or "careerprep-local-dev-secret"
        secret = hashlib.sha256(seed.encode("utf-8")).hexdigest()
    return secret.encode("utf-8")


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(val: str) -> bytes:
    padding = "=" * (-len(val) % 4)
    return base64.urlsafe_b64decode(val + padding)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=64,
    ).hex()
    return f"{salt}:{derived}"


def verify_password(password: str, stored_hash: str) -> bool:
    parts = str(stored_hash or "").split(":")
    if len(parts) != 2 or not parts[0] or not parts[1]:
        return False
    salt, key_hex = parts
    try:
        key_bytes = bytes.fromhex(key_hex)
    except ValueError:
        return False
    derived_bytes = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=64,
    )
    return len(key_bytes) == len(derived_bytes) and hmac.compare_digest(
        key_bytes, derived_bytes
    )


def sign_token(user: dict[str, Any]) -> str:
    payload = {
        "sub": user["id"],
        "username": user["username"],
        "exp": int(time.time() * 1000) + TOKEN_TTL_MS,
    }
    encoded_payload = _b64url_encode(
        json.dumps(payload, separators=(",", ":")).encode("utf-8")
    )
    sig = hmac.new(
        _get_token_secret(), encoded_payload.encode("utf-8"), hashlib.sha256
    ).digest()
    return f"{encoded_payload}.{_b64url_encode(sig)}"


def verify_token(token: str) -> dict[str, Any] | None:
    if not token or not isinstance(token, str):
        return None
    parts = token.split(".")
    if len(parts) != 2:
        return None

    encoded_payload, signature = parts
    expected_sig = _b64url_encode(
        hmac.new(
            _get_token_secret(), encoded_payload.encode("utf-8"), hashlib.sha256
        ).digest()
    )
    if not hmac.compare_digest(signature, expected_sig):
        return None

    try:
        payload = json.loads(_b64url_decode(encoded_payload).decode("utf-8"))
        if not payload.get("sub") or not payload.get("exp"):
            return None
        if int(time.time() * 1000) > int(payload["exp"]):
            return None
        return payload
    except Exception:
        return None


def require_auth(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    header = authorization or ""
    token = header[7:].strip() if header.startswith("Bearer ") else ""
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Authentication required")

    user = find_user_by_id(payload["sub"])
    if not user:
        raise HTTPException(status_code=401, detail="User account not found")

    return {
        "id": user["id"],
        "username": user["username"],
        "createdAt": user.get("createdAt", ""),
    }
