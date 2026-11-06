"""Wektory rzeczowników oparte wyłącznie na bezpośrednich kolokacjach obj."""

import re
import unicodedata
from dataclasses import dataclass
from functools import lru_cache

import numpy as np
import pandas as pd

KEYS = ["document_id", "sentence_id"]


@lru_cache(maxsize=100_000)
def _is_word(value: str, minimum_letters: int = 2) -> bool:
    if not isinstance(value, str):
        return False
    value = unicodedata.normalize("NFC", value)
    if value.startswith(("'", "’", "ʼ")):
        value = value[1:]
    parts = re.split("['’ʼ-]", value)
    return (
        sum(map(len, parts)) >= minimum_letters
        and all(parts)
        and all(char.isalpha() and "LATIN" in unicodedata.name(char, "")
                for part in parts for char in part)
    )


def _lexical_mask(tokens: pd.DataFrame) -> pd.Series:
    return (tokens.text.map(lambda value: _is_word(value, minimum_letters=1)) & tokens.lemma.map(_is_word)
            & tokens.dep.ne("punct"))


def rejected_lexemes(tokens: pd.DataFrame) -> pd.DataFrame:
    """Raportuje kandydatury NOUN/VERB odrzucone przez filtr formy słowa."""
    selected = tokens.loc[tokens.pos.isin(["NOUN", "VERB"]) & ~_lexical_mask(tokens)]
    return (selected.groupby(["pos", "text", "lemma"], dropna=False).size()
            .reset_index(name="occurrences")
            .sort_values(["occurrences", "pos", "lemma", "text"],
                         ascending=[False, True, True, True]).reset_index(drop=True))


@dataclass
class FeatureData:
    """Przechowuje macierz zliczeń wraz z uporządkowanym słownictwem."""

    nouns: list[str]
    verbs: list[str]
    counts: np.ndarray
    active_mask: np.ndarray
    noun_frequencies: np.ndarray
    verb_frequencies: np.ndarray
    pair_examples: pd.DataFrame


def extract_pairs(tokens: pd.DataFrame) -> pd.DataFrame:
    """Łączy rzeczownik obj z nadrzędnym czasownikiem w tym samym zdaniu."""
    tokens = tokens.loc[_lexical_mask(tokens)]
    objects = tokens.loc[(tokens.pos == "NOUN") & (tokens.dep == "obj")].copy()
    verbs = tokens.loc[tokens.pos == "VERB", KEYS + ["token_id", "lemma"]].rename(
        columns={"token_id": "head_id", "lemma": "verb"}
    )
    merged = objects.merge(verbs, on=KEYS + ["head_id"], how="inner", validate="many_to_one")
    merged = merged.rename(columns={"lemma": "noun"})
    return merged[["noun", "verb", "source", *KEYS, "sentence_text"]].reset_index(drop=True)


def _ranking(values: pd.Series) -> pd.DataFrame:
    counts = values[values.notna() & values.ne("")].value_counts()
    return (
        counts.rename_axis("lemma")
        .reset_index(name="frequency")
        .sort_values(["frequency", "lemma"], ascending=[False, True])
        .reset_index(drop=True)
    )


def build_features(
    tokens: pd.DataFrame, noun_count: int = 1000, verb_count: int = 100, min_observations: int = 0
) -> FeatureData:
    """Buduje macierz z korpusowym rankingiem rzeczowników spełniających próg VO."""
    if isinstance(min_observations, bool) or not isinstance(min_observations, int) or min_observations < 0:
        raise ValueError("Próg obserwacji musi być nieujemną liczbą całkowitą")
    if min(noun_count, verb_count) < 1:
        raise ValueError("Liczności słownictwa muszą być dodatnie")
    tokens = tokens.loc[_lexical_mask(tokens)]
    pairs = extract_pairs(tokens)
    noun_ranking = _ranking(tokens.loc[tokens.pos == "NOUN", "lemma"])
    verb_ranking = _ranking(pairs.verb)
    if len(verb_ranking) < verb_count:
        raise ValueError(f"Za mało czasowników: {len(verb_ranking)} < {verb_count}")
    verbs = verb_ranking.lemma.head(verb_count).tolist()
    if min_observations:
        observations = pairs.loc[pairs.verb.isin(verbs)].groupby("noun").size()
        eligible = observations.index[observations >= min_observations]
        noun_ranking = noun_ranking.loc[noun_ranking.lemma.isin(eligible)]
    if len(noun_ranking) < noun_count:
        raise ValueError(
            f"Za mało rzeczowników z co najmniej {min_observations} obserwacjami VO: "
            f"{len(noun_ranking)} < {noun_count}"
        )
    nouns = noun_ranking.lemma.head(noun_count).tolist()
    noun_idx, verb_idx = {w: i for i, w in enumerate(nouns)}, {w: i for i, w in enumerate(verbs)}
    selected = pairs.loc[pairs.noun.isin(nouns) & pairs.verb.isin(verbs)].copy()
    counts = np.zeros((noun_count, verb_count), dtype=np.int64)
    np.add.at(
        counts,
        (
            selected.noun.map(noun_idx).to_numpy(dtype=int),
            selected.verb.map(verb_idx).to_numpy(dtype=int),
        ),
        1,
    )
    return FeatureData(
        nouns=nouns,
        verbs=verbs,
        counts=counts,
        active_mask=counts.sum(axis=1) > 0,
        noun_frequencies=noun_ranking.frequency.head(noun_count).to_numpy(),
        verb_frequencies=verb_ranking.frequency.head(verb_count).to_numpy(),
        pair_examples=selected.reset_index(drop=True),
    )


def transform_counts(counts: np.ndarray, mode: str = "log_l2") -> np.ndarray:
    """Przekształca nieujemne zliczenia, bez dzielenia zerowych wierszy."""
    x = np.asarray(counts, dtype=float)
    if x.ndim != 2 or not np.isfinite(x).all() or (x < 0).any():
        raise ValueError("Macierz musi zawierać skończone, nieujemne zliczenia")
    if mode not in {"log_l2", "count_l2"}:
        raise ValueError(f"Nieznana reprezentacja: {mode}")
    x = np.log1p(x) if mode == "log_l2" else x.copy()
    norms = np.linalg.norm(x, axis=1, keepdims=True)
    return np.divide(x, norms, out=np.zeros_like(x), where=norms > 0)


def coverage_report(data: FeatureData) -> pd.DataFrame:
    """Opisuje pokrycie każdego z wybranych rzeczowników."""
    totals = data.counts.sum(axis=1)
    return pd.DataFrame(
        dict(
            noun=data.nouns,
            corpus_frequency=data.noun_frequencies,
            observations=totals,
            nonzero_features=(data.counts > 0).sum(axis=1),
            status=np.select(
                [totals == 0, totals < 5],
                ["brak danych", "1-4 obserwacje"],
                default="co najmniej 5 obserwacji",
            ),
        )
    )
