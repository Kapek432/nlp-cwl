"""Konfiguracja analizy, niezależna od katalogu uruchomienia."""

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import yaml


@dataclass(frozen=True)
class Config:
    """Przechowuje sekcje konfiguracji i katalog projektu."""

    root: Path
    data: dict[str, Any]
    model: dict[str, Any]
    features: dict[str, Any]
    training: dict[str, Any]

    def path(self, name: str) -> Path:
        """Rozwiązuje ścieżkę danych względem pliku konfiguracji."""
        return (self.root / self.data[name]).resolve()


def load_config(path: Path | None = None) -> Config:
    """Wczytuje i sprawdza konfigurację eksperymentu."""
    path = path or Path(__file__).resolve().parents[2] / "config.yaml"
    path = path.resolve()
    raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    for section in ("data", "model", "features", "training"):
        if not isinstance(raw.get(section), dict):
            raise ValueError(f"Brak sekcji konfiguracji: {section}")
    if raw["data"]["chunk_chars"] < 1000:
        raise ValueError("chunk_chars musi wynosić co najmniej 1000")
    if min(raw["features"]["noun_count"], raw["features"]["verb_count"]) < 1:
        raise ValueError("Liczności słownictwa muszą być dodatnie")
    return Config(root=path.parent, **raw)
