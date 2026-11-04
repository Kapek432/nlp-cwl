"""Miary geometrii mapy i stabilności sąsiedztw między uruchomieniami."""

import numpy as np

from .som import assign_bmus, distances_to_weights


def quantization_error(x: np.ndarray, weights: np.ndarray) -> float:
    """Zwraca średnią odległość euklidesową od zwycięskiego prototypu."""
    return float(np.sqrt(distances_to_weights(x, weights).min(axis=1)).mean())


def topographic_error(x: np.ndarray, weights: np.ndarray) -> float:
    """Mierzy brak wspólnej krawędzi dwóch najbliższych neuronów."""
    if np.prod(weights.shape[:2]) < 2:
        raise ValueError("Błąd topograficzny wymaga co najmniej dwóch neuronów")
    closest = np.argsort(distances_to_weights(x, weights), axis=1, kind="stable")[:, :2]
    positions = np.stack(np.unravel_index(closest, weights.shape[:2]), axis=-1)
    manhattan = np.abs(positions[:, 0] - positions[:, 1]).sum(axis=1)
    return float((manhattan != 1).mean())


def prototype_neighbors(x: np.ndarray, weights: np.ndarray, k: int) -> np.ndarray:
    """Porządkuje inne słowa według odległości przypisanych prototypów."""
    if len(x) < 2 or not 1 <= k < len(x):
        raise ValueError("Liczba sąsiadów musi należeć do przedziału 1..n-1")
    bmus = assign_bmus(x, weights)
    prototypes = weights[bmus[:, 0], bmus[:, 1]]
    result = []
    indices = np.arange(len(x))
    for i in indices:
        proto_distance = np.sum((prototypes - prototypes[i]) ** 2, axis=1)
        input_distance = np.sum((x - x[i]) ** 2, axis=1)
        ordering = np.lexsort((indices, input_distance, proto_distance))
        result.append(ordering[ordering != i][:k])
    return np.asarray(result)


def neighbor_stability(neighbors_a: np.ndarray, neighbors_b: np.ndarray) -> float:
    """Średni Jaccard zbiorów sąsiadów dla tej samej kolejności rzeczowników."""
    if neighbors_a.shape != neighbors_b.shape or neighbors_a.ndim != 2 or 0 in neighbors_a.shape:
        raise ValueError("Sąsiedztwa muszą mieć zgodne, niepuste kształty")
    scores = []
    for a, b in zip(neighbors_a, neighbors_b, strict=True):
        left, right = set(a), set(b)
        scores.append(len(left & right) / len(left | right))
    return float(np.mean(scores))
