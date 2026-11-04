import pandas as pd

from semantyka.experiments import select_run


def test_selection_uses_main_representation_and_stability_tiebreak():
    records = []
    for mode, size, errors, stability in [
        ("log_l2", 8, [0.2, 0.1, 0.3], 0.4),
        ("log_l2", 10, [0.2, 0.1, 0.3], 0.6),
        ("count_l2", 8, [0.0, 0.0, 0.0], 1.0),
    ]:
        for seed, error in zip([11, 23, 47], errors):
            records.append(
                dict(
                    mode=mode,
                    rows=size,
                    cols=size,
                    seed=seed,
                    topographic_error=error,
                    quantization_error=0.5,
                    stability=stability,
                    run_id=f"{mode}-{size}-{seed}",
                )
            )
    selected = select_run(pd.DataFrame(records))
    assert selected["mode"] == "log_l2"
    assert selected["rows"] == 10
    assert selected["seed"] == 11
