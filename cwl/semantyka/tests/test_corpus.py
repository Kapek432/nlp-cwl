from pathlib import Path

import pandas as pd
import pytest

from semantyka.corpus import cache_key, corpus_manifest, normalize_tokens


def test_manifest_ignores_technical_files(tmp_path):
    source = tmp_path / "news"
    source.mkdir()
    (source / "a.txt").write_text("Bevo acqua.")
    (source / "_metadata.txt").write_text("technical")
    manifest = corpus_manifest(tmp_path)
    assert [row["document_id"] for row in manifest] == ["news/a.txt"]
    assert manifest[0]["words"] == 2


def test_cache_key_changes_with_content_model_and_rules(tmp_path):
    p = tmp_path / "a.txt"
    p.write_text("Bevo acqua.")
    manifest = corpus_manifest(tmp_path)
    original = cache_key(manifest, "model", "1", "rules", "3.8", 30000)
    p.write_text("Mangio pesce.")
    assert original != cache_key(corpus_manifest(tmp_path), "model", "1", "rules", "3.8", 30000)
    for name, version, rules in [
        ("other", "1", "rules"),
        ("model", "2", "rules"),
        ("model", "1", "new"),
    ]:
        assert original != cache_key(manifest, name, version, rules, "3.8", 30000)
    assert original != cache_key(manifest, "model", "1", "rules", "3.8", 10000)


def test_token_identity_is_local_to_document_and_sentence():
    rows = [
        dict(
            source="x",
            document_id=d,
            sentence_id=s,
            token_id=0,
            text="acqua",
            lemma="acqua",
            pos="NOUN",
            dep="obj",
            head_id=1,
            sentence_text="Bevo acqua.",
        )
        for d, s in [("a", 0), ("a", 1), ("b", 0)]
    ]
    table = normalize_tokens(pd.DataFrame(rows))
    assert len(table) == 3
    assert not table.duplicated(["document_id", "sentence_id", "token_id"]).any()


def test_missing_or_empty_corpus_is_explicit(tmp_path):
    with pytest.raises(ValueError, match="korpus"):
        corpus_manifest(tmp_path)
    with pytest.raises(ValueError, match="korpus"):
        corpus_manifest(Path(tmp_path / "missing"))
