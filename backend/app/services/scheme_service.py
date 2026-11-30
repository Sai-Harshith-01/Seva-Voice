import json
from pathlib import Path
from app.config import settings
from app.models.scheme import Scheme


def load_schemes(data_path: Path | None = None) -> list[Scheme]:
    """Load government schemes from JSON dataset without hardcoding scheme data in code."""
    path = data_path or settings.SCHEMES_DATA_PATH
    with path.open("r", encoding="utf-8") as fh:
        raw_items = json.load(fh)
    return [Scheme(**item) for item in raw_items]


def get_all_schemes() -> list[Scheme]:
    return load_schemes()


def get_scheme_by_id(scheme_id: str) -> Scheme | None:
    target = scheme_id.strip().lower()
    for scheme in load_schemes():
        if scheme.scheme_id.lower() == target:
            return scheme
    return None
