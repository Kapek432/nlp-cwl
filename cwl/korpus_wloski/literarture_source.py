"""Źródło 2: literatura włoska z Project Gutenberg (przez API Gutendex)."""
import re
import time
from pathlib import Path

import requests

BAZA = Path(__file__).parent
HEADERS = {"User-Agent": "KorpusWloski/1.0 (projekt studencki)"}
API = "https://gutendex.com/books/?languages=it"

MAX_WORDS_FROM_BOOK = 25_000 # żeby jeden autor nie zdominował korpusu
MIN_BIRTH_YEAR = 1800 # w pierwszym przebiegu: język względnie współczesny

START_RE = re.compile(r"\*\*\* ?START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK.*?\*\*\*", re.IGNORECASE | re.DOTALL)
END_RE = re.compile(r"\*\*\* ?END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK", re.IGNORECASE)


def _books():
    url = API
    while url:
        r = requests.get(url, headers=HEADERS, timeout=30)
        r.raise_for_status()
        dane = r.json()
        yield from dane["results"]
        url = dane.get("next")


def _url_txt(book: dict) -> str | None:
    for fmt, url in book["formats"].items():
        if fmt.startswith("text/plain"):
            return url
    return None



def _trim_content(text: str) -> str:
    """Usuwa angielski nagłówek i stopkę licencyjną Gutenberga."""
    m = START_RE.search(text)
    if m:
        text = text[m.end():]
    m = END_RE.search(text)
    if m:
        text = text[:m.start()]
    return text



def _trim_text(text: str, limit: int) -> tuple[str, int]:
    lines, n = [], 0
    for line in text.splitlines():
        k = len(line.split())
        if n + k > limit:
            break
        lines.append(line)
        n += k
    return "\n".join(lines), n

def collect(catalog: Path, words_goal: int = 200_000) -> dict:
    catalog.mkdir(parents=True, exist_ok=True)
    words, used = 0, []
    index = open(catalog / "_indeks.tsv", "w", encoding="utf-8")
    index.write("id\tauthor\ttitle\twords\n")

    try:
        for only_new in (True, False):  # 1. przebieg: filtr roku, 2.: bez filtra
            for k in _books():
                if words >= words_goal:
                    break
                if k["id"] in used:
                    continue
                authors = k.get("authors") or [{}]
                year = authors[0].get("birth_year")
                if only_new and year is not None and year < MIN_BIRTH_YEAR:
                    continue
                url = _url_txt(k)
                if not url:
                    continue
                try:
                    r = requests.get(url, headers=HEADERS, timeout=60)
                    r.raise_for_status()
                except requests.RequestException as e:
                    print(f"[literature] skipping {k['id']}: {e}")
                    continue
                text = _trim_content(r.content.decode("utf-8", errors="replace"))
                text, n = _trim_text(text, MAX_WORDS_FROM_BOOK)
                if n < 1000:
                    continue
                (catalog / f"{k['id']}.txt").write_text(text, encoding="utf-8")
                autor = authors[0].get("name", "?")
                index.write(f"{k['id']}\t{autor}\t{k['title']}\t{n}\n")
                used.append(k["id"])
                words += n
                print(f"  [literature] {k['title'][:50]} - {n} words (total {words})")
                time.sleep(0.5)
            if words >= words_goal:
                break
    finally:
        index.close()

    return {"source": "literature", "books": len(used), "words": words}


if __name__ == "__main__":
    print(collect(BAZA / "raw" / "literature"))