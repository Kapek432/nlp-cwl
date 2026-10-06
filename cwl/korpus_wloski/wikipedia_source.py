"""Source 1: Italian Wikipedia."""

from pathlib import Path

BASE_DIR = Path(__file__).parent
MIN_WORDS_IN_ARTICLE = 100


def collect(catalog: Path, words_goal: int = 200_000) -> dict:
    from datasets import load_dataset

    catalog.mkdir(parents=True, exist_ok=True)

    # streaming=True - avoids downloading the entire dump
    ds = load_dataset(
        "wikimedia/wikipedia", "20231101.it", split="train", streaming=True
    )
    # shuffle so we do not take entries only from the beginning of the dump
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
    print(collect(BASE_DIR / "raw" / "wikipedia"))
