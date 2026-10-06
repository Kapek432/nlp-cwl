"""
Collects the Italian corpus from all sources and creates a summary.

Usage:
    python main.py                      # 200 000 words from each source
    python main.py --goal 70000         # different goal per source
    python main.py --skip wikinews      # skip a source
    python main.py --only literature    # only one source
"""

import argparse
import importlib
import json
from pathlib import Path

BASE_DIR = Path(__file__).parent
RAW = BASE_DIR / "raw"

# directory name in raw/ -> source script module
SOURCES = {
    "wikipedia": "wikipedia_source",
    "literature": "literarture_source",
    "wikinews": "news_source",
}


def count_words(catalog: Path) -> tuple[int, int]:
    """Counts .txt files and words (approximation: whitespace split)."""
    files = [p for p in catalog.rglob("*.txt")]
    words = sum(
        len(p.read_text(encoding="utf-8", errors="replace").split()) for p in files
    )
    return len(files), words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--goal", type=int, default=200_000, help="words goal per source")
    ap.add_argument("--skip", nargs="*", default=[], choices=SOURCES)
    ap.add_argument("--only", nargs="*", default=None, choices=SOURCES)
    args = ap.parse_args()

    active = args.only if args.only else [z for z in SOURCES if z not in args.skip]

    for name in active:
        print(f"\n=== {name} ===")
        try:
            module = importlib.import_module(SOURCES[name])
            result = module.collect(RAW / name, args.goal)
            print(f"OK: {result}")
        except Exception as e:  # a failure in one source should not crash the rest
            print(f"ERROR in source {name}: {type(e).__name__}: {e}")

    # summary computed from actual files (also includes manually added ones)
    print("\n=== SUMMARY (raw corpus, before cleaning) ===")
    summary, total = {}, 0
    for name in SOURCES:
        catalog = RAW / name
        if not catalog.exists():
            continue
        files, words = count_words(catalog)
        summary[name] = {"files": files, "words": words}
        total += words
        print(f"{name:12s} files: {files:4d}   words: {words:8d}")
    print(f"{'TOTAL':12s} {'':>14s}   words: {total:8d}")
    if total < 100_000:
        print("WARNING: below the required minimum of 100 000 words!")

    RAW.mkdir(exist_ok=True)
    (RAW / "summary.json").write_text(
        json.dumps({"total": total, "sources": summary}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
