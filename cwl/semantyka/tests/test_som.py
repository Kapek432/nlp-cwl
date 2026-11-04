import numpy as np
import pytest

from semantyka.som import SOMConfig, assign_bmus, fit_som, update_weights


def test_bmu_matches_nearest_weight():
    weights = np.array([[[0.0, 0.0], [1.0, 1.0]], [[1.0, 0.0], [0.0, 1.0]]])
    np.testing.assert_array_equal(
        assign_bmus(np.array([[0.9, 0.9], [0.1, 0.1]]), weights), [[0, 1], [0, 0]]
    )
    np.testing.assert_array_equal(assign_bmus(np.array([[0.5, 0.5]]), weights), [[0, 0]])


def test_single_update_matches_hand_calculation():
    weights = np.array([[[0.0, 0.0], [1.0, 1.0]]])
    update_weights(weights, np.array([1.0, 0.0]), (0, 0), 0.5, 1.0)
    np.testing.assert_allclose(weights[0, 0], [0.5, 0.0])
    np.testing.assert_allclose(weights[0, 1], [1.0, 1.0 - 0.5 * np.exp(-0.5)])


def test_same_seed_reproduces_weights():
    x = np.array([[1.0, 0.0], [0.9, 0.1], [0.0, 1.0], [0.1, 0.9]])
    cfg = SOMConfig(rows=2, cols=2, epochs=4, seed=11)
    a, b = fit_som(x, cfg), fit_som(x, cfg)
    np.testing.assert_array_equal(a.weights, b.weights)
    assert len(a.history) == 4
    assert np.isfinite(a.history.quantization_error).all()


@pytest.mark.parametrize(
    "x", [np.empty((0, 2)), np.array([[0.0, 0.0]]), np.array([[np.nan, 1.0]]), np.ones(3)]
)
def test_invalid_or_empty_input_is_rejected(x):
    with pytest.raises(ValueError):
        fit_som(x, SOMConfig(rows=2, cols=2, epochs=2))


def test_invalid_config_is_rejected():
    with pytest.raises(ValueError):
        fit_som(np.ones((2, 2)), SOMConfig(rows=0, epochs=2))
