from pathlib import Path

from semantyka.config import load_config


def test_paths_resolve_from_configuration_not_working_directory(tmp_path, monkeypatch):
    config_path = Path(__file__).resolve().parents[1] / "config.yaml"
    expected = config_path.parent.parent / "korpus_wloski" / "raw"
    monkeypatch.chdir(tmp_path)
    assert load_config(config_path).path("raw_dir") == expected.resolve()
