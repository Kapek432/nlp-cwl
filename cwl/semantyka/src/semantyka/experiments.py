"""Odtwarzalna seria eksperymentów i jawna reguła wyboru mapy."""

import hashlib
import json
import logging
from dataclasses import asdict
from itertools import combinations
from time import perf_counter

import numpy as np
import pandas as pd

from .config import Config
from .evaluation import (
    neighbor_stability,
    prototype_neighbors,
    quantization_error,
    topographic_error,
)
from .features import FeatureData, transform_counts
from .som import SOMConfig, SOMResult, assign_bmus, fit_som

logger = logging.getLogger(__name__)


def select_run(metrics: pd.DataFrame) -> pd.Series:
    """Wybiera siatkę i medianowe uruchomienie głównej reprezentacji."""
    primary = metrics.loc[metrics["mode"] == "log_l2"]
    if primary.empty:
        raise ValueError("Brak wyników głównej reprezentacji log_l2")
    grids = primary.groupby(["rows", "cols"], as_index=False).agg(
        topographic_error=("topographic_error", "mean"), stability=("stability", "mean")
    )
    grids["size"] = grids.rows * grids.cols
    best_grid = grids.sort_values(
        ["topographic_error", "stability", "size", "rows", "cols"],
        ascending=[True, False, True, True, True],
    ).iloc[0]
    runs = primary.loc[(primary.rows == best_grid.rows) & (primary.cols == best_grid.cols)].copy()
    median = runs.topographic_error.median()
    runs["median_distance"] = (runs.topographic_error - median).abs()
    return runs.sort_values(["median_distance", "quantization_error", "seed"]).iloc[0]


def run_experiments(data: FeatureData, config: Config) -> tuple[pd.DataFrame, dict[str, SOMResult]]:
    """Uczy wszystkie mapy z konfiguracji i zapisuje wyniki każdej próby."""
    if data.active_mask.sum() < 2:
        raise ValueError("Za mało niezerowych rzeczowników do eksperymentu")
    output = config.path("output_dir")
    output.mkdir(parents=True, exist_ok=True)
    results, records, neighbors = {}, [], {}
    fingerprint = hashlib.sha256(
        data.counts.tobytes() + json.dumps([data.nouns, data.verbs], ensure_ascii=False).encode()
    ).hexdigest()
    for mode in ("log_l2", "count_l2"):
        x = transform_counts(data.counts, mode)[data.active_mask]
        for rows, cols in config.training["grids"]:
            for seed in config.training["seeds"]:
                run_id = f"{mode}-{rows}x{cols}-seed{seed}"
                cfg = SOMConfig(
                    rows=rows,
                    cols=cols,
                    seed=seed,
                    epochs=config.training["epochs"],
                    learning_rate_start=config.training["learning_rate_start"],
                    learning_rate_end=config.training["learning_rate_end"],
                    radius_start=max(rows, cols) / 2,
                    radius_end=config.training["radius_end"],
                )
                logger.info("Uczenie: %s", run_id)
                start = perf_counter()
                result = fit_som(x, cfg)
                elapsed = perf_counter() - start
                bmus = assign_bmus(x, result.weights)
                records.append(
                    dict(
                        run_id=run_id,
                        mode=mode,
                        rows=rows,
                        cols=cols,
                        seed=seed,
                        quantization_error=quantization_error(x, result.weights),
                        topographic_error=topographic_error(x, result.weights),
                        occupied=len(np.unique(bmus, axis=0)),
                        seconds=elapsed,
                    )
                )
                results[run_id] = result
                neighbors[run_id] = prototype_neighbors(x, result.weights, min(10, len(x) - 1))
                np.savez_compressed(
                    output / f"{run_id}.npz", weights=result.weights, assignments=bmus
                )
                result.history.to_csv(output / f"{run_id}-history.csv", index=False)
                (output / f"{run_id}.json").write_text(
                    json.dumps(
                        dict(
                            mode=mode,
                            training=asdict(cfg),
                            features_sha256=fingerprint,
                            implementation="som-online-v1",
                        ),
                        indent=2,
                    ),
                    encoding="utf-8",
                )
    metrics = pd.DataFrame(records)
    pair_scores = []
    for (mode, rows, cols), group in metrics.groupby(["mode", "rows", "cols"]):
        scores = [
            neighbor_stability(neighbors[a], neighbors[b]) for a, b in combinations(group.run_id, 2)
        ]
        mean = float(np.mean(scores)) if scores else np.nan
        metrics.loc[group.index, "stability"] = mean
        for (a, b), score in zip(combinations(group.run_id, 2), scores, strict=True):
            pair_scores.append(
                dict(mode=mode, rows=rows, cols=cols, run_a=a, run_b=b, jaccard=score)
            )
    pd.DataFrame(pair_scores).to_csv(output / "stability.csv", index=False)
    metrics.to_csv(output / "experiments.csv", index=False)
    return metrics, results
