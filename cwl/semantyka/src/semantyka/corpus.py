"""Anotacje korpusu z kontrolą pochodzenia i unieważnianiem cache."""

import hashlib
import importlib.metadata
import json
import logging
from pathlib import Path
from typing import Any, Iterator

import pandas as pd

from .config import Config

logger = logging.getLogger(__name__)
COLUMNS = [
    "source",
    "document_id",
    "sentence_id",
    "token_id",
    "text",
    "lemma",
    "pos",
    "dep",
    "head_id",
    "sentence_text",
]


def corpus_manifest(raw_dir: Path) -> list[dict[str, Any]]:
    """Opisuje rzeczywiste teksty, pomijając puste i techniczne pliki."""
    if not raw_dir.is_dir():
        raise ValueError(f"Nie istnieje katalog korpusu: {raw_dir}")
    manifest = []
    for path in sorted(raw_dir.rglob("*.txt")):
        relative = path.relative_to(raw_dir)
        if any(part.startswith("_") for part in relative.parts):
            continue
        content = path.read_bytes()
        text = content.decode("utf-8")
        if not text.strip():
            continue
        manifest.append(
            dict(
                document_id=relative.as_posix(),
                source=relative.parts[0],
                sha256=hashlib.sha256(content).hexdigest(),
                bytes=len(content),
                characters=len(text),
                words=len(text.split()),
            )
        )
    if not manifest:
        raise ValueError("Pusty korpus: brak niepustych plików tekstowych")
    return manifest


def cache_key(
    manifest: list[dict[str, Any]],
    model_name: str,
    model_version: str,
    rules: str,
    spacy_version: str,
    chunk_chars: int,
) -> str:
    """Wyznacza klucz zależny od danych i wszystkich ustawień anotacji."""
    payload = dict(
        manifest=manifest,
        model=model_name,
        model_version=model_version,
        rules=rules,
        spacy_version=spacy_version,
        chunk_chars=chunk_chars,
        schema="sentence-local-v1",
    )
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


def normalize_tokens(table: pd.DataFrame) -> pd.DataFrame:
    """Sprawdza schemat i lokalne identyfikatory tokenów."""
    if not set(COLUMNS).issubset(table.columns):
        raise ValueError("Niepełna tabela anotacji")
    table = table[COLUMNS].copy()
    if table.duplicated(["document_id", "sentence_id", "token_id"]).any():
        raise ValueError("Powtórzony klucz tokenu w obrębie dokumentu i zdania")
    for column in ("sentence_id", "token_id", "head_id"):
        table[column] = table[column].astype("int64")
    table["lemma"] = table["lemma"].str.lower().str.strip()
    return table


def sentence_chunks(text: str, target_chars: int) -> Iterator[str]:
    """Tworzy porcje na wstępnych granicach zdań, bez cięcia wewnątrz zdania."""
    import spacy

    splitter = spacy.blank("it")
    splitter.add_pipe("sentencizer")
    splitter.max_length = max(splitter.max_length, len(text) + 1)
    doc = splitter(text)
    parts, size = [], 0
    for sentence in doc.sents:
        part = sentence.text_with_ws
        if parts and size + len(part) > target_chars:
            yield "".join(parts)
            parts, size = [], 0
        parts.append(part)
        size += len(part)
    if parts:
        yield "".join(parts)


def _annotate_file(path: Path, entry: dict[str, Any], nlp: Any, chunk_chars: int) -> pd.DataFrame:
    text = path.read_text(encoding="utf-8")
    chunks = list(sentence_chunks(text, chunk_chars))
    nlp.max_length = max(nlp.max_length, max(map(len, chunks), default=0) + 1)
    rows, sentence_id = [], 0
    for doc in nlp.pipe(chunks, batch_size=1):
        if not all(doc.has_annotation(name) for name in ("DEP", "POS", "LEMMA", "SENT_START")):
            raise ValueError("Model nie dostarcza wymaganych anotacji")
        for sentence in doc.sents:
            for token in sentence:
                rows.append(
                    (
                        entry["source"],
                        entry["document_id"],
                        sentence_id,
                        token.i - sentence.start,
                        token.text,
                        token.lemma_,
                        token.pos_,
                        token.dep_,
                        token.head.i - sentence.start,
                        sentence.text,
                    )
                )
            sentence_id += 1
    return normalize_tokens(pd.DataFrame(rows, columns=COLUMNS))


def parse_corpus(config: Config, document_ids: set[str] | None = None) -> pd.DataFrame:
    """Przetwarza wybrane dokumenty, używając osobnego cache dla każdego pliku.

    Args:
        config: Konfiguracja danych i modelu.
        document_ids: Opcjonalny podzbiór identyfikatorów do próby wstępnej.

    Returns:
        Tabela tokenów z metadanymi wejścia i modelu w atrybucie attrs.
    """
    import spacy

    manifest = corpus_manifest(config.path("raw_dir"))
    if document_ids is not None:
        manifest = [entry for entry in manifest if entry["document_id"] in document_ids]
        if not manifest:
            raise ValueError("Wybrana próba korpusu jest pusta")
    model_name = config.model["name"]
    try:
        model_version = importlib.metadata.version(model_name)
    except importlib.metadata.PackageNotFoundError as exc:
        raise ValueError(f"Brak modelu {model_name}. Wykonaj uv sync zgodnie z README.") from exc
    cache_dir = config.path("cache_dir")
    cache_dir.mkdir(parents=True, exist_ok=True)
    chunk_chars = config.data["chunk_chars"]
    rules = config.model["extraction_version"]
    nlp, frames, hits = None, [], 0
    for entry in manifest:
        key = cache_key([entry], model_name, model_version, rules, spacy.__version__, chunk_chars)
        path = cache_dir / f"tokens-{key}.parquet"
        if path.exists():
            logger.info("Cache: %s", entry["document_id"])
            frame = pd.read_parquet(path)
            hits += 1
        else:
            if nlp is None:
                nlp = spacy.load(model_name, disable=["ner"])
            logger.info("Analiza: %s", entry["document_id"])
            frame = _annotate_file(
                config.path("raw_dir") / entry["document_id"], entry, nlp, chunk_chars
            )
            temporary = path.with_suffix(".tmp.parquet")
            frame.to_parquet(temporary, index=False)
            temporary.replace(path)
        frames.append(frame)
    table = normalize_tokens(pd.concat(frames, ignore_index=True))
    package = importlib.metadata.distribution(model_name)
    model_meta_path = next(p for p in package.files if str(p) == f"{model_name}/meta.json")
    model_meta = json.loads(package.locate_file(model_meta_path).read_text())
    table.attrs = dict(
        manifest=manifest,
        cache_hits=hits,
        cache_key=cache_key(
            manifest, model_name, model_version, rules, spacy.__version__, chunk_chars
        ),
        model=dict(
            name=model_name,
            version=model_version,
            spacy=spacy.__version__,
            license=model_meta.get("license"),
            sources=model_meta.get("sources", []),
        ),
    )
    return table
