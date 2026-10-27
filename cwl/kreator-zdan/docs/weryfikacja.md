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

Kompletność danych i testy przykładów nie stanowią niezależnego potwierdzenia każdej możliwej kombinacji słów. Formy rzeczowników i przymiotników sprawdzano regułowo; polskie glosy i kwalifikacja wybranego użycia czasowników nadal mogą wymagać redakcji językowej. Dalszą kontrolę ułatwiają źródła oraz skrypt odtworzenia słownika. Nie należy przedstawiać aplikacji jako pełnego korektora ani generatora dowolnych zdań języka włoskiego.
