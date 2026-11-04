import numpy as np
import pandas as pd
import pytest

from semantyka.features import build_features, extract_pairs, transform_counts


def tokens():
    rows = []
    def add(doc, sent, specs):
        for i, (lemma, pos, dep, head) in enumerate(specs):
            rows.append(dict(source="test", document_id=doc, sentence_id=sent,
                             token_id=i, text=lemma, lemma=lemma, pos=pos,
                             dep=dep, head_id=head, sentence_text="Bevo acqua e guardo il pesce."))
    add("a", 0, [("bere", "VERB", "ROOT", 0), ("acqua", "NOUN", "obj", 0),
                  ("guardare", "VERB", "conj", 0), ("pesce", "NOUN", "obj", 2),
                  ("Roma", "PROPN", "obj", 0), ("esso", "PRON", "obj", 0),
                  ("vino", "NOUN", "conj", 1), ("gatto", "NOUN", "nsubj", 0)])
    add("b", 0, [("essere", "AUX", "ROOT", 0), ("acqua", "NOUN", "obj", 0)])
    return pd.DataFrame(rows)


def test_pairs_require_direct_noun_object():
    pairs = extract_pairs(tokens())
    assert list(zip(pairs.verb, pairs.noun)) == [("bere", "acqua"), ("guardare", "pesce")]


def test_rankings_use_lemmas_and_alphabetical_ties():
    data = build_features(tokens(), noun_count=4, verb_count=2)
    assert data.nouns == ["acqua", "gatto", "pesce", "vino"]
    assert data.verbs == ["bere", "guardare"]
    np.testing.assert_array_equal(data.counts, [[1, 0], [0, 0], [0, 1], [0, 0]])


def test_insufficient_vocabulary_is_explicit():
    with pytest.raises(ValueError, match="rzeczowników"):
        build_features(tokens(), noun_count=1000, verb_count=2)
    with pytest.raises(ValueError, match="czasowników"):
        build_features(tokens(), noun_count=4, verb_count=100)


def test_zero_vectors_remain_in_counts_but_are_inactive():
    data = build_features(tokens(), noun_count=4, verb_count=2)
    np.testing.assert_array_equal(data.active_mask, [True, False, True, False])
    for mode in ["count_l2", "log_l2"]:
        x = transform_counts(data.counts, mode)
        assert np.isfinite(x).all()
        np.testing.assert_allclose(np.linalg.norm(x[data.active_mask], axis=1), 1)
        assert not x[~data.active_mask].any()


def test_transformation_preserves_relative_log_profile():
    x = transform_counts(np.array([[3, 1], [0, 0]]), "log_l2")
    expected = np.log1p([3, 1])
    np.testing.assert_allclose(x[0], expected / np.linalg.norm(expected))
    with pytest.raises(ValueError):
        transform_counts(np.array([[-1, 0]]), "count_l2")
