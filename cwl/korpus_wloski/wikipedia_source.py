"""Źródło 1: Wikipedia włoska."""
from pathlib import Path

BAZA = Path(__file__).parent
MIN_WORDS_IN_ARTICLE = 100


def collect(catalog: Path, words_goal: int = 200_000) -> dict:
    from datasets import load_dataset

    catalog.mkdir(parents=True, exist_ok=True)

    # streaming=True - nie pobieramy całego dumpa
    ds = load_dataset("wikimedia/wikipedia", "20231101.it",
                      split="train", streaming=True)
    # tasowanie, żeby nie brać samych haseł od początku dumpa
    ds = ds.shuffle(seed=42, buffer_size=10_000)

    words, articles = 0, 0
    with open(catalog / "wikipedia_it.txt", "w", encoding="utf-8") as f:
        for art in ds:
            text = art["text"].strip()
            n = len(text.split())
            if n < MIN_WORDS_IN_ARTICLE:
                continue
            f.write(text + "\n\n")
            words += n
            articles += 1
            if articles % 25 == 0:
                print(f"[wikipedia] {articles} articles, {words} words")
            if words >= words_goal:
                break

    return {"source": "wikipedia", "articles": articles, "words": words}


if __name__ == "__main__":
    print(collect(BAZA / "raw" / "wikipedia"))