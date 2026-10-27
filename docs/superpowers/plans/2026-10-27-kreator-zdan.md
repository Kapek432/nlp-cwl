# Kreator zdań włoskich - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Zbudować działający w przeglądarce edukacyjny kreator prostych zdań włoskich z polskim interfejsem, objaśnieniami i słownikiem co najmniej 300 haseł.

**Architecture:** React przechowuje wybory użytkownika, a niezależne funkcje TypeScript obliczają frazy, zdanie i objaśnienia. Lokalne pliki JSON dostarczają zweryfikowane formy; aplikacja nie wymaga serwera ani usług zewnętrznych.

**Tech Stack:** React, TypeScript, Vite, CSS; Vitest do testów reguł i stanu, React Testing Library do przepływów interfejsu, przeglądarka do oględzin. Są to proponowane narzędzia wykonawcze; wersje i konfigurację należy potwierdzić aktualną dokumentacją przez Context7 przed instalacją.

**Spec:** `docs/superpowers/specs/2026-10-27-kreator-zdan-design.md`.

**Dokumentacja sprawdzona przez Context7:** Oficjalny [szablon React/TypeScript](https://github.com/vitejs/vite/blob/main/packages/create-vite/template-react-ts/package.json) stosuje React 19 oraz polecenie budowania `tsc -b && vite build`. [Przewodnik wdrożenia statycznego](https://github.com/vitejs/vite/blob/main/docs/guide/static-deploy.md) rozróżnia budowanie i lokalny podgląd; `vite preview` nie jest serwerem produkcyjnym. Dla nieznanej ścieżki hostingu przyjąć `base: './'` zgodnie z [dokumentacją ścieżek bazowych](https://github.com/vitejs/vite/blob/main/docs/guide/build.md). Dostępna lokalnie wersja Node: 25.8.1; wymagania konkretnie instalowanych wersji nadal sprawdzić przy instalacji.

## Global Constraints

- Aplikacja w `cwl/kreator-zdan/`; nie zmieniać korpusu, notebooka ani jego skryptów.
- Co najmniej 100 różnych haseł rzeczownikowych, 100 czasownikowych i 100 przymiotnikowych; formy odmienione nie zwiększają liczby haseł.
- Czasy docelowe: presente, imperfetto i futuro semplice.
- Zdania oznajmujące, twierdzące, w stronie czynnej; konstrukcje SVO i SV.
- Rodzajnik nieokreślony wyłącznie w liczbie pojedynczej; liczba mnoga używa rodzajnika określonego.
- Jasne neutralne tło; podmiot niebieski, czasownik pomarańczowy, dopełnienie zielone; znaczenie kolorów również opisane tekstem.
- Podgląd po prawej na komputerze i nad kreatorem na telefonie; interfejs polski, słowa włoskie z polskimi tłumaczeniami.
- Brak serwera, kont i automatycznego tłumaczenia całych zdań. Publikacja jest osobną czynnością.
- Każdy akapit Markdown pozostaje w jednej fizycznej linii.

## Review Focus

- Zmiana liczby na mnogą przy wybranym rodzajniku nieokreślonym przełącza rodzajnik na określony i wyjaśnia ograniczenie; test zadania 2.
- Zmiana konstrukcji SVO na SV usuwa poprzednie dopełnienie również po ponownym przejściu do SVO; test zadania 2.
- Puste wyszukiwanie, brak wyników oraz tekst z polskimi znakami nie kasują istniejącego wyboru ani nie tworzą błędnego zdania; test zadania 3.
- Zmiana formy wyrazu na początku zdania nie gubi akcentu ani apostrofu rodzajnika; test zadania 1.
- Klawiatura i ekran o szerokości 360 px umożliwiają ukończenie kreatora bez poziomego przewijania; kontrola zadania 4.

## Pliki i wspólne interfejsy

Wszystkie dalsze ścieżki są względem `cwl/kreator-zdan/`.

- `package.json`, plik blokady zależności, konfiguracja TypeScript i Vite, `index.html`, `src/main.tsx`: uruchomienie i budowanie aplikacji.
- `src/domain/types.ts`: `Person = 1 | 2 | 3`, `Number = 'sg' | 'pl'`, `Gender = 'm' | 'f'`, `Tense = 'presente' | 'imperfetto' | 'futuro'`, `ArticleKind = 'definite' | 'indefinite'`, `Construction = 'sv' | 'svo'`; typy słownika, wyborów i wyniku.
- `src/data/{nouns,adjectives,verbs,examples}.json`: jawne formy, tłumaczenia, identyfikatory, konstrukcje i źródła; `src/data/lexicon.ts` udostępnia typowany `lexicon`.
- `src/domain/grammar.ts`: `realizePhrase(choice: PhraseChoice, lexicon: Lexicon): PhraseResult | null`, `buildSentence(state: BuilderState, lexicon: Lexicon): SentenceResult`; wynik zawiera segmenty, flagę kompletności, brakujące elementy i objaśnienia.
- `src/domain/validation.ts`: `validateLexicon(lexicon: Lexicon): string[]`; pusty wynik oznacza poprawny słownik.
- `src/state/builder.ts`: `initialState`, `builderReducer(state: BuilderState, action: BuilderAction): BuilderState`; akcje wyboru podmiotu, zaimka, frazy, czasownika, konstrukcji, czasu, resetu i załadowania przykładu.
- `src/components/{WordPicker,PhraseEditor,SubjectEditor,VerbEditor,TensePicker,SentencePreview}.tsx`: kontrolowane pola i podgląd; komponenty otrzymują wybory i funkcje zmiany, bez własnej odmiany słów.
- `src/App.tsx`, `src/styles.css`: kompozycja i responsywny wygląd.
- `src/domain/{grammar,validation}.test.ts`, `src/state/builder.test.ts`, `src/App.test.tsx`: testy logiki i przepływów.
- `README.md`, `docs/zrodla-jezykowe.md`, `docs/przewodnik.md`, `docs/screenshots/`: instrukcje, źródła i materiał do sprawozdania.

### Task 1: Słownik i silnik gramatyczny

**Files:** Konfiguracja aplikacji, typy, dane, `grammar.ts`, `validation.ts`, testy domeny oraz `docs/zrodla-jezykowe.md`.

**Interfaces:** Produkuje `lexicon`, `realizePhrase`, `buildSentence`, `validateLexicon` i typy używane we wszystkich kolejnych zadaniach. `PhraseChoice` zawiera identyfikatory rzeczownika i opcjonalnego przymiotnika, liczbę i rodzaj rodzajnika. `SentenceResult` zawiera segmenty `subject`, `verb`, `object`, `complete: boolean`, `missing: string[]`, `explanations: string[]` i tekst z kropką wyłącznie przy kompletnym zdaniu.

- [x] Sprawdzić dokumentację narzędzi przez Context7, dostępny Node i menedżer pakietów; utworzyć minimalną konfigurację React/TypeScript/Vite z poleceniami `dev`, `test`, `build`, `preview` i lokalnym ignorowaniem `node_modules`, `dist` oraz plików tymczasowych. Nie wykonywać przypadkowego podniesienia zależności istniejącego projektu Python.
- [x] Napisać testy domeny przed implementacją: oczekiwać `Le ragazze piccole mangiano una mela.`, `Noi dormiamo.`, poprawnych rodzajników dla `amico`, `amica`, `studente`, `zaino` i `libro`, uzgodnienia przymiotników cztero- i dwuformowych oraz niekompletnego wyniku bez czasownika lub wymaganego dopełnienia. Dodać przypadek początku zdania z elizją `L’amica` z konsekwentnie wybranym znakiem apostrofu w danych i wyniku.
- [x] Uruchomić testy i potwierdzić ich niepowodzenie z powodu braku implementacji, następnie wdrożyć sygnatury z interfejsu na niewielkim słowniku zawierającym wszystkie przypadki testowe.
- [x] Zweryfikować reguły rodzajników, zgodności i odmiany na wiarygodnych źródłach włoskiej gramatyki; zapisać konkretne adresy i zakres użycia w `docs/zrodla-jezykowe.md`. Dla danych zewnętrznych odnotować licencję przed wykorzystaniem. Nie oznaczać hasła jako zweryfikowanego na podstawie samego odnośnika do strony głównej słownika.
- [x] Rozszerzyć JSON do minimum 100 haseł każdej kategorii. Czasowniki mają jawne sześć form dla trzech czasów, a konstrukcje nie wymagają nieobsługiwanych dopełnień. Każde hasło wskazuje źródło pozwalające skontrolować jego formy lub zastosowany wzorzec z wyjątkami.
- [x] Dodać testy kompletności, unikalności identyfikatorów, wszystkich sześciu form w trzech czasach i poprawnego rozpoznania osób. Przypadki nieregularne porównać z niezależnymi oczekiwaniami, np. `vado`, `andavo`, `andrò`, `faccio`, `facevo`, `farò`, jeśli dane hasła wchodzą do słownika.
- [x] Uruchomić `npm test -- --run` i `npm run build`; oczekiwać przejścia testów i poprawnej kompilacji. Zapisać samodzielny commit z silnikiem i słownikiem po kontroli zmian.

### Task 2: Stan kreatora i przykłady

**Files:** `src/state/builder.ts`, `src/state/builder.test.ts`, `src/data/examples.json`.

**Interfaces:** Konsumuje typy i `lexicon` zadania 1. Produkuje `initialState`, `builderReducer` oraz przykłady reprezentowane tym samym `BuilderState` co ręczne wybory. `BuilderState` rozróżnia podmiot zaimkowy i rzeczownikowy, przechowuje `verbId`, `construction`, `tense` i opcjonalną frazę dopełnienia.

- [x] Napisać testy: przejście z rzeczownika na zaimek czyści poprzednie pola; SV usuwa dopełnienie i ponowne SVO go nie przywraca; liczba mnoga normalizuje rodzajnik do określonego; zmiana czasownika wybiera obsługiwaną konstrukcję; reset daje pusty stan z presente; załadowany przykład daje kompletne zdanie zgodne z zapisanym oczekiwaniem.
- [x] Uruchomić testy i potwierdzić niepowodzenie przed wdrożeniem reduktora.
- [x] Wdrożyć reduktor jako czystą funkcję i co najmniej osiem sprawdzonych przykładów obejmujących SV, SVO, zaimki, rzeczowniki, przymiotniki, oba rodzaje i wszystkie czasy. Losowanie wybiera kompletny przykład, zamiast dobierać przypadkowe słowa niezależnie.
- [x] Uruchomić `npm test -- --run`; oczekiwać przejścia testów domeny i stanu. Zapisać commit ze stanem i przykładami.

### Task 3: Interfejs React

**Files:** Komponenty z mapy plików, `src/App.tsx`, `src/styles.css`, `src/App.test.tsx`.

**Interfaces:** Konsumuje reduktor i wyniki `buildSentence`. `WordPicker` przyjmuje etykietę, listę `{ id, lemma, translation }`, wybrane `id | null` i funkcję `onChange(id)`. `PhraseEditor` przyjmuje `PhraseChoice` i funkcję zmiany. Podgląd otrzymuje wyłącznie `SentenceResult`, a nie własną kopię wyborów.

- [x] Napisać testy przepływu od pustej aplikacji do kompletnego SVO i SV; sprawdzić zmianę czasu, reset i losowanie. Dodać wyszukiwanie po `dziewczynka` i `ragazza`, pusty wynik wyszukiwania oraz zachowanie wybranego hasła po zmianie filtra. Oczekiwać widocznego komunikatu braku wyników i braku utraty istniejącego wyboru.
- [x] Uruchomić testy i potwierdzić niepowodzenie bez interfejsu.
- [x] Zbudować formularz z sekcjami „Kto?”, „Co robi?”, „Kiedy?”, „Kogo/co?”, tabelą zaimków 3 × 2, wyborem lui/lei i wyszukiwaniem polsko-włoskim. Użyć dostępnych pól i przycisków; wyszukiwarka może filtrować natywną listę wyboru, bez tworzenia niestandardowego menu wymagającego dodatkowej obsługi klawiatury.
- [x] Zbudować podgląd fragmentów, brakujące elementy, przycisk „Wyjaśnij formy”, reset i losowanie. Wyjaśnienia pochodzą z silnika. Wyświetlać ograniczenie rodzaju rodzajnika w liczbie mnogiej i zakres ćwiczenia składniowego. Ustawić język włoski dla zdań oraz polski dla interfejsu.
- [x] Dodać CSS: dwie kolumny na szerokim ekranie, podgląd nad formularzem na wąskim; stonowane kolory, tekstowe etykiety ról, fokus klawiatury, zawijanie długich słów i ograniczenie animacji. Informację o gotowym zdaniu ogłaszać po zmianie wyborów, bez ogłaszania każdego znaku filtra.
- [x] Uruchomić `npm test -- --run` i `npm run build`; oczekiwać przejścia. Zapisać commit z interfejsem.

### Task 4: Odbiór w przeglądarce i instrukcja

**Files:** `README.md`, `docs/przewodnik.md`, `docs/zrodla-jezykowe.md`, `docs/screenshots/`; poprawki aplikacji wynikające z kontroli.

**Interfaces:** Konsumuje gotową aplikację i polecenia uruchomienia. Produkuje instrukcję odtwarzalnego uruchomienia, przewodnik i zrzuty rzeczywistych widoków.

- [x] Uruchomić lokalny podgląd i przejść kreator w przeglądarce dla SVO i SV. Sprawdzić kompletność, zmiany podmiotu, czasów i konstrukcji, brak wyników wyszukiwania, wyjaśnienia, losowanie i reset; porównać otrzymane zdania z oczekiwaniami.
- [ ] Sprawdzić szerokości 360 px i 1440 px oraz powiększenie tekstu. Potwierdzić brak poziomego przewijania strony, czytelność zdania, dostępność wszystkich pól i odpowiednią kolejność podglądu.
- [x] Ukończyć kreator samą klawiaturą; potwierdzić widoczny fokus, etykiety, obsługę wyszukiwania i dostęp do objaśnień. Naprawy logiki zabezpieczyć testem regresji.
- [x] Zapisać zrzuty rzeczywistego ekranu komputerowego i mobilnego oraz rozwiniętych objaśnień. Opisać w przewodniku wybór podmiotu, odmianę, konstrukcje, trzy czasy i ograniczenia. README zawiera sprawdzone polecenia instalacji, testów, budowania i podglądu oraz informację, że publikacja wymaga osobnego kroku.
- [x] Wykonać końcowe `npm test -- --run`, `npm run build`, `git diff --check` i kontrolę liczebności słownika. Przejrzeć źródła i wyjątki językowe; udokumentować ewentualne nierozstrzygnięte kwestie zamiast deklarować niezweryfikowaną poprawność.
- [x] Przeprowadzić końcowy przegląd zgodności z projektem, naprawić istotne uwagi i zapisać commit. Raport końcowy zawiera wynik testów, miejsce aplikacji, sposób uruchomienia i rzeczywiste ograniczenia.

## Sposób wykonania

Rekomendacja: wykonanie bezpośrednio w bieżącej rozmowie, z jedną niezależną kontrolą na końcu. Zadania ściśle korzystają ze wspólnych typów i reguł, więc stałe przekazywanie implementacji między agentami nie daje tutaj wyraźnej korzyści. Przed rozpoczęciem wykonania wybrać właściwy skill realizacji i spełnić jego wymagania dotyczące izolacji pracy oraz weryfikacji.

## Stan wykonania

Wdrożenie, dane 110 + 110 + 110, 47 testów, kompilacja, dokumentacja i niezależny przegląd zostały zakończone. Potwierdzono układy 360 i 1440 px. W kroku dotyczącym szerokości i powiększenia pozostaje niewykonany wyłącznie dodatkowy test tekstu 200%: narzędzie przeglądarkowe zablokowało tę czynność z powodu limitu i kontroli uprawnień. Szczegóły oraz ograniczenia odbioru są w `cwl/kreator-zdan/docs/weryfikacja.md`.
