"""Cleaner: converts raw corpus (raw/) into a list of words - one per line (clean/).

Usage:
    python cleaner.py                          # split apostrophes (default)
    python cleaner.py --apostrophe keep        # keep l'anno as a single word
    python cleaner.py --alphabet all           # without alphabet filtering (not recommended)
    python cleaner.py --raw raw --out clean    # custom directories

Output: clean/<mode>/<source>.txt, clean/<mode>/all.txt, and summary.json.
Both modes can be generated side-by-side to compare statistics.
"""

import argparse
import json
import re
import unicodedata
from collections import Counter
from pathlib import Path

BASE_DIR = Path(__file__).parent

L = r"[^\W\d_]"  # letter (including à è é ì ò ù), excluding digits and underscores

# URLs, emails, HTML tags
JUNK_RE = re.compile(r"https?://\S+|www\.\S+|\S+@\S+|<[^<>\n]{1,200}>")

# normalize various apostrophe types -> standard '
APOSTROPHES = str.maketrans({"’": "'", "‘": "'", "ʼ": "'", "´": "'", "`": "'"})

TOKEN_RE = {
    # l'anno -> "l'" + "anno" (apostrophe stays with the contracted word)
    "split": re.compile(rf"{L}+'(?={L})|{L}+"),
    # l'anno -> "l'anno"
    "keep": re.compile(rf"{L}+(?:'{L}+)*"),
}


# Allowed characters: Latin alphabet + accented letters used in Italian.
# Tokens with other characters (Chinese, Thai, Korean, Cyrillic, ø, ł, ñ, ü...)
# originate mostly from proper names and references in Wikipedia and are discarded entirely.
ITALIAN_RE = re.compile(r"[a-zàáâèéêìíîòóôùúû']+")
ALPHABETS = {"italian": ITALIAN_RE, "all": None}


def tokenize(text: str, mode: str) -> list[str]:
    """Raw tokenization: list of lowercase words, before alphabet filtering."""
    text = unicodedata.normalize("NFC", text)  # composite characters with accents
    text = JUNK_RE.sub(" ", text)
    text = text.translate(APOSTROPHES).lower()
    return TOKEN_RE[mode].findall(text)


def clean_text(text: str, mode: str, alphabet: str = "italian") -> list[str]:
    """Return a list of lowercase words from raw text."""
    tokens = tokenize(text, mode)
    pattern = ALPHABETS[alphabet]
    return [t for t in tokens if pattern.fullmatch(t)] if pattern else tokens


def process_source(
    src: Path, out_dir: Path, all_f, mode: str, alphabet: str, dropped: Counter
) -> tuple[dict, Counter]:
    counter, before, after, n_dropped = Counter(), 0, 0, 0
    pattern = ALPHABETS[alphabet]
    files = sorted(p for p in src.rglob("*.txt") if not p.name.startswith("_"))
    with open(out_dir / f"{src.name}.txt", "w", encoding="utf-8") as out:
        for p in files:
            text = p.read_text(encoding="utf-8", errors="replace")
            before += len(text.split())
            raw_tokens = tokenize(text, mode)
            if pattern:
                tokens = [t for t in raw_tokens if pattern.fullmatch(t)]
                rejected = [t for t in raw_tokens if not pattern.fullmatch(t)]
                dropped.update(rejected)
                n_dropped += len(rejected)
            else:
                tokens = raw_tokens
            if not tokens:
                continue
            chunk = "\n".join(tokens) + "\n"
            out.write(chunk)
            all_f.write(chunk)
            counter.update(tokens)
            after += len(tokens)
    stats = {
        "files": len(files),
        "words_before": before,
        "words_after": after,
        "dropped_foreign": n_dropped,
        "unique_words": len(counter),
    }
    return stats, counter


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--apostrophe",
        choices=["split", "keep"],
        default="split",
        help="split: l'anno -> l' + anno; keep: l'anno as a single word",
    )
    ap.add_argument(
        "--alphabet",
        choices=list(ALPHABETS),
        default="italian",
        help="italian: discards tokens with characters outside the Italian alphabet; all: no filter",
    )
    ap.add_argument("--raw", type=Path, default=BASE_DIR / "raw")
    ap.add_argument("--out", type=Path, default=BASE_DIR / "clean")
    args = ap.parse_args()

    out_dir = args.out / args.apostrophe
    out_dir.mkdir(parents=True, exist_ok=True)
    sources = sorted(d for d in args.raw.iterdir() if d.is_dir())
    if not sources:
        raise SystemExit(f"No source directories found in {args.raw}")

    summary, total, dropped = {}, Counter(), Counter()
    print(f"Apostrophe mode: {args.apostrophe}, alphabet: {args.alphabet}\n")
    with open(out_dir / "all.txt", "w", encoding="utf-8") as all_f:
        for src in sources:
            stats, counter = process_source(
                src, out_dir, all_f, args.apostrophe, args.alphabet, dropped
            )
            summary[src.name] = stats
            total.update(counter)
            print(
                f"{src.name:12s} files: {stats['files']:4d}  "
                f"before: {stats['words_before']:8d}  after: {stats['words_after']:8d}  "
                f"foreign: {stats['dropped_foreign']:6d}  "
                f"unique: {stats['unique_words']:7d}"
            )

    all_after = sum(s["words_after"] for s in summary.values())
    summary["_total"] = {
        "words_before": sum(
            s["words_before"] for s in summary.values() if "files" in s
        ),
        "words_after": all_after,
        "unique_words": len(total),
        "dropped_foreign": sum(s["dropped_foreign"] for s in summary.values()),
        "apostrophe_mode": args.apostrophe,
        "alphabet": args.alphabet,
    }
    print(f"\n{'TOTAL':12s} after cleaning: {all_after} words, unique: {len(total)}")
    if all_after < 100_000:
        print("WARNING: Below the required minimum of 100,000 words!")

    print("\nTop 20 words (quality check):")
    for word, n in total.most_common(20):
        print(f"  {word:12s} {n}")

    if dropped:
        print(
            "\nMost common discarded tokens (verify there are no legitimate Italian words):"
        )
        print("  " + ", ".join(f"{w} ({n})" for w, n in dropped.most_common(25)))

    (out_dir / "summary.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
