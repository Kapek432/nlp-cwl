"""Source 2: Italian literature from Project Gutenberg.

Book list: first via Gutendex API, and if unresponsive (can be slow) -
gutenberg.org search. Already downloaded files are skipped, so the script
can be safely rerun (resumes progress).
"""

import re
import time
from pathlib import Path

import requests

BASE_DIR = Path(__file__).parent
# Provide your real email - recommended by Wikimedia/Gutenberg policies.
HEADERS = {
    "User-Agent": "ItalianCorpus/1.0 (student project; contact: klipiec@student.agh.edu.pl)"
}
API = "https://gutendex.com/books/?languages=it"
SEARCH_URL = (
    "https://www.gutenberg.org/ebooks/search/"
    "?query=l.it&sort_order=downloads&start_index={}"
)
TXT_URL = "https://www.gutenberg.org/cache/epub/{id}/pg{id}.txt"

MAX_WORDS_FROM_BOOK = 25_000  # prevents a single author from dominating the corpus
MIN_BIRTH_YEAR = 1800  # first pass: relatively modern language
PAUSE = 1.0  # seconds between downloads

START_RE = re.compile(
    r"\*\*\* ?START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK.*?\*\*\*",
    re.IGNORECASE | re.DOTALL,
)
END_RE = re.compile(
    r"\*\*\* ?END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK", re.IGNORECASE
)
RESULT_RE = re.compile(
    r'<li class="booklink">.*?href="/ebooks/(\d+)".*?'
    r'<span class="title">(.*?)</span>(?:.*?<span class="subtitle">(.*?)</span>)?',
    re.DOTALL,
)

SESSION = requests.Session()
SESSION.headers.update(HEADERS)


def _get(url: str, retries: int = 4, timeout=(10, 120)) -> requests.Response:
    """GET with exponential backoff retries and extended timeout."""
    last = None
    for i in range(retries):
        try:
            r = SESSION.get(url, timeout=timeout)
            if r.status_code in (429, 502, 503, 504):
                raise requests.HTTPError(f"HTTP {r.status_code}")
            r.raise_for_status()
            return r
        except requests.RequestException as e:
            last = e
            wait = 5 * 2**i
            print(
                f"  [literature] {type(e).__name__} - retry in {wait}s "
                f"({i + 1}/{retries})"
            )
            time.sleep(wait)
    raise last


def _books_gutendex():
    url = API
    while url:
        data = _get(url, retries=3, timeout=(10, 90)).json()
        for b in data["results"]:
            txt_url = _url_txt(b)
            if not txt_url:
                continue
            authors = b.get("authors") or [{}]
            yield {
                "id": b["id"],
                "title": b["title"],
                "author": authors[0].get("name", "?"),
                "year": authors[0].get("birth_year"),
                "url": txt_url,
            }
        url = data.get("next")


def _books_gutenberg():
    """Fallback: scrape gutenberg.org search results (25 per page)."""
    start = 1
    while True:
        html = _get(SEARCH_URL.format(start)).text
        hits = RESULT_RE.findall(html)
        if not hits:
            return
        for book_id, title, author in hits:
            yield {
                "id": int(book_id),
                "title": re.sub(r"<.*?>", "", title).strip(),
                "author": re.sub(r"<.*?>", "", author or "?").strip(),
                "year": None,
                "url": TXT_URL.format(id=book_id),
            }
        start += 25
        time.sleep(PAUSE)


def _books():
    try:
        yield from _books_gutendex()
    except requests.RequestException as e:
        print(
            f"  [literature] Gutendex unavailable ({type(e).__name__}) "
            "- switching to gutenberg.org"
        )
        yield from _books_gutenberg()


def _url_txt(book: dict) -> str | None:
    for fmt, url in book["formats"].items():
        if fmt.startswith("text/plain"):
            return url
    return None


def _trim_content(text: str) -> str:
    """Removes Gutenberg's English header and licensing footer."""
    m = START_RE.search(text)
    if m:
        text = text[m.end() :]
    m = END_RE.search(text)
    if m:
        text = text[: m.start()]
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

    # resume: count words from already downloaded books
    used = {int(p.stem) for p in catalog.glob("*.txt") if p.stem.isdigit()}
    words = sum(
        len((catalog / f"{i}.txt").read_text(encoding="utf-8").split()) for i in used
    )
    new_books = 0
    if words:
        print(f"  [literature] resuming: {len(used)} books, {words} words already")

    index_path = catalog / "_index.tsv"
    is_new_index = not index_path.exists()
    index = open(index_path, "a", encoding="utf-8")
    if is_new_index:
        index.write("id\tauthor\ttitle\twords\n")

    try:
        for only_new in (
            True,
            False,
        ):  # pass 1: birth year filter, pass 2: without filter
            for k in _books():
                if words >= words_goal:
                    break
                if k["id"] in used:
                    continue
                if only_new and k["year"] is not None and k["year"] < MIN_BIRTH_YEAR:
                    continue
                try:
                    r = _get(k["url"], retries=3)
                except requests.RequestException as e:
                    print(f"  [literature] skipping {k['id']}: {e}")
                    continue
                text = _trim_content(r.content.decode("utf-8", errors="replace"))
                text, n = _trim_text(text, MAX_WORDS_FROM_BOOK)
                if n < 1000:
                    continue
                (catalog / f"{k['id']}.txt").write_text(text, encoding="utf-8")
                index.write(f"{k['id']}\t{k['author']}\t{k['title']}\t{n}\n")
                index.flush()
                used.add(k["id"])
                words += n
                new_books += 1
                print(f"  [literature] {k['title'][:50]} - {n} words (total {words})")
                time.sleep(PAUSE)
            if words >= words_goal:
                break
    finally:
        index.close()

    return {
        "source": "literature",
        "books": len(used),
        "new_books": new_books,
        "words": words,
    }


if __name__ == "__main__":
    print(collect(BASE_DIR / "raw" / "literature"))
