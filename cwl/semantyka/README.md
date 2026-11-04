# Etap 3 - analiza semantyczna

Notebook `analiza_semantyczna.ipynb` grupuje 1000 włoskich rzeczowników na podstawie ich użyć jako dopełnień 100 czasowników. Sieć Kohonena jest własną implementacją w NumPy. Model językowy spaCy służy do lematyzacji i rozpoznawania zależności składniowych; jego wektory słów nie są wejściem do SOM.

## Przygotowanie

Wymagane są `uv`, Python 3.11-3.13 i lokalny korpus w `../korpus_wloski/raw/`. Sprawdzone środowisko oraz wersje modelu są zapisane w `uv.lock` i wynikach notebooka. Pierwsza instalacja wymaga internetu.

Z katalogu `cwl/semantyka/` wykonaj:

```bash
uv sync --python 3.12 --locked
uv run jupyter notebook analiza_semantyczna.ipynb
```

Oficjalny model włoski `it_core_news_lg` jest jawną zależnością projektu, pobieraną przez `uv sync`. Nie jest pobierany podczas importowania modułów. Jego licencję i pochodzenie opisuje sekcja źródeł w notebooku.

## Pełne wykonanie

```bash
uv run jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=3600 analiza_semantyczna.ipynb
uv run pytest -q
uv run ruff check .
```

Pierwsze wykonanie analizuje korpus i zapisuje anotacje w `cache/`. Następne korzystają z cache, o ile nie zmieniły się teksty, model ani konfiguracja przetwarzania. Wyniki eksperymentów i wykresy zapisują się w `outputs/`; oba katalogi są lokalne i ignorowane przez Git. Notebook zawiera zapisane wyniki, więc można go przeglądać bez instalowania zależności. Odtworzenie analizy wymaga surowego korpusu, który nie jest dołączany do repozytorium.

## Parametry i ograniczenia

Parametry znajdują się w `config.yaml`. Ścieżki są rozwiązywane względem tego pliku. Główna analiza wykorzystuje `log1p` zliczeń i normalizację L2, a wariant porównawczy same zliczenia z normalizacją L2. Eksperyment obejmuje siatki 8 × 8 i 10 × 10 oraz trzy ziarna losowe.

Rzeczowniki z zerowymi wektorami są wykazane osobno i nie uczestniczą w uczeniu. Zero oznacza brak obserwacji, nie zakaz językowy. Rozpoznajemy wyłącznie bezpośrednie relacje `obj`, bez propagowania dopełnień przez koordynację, rekonstrukcji elips i strony biernej. Grupy wymagają interpretacji; sam niski błąd mapy nie dowodzi poprawności semantycznej.

## Wynik zapisanego eksperymentu

Analizę wykonano 2026-11-04 na 11 dokumentach, obejmujących 617 721 słów według białych znaków i 793 849 tokenów parsera. Macierz 1000 × 100 zawiera 5304 obserwacje par. Uczono 860 niezerowych profili; 140 rzeczowników pozostało bez przypisania, a 493 miały tylko 1-4 obserwacje.

Wykonano 12 prób. Reguła ustalona przed eksperymentem wybrała `log_l2-10x10-seed11`: 96 zajętych neuronów, błąd kwantyzacji 0.7351, błąd topograficzny 0.0663 i średnia stabilność sąsiedztw dla tej siatki 0.4285. Nie są to miary trafności klasyfikacji semantycznej. W notebooku omówiono trzy obszary mapy, dominację czasowników ogólnych, błędy parsera i brak podstaw do odtworzenia przykładowej grupy napojów.

Notebook wykonano w całości, a wykresy sprawdzono wizualnie. Testy logiki są niezależne od dużego modelu i obejmują relacje składniowe, normalizację, cache, aktualizację SOM, remisy i metryki. Statyczna interpretacja w notebooku opisuje ten zapisany eksperyment; po zmianie danych lub parametrów należy ją opracować ponownie na podstawie nowych wyników.

Zastosowano osobne środowisko Python 3.12 i lokalną gałąź `codex/semantyka`. Duży model jest zablokowaną zależnością zamiast osobnego, nieutrwalonego kroku instalacji. Moduł `experiments.py` skupia wykonywanie prób i regułę wyboru wyniku; wcześniejsze etapy projektu pozostają niezależne.

## Uwagi końcowego przeglądu

Niezależny przegląd nie wykazał błędów blokujących i potwierdził zgodność macierzy, przypisań, metryk oraz opisów obszarów z zapisanymi artefaktami. Poprawiono wyświetlanie pełnych zdań w tabelach notebooka.

Pozostała drobna luka testowa: ręcznie wyliczony przykład sprawdza pojedynczą aktualizację `update_weights`, natomiast pętla `fit_som` jest sprawdzana przez odtwarzalność i weryfikację wyników. Dodatkowy test oczekiwanych końcowych wag całej pętli byłby uzupełnieniem zabezpieczeń przed przyszłą regresją. Nie stwierdzono błędu matematycznego w obecnym uczeniu.

Pełna trafność lingwistyczna parsera i zgodność interpretacji „neurony liniowe” z intencją prowadzącego pozostają poza zakresem technicznego przeglądu. Notebook opisuje obie niepewności.
