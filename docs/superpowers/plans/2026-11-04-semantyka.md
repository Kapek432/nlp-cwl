# Analiza semantyczna w notebooku - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans for direct execution, or superpowers:subagent-driven-development if the user chooses delegation. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Utworzyć odtwarzalny notebook grupujący włoskie rzeczowniki na podstawie kolokacji z czasownikami za pomocą własnej sieci Kohonena.

**Architecture:** Przetwarzanie surowego korpusu tworzy buforowaną tabelę anotacji językowych. Z niej powstają rankingi słów, macierz kolokacji i reprezentacje wejściowe dla własnego SOM. Notebook prowadzi przez cały eksperyment, a małe moduły pomocnicze udostępniają testowalną logikę.

**Tech Stack:** Python 3.11+, uv, NumPy, pandas, Matplotlib, Jupyter, pytest i ruff. Proponowany parser to spaCy z włoskim modelem `it_core_news_lg`; kompatybilne wersje należy sprawdzić przed instalacją i utrwalić w pliku blokady. Parser jest narzędziem przygotowania danych, a nie implementacją grupowania.

**Spec:** `docs/superpowers/specs/2026-11-04-semantyka-design.md`.

## Global Constraints

- Osobna analiza w `cwl/semantyka/analiza_semantyczna.ipynb`; bez zmian funkcjonalnych kreatora zdań i wcześniejszej analizy statystycznej.
- Własny algorytm Kohonena; bez gotowej biblioteki SOM i bez zastąpienia cech embeddingami.
- Macierz 1000 rzeczowników × 100 czasowników; wiersze zerowe pozostają w raporcie, ale są wyłączone z uczenia.
- Wejście z `cwl/korpus_wloski/raw/`; zachować granice dokumentów i zdań oraz wykluczyć pliki techniczne zaczynające się od `_`.
- Główne cechy: `log1p` i normalizacja L2; punkt odniesienia: zliczenia i normalizacja L2.
- Opisy, komentarze i docstringi po polsku, identyfikatory po angielsku; prose Markdown bez fizycznego zawijania akapitów i z łącznikami ASCII.
- Nowe środowisko Python używa `uv`, `pyproject.toml` i `src/`; konfiguracja eksperymentu w `config.yaml`, odczytywana w `config.py`.
- Nie nadpisywać zmian użytkownika w plikach wymagań. Nie dodawać surowych danych, cache i ciężkich wyników do Git.
- Nie rozszerzać korpusu bez osobnej decyzji użytkownika po analizie pokrycia.

## Review Focus

- Apostrofy, odmiana i powtarzające się identyfikatory tokenów w innych zdaniach: liczenie par musi korzystać z lokalnych identyfikatorów dokumentu i zdania, a lematy nie mogą gubić włoskich znaków.
- Nazwy własne, zaimkowe dopełnienia i koordynacja: nie mogą po cichu rozszerzać definicji rzeczownika ani relacji `obj`.
- Cache po zmianie tekstu, modelu albo reguł ekstrakcji: musi być unieważniony zamiast zwracać stary wynik.
- Zerowe i słabo reprezentowane wektory: nie mogą tworzyć pozornych kategorii semantycznych ani powodować dzielenia przez zero.
- Losowość, remisy i brak etykiet: wyniki muszą być odtwarzalne, a ocenę stabilności należy oddzielić od ręcznej interpretacji znaczeń.

## Pliki i odpowiedzialności

Wszystkie ścieżki poniżej, poza `.gitignore`, są względem `cwl/semantyka/`.

- `pyproject.toml`, `uv.lock`: odtwarzalne środowisko i narzędzia sprawdzające.
- `config.yaml`, `src/semantyka/config.py`: parametry danych, modelu i eksperymentów, walidacja ustawień i rozwiązywanie ścieżek względem katalogu projektu, niezależnie od bieżącego katalogu notebooka.
- `src/semantyka/corpus.py`: manifest wejścia, parser, tabela tokenów, cache i próbki zdań.
- `src/semantyka/features.py`: ekstrakcja par, słownictwo, macierz, normalizacja i pokrycie.
- `src/semantyka/som.py`: własna implementacja SOM i przypisania do neuronów.
- `src/semantyka/evaluation.py`: metryki mapy i stabilność sąsiedztw.
- `src/semantyka/plots.py`: wykresy używane przez notebook.
- `tests/test_corpus.py`, `tests/test_features.py`, `tests/test_som.py`, `tests/test_evaluation.py`: testy istotnej logiki na małych danych, bez pobierania modelu.
- `analiza_semantyczna.ipynb`, `README.md`: analiza z wynikami i instrukcja uruchomienia.
- `cache/`, `outputs/`: lokalne artefakty, ignorowane przez główny `.gitignore`; wykresy do oddania są dostępne także w notebooku.

### Task 1: Przetwarzanie korpusu i odtwarzalny cache

**Files:** Utworzyć środowisko, konfigurację, `corpus.py` i `tests/test_corpus.py`; rozszerzyć główny `.gitignore` tylko o lokalne artefakty semantyki.

**Interfaces:** `load_config(path: Path) -> Config`; `parse_corpus(config: Config) -> pd.DataFrame`. Tabela zawiera `source`, `document_id`, `sentence_id`, `token_id`, `text`, `lemma`, `pos`, `dep`, `head_id`, `sentence_text`. `head_id` jest identyfikatorem tokenu w obrębie danego zdania. `Config` zawiera sekcje `data`, `model`, `features` i `training`; pełna konfiguracja jest serializowalna do metadanych wyników.

- [x] Sprawdzić dostępność `uv`, wersję Pythona, lokalne zasoby i strukturę faktycznych plików raw; nie traktować starego `summary.json` jako aktualnego pomiaru.
- [x] Przed użyciem API sprawdzić bieżącą dokumentację parsera i instalacji modelu przez Context7 CLI: maksymalnie trzy wywołania na zagadnienie. Przy przekroczeniu limitu zgłosić problem zamiast przechodzić bez uprzedzenia na inne źródło. Zapisać wersję i licencję wybranego modelu; brak kompatybilności zgłosić przed zmianą narzędzia.
- [x] Utworzyć środowisko z `uv`, zależności i małą konfigurację. Dodać testy `test_manifest_ignores_technical_files`, `test_cache_key_changes_with_content_model_and_rules` i `test_token_identity_is_local_to_document_and_sentence`. Testy mają wykazać pomijanie `_metadata.txt`, zmianę klucza po zmianie treści bez zmiany nazwy oraz poprawne rozróżnienie identycznych identyfikatorów w dwóch zdaniach. Oddzielić funkcje wyznaczające manifest i klucz cache od kosztownego wywołania parsera.
- [x] Uruchomić `uv run pytest tests/test_corpus.py -q` w katalogu semantyki i potwierdzić, że nowe testy wykrywają brak implementacji.
- [x] Zaimplementować manifest z hashami treści, przetwarzanie porcjami dokumentów i cache z kluczem uwzględniającym dane, model, jego wersję i wersję reguł ekstrakcji. Jawnie sprawdzić obecność lematyzacji, części mowy i zależności. Zgłosić brak lub pusty korpus czytelnym błędem. Nie pobierać modelu automatycznie przy imporcie modułu.
- [x] Uruchomić testy ponownie; następnie sprawdzić kilka lokalnych zdań, w tym włoskie apostrofy i odmianę. Zapisać próbę do lokalnego cache i sprawdzić jego ponowne użycie. Wynik: poprawna tabela anotacji i identyfikowalne wejście.
- [x] Zapisać osobny commit obejmujący wyłącznie pliki tego zadania po sprawdzeniu diffu; nie dodawać plików wymagań użytkownika ani danych.

### Task 2: Kolokacje, rankingi i macierz cech

**Files:** `features.py`, `tests/test_features.py`; uzupełnić konfigurację oraz początkowe sekcje notebooka.

**Interfaces:** `extract_pairs(tokens: pd.DataFrame) -> pd.DataFrame` zwraca kolumny `noun`, `verb`, `source`, `document_id`, `sentence_id`, `sentence_text`; `build_features(tokens: pd.DataFrame, noun_count: int, verb_count: int) -> FeatureData`. `FeatureData` zawiera `nouns: list[str]`, `verbs: list[str]`, `counts: np.ndarray`, `active_mask: np.ndarray`, `noun_frequencies: np.ndarray`, `verb_frequencies: np.ndarray`, `pair_examples: pd.DataFrame`. `transform_counts(counts: np.ndarray, mode: str) -> np.ndarray` obsługuje `log_l2` i `count_l2`; `coverage_report(data: FeatureData) -> pd.DataFrame` zwraca jeden wiersz na rzeczownik z liczbą par, liczbą niezerowych cech i statusem pokrycia.

- [x] Napisać test `test_pairs_require_direct_noun_object`: ręczne anotacje dla „Bevo acqua e guardo il pesce” mają zwracać tylko `bere-acqua` i `guardare-pesce`. Dodać przypadki `PROPN`, zaimka, `conj`, podmiotu oraz dwóch dokumentów z tymi samymi identyfikatorami; nie mogą tworzyć dodatkowych par.
- [x] Dodać `test_rankings_use_lemmas_and_alphabetical_ties`, `test_insufficient_vocabulary_is_explicit` oraz `test_zero_vectors_remain_in_counts_but_are_inactive`. Macierz na małym przykładzie ma odpowiadać ręcznym zliczeniom; obie reprezentacje muszą być skończone, zachowywać zera i mieć normę 1 dla niezerowych wierszy.
- [x] Uruchomić `uv run pytest tests/test_features.py -q`, potwierdzić niepowodzenie, a następnie wdrożyć interfejsy. Przy wyborze czasowników liczyć rzeczownikowe dopełnienia przed ograniczeniem do listy 1000 rzeczowników; ranking rzeczowników liczyć z wszystkich tokenów `NOUN`. Domyślnie `noun_count=1000`, `verb_count=100`; parametry mniejsze służą testom i próbie, nie finalnemu raportowi.
- [x] Uruchomić testy do wyniku PASS. Zbudować w notebooku próbę na maksymalnie dwóch dokumentach z każdego źródła w deterministycznej kolejności. Pokazać do 30 par ze zdaniami i skontrolować je ręcznie; zanotować pomyłki zamiast ukrywać je przez edycję list słów.
- [x] Przetworzyć cały korpus i zbudować docelową macierz. Pokazać faktyczne liczności, pokrycie, udział źródeł oraz rzeczowniki z 0, 1-4 i co najmniej 5 obserwacjami; są to koszyki diagnostyczne, nie progi wykluczania. Jeśli brakuje 1000/100 haseł lub niezerowych wierszy jest mniej niż 2, zatrzymać uczenie. Przy słabym pokryciu przedstawić raport i omówić zakres rozszerzenia danych z użytkownikiem; nie zmieniać definicji ani słownictwa automatycznie.
- [x] Zapisać sprawdzone moduły, testy i sekcje notebooka w osobnym commicie; duże wyniki zachować lokalnie.

### Task 3: Własny algorytm Kohonena

**Files:** `som.py`, `tests/test_som.py`; sekcje matematyczne notebooka.

**Interfaces:** `SOMConfig` zawiera `rows`, `cols`, `epochs`, `learning_rate_start`, `learning_rate_end`, `radius_start`, `radius_end`, `seed`; `fit_som(x: np.ndarray, config: SOMConfig) -> SOMResult`; `assign_bmus(x: np.ndarray, weights: np.ndarray) -> np.ndarray`. Wagi mają kształt `(rows, cols, n_features)`, przypisania `(n_samples, 2)`. `SOMResult` zawiera `weights: np.ndarray` oraz `history: pd.DataFrame` z numerem epoki i błędem kwantyzacji.

- [x] Napisać `test_bmu_matches_nearest_weight`, `test_single_update_matches_hand_calculation`, `test_same_seed_reproduces_weights` oraz `test_invalid_or_empty_input_is_rejected`. Jawnie przetestować wybór pierwszego neuronu w kolejności wierszowej przy remisie oraz odrzucenie NaN, niepoprawnego kształtu i zerowych wierszy wejściowych.
- [x] Uruchomić `uv run pytest tests/test_som.py -q` i potwierdzić niepowodzenie.
- [x] Zaimplementować SOM z euklidesowym BMU, prostokątną siatką bez zawijania i gaussowskim sąsiedztwem w przestrzeni siatki. Inicjalizować wagi losowaniem wierszy wejścia z powtórzeniami przy ustalonym ziarnie. Tasować próbki na każdą epokę, liniowo zmniejszać tempo uczenia oraz promień do dodatnich wartości końcowych. Wartość aktualizacji: `w += learning_rate * neighborhood * (x - w)`.
- [x] Zapisać w konfiguracji propozycję początkową: 50 epok, tempo uczenia od 0.5 do 0.05, promień od połowy większego wymiaru mapy do 1.0. Nie zmieniać parametrów po obejrzeniu wyłącznie atrakcyjnych grup; każdą korektę uzasadnić diagnostyką i zachować historię próby.
- [x] Uruchomić testy do PASS i sprawdzić małe sztuczne dane z dwoma skupieniami. W notebooku wyjaśnić liniową aktualizację prototypów, konkurencyjny wybór neuronu i rolę funkcji sąsiedztwa. Nie przedstawiać całego SOM jako przekształcenia liniowego.
- [x] Zapisać zweryfikowany algorytm, testy i opis w osobnym commicie.

### Task 4: Metryki i porównanie eksperymentów

**Files:** `evaluation.py`, `tests/test_evaluation.py`; sekcje eksperymentalne notebooka i konfiguracja.

**Interfaces:** `quantization_error(x: np.ndarray, weights: np.ndarray) -> float`; `topographic_error(x: np.ndarray, weights: np.ndarray) -> float`; `prototype_neighbors(x: np.ndarray, weights: np.ndarray, k: int) -> np.ndarray`; `neighbor_stability(neighbors_a: np.ndarray, neighbors_b: np.ndarray) -> float`. Indeksy sąsiedztw odnoszą się do identycznej kolejności aktywnych rzeczowników; `k=min(10, n_active-1)`. `prototype_neighbors` wybiera inne rzeczowniki według odległości między przypisanymi prototypami, rozstrzygając remisy odległością wejściową i indeksem. Stabilność to średni Jaccard zbiorów sąsiadów, bez zależności od numeracji neuronów.

- [x] Napisać testy `test_quantization_error_matches_manual_mean`, `test_topographic_error_uses_four_neighbors_without_wrap`, `test_neighbor_stability_is_one_for_identical_sets` i `test_stability_is_invariant_to_map_rotation`. Sprawdzić też `k` przy dwóch próbkach i wykluczenie samego rzeczownika z sąsiadów.
- [x] Uruchomić `uv run pytest tests/test_evaluation.py -q`, potwierdzić niepowodzenie i wdrożyć interfejsy. Błąd topograficzny oznacza udział próbek, dla których dwa najbliższe neurony nie mają wspólnej krawędzi; remisy są deterministyczne.
- [x] Uruchomić testy do PASS. Wykonać 12 konfiguracji: dwie reprezentacje × siatki 8 × 8 i 10 × 10 × ziarna 11, 23 i 47. Zmierzyć czas, błędy, liczbę zajętych neuronów i stabilność w obrębie każdej pary reprezentacja/siatka.
- [x] Porównać średnie i zakresy po trzech ziarnach bez udawania precyzyjnej oceny niepewności. Nie porównywać bezwzględnych błędów kwantyzacji między różnymi reprezentacjami jako jednego rankingu. Dla głównej reprezentacji wybrać siatkę o mniejszym średnim błędzie topograficznym; przy remisie o większej stabilności, a następnie mniejszą. Pokazać uruchomienie z medianowym błędem topograficznym wybranej siatki, z remisem po błędzie kwantyzacji i ziarnie. Reprezentację bazową prezentować jako porównanie, a nie zmieniać metody tylko pod estetykę mapy.
- [x] Zapisać metadane wszystkich prób, wyniki numeryczne i wagi lokalnie; moduły i notebook zapisać w osobnym commicie.

### Task 5: Czytelne wyniki i interpretacja językowa

**Files:** `plots.py`, `analiza_semantyczna.ipynb`.

**Interfaces:** `plot_u_matrix(weights: np.ndarray) -> Figure`; `plot_occupancy(assignments: np.ndarray, shape: tuple[int, int]) -> Figure`; `plot_training_history(history: pd.DataFrame) -> Figure`. U-matrix przedstawia średnią odległość do istniejących sąsiadów współdzielących krawędź, bez zawijania brzegów.

- [x] Dodać rozdziały notebooka: cel, dane, kontrola par, słownictwo, macierz, pokrycie, wzory SOM, eksperymenty, wizualizacje, interpretacja i ograniczenia. Wyjaśnić różnicę między neuronem, obszarem mapy i interpretowaną kategorią znaczeniową.
- [x] Utworzyć wykresy pokrycia, historii uczenia, U-matrix i obsadzenia mapy. Ograniczyć podpisy słów na mapie do reprezentantów; pełną listę rzeczowników z przypisaniem pokazać w osobnej tabeli wynikowej. Wierszom zerowym przypisać jawny status bez współrzędnych neuronu.
- [x] Wybrać i omówić co najmniej trzy obszary mapy: przykłady spójne, mieszane i słabo poparte danymi, jeśli występują. Dla każdego pokazać słowa, profil czasowników i zdania źródłowe. Jeśli oczekiwana grupa napojów nie powstaje lub słów brakuje w top 1000, opisać ten wynik bez ręcznego dodawania haseł.
- [x] Opisać wieloznaczność lematów, błędy parsera, brak obserwacji, różnice źródeł oraz ograniczenia ekstrakcji `obj`. Nie interpretować zera jako dowodu, że dane połączenie jest niepoprawne.
- [x] Obejrzeć wykresy i tabele w wykonanym notebooku: brak uciętych etykiet, czytelna skala i podpisy, brak pustych figur. Nie dodawać osobnych testów odtwarzających kod rysujący.
- [x] Zapisać sprawdzoną prezentację i interpretację w osobnym commicie.

### Task 6: Pełne wykonanie i przekazanie

**Files:** `README.md`, notebook z wynikami; w razie konieczności korekty plików z wcześniejszych zadań.

- [x] Udokumentować instalację przez `uv sync`, jawnie zablokowaną instalację kompatybilnego modelu jako zależności projektu, uruchomienie Jupyter i ponowne wykonanie eksperymentów z cache. Wskazać lokalizację korpusu, wymagane pliki i zasady odtwarzania wyników.
- [x] Uruchomić w `cwl/semantyka/`: `uv run pytest -q` i `uv run ruff check .`; oba mają zakończyć się poprawnie. Sprawdzić parser na lokalnych zdaniach także w integracji, ponieważ testy ręcznych anotacji nie oceniają jego jakości.
- [x] Wykonać od początku do końca: `uv run jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=3600 analiza_semantyczna.ipynb`. Czasochłonne uruchomienie obserwować asynchronicznie i przekazywać użytkownikowi informacje o istotnym postępie. Notebook ma wykonać się bez błędów i bez zależności od poprzedniej kolejności komórek.
- [x] Sprawdzić wynikowy notebook: faktyczna macierz 1000 × 100, pełny raport wyłączeń, 12 prób albo jawne wyjaśnienie blokady danych, konfiguracja i wersje, zapisane wykresy, interpretacja poparta przykładami. Drugie wykonanie powinno użyć poprawnego cache anotacji; logika unieważniania cache jest sprawdzona w zadaniu 1.
- [x] Sprawdzić końcowy diff pod kątem zmian poza zakresem, surowych danych, cache i nadmiernych wydruków. Odrębnie odnotować ograniczenia interpretacji wymogu „tylko neurony liniowe”.
- [x] Zapisać końcowy commit wyłącznie po pomyślnej weryfikacji. Przekazać użytkownikowi notebook i krótką instrukcję; oddzielić ukończoną implementację od ewentualnej blokady pełnego eksperymentu.

## Stan planu

Zrealizowano sześć zadań bezpośrednio w tej rozmowie na gałęzi `codex/semantyka`. Notebook wykonano w całości na istniejącym korpusie z modelem `it_core_news_lg` 3.8.0; powstała macierz 1000 × 100, wykonano 12 prób. Użytkownik potwierdził pozostanie przy obecnym korpusie i jawne raportowanie ograniczeń. Wyniki i instrukcję odtworzenia opisuje `cwl/semantyka/README.md`.
