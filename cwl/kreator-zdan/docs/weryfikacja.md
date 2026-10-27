# Weryfikacja aplikacji Frase

## Środowisko i zakres

Kontrola wykonana 2026-10-27. Node 25.8.1, npm 11.11.0, React 19, TypeScript 5.9, Vite 7 i Vitest 4. Dokładne wersje instalacji zapisuje `package-lock.json`. Testy dotyczą aplikacji w `cwl/kreator-zdan/`; nie uruchamiano ponownie historycznej analizy korpusu Python.

## Sprawdzenia automatyczne

Testy domeny obejmują rodzajniki przed samogłoskami i szczególnymi grupami spółgłosek, zgodność rodzaju i liczby, zmianę rodzaju uovo w liczbie mnogiej, sześć osób, trzy czasy, wybrane formy nieregularne oraz brak gotowego zdania przy brakujących wyborach. Osobne testy sprawdzają współczesną pisownię futuro mangiare oraz mnogie formy przymiotników na -io. Walidacja słownika sprawdza 110 haseł każdej kategorii, unikalność identyfikatorów i kompletność deklarowanych form.

Testy stanu obejmują czyszczenie podmiotu przy zmianie jego rodzaju, usuwanie dopełnienia, normalizację rodzajnika w liczbie mnogiej, zmianę czasu, reset i dziesięć przykładów porównanych z literalnymi oczekiwaniami. Testy interfejsu obejmują pełne SVO, SV, zmianę czasu, wyjaśnienia, reset, losowanie oraz polsko-włoskie wyszukiwanie zachowujące istniejący wybór przy braku wyników.

## Kontrola w rzeczywistej przeglądarce

Sprawdzono „Le ragazze piccole mangiano una mela.”, zmianę na „Le ragazze piccole mangeranno una mela.” i odpowiadające im objaśnienia. W układzie 360 px przycisk zaimka uruchomiono klawiszem Enter, czasownik wybrano z systemowej listy klawiaturą, a następnie zmieniono czas przyciskiem obsłużonym przez Enter. Wyniki: „Noi sogniamo.” i „Noi sogneremo.”, bez dopełnienia.

Układy 1440 px i 360 px sprawdzono w ramkach o tych rzeczywistych szerokościach, bez skalowania aplikacji. Odczyt szerokości dokumentu potwierdził brak poziomego przepełnienia w sprawdzonych stanach. Zrzuty znajdują się w `docs/screenshots/`. Dodatkowe oględziny w normalnej karcie potwierdziły aktualizowanie wyniku i rozwijanie objaśnień. Nie wykonano pełnego audytu wszystkich kombinacji technologii asystujących ani testów na fizycznym telefonie.

## Ograniczenia dowodów

Kompletność danych i testy przykładów nie stanowią niezależnego potwierdzenia każdej możliwej kombinacji słów. Formy rzeczowników i przymiotników sprawdzano regułowo; polskie tłumaczenia i kwalifikacja wybranego użycia czasowników nadal mogą wymagać redakcji językowej. Dalszą kontrolę ułatwiają źródła oraz skrypt odtworzenia słownika. Nie należy przedstawiać aplikacji jako pełnego korektora ani generatora dowolnych zdań języka włoskiego.

## Wynik końcowy wersji podstawowej

47 z 47 testów przechodzi, kompilacja produkcyjna kończy się powodzeniem, a `git diff --check` nie zgłasza błędów. Niezależny przegląd zakresu `e3577be..9956706` obejmował kod, pełne tabele czasowników, tworzenie słownika, testy, CSS i dokumentację; nie znalazł potwierdzonych defektów wymagających poprawek. Recenzent samodzielnie powtórzył testy i kompilację.

Dodatkowa próba sprawdzenia tekstu powiększonego do 200% została zablokowana przez automatyczną kontrolę uprawnień narzędzia przeglądarkowego po wyczerpaniu jego limitu. Ponowienie po prośbie użytkownika o kontynuację również nie otrzymało zgody. Tego sprawdzenia nie uznajemy za wykonane; zapisane zrzuty i pomiary szerokości 360 oraz 1440 px pochodzą z wcześniejszych, udanych kontroli. Nie obchodzono blokady inną metodą sterowania przeglądarką.

## Decyzje wykonawcze i granice odbioru

Prace wykonano na osobnej lokalnej gałęzi `codex/kreator-zdan` w istniejącym katalogu, bez tworzenia drugiego checkoutu. Ułatwia to uruchomienie bieżącej aplikacji w tym samym projekcie; zmiany są widoczne lokalnie na tej gałęzi. Powiązane zadania wdrożenia zapisano wspólnym commitem po integracji, aby zapisana wersja miała działający punkt wejścia i wszystkie wymagane moduły. Historię cykli testów odnotowano podczas pracy.

Dla form czasowników wybrano jawne dane UniMorph z udokumentowanymi zmianami i uzupełnieniami. Pozostaje ryzyko błędów źródłowych i autorskich tłumaczeń; testy, kontrola tablic i opis pochodzenia ograniczają to ryzyko, lecz nie są pełną certyfikacją językową. Ocena znaczenia zdania i publikacja publicznej strony pozostają poza zatwierdzonym zakresem.

Nie wykonywano audytu na fizycznym telefonie ani pełnego testu z czytnikami ekranu. Nowy przegląd kodu korzystał z zapisanych zrzutów i raportu wcześniejszych kontroli, nie był kolejną sesją przeglądarkową. Obsługę diakrytyków i kapitalizacji przejrzano w kodzie; apostrof na początku zdania ma test literalny, ale nie dodawano osobnego literalnego przypadku początkowej samogłoski akcentowanej. Te ograniczenia nie zostały przedstawione jako wykonane kontrole.

## Rozszerzenie o zdania złożone

Dodano dwa niezależne zdania w presente, wybór e/ma/perché, przełączanie aktywnej części, wspólny podgląd i objaśnienia. Tryb prosty zachowuje dotychczasowe trzy czasy. Nowy zakres zabezpiecza 14 dodatkowych przypadków: siedem generatora zdań złożonych, pięć stanu całej wypowiedzi i dwa scenariusze interfejsu. Razem 61 testów.

Testy generatora porównują wyniki z literalnymi oczekiwaniami dla trzech spójników, przecinka przed ma, jednej kropki końcowej, małej litery i apostrofu w drugim zdaniu. Odrębnie sprawdzają brak gotowości przy niekompletnej drugiej części, ograniczenie do presente i objaśnienia obu konstrukcji. Testy stanu obejmują niezależność wyborów, zachowanie słów przy wymuszeniu presente, powrót do pierwszej części w trybie prostym, reset obu części i kompletność trzech przygotowanych przykładów. Testy interfejsu przechodzą przez edycję obu części, zmianę spójnika, utratę kompletności po wyborze konstrukcji SVO bez dopełnienia, objaśnienia, powrót do prostego, losowanie i reset.

Nowego układu złożonego nie udało się obejrzeć w rzeczywistej przeglądarce: automatyczna kontrola dostępu odmówiła otwarcia lokalnej strony z powodu nadal obowiązującej blokady po wcześniejszym limicie narzędzia. Nie obchodzono tej odmowy alternatywną metodą sterowania. Dotychczasowe zrzuty ilustrują wersję podstawową, a nie nowy tryb. Nowe przepływy sprawdzono automatycznie w środowisku DOM oraz przez kontrolę kodu i kompilację; nie należy utożsamiać tego z nowym testem wizualnym na telefonie.

Końcowy wynik rozszerzenia: 61/61 testów przechodzi, produkcyjna kompilacja Vite i kontrola TypeScript kończą się powodzeniem, a `git diff --check` nie zgłasza problemów. Niezależny recenzent przejrzał nowe pliki i zmiany, powtórzył testy i kontrolę różnic; nie wskazał potwierdzonych usterek krytycznych, istotnych ani drobnych. Nie wykonywał nowej sesji przeglądarkowej. Wynik testów automatycznych nie usuwa opisanego wyżej ograniczenia kontroli wizualnej.
