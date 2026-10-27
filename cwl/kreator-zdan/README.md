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

- 110 haseł rzeczownikowych, 110 czasownikowych i 110 przymiotnikowych, z polskimi tłumaczeniami.
- Podmiot jako zaimek osobowy lub rzeczownik z opcjonalnym przymiotnikiem; tabela zaimków według osoby i liczby.
- Konstrukcje SVO z dopełnieniem bliższym oraz SV bez niego. Dla niektórych czasowników można wybrać konstrukcję.
- Presente, imperfetto i futuro semplice w trybie zdania prostego; jawne formy sześciu osób w każdym czasie.
- Tryb zdania złożonego: dwa niezależnie edytowane zdania w presente, łączone przez e, ma lub perché, ze wspólnym podglądem i objaśnieniem relacji.
- Rodzajniki określone i nieokreślone, liczba pojedyncza i mnoga, uzgodnienie przymiotników.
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

JSON dołączony do aplikacji wystarcza do jej uruchomienia. Opcjonalne odtworzenie tabel wymaga Python 3 oraz pobranego pliku `ita` ze zbioru [UniMorph Italian](https://github.com/unimorph/ita). Wykonaj `python3 scripts/build-lexicon.py /sciezka/do/ita`. Pobraną wersję identyfikuje skrót SHA-256 w `src/data/provenance.json`; inny skrót oznacza inną wersję danych i wymaga ponownej kontroli zmian. Skrypt nie pobiera danych samodzielnie.

## Ograniczenia

Obsługiwane są wybrane konstrukcje prostych zdań twierdzących w stronie czynnej oraz połączenia dokładnie dwóch takich zdań w presente przez e, ma lub perché. Brakuje m.in. negacji, pytań, innych konstrukcji złożonych, zaimków dopełnieniowych, czasowników zwrotnych i czasów złożonych. Rodzajnik nieokreślony można wybrać wyłącznie w liczbie pojedynczej; przejście na mnogą zmienia go na określony i wyświetla informację. Nie jest to zamiana zachowująca nieokreśloność znaczeniową.

Poprawność składniowa nie oznacza sensowności semantycznej każdej kombinacji. Tłumaczenia haseł odnoszą się do wybranego znaczenia i nie zastępują tłumaczenia całego zdania. Zaimki podmiotowe pozostają jawne dla celów edukacyjnych. Odświeżenie strony usuwa bieżące wybory. Słownik sprawdzono regułowo i na przykładach; przed oddaniem jako materiału dydaktycznego warto przeprowadzić także kontrolę językową z prowadzącym.

## Dane i licencja

Pochodna tabela czasowników `src/data/verbs.json` korzysta z UniMorph Italian, danych opisanych przez autorów jako pochodzące z Wikipedii, i zachowuje [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Autorstwo: projekt UniMorph i autorzy źródła. Zmiany obejmują wybór form, usunięcie zaimków z części form prostych, polskie tłumaczenia, konstrukcje oraz korekty i uzupełnienia. To oznaczenie dotyczy danych czasownikowych i nie ustanawia licencji całego repozytorium. Szczegóły opisano w dokumencie źródeł.
