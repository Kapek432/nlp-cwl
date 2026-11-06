import numpy as np
import pandas as pd
import pytest

from semantyka.features import build_features, extract_pairs, transform_counts


def tokens():
    rows = []

    def add(doc, sent, specs):
        for i, (lemma, pos, dep, head) in enumerate(specs):
            rows.append(
                dict(
                    source="test",
                    document_id=doc,
                    sentence_id=sent,
                    token_id=i,
                    text=lemma,
                    lemma=lemma,
                    pos=pos,
                    dep=dep,
                    head_id=head,
                    sentence_text="Bevo acqua e guardo il pesce.",
                )
            )

    add(
        "a",
        0,
        [
            ("bere", "VERB", "ROOT", 0),
            ("acqua", "NOUN", "obj", 0),
            ("guardare", "VERB", "conj", 0),
            ("pesce", "NOUN", "obj", 2),
            ("Roma", "PROPN", "obj", 0),
            ("esso", "PRON", "obj", 0),
            ("vino", "NOUN", "conj", 1),
            ("gatto", "NOUN", "nsubj", 0),
        ],
    )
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


@pytest.mark.parametrize("bad_text,bad_lemma", [(".", "."), ("s.t", "s.t"), ("p.t", "p.t"), ("p.t", "tempo"), ("acqua", "."), ("23", "numero")])
def test_nonlexical_tokens_cannot_enter_vocabulary_or_pairs(bad_text, bad_lemma):
    table = tokens()
    additions = []
    for i in range(12):
        row = table.iloc[1].to_dict()
        row.update(token_id=20+i, text=bad_text, lemma=bad_lemma)
        additions.append(row)
    table = pd.concat([table, pd.DataFrame(additions)], ignore_index=True)
    data = build_features(table, noun_count=4, verb_count=2)
    assert data.nouns == ["acqua", "gatto", "pesce", "vino"]
    assert list(zip(extract_pairs(table).verb, extract_pairs(table).noun)) == [("bere", "acqua"), ("guardare", "pesce")]
    np.testing.assert_array_equal(data.counts, [[1, 0], [0, 0], [0, 1], [0, 0]])


def test_dotted_verbs_are_not_valid_features():
    table = tokens()
    table.loc[(table.document_id == "a") & (table.token_id == 0), ["text", "lemma"]] = "p.t"
    assert extract_pairs(table).verb.tolist() == ["guardare"]


def test_valid_accented_words_months_and_compounds_are_retained():
    table = tokens()
    nouns = ["regia", "maggio", "ottobre", "settembre", "aprile", "novembre", "marzo", "tè", "caffè", "caffe\u0300", "capo-stazione", "n'drangheta"]
    additions = []
    for i, noun in enumerate(nouns):
        row = table.iloc[1].to_dict()
        row.update(token_id=20+i, text=noun, lemma=noun)
        additions.append(row)
    table = pd.concat([table, pd.DataFrame(additions)], ignore_index=True)
    pairs = extract_pairs(table)
    assert set(nouns).issubset(set(pairs.noun))


def test_rejection_report_exposes_counts_without_modifying_annotations():
    from semantyka.features import rejected_lexemes
    table = tokens()
    invalid = table.iloc[[1, 1]].copy()
    invalid["text"] = "."
    invalid["lemma"] = "."
    invalid["token_id"] = [20, 21]
    table = pd.concat([table, invalid], ignore_index=True)
    report = rejected_lexemes(table)
    assert report.loc[report.lemma == ".", "occurrences"].sum() == 2
    assert (table.lemma == ".").sum() == 2


def test_single_letter_italian_inflection_with_full_lemma_is_not_punctuation():
    from semantyka.features import rejected_lexemes
    table = pd.DataFrame([dict(text="è", lemma="essere", pos="VERB", dep="ROOT")])
    assert rejected_lexemes(table).empty


def test_supported_selection_keeps_corpus_ranking_after_vo_threshold():
    table = tokens()
    # Najczęstszy rzeczownik bez dopełnień nie może zastąpić aktywnego profilu.
    additional = []
    for i in range(5):
        row = table.iloc[7].to_dict()
        row.update(token_id=40+i, text="gatto", lemma="gatto")
        additional.append(row)
    for i in range(2):
        row = table.iloc[1].to_dict()
        row.update(token_id=60+i)
        additional.append(row)
        row = table.iloc[3].to_dict()
        row.update(token_id=80+i)
        additional.append(row)
    table = pd.concat([table, pd.DataFrame(additional)], ignore_index=True)
    data = build_features(table, noun_count=2, verb_count=2, min_observations=2)
    assert data.nouns == ["acqua", "pesce"]
    np.testing.assert_array_equal(data.counts, [[3, 0], [0, 3]])
    assert data.active_mask.all()
    assert data.noun_frequencies.tolist() == [4, 3]


def test_supported_selection_fails_rather_than_silently_reducing_vocabulary():
    with pytest.raises(ValueError, match="co najmniej 2"):
        build_features(tokens(), noun_count=2, verb_count=2, min_observations=2)


def test_support_threshold_is_a_nonnegative_integer():
    for threshold in [-1, 1.5, True]:
        with pytest.raises(ValueError, match="Próg"):
            build_features(tokens(), noun_count=2, verb_count=2, min_observations=threshold)
