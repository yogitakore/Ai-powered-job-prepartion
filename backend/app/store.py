import json
import random
import shutil
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
STORE_PATH = DATA_DIR / "store.json"

DEFAULT_STORE: dict[str, Any] = {
    "users": [],
    "prepStates": {},
}

_store_lock = threading.Lock()
_memory_store: dict[str, Any] | None = None


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _ensure_store_file() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not STORE_PATH.exists():
        STORE_PATH.write_text(json.dumps(DEFAULT_STORE, indent=2), encoding="utf-8")


def default_prep_state() -> dict[str, Any]:
    return {
        "targetCompany": "Google",
        "targetRole": "Software Engineer",
        "experienceLevel": "Mid-Level",
        "goalTitle": "Get Hired in Top Tech Company",
        "location": "",
        "roadmap": None,
        "completedTaskIds": [],
        "practiceSets": [],
        "practiceAttempts": [],
        "finalAssessments": [],
        "interviews": [],
        "resumeAnalyses": [],
        "jobTargets": None,
        "appliedJobs": [],
        "recentActivity": [],
        "streakDays": 1,
        "updatedAt": _iso_now(),
    }


def read_store() -> dict[str, Any]:
    global _memory_store
    with _store_lock:
        if _memory_store is not None:
            return _memory_store
        _ensure_store_file()
        try:
            parsed = json.loads(STORE_PATH.read_text(encoding="utf-8"))
            _memory_store = {
                "users": parsed.get("users") if isinstance(parsed.get("users"), list) else [],
                "prepStates": (
                    parsed.get("prepStates")
                    if isinstance(parsed.get("prepStates"), dict)
                    else {}
                ),
            }
        except Exception:
            _memory_store = {"users": [], "prepStates": {}}
        return _memory_store


def write_store(data: dict[str, Any]) -> None:
    global _memory_store
    with _store_lock:
        _memory_store = data
        _ensure_store_file()
        payload = json.dumps(data, indent=2)
        try:
            STORE_PATH.write_text(payload, encoding="utf-8")
        except PermissionError:
            # OneDrive transient file lock fallback: write temp file and copy over
            temp_path = DATA_DIR / "store.json.tmp"
            temp_path.write_text(payload, encoding="utf-8")
            try:
                shutil.copyfile(temp_path, STORE_PATH)
            finally:
                try:
                    temp_path.unlink(missing_ok=True)
                except OSError:
                    pass


def find_user_by_username(username: str) -> dict[str, Any] | None:
    normalized = username.strip().lower()
    store = read_store()
    for user in store["users"]:
        if str(user.get("username", "")).lower() == normalized:
            return user
    return None


def find_user_by_id(user_id: str) -> dict[str, Any] | None:
    store = read_store()
    for user in store["users"]:
        if user.get("id") == user_id:
            return user
    return None


def create_user(user: dict[str, Any]) -> dict[str, Any]:
    store = read_store()
    store["users"].append(user)
    store["prepStates"][user["id"]] = default_prep_state()
    write_store(store)
    return user


def get_user_prep_state(user_id: str) -> dict[str, Any]:
    store = read_store()
    state = default_prep_state()
    existing = store["prepStates"].get(user_id)
    if isinstance(existing, dict):
        state.update(existing)
    return state


def save_user_prep_state(user_id: str, partial_state: dict[str, Any]) -> dict[str, Any]:
    store = read_store()
    current = default_prep_state()
    existing = store["prepStates"].get(user_id)
    if isinstance(existing, dict):
        current.update(existing)
    current.update(partial_state)
    current["updatedAt"] = _iso_now()
    store["prepStates"][user_id] = current
    write_store(store)
    return current


def append_user_activity(user_id: str, action_label: str, kind: str = "completed") -> dict[str, Any]:
    current = get_user_prep_state(user_id)
    suffix = "".join(random.choices("0123456789abcdefghijklmnopqrstuvwxyz", k=5))
    entry = {
        "id": f"{int(time.time() * 1000)}-{suffix}",
        "label": action_label,
        "kind": kind,
        "createdAt": _iso_now(),
    }
    updated = [entry, *(current.get("recentActivity") or [])][:20]
    return save_user_prep_state(user_id, {"recentActivity": updated})


def reset_user_prep_state(user_id: str) -> dict[str, Any]:
    store = read_store()
    fresh = default_prep_state()
    store["prepStates"][user_id] = fresh
    write_store(store)
    return fresh
