# Frase - kreator zdań włoskich

Edukacyjna aplikacja React + TypeScript do budowania prostych i wybranych złożonych zdań włoskich. Działa w przeglądarce bez serwera aplikacyjnego i bez kont użytkowników. Stan ćwiczenia jest przechowywany w pamięci bieżącej strony.

## Uruchomienie

Wymagane są Node.js co najmniej 22.12 i npm. Podczas wdrożenia sprawdzono Node 25.8.1. Pierwsza instalacja wymaga dostępu do rejestru npm.

```bash
cd cwl/kreator-zdan
npm ci
npm run dev
```

Otwórz lokalny adres wyświetlony w terminalu, domyślnie `http://127.0.0.1:5173/`. Jeśli port jest zajęty, Vite wybierze kolejny. Po uruchomieniu przeglądarka nie potrzebuje zewnętrznych usług do układania zdań. Nie jest to instalowalna aplikacja offline: pierwszy odczyt strony nadal wymaga dostępu do serwera udostępniającego jej pliki.

## Dostępne funkcje

- 110 haseł rzeczownikowych, 114 czasownikowych i 110 przymiotnikowych, z polskimi tłumaczeniami.
- Podmiot jako zaimek osobowy lub rzeczownik z opcjonalnym przymiotnikiem; tabela zaimków według osoby i liczby.
- Konstrukcje SVO z dopełnieniem bliższym oraz SV bez niego. Dla niektórych czasowników można wybrać konstrukcję.
- Osiem czasów indicativo (presente, imperfetto, passato prossimo, passato remoto, trapassato prossimo, trapassato remoto, futuro semplice, futuro anteriore), cztery congiuntivo, dwa condizionale oraz imperativo. Tabele osobowe są jawne, a czasy złożone powstają z odpowiedniego czasownika posiłkowego i imiesłowu.
- Pytanie i przeczenie, strona czynna oraz bierna z essere, uzgodnienie rodzaju i liczby imiesłowu. Rozkaz pomija podmiot zaimkowy i stosuje odpowiednią pozycję klityki.
- Cztery hasła zwrotne (lavarsi, vestirsi, alzarsi, svegliarsi), zaimki dopełnienia mi, ti, lo, la, ci, vi, li, le oraz wybór rodzaju podmiotu zaimkowego.
- Tryb zdania złożonego: dwa niezależnie edytowane zdania w presente, łączone przez e, ma lub perché, ze wspólnym podglądem i objaśnieniem relacji.
- Rodzajniki określone i nieokreślone, liczba pojedyncza i mnoga, uzgodnienie przymiotników, dopuszczone użycia przymiotnika przed rzeczownikiem oraz określenia mio i questo.
- Podgląd aktualizowany po każdym wyborze, wyjaśnienia form, wyszukiwanie polsko-włoskie, losowanie dziesięciu sprawdzonych przykładów i reset.
- Responsywny układ, etykiety pól i obsługa klawiaturą.

## Testy i kompilacja

```bash
npm test -- --run
npm run build
npm run preview
```

`npm test` bez dodatkowych argumentów uruchamia tryb obserwowania zmian. Kompilacja wykonuje kontrolę TypeScript, a następnie zapisuje stronę w `dist/`. `npm run preview` służy do lokalnego sprawdzenia tej kompilacji, nie jako produkcyjny serwer. Aplikację można umieścić na hostingu stron statycznych, udostępniając zawartość `dist/`; względna ścieżka `base: './'` pozwala umieścić ją także w podkatalogu. W ramach tego wdrożenia nie opublikowano strony publicznie.

## Dokumentacja

- [Przewodnik użytkownika ze zrzutami](docs/przewodnik.md).
- [Źródła językowe, licencje i zakres weryfikacji](docs/zrodla-jezykowe.md).
- [Raport sprawdzenia aplikacji](docs/weryfikacja.md).

![Kreator zdań na komputerze](docs/screenshots/desktop.png)

## Organizacja

`src/data/` zawiera słownik, przykłady i pochodzenie danych; `src/domain/` odpowiada za tworzenie fraz i zdań oraz walidację; `src/state/` za zmiany wyborów; `src/components/` za pola kreatora i podgląd. Reguły nie są powielone w komponentach interfejsu. Istniejący projekt analizy korpusu znajduje się niezależnie w `../korpus_wloski/`.

## Odtworzenie danych

JSON dołączony do aplikacji wystarcza do jej uruchomienia. Opcjonalne odtworzenie tabel wymaga Python 3 oraz plików `ita` ze zbioru [UniMorph Italian](https://github.com/unimorph/ita) i `morph-it_048.txt` ze zbioru [Morph-it!](https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it). Wykonaj `python3 scripts/build-lexicon.py /sciezka/do/ita /sciezka/do/morph-it_048.txt`. Wersje plików identyfikują SHA-256 w `src/data/provenance.json`. Skrypt sprawdza jednoznaczność każdej wymaganej komórki odmiany i przerywa przy braku lub nieznanej alternatywie. Rozróżnia znaczniki czasu i aspektu. Pliki źródłowe są potrzebne wyłącznie do przebudowania danych.

## Ograniczenia

Obsługiwane są osobowe czasy i tryby w określonych schematach zdaniowych. Samodzielne congiuntivo presente używa che, imperfetto i trapassato używają magari, a congiuntivo passato automatycznie przyjmuje postać pytania dubitatywnego z che. Trapassato remoto jest prezentowane jako pojedynczy człon wymagający kontekstu narracyjnego, zwykle zdania czasowego. Imperativo obejmuje tu, noi, voi oraz trzecie osoby przez congiuntivo esortativo. Wybór imperativo przy io przełącza podmiot na tu.

Strona bierna traktuje wybrany podmiot jako odbiorcę czynności i pomija wykonawcę. Avere w znaczeniu posiadania oraz czasowniki nieprzechodnie i zwrotne mają wyłącznie stronę czynną. Przejście do SV usuwa dopełnienie. Klityki odpowiadające osobie podmiotu (io-mi, tu-ti, noi-ci, voi-vi) są wyłączone, a próba zbudowania takiego stanu bezpośrednio wymaga wyboru hasła zwrotnego. Lo, la, li i le oznaczają referenta odmiennego od podmiotu.

Bezokolicznik służy do przeczącego rozkazu tu, a participio passato do czasów złożonych i strony biernej. Samodzielne ćwiczenie form nieosobowych, gerundio, peryfrazy z venire/andare, łączone klityki, dowolne zdania podrzędne i pełna consecutio temporum wykraczają poza zakres. Dwa zdania w presente mogą używać negacji, strony biernej i zwrotności. Pytanie jest w tym ćwiczeniu wyłączone. Rodzajnik nieokreślony występuje wyłącznie w liczbie pojedynczej.

Znaczenie zależy od wyboru słów. Przy czasownikach ruchu correre, volare i saltare przyjęto użycie opisujące aktywność z avere, a przy andare, partire, arrivare, entrare, uscire, tornare, restare i cadere użycie z essere. Pozostałe użycia tych haseł mogą mieć inne wymagania. Mio obejmuje jednego posiadacza w pierwszej osobie, a questo wskazanie blisko mówiącego. Przymiotniki przed rzeczownikiem ograniczono do dziewięciu wybranych haseł opisujących cechy. Zaimki podmiotowe pozostają jawne poza rozkazem. Odświeżenie strony usuwa bieżące wybory.

## Dane i licencja

Tabele `src/data/verbs.json` i `src/data/essere.json` są pochodną Morph-it! 0.48 (Marco Baroni i Eros Zanchetta, CC BY-SA 2.0) oraz UniMorph Italian (projekt UniMorph i autorzy Wikipedii, CC BY-SA 3.0). Pochodne tabele udostępniane są na [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Wybór późniejszej wersji z tymi samymi elementami licencji dopuszcza §4b [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/legalcode.en). Zmiany obejmują dobór form, usunięcie skróconych i enklitycznych wariantów źródłowych, poprawki oznaczeń, metadane oraz polskie tłumaczenia. Dane źródłowe są udostępniane bez gwarancji zgodnie z ich licencjami. Szczegóły oraz odnośniki do autorów opisuje dokument źródeł.
