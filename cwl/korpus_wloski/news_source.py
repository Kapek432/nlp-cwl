"""Źródło 3: Wikinews po włosku (współczesna publicystyka / wiadomości)."""
import time
from pathlib import Path

import requests

BAZA = Path(__file__).parent
API = "https://it.wikinews.org/w/api.php"
HEADERS = {"User-Agent": "KorpusWloski/1.0 (projekt studencki)"}
MIN_WORDS_FROM_ARTICLE = 80
MAX_REPEATS = 50 # kiedy losowanie zaczyna dawać same duplikaty

def _random_article():
    params = {
        "action": "query", "format": "json",
        "generator": "random", "grnnamespace": 0, "grnlimit": 1,
        "prop": "extracts", "explaintext": 1, "exsectionformat": "plain",
    }
    r = requests.get(API, params=params, headers=HEADERS, timeout=30)
    r.raise_for_status()
    pages = r.json().get("query", {}).get("pages", {})
    for page in pages.values():
        return page.get("pageid"), page.get("title", ""), page.get("extract", "")
    return None, "", ""

def collect(catalog: Path, words_goal: int = 200_000) -> dict:
    catalog.mkdir(parents=True, exist_ok=True)
    seen, words, articles, repeats = set(), 0, 0, 0

    with open(catalog / "wikinews_it.txt", "w", encoding="utf-8") as f:
        while words < words_goal and repeats < MAX_REPEATS:
            try:
                pid, title, text = _random_article()
            except requests.RequestException as e:
                print(f"[wikinews] network error: {e}")
                time.sleep(2)
                continue
            if pid is None or pid in seen:
                repeats += 1
                continue
            seen.add(pid)
            n = len(text.split())
            if n < MIN_WORDS_FROM_ARTICLE:
                continue
            repeats = 0
            f.write(text.strip() + "\n\n")
            words += n
            articles += 1
            if articles % 25 == 0:
                print(f"[wikinews] {articles} articles, {words} words")
            time.sleep(0.3)

    return {"source": "wikinews", "articles": articles, "words": words}


if __name__ == "__main__":
    print(collect(BAZA / "raw" / "wikinews"))