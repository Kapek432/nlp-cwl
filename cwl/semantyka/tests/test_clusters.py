import numpy as np
import pandas as pd
import pytest

from semantyka.clusters import cluster_inventory
from semantyka.features import FeatureData


def data():
    return FeatureData(
        nouns=["acqua", "pane", "vino"], verbs=["bere", "mangiare"],
        counts=np.array([[3, 0], [0, 5], [2, 0]]), active_mask=np.array([True, True, True]),
        noun_frequencies=np.array([8, 7, 6]), verb_frequencies=np.array([5, 5]),
        pair_examples=pd.DataFrame(),
    )


def test_inventory_covers_all_neurons_and_preserves_exact_members_and_counts():
    table = cluster_inventory(data(), np.array([[0, 0], [0, 1], [0, 0]]), (1, 3))
    assert table[["row", "col", "size", "observations"]].values.tolist() == [[0, 0, 2, 5], [0, 1, 1, 5], [0, 2, 0, 0]]
    assert table.iloc[0].nouns == ["acqua", "vino"]
    assert table.iloc[0].top_verbs == ["bere"]
    assert table.iloc[2].nouns == []
    assert table.iloc[2].top_verbs == []
    assert table['size'].sum() == 3


def test_inventory_rejects_missing_or_out_of_grid_assignments():
    with pytest.raises(ValueError):
        cluster_inventory(data(), np.array([[0, 0]]), (1, 3))
    with pytest.raises(ValueError):
        cluster_inventory(data(), np.array([[0, 0], [0, 1], [1, 0]]), (1, 3))
