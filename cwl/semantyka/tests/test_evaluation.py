import numpy as np
import pytest

from semantyka.evaluation import (
    neighbor_stability,
    prototype_neighbors,
    quantization_error,
    topographic_error,
)


def test_quantization_error_matches_manual_mean():
    weights = np.array([[[0.0, 0.0], [2.0, 0.0]]])
    assert quantization_error(np.array([[0.0, 0.0], [3.0, 0.0]]), weights) == pytest.approx(0.5)


def test_topographic_error_uses_four_neighbors_without_wrap():
    weights = np.array([[[0.0], [100.0]], [[200.0], [1.0]]])
    assert topographic_error(np.array([[0.1]]), weights) == 1.0
    weights = np.array([[[0.0], [100.0], [1.0]]])
    assert topographic_error(np.array([[0.1]]), weights) == 1.0
    assert topographic_error(np.array([[0.0]]), np.array([[[0.0], [1.0]]])) == 0.0


def test_neighbor_stability_is_one_for_identical_sets():
    a = np.array([[1, 2], [0, 2], [0, 1]])
    assert neighbor_stability(a, a[:, ::-1]) == 1.0


def test_stability_is_invariant_to_map_rotation():
    x = np.array([[1.0, 0.0], [0.8, 0.2], [0.0, 1.0], [0.2, 0.8]])
    weights = x.reshape(2, 2, 2)
    a = prototype_neighbors(x, weights, 2)
    b = prototype_neighbors(x, np.rot90(weights), 2)
    np.testing.assert_array_equal(a, b)
    assert neighbor_stability(a, b) == 1.0


def test_neighbors_exclude_self_and_support_two_samples():
    x = np.array([[1.0, 0.0], [0.0, 1.0]])
    np.testing.assert_array_equal(prototype_neighbors(x, x.reshape(1, 2, 2), 1), [[1], [0]])
