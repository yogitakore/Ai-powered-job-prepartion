import json
import random
from pathlib import Path
from typing import Any

_BANK_PATH = Path(__file__).resolve().parent.parent / "data" / "question_bank.json"
_BANKS: dict[str, list[dict[str, Any]]] = json.loads(
    _BANK_PATH.read_text(encoding="utf-8")
)

HARD_APTITUDE_BANK: list[dict[str, Any]] = _BANKS.get("HARD_APTITUDE_BANK", [])
HARD_VERBAL_BANK: list[dict[str, Any]] = _BANKS.get("HARD_VERBAL_BANK", [])
HARD_DATA_TECH_BANK: list[dict[str, Any]] = _BANKS.get("HARD_DATA_TECH_BANK", [])
HARD_SWE_TECH_BANK: list[dict[str, Any]] = _BANKS.get("HARD_SWE_TECH_BANK", [])


def shuffle_and_take(items: list[dict[str, Any]], count: int) -> list[dict[str, Any]]:
    copy = list(items)
    random.shuffle(copy)
    return copy[:count]
