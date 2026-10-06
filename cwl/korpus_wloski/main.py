"""
Zbiera korpus włoski ze wszystkich źródeł i robi podsumowanie.

Użycie:
    python main.py                      # po 200 000 słów z każdego źródła
    python main.py --goal 70000         # inny cel na źródło
    python main.py --skip wikinews      # pominięcie źródła
    python main.py --only literature    # tylko jedno źródło
"""
import argparse
import importlib
import json
from pathlib import Path

BAZA = Path(__file__).parent
RAW = BAZA / "raw"

# nazwa katalogu w raw/  ->  moduł ze skryptem źródła
ZRODLA = {
    "wikipedia": "zrodlo_wikipedia",
    "literatura": "zrodlo_literatura",
    "wikinews": "zrodlo_wikinews",
}


def policz_slowa(katalog: Path) -> tuple[int, int]:
    """Liczy pliki .txt i słowa (przybliżenie: podział po białych znakach)."""
    pliki = [p for p in katalog.rglob("*.txt")]
    slowa = sum(len(p.read_text(encoding="utf-8", errors="replace").split())
                for p in pliki)
    return len(pliki), slowa


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--goal", type=int, default=200_000, help="słów na źródło")
    ap.add_argument("--skip", nargs="*", default=[], choices=ZRODLA)
    ap.add_argument("--only", nargs="*", default=None, choices=ZRODLA)
    args = ap.parse_args()

    aktywne = args.tylko if args.tylko else [z for z in ZRODLA if z not in args.pomin]

    for nazwa in aktywne:
        print(f"\n=== {nazwa} ===")
        try:
            modul = importlib.import_module(ZRODLA[nazwa])
            wynik = modul.zbierz(RAW / nazwa, args.cel)
            print(f"OK: {wynik}")
        except Exception as e:  # jedno źródło nie może wywrócić reszty
            print(f"BŁĄD w źródle {nazwa}: {type(e).__name__}: {e}")

    # podsumowanie liczone z faktycznych plików (uwzględnia też ręcznie dodane)
    print("\n=== PODSUMOWANIE (surowy korpus, przed czyszczeniem) ===")
    podsumowanie, razem = {}, 0
    for nazwa in ZRODLA:
        katalog = RAW / nazwa
        if not katalog.exists():
            continue
        pliki, slowa = policz_slowa(katalog)
        podsumowanie[nazwa] = {"pliki": pliki, "slowa": slowa}
        razem += slowa
        print(f"{nazwa:12s} plików: {pliki:4d}   słów: {slowa:8d}")
    print(f"{'RAZEM':12s} {'':>14s}   słów: {razem:8d}")
    if razem < 100_000:
        print("UWAGA: poniżej wymaganego minimum 100 000 słów!")

    RAW.mkdir(exist_ok=True)
    (RAW / "podsumowanie.json").write_text(
        json.dumps({"razem": razem, "zrodla": podsumowanie}, indent=2, ensure_ascii=False),
        encoding="utf-8")


if __name__ == "__main__":
    main()