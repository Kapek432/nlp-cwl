"""Pełny inwentarz neuronów do późniejszej oceny znaczeniowej."""

import numpy as np
import pandas as pd

from .features import FeatureData


def cluster_inventory(
    data: FeatureData, assignments: np.ndarray, shape: tuple[int, int]
) -> pd.DataFrame:
    """Zestawia każde pole mapy, także puste; nie nadaje automatycznych etykiet znaczeń."""
    active_ids = np.flatnonzero(data.active_mask)
    if min(shape) < 1 or assignments.shape != (len(active_ids), 2):
        raise ValueError("Niezgodne przypisania lub rozmiar mapy")
    if not np.issubdtype(assignments.dtype, np.integer) or np.any(assignments < 0):
        raise ValueError("Współrzędne muszą być nieujemnymi liczbami całkowitymi")
    if np.any(assignments >= np.asarray(shape)):
        raise ValueError("Przypisanie poza siatką")
    records = []
    for row, col in np.ndindex(shape):
        ids = active_ids[np.all(assignments == [row, col], axis=1)]
        totals = data.counts[ids].sum(axis=0)
        order = np.argsort(-totals, kind="stable")
        records.append(dict(
            row=row, col=col, size=len(ids), observations=int(totals.sum()),
            weak_words=int((data.counts[ids].sum(axis=1) < 5).sum()),
            nouns=[data.nouns[i] for i in ids],
            top_verbs=[data.verbs[j] for j in order[:5] if totals[j] > 0],
            top_verb_counts=[int(totals[j]) for j in order[:5] if totals[j] > 0],
        ))
    return pd.DataFrame(records)
