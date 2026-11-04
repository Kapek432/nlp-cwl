# Etap 3 - analiza semantyczna rzeczowników włoskich

Status: zakres zaakceptowany przez użytkownika 2026-11-04. Szczegóły wykonawcze opisuje plan `docs/superpowers/plans/2026-11-04-semantyka.md`.

## Cel i ustalenia

Celem jest grupowanie rzeczowników włoskich na podstawie ich relacji z czasownikami przechodnimi przy użyciu samodzielnie zaimplementowanej sieci Kohonena. Użytkownik wybrał osobną analizę w notebooku i potwierdził możliwość własnej implementacji sieci. Źródłem wymagań jest `cwl/wymagania-sematyczna.md`.

Wymagane słownictwo obejmuje 1000 najczęstszych rzeczowników i co najmniej 100 najczęstszych czasowników przechodnich. Wybór dokładnie 100 czasowników oraz szczegóły metody poniżej są propozycją autora projektu, a nie dodatkowymi wymaganiami prowadzącego.

## Rozważone podejścia

- Współwystępowanie w oknie słów: prostsze przetwarzanie, ale nie rozróżnia podmiotu i dopełnienia oraz może łączyć niepowiązane słowa.
- Relacja składniowa czasownik-dopełnienie: proponowany wariant główny, zgodny z przykładami typu „jeść rybę”; wymaga parsera języka włoskiego i kontroli jego pomyłek.

Propozycja do zatwierdzenia: wariant drugi. Gotowy model językowy służy wyłącznie do analizy językowej; grupowanie przeprowadza nasza sieć Kohonena. Nie zastępujemy wymaganej reprezentacji gotowymi embeddingami.

## Dane i dobór słownictwa

Korzystamy z lokalnego `cwl/korpus_wloski/raw/`, z pominięciem plików technicznych. Nie używamy list tokenów z `clean/` jako wejścia parsera, ponieważ nie zachowują interpunkcji i granic zdań. Przetwarzanie zachowuje granice dokumentów i zdań. Na początku raportujemy faktyczny rozmiar przetworzonego korpusu oraz jego źródła.

Rozpoznajemy części mowy, lematy i zależności składniowe. Wybieramy 1000 najczęstszych lematów oznaczonych jako rzeczowniki pospolite, bez nazw własnych, według częstości w całym analizowanym korpusie. Czasowniki kandydują do listy, gdy występują jako czasowniki leksykalne z rzeczownikowym dopełnieniem bliższym; ranking 100 czasowników opieramy na liczbie takich użyć w całym korpusie, przed ograniczeniem do wybranych 1000 rzeczowników. Jest to operacyjna definicja użycia przechodniego, nie pełny słownik walencyjny. Remisy rozstrzygamy alfabetycznie.

W pierwszej wersji liczymy bezpośrednie zależności `obj` między czasownikiem i rzeczownikiem. Nie rekonstruujemy dopełnień domyślnych, nie propagujemy automatycznie relacji przez koordynację i nie dodajemy strony biernej. Ograniczenia opisujemy w notebooku. Zachowujemy przykładowe zdania dla par oraz dane źródłowe umożliwiające sprawdzenie ekstrakcji.

## Macierz i kontrola wykonalności

Macierz zliczeń ma 1000 wierszy rzeczowników i 100 kolumn czasowników. Komórka zawiera liczbę rozpoznanych użyć danego rzeczownika jako dopełnienia danego czasownika. Zero oznacza brak obserwacji w korpusie, nie niemożliwość językową połączenia.

Najpierw wykonujemy próbę na części dokumentów ze wszystkich dostępnych źródeł i ręcznie oglądamy przykłady trafień oraz pomyłek. Następnie wyznaczamy docelowe rankingi na całym korpusie i raportujemy pokrycie macierzy: odsetek zer, liczbę obserwacji i niezerowych cech na rzeczownik, liczbę wierszy zerowych oraz udział poszczególnych źródeł. Jeśli korpus ma mniej niż 1000 różnych rzeczowników lub 100 różnych czasowników spełniających definicję, raportujemy niespełniony warunek i potrzebę rozszerzenia danych.

Zachowujemy wszystkie 1000 rzeczowników w macierzy i raporcie. Wiersze zerowe wyłączamy z uczenia i oznaczamy jako pozbawione danych, bez przypisywania im grup. Słabo reprezentowane wiersze pozostają w analizie, ale są jawnie oznaczone. Duża liczba takich wierszy jest powodem do omówienia rozszerzenia korpusu; nie zastępujemy ich po cichu innymi rzeczownikami ani inną definicją kolokacji.

Proponowana reprezentacja główna to `log1p` zliczeń i normalizacja L2 każdego niezerowego wiersza. Jako punkt odniesienia używamy zliczeń normalizowanych L2 bez logarytmu. Nie wybieramy przekształcenia wyłącznie na podstawie atrakcyjności mapy.

## Własna sieć Kohonena

Proponujemy implementację obliczeń w NumPy, z jawną inicjalizacją wag, wyborem neuronu zwycięskiego według odległości euklidesowej oraz aktualizacją wag zwycięzcy i sąsiedztwa. Współczynnik uczenia i promień sąsiedztwa maleją w trakcie uczenia. Nie stosujemy dodatkowych warstw z nieliniowymi aktywacjami; interpretację notatki „tylko neurony liniowe” opisujemy wprost jako założenie projektu. Funkcja sąsiedztwa steruje uczeniem, nie jest aktywacją neuronu.

Notebook przedstawia wzory, kolejność obliczeń, parametry i historię uczenia. Proponowany mały eksperyment obejmuje siatki 8 × 8 i 10 × 10 oraz trzy ustalone ziarna losowe dla obu reprezentacji. Pozostałe parametry ustala wykonawca i zapisuje przed porównaniem wyników. Neurony są prototypami; ich liczba nie oznacza ustalonej liczby kategorii semantycznych.

## Ocena i prezentacja

Raportujemy błąd kwantyzacji i błąd topograficzny z jawną definicją sąsiedztwa siatki, obsadzenie neuronów oraz stabilność sąsiedztw rzeczowników między ziarnami. Wybór wyniku uwzględnia te diagnostyki; jakości semantycznej nie utożsamiamy z samym błędem geometrycznym. Sposób podsumowania stabilności i szczegóły prezentacji pozostawiamy wykonawcy.

Pokazujemy mapę odległości między sąsiednimi prototypami, obsadzenie siatki, przykładowe sąsiedztwa słów oraz czasowniki charakteryzujące wybrane obszary. Unikamy umieszczania 1000 etykiet na jednym nieczytelnym wykresie. Analizujemy przykłady spodziewanych podobieństw, jeśli występują w wybranym słownictwie, oraz przykłady nieudane. Nazwy typu „napoje” są interpretacją po uczeniu, a nie etykietami treningowymi. Nie obiecujemy uzyskania czystych kategorii znaczeniowych.

## Organizacja i odtwarzalność

Proponowany plik to `cwl/semantyka/analiza_semantyczna.ipynb`. Notebook zawiera cały przebieg analizy i polskie wyjaśnienia, komentarze oraz docstringi; identyfikatory kodu pozostają angielskie. Niewielkie moduły pomocnicze mogą zawierać parserowe przetwarzanie danych i algorytm SOM, aby umożliwić sensowne testy. Notebook jawnie pokazuje ich użycie i objaśnia algorytm.

Zapisujemy konfigurację, wersję modelu językowego, identyfikację plików wejściowych, listy słów, macierz zliczeń, wyniki uczenia i ziarna losowe. Analizę językową buforujemy, aby zmiana parametrów SOM nie wymagała ponownego parsowania korpusu. Nie zapisujemy cache do repozytorium. Wybór parsera i jego aktualnej wersji, organizację zależności oraz szczegóły cache pozostawiamy wykonawcy, po sprawdzeniu dokumentacji i lokalnego środowiska. Dla nowego środowiska Python stosujemy lokalne zasady `uv` i `pyproject.toml`.

## Kryteria ukończenia i zakres

Notebook ma dać się wykonać od początku do końca w opisanym środowisku, pokazywać pochodzenie reprezentacji i wyników oraz jawnie rozliczać wymagane 1000 rzeczowników i 100 czasowników. Weryfikujemy kluczowe obliczenia SOM i budowę macierzy na małych przykładach, a pełną analizę wykonujemy na lokalnym korpusie przed zgłoszeniem ukończenia.

Poza zakresem są integracja z kreatorem zdań, nowy interfejs, nadzorowana klasyfikacja, gotowe embeddingi i automatyczne uznawanie zdania za sensowne lub bezsensowne. Rozszerzenie korpusu wymaga osobnej decyzji po raporcie pokrycia.
