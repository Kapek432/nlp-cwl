"""Własna mapa Kohonena z sekwencyjnym uczeniem i sąsiedztwem Gaussa."""

from dataclasses import dataclass

import numpy as np
import pandas as pd


@dataclass(frozen=True)
class SOMConfig:
    """Jawne parametry jednego uruchomienia SOM."""

    rows: int = 8
    cols: int = 8
    epochs: int = 50
    learning_rate_start: float = 0.5
    learning_rate_end: float = 0.05
    radius_start: float | None = None
    radius_end: float = 1.0
    seed: int = 11


@dataclass
class SOMResult:
    """Wagi końcowe i diagnostyka po każdej epoce."""

    weights: np.ndarray
    history: pd.DataFrame


def _validate_weights(weights: np.ndarray) -> None:
    if weights.ndim != 3 or 0 in weights.shape or not np.isfinite(weights).all():
        raise ValueError("Wagi muszą mieć niepusty kształt (wiersze, kolumny, cechy)")


def _validate_x(x: np.ndarray, require_active: bool = False) -> np.ndarray:
    x = np.asarray(x, dtype=float)
    if x.ndim != 2 or 0 in x.shape or not np.isfinite(x).all():
        raise ValueError("Wejście musi być niepustą, skończoną macierzą")
    if require_active and (np.linalg.norm(x, axis=1) == 0).any():
        raise ValueError("Zerowe wektory należy wyłączyć z uczenia")
    return x


def distances_to_weights(x: np.ndarray, weights: np.ndarray) -> np.ndarray:
    """Oblicza kwadraty odległości bez tworzenia tensora próbki × neurony × cechy."""
    x = _validate_x(x)
    _validate_weights(weights)
    flat = weights.reshape(-1, weights.shape[-1])
    if x.shape[1] != flat.shape[1]:
        raise ValueError("Niezgodna liczba cech")
    return np.maximum(
        (x * x).sum(axis=1)[:, None] + (flat * flat).sum(axis=1)[None, :] - 2 * x @ flat.T, 0.0
    )


def assign_bmus(x: np.ndarray, weights: np.ndarray) -> np.ndarray:
    """Zwraca współrzędne najbliższych neuronów, z deterministycznymi remisami."""
    indices = distances_to_weights(x, weights).argmin(axis=1)
    return np.column_stack(np.unravel_index(indices, weights.shape[:2]))


def update_weights(
    weights: np.ndarray, x: np.ndarray, bmu: tuple[int, int], learning_rate: float, radius: float
) -> None:
    """Wykonuje jedną aktualizację prototypów w miejscu."""
    if radius <= 0 or not 0 < learning_rate <= 1:
        raise ValueError("Nieprawidłowy promień lub tempo uczenia")
    rows, cols = np.indices(weights.shape[:2])
    squared = (rows - bmu[0]) ** 2 + (cols - bmu[1]) ** 2
    neighborhood = np.exp(-squared / (2 * radius**2))
    weights += learning_rate * neighborhood[..., None] * (x - weights)


def fit_som(x: np.ndarray, config: SOMConfig) -> SOMResult:
    """Uczy prototypy bez użycia biblioteki SOM.

    Args:
        x: Macierz niezerowych wektorów rzeczowników.
        config: Siatka, harmonogram i ziarno losowe.

    Returns:
        Końcowe prototypy i historia błędu kwantyzacji.
    """
    x = _validate_x(x, require_active=True)
    start_radius = (
        config.radius_start
        if config.radius_start is not None
        else max(config.rows, config.cols) / 2
    )
    if (
        min(config.rows, config.cols, config.epochs) < 1
        or not 0 < config.learning_rate_end <= config.learning_rate_start <= 1
        or not 0 < config.radius_end <= start_radius
    ):
        raise ValueError("Nieprawidłowa konfiguracja SOM")
    rng = np.random.default_rng(config.seed)
    weights = x[rng.integers(len(x), size=(config.rows, config.cols))].copy()
    rows, cols = np.indices((config.rows, config.cols))
    coordinates = np.column_stack([rows.ravel(), cols.ravel()])
    grid_distances = ((coordinates[:, None] - coordinates[None, :]) ** 2).sum(axis=2)
    history = []
    total_steps = config.epochs * len(x)
    step = 0
    flat = weights.reshape(-1, x.shape[1])
    for epoch in range(config.epochs):
        for index in rng.permutation(len(x)):
            progress = step / max(total_steps - 1, 1)
            rate = config.learning_rate_start + progress * (
                config.learning_rate_end - config.learning_rate_start
            )
            radius = start_radius + progress * (config.radius_end - start_radius)
            sample = x[index]
            winner = np.argmin(np.sum((flat - sample) ** 2, axis=1))
            neighborhood = np.exp(-grid_distances[winner] / (2 * radius**2))
            flat += rate * neighborhood[:, None] * (sample - flat)
            step += 1
        error = np.sqrt(distances_to_weights(x, weights).min(axis=1)).mean()
        history.append(
            dict(
                epoch=epoch + 1, quantization_error=float(error), learning_rate=rate, radius=radius
            )
        )
    return SOMResult(weights=weights, history=pd.DataFrame(history))
