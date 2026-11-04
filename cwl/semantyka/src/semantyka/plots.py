"""Czytelne wykresy diagnostyczne mapy Kohonena."""

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.figure import Figure


def plot_u_matrix(weights: np.ndarray) -> Figure:
    """Rysuje średnie odległości między prototypami o wspólnej krawędzi."""
    rows, cols = weights.shape[:2]
    matrix = np.zeros((rows, cols))
    for r in range(rows):
        for c in range(cols):
            neighbors = [
                (rr, cc)
                for rr, cc in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]
                if 0 <= rr < rows and 0 <= cc < cols
            ]
            matrix[r, c] = (
                np.mean([np.linalg.norm(weights[r, c] - weights[rr, cc]) for rr, cc in neighbors])
                if neighbors
                else 0
            )
    fig, ax = plt.subplots(figsize=(8, 6))
    image = ax.imshow(matrix, cmap="magma", origin="upper")
    fig.colorbar(image, ax=ax, label="Średnia odległość do sąsiadów")
    ax.set(xlabel="Kolumna neuronu", ylabel="Wiersz neuronu", title="U-matrix")
    fig.tight_layout()
    return fig


def plot_occupancy(assignments: np.ndarray, shape: tuple[int, int]) -> Figure:
    """Rysuje liczbę rzeczowników przypisanych do poszczególnych neuronów."""
    counts = np.zeros(shape, dtype=int)
    np.add.at(counts, (assignments[:, 0], assignments[:, 1]), 1)
    fig, ax = plt.subplots(figsize=(9, 7))
    image = ax.imshow(counts, cmap="Blues", origin="upper")
    fig.colorbar(image, ax=ax, label="Liczba rzeczowników")
    for (r, c), count in np.ndenumerate(counts):
        ax.text(
            c,
            r,
            str(count),
            ha="center",
            va="center",
            fontsize=8,
            color="white" if count > counts.max() / 2 else "black",
        )
    ax.set(xlabel="Kolumna neuronu", ylabel="Wiersz neuronu", title="Obsadzenie mapy")
    fig.tight_layout()
    return fig


def plot_training_history(history: pd.DataFrame) -> Figure:
    """Rysuje błąd kwantyzacji po każdej epoce."""
    fig, ax = plt.subplots(figsize=(9, 4))
    ax.plot(history.epoch, history.quantization_error)
    ax.set(xlabel="Epoka", ylabel="Średnia odległość", title="Historia uczenia wybranej mapy")
    ax.grid(alpha=0.2)
    fig.tight_layout()
    return fig
