# Etap 3 - analiza semantyczna

Notebook `analiza_semantyczna.ipynb` grupuje 1000 włoskich rzeczowników na podstawie ich użyć jako dopełnień 100 czasowników. Sieć Kohonena jest własną implementacją w NumPy. Model językowy spaCy służy do lematyzacji i rozpoznawania zależności składniowych; jego wektory słów nie są wejściem do SOM.

## Przygotowanie

Wymagane są `uv`, Python 3.11-3.13 i lokalny korpus w `../korpus_wloski/raw/`. Sprawdzone środowisko oraz wersje modelu są zapisane w `uv.lock` i wynikach notebooka. Pierwsza instalacja wymaga internetu.

Z katalogu `cwl/semantyka/` wykonaj:

```bash
uv sync --python 3.12 --locked
uv run python -m ipykernel install --user --name cwl-semantyka --display-name "CWL - semantyka (Python 3.12)"
uv run jupyter notebook analiza_semantyczna.ipynb
```

W edytorze notebooków wybierz kernel **CWL - semantyka (Python 3.12)**. Jeżeli edytor pokazuje listę interpreterów zamiast nazw kerneli, wybierz `cwl/semantyka/.venv/bin/python`. Po zmianie kernela uruchom komórki od początku. Rejestrację kernela wykonuje się raz na danym komputerze; po przeniesieniu repozytorium należy ją powtórzyć.

Główne `.venv` repozytorium korzysta z Pythona 3.14 i nie zawiera pakietu `semantyka`. Wybranie go powoduje `ModuleNotFoundError: No module named 'semantyka'`. Ta analiza używa osobnego środowiska Python 3.12, utworzonego przez powyższe `uv sync`. Samo otwarcie pliku notebooka nie przełącza już uruchomionego kernela.

Oficjalny model włoski `it_core_news_lg` jest jawną zależnością projektu, pobieraną przez `uv sync`. Nie jest pobierany podczas importowania modułów. Jego licencję i pochodzenie opisuje sekcja źródeł w notebooku.

## Pełne wykonanie

```bash
uv run jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=3600 analiza_semantyczna.ipynb
uv run pytest -q
uv run ruff check .
```

Pierwsze wykonanie analizuje korpus i zapisuje anotacje w `cache/`. Następne korzystają z cache, o ile nie zmieniły się teksty, model ani konfiguracja przetwarzania. Wyniki eksperymentów i wykresy zapisują się w `outputs/`; oba katalogi są lokalne i ignorowane przez Git. Notebook zawiera zapisane wyniki, więc można go przeglądać bez instalowania zależności. Odtworzenie analizy wymaga surowego korpusu, który nie jest dołączany do repozytorium.

## Parametry i ograniczenia

Parametry znajdują się w `config.yaml`. Ścieżki są rozwiązywane względem tego pliku. Główna analiza wykorzystuje `log1p` zliczeń i normalizację L2, a wariant porównawczy same zliczenia z normalizacją L2. Eksperyment obejmuje siatkę 5 × 10 (50 neuronów) oraz trzy ziarna losowe.

Rzeczowniki z zerowymi wektorami są wykazane osobno i nie uczestniczą w uczeniu. Zero oznacza brak obserwacji, nie zakaz językowy. Rozpoznajemy wyłącznie bezpośrednie relacje `obj`, bez propagowania dopełnień przez koordynację, rekonstrukcji elips i strony biernej. Grupy wymagają interpretacji; sam niski błąd mapy nie dowodzi poprawności semantycznej.

## Filtr słownictwa

Przed rankingiem i liczeniem par sprawdzamy zarówno formę tokenu, jak i lemat. Lemat musi zawierać co najmniej dwie litery alfabetu łacińskiego; zachowujemy akcenty, apostrofy i łączniki. Forma odmieniona może być jednoliterowa, np. `è` dla `essere`. Interpunkcja, liczby, skróty z kropkami oraz zależności `punct` są odrzucane także przy błędnym oznaczeniu `NOUN` lub `VERB`. Raport `outputs/rejected_lexemes.csv` pokazuje wykluczone kandydatury i ich częstości.

Poprawne rzeczowniki `regia` oraz nazwy miesięcy pozostają w słowniku. Filtr nie korzysta z ręcznej listy niechcianych słów i nie rozstrzyga wszystkich błędów językowych parsera. Wyniki poniżej przeliczono po dodaniu filtra; wcześniejsze statystyki i mapa nie opisują już aktualnej wersji analizy.

## Wynik zapisanego eksperymentu

Analizę wykonano 2026-11-06 na 11 dokumentach, obejmujących 617 721 słów według białych znaków i 793 849 tokenów parsera. Macierz 1000 × 100 zawiera 6054 obserwacje par. Wybrano 1000 najczęstszych rzeczowników spośród 1235 kandydatów z co najmniej dwiema obserwacjami VO dla ustalonej listy czasowników. Wszystkie profile uczestniczyły w uczeniu.

Wykonano sześć prób. Wybrana mapa `log_l2-5x10-seed11` ma 50 zajętych neuronów. Błąd kwantyzacji wynosi 0,7836, błąd topograficzny 0,0670, a średnia stabilność sąsiedztw 0,3931. Ocena pełnego składu klastrów wykazała 46 grup mieszanych i cztery jednowyrazowe. Zestawienie znajduje się w `cluster_assessment.csv`, a pełne przypisania w `outputs/clusters.csv`.

Notebook wykonano w całości, a wykresy sprawdzono wizualnie. Testy logiki są niezależne od dużego modelu i obejmują relacje składniowe, normalizację, cache, aktualizację SOM, remisy i metryki. Statyczna interpretacja w notebooku opisuje ten zapisany eksperyment; po zmianie danych lub parametrów należy ją opracować ponownie na podstawie nowych wyników.
