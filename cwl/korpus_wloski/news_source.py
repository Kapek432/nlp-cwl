"""Source 3: Wikinews in Italian (contemporary journalism / news).

Script continues where it left off: if it will be interrupted (or the server cuts the connection),
run it again - it will add the missing articles to the already downloaded ones.
"""

import time
from pathlib import Path

import requests

BAZA = Path(__file__).parent
API = "https://it.wikinews.org/w/api.php"
# !!! Wikimedia ogranicza (429) ruch z ogólnych User-Agentów.
# Wpisz tu swój prawdziwy adres e-mail - to zalecenie polityki Wikimedii.
HEADERS = {
    "User-Agent": "KorpusWloski/1.0 (projekt studencki; kontakt: klipiec@student.agh.edu.pl)"
}
PAUSE = 1.0  # sekundy między zapytaniami
MIN_WORDS_FROM_ARTICLE = 80
MAX_REPEATS = 50  # kiedy losowanie zaczyna dawać same duplikaty

SESSION = requests.Session()
SESSION.headers.update(HEADERS)


def _get(params: dict, retries: int = 6) -> dict:
    """GET z obsługą 429/503: czeka (Retry-After albo rosnąco) i ponawia."""
    for i in range(retries):
        r = SESSION.get(API, params=params, timeout=(10, 60))
        if r.status_code in (429, 503):
            retry_after = r.headers.get("Retry-After", "")
            wait = int(retry_after) if retry_after.isdigit() else 5 * 2**i
            wait = min(wait, 300)
            print(
                f"  [wikinews] HTTP {r.status_code} - waiting {wait}s "
                f"(try {i + 1}/{retries})"
            )
            time.sleep(wait)
            continue
        r.raise_for_status()
        return r.json()
    raise RuntimeError("server keeps answering 429/503")


def _random_article():
    params = {
        "action": "query",
        "format": "json",
        "generator": "random",
        "grnnamespace": 0,
        "grnlimit": 1,
        "prop": "extracts",
        "explaintext": 1,
        "exsectionformat": "plain",
    }
    pages = _get(params).get("query", {}).get("pages", {})
    for page in pages.values():
        return (
            str(page.get("pageid")),
            page.get("title", ""),
            page.get("extract", ""),
        )
    return None, "", ""


def collect(catalog: Path, words_goal: int = 200_000) -> dict:
    catalog.mkdir(parents=True, exist_ok=True)
    out_path = catalog / "wikinews_it.txt"
    seen_path = catalog / "_seen.txt"

    # wznawianie: wczytaj to, co już mamy
    seen = set(seen_path.read_text(encoding="utf-8").split()) if seen_path.exists() else set()
    words = len(out_path.read_text(encoding="utf-8").split()) if out_path.exists() else 0
    articles, repeats, interrupted = 0, 0, False
    if words:
        print(f"  [wikinews] resuming: {words} words already")

    with open(out_path, "a", encoding="utf-8") as f, open(
        seen_path, "a", encoding="utf-8"
    ) as s:
        while words < words_goal and repeats < MAX_REPEATS:
            try:
                pid, title, text = _random_article()
            except RuntimeError as e:
                print(f"  [wikinews] stopping: {e}. Run again in a few minutes.")
                interrupted = True
                break
            except requests.RequestException as e:
                print(f"  [wikinews] network error: {e}")
                time.sleep(5)
                continue

            if pid is None or pid in seen:
                repeats += 1
                time.sleep(PAUSE)
                continue
            seen.add(pid)
            s.write(pid + "\n")
            s.flush()

            n = len(text.split())
            if n >= MIN_WORDS_FROM_ARTICLE:
                repeats = 0
                f.write(text.strip() + "\n\n")
                f.flush()
                words += n
                articles += 1
                if articles % 20 == 0:
                    print(f"  [wikinews] +{articles} articles, {words} words")
            time.sleep(PAUSE)

    return {
        "source": "wikinews",
        "articles": articles,
        "words": words,
        "interrupted": interrupted,
    }


if __name__ == "__main__":
    print(collect(BAZA / "raw" / "wikinews"))