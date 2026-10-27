# Kreator zdań włoskich - projekt aplikacji

## Cel i ustalenia

Aplikacja edukacyjna pomaga użytkownikowi krok po kroku budować proste, poprawne gramatycznie zdania włoskie. Interfejs jest po polsku; hasła włoskie mają polskie tłumaczenia. Podstawą zakresu jest `cwl/wymagania.md`, traktowany jako materiał z wymaganiami zajęć. Dotychczasowy korpus i analiza statystyczna pozostają osobną częścią projektu.

Użytkownik wybrał React i zaakceptował nowoczesny, stonowany wygląd: jasne tło, czytelne karty, subtelne kolory, podgląd zdania oraz objaśnienia. Proponowane decyzje wykonawcze to TypeScript, aplikacja bez serwera i kont użytkowników, słownik w lokalnych plikach JSON oraz reguły językowe w osobnych modułach. Te decyzje są częścią niniejszej propozycji, a nie wcześniejszymi wymaganiami użytkownika.

## Rozważone podejścia

- Python z prostym interfejsem przeglądarkowym: wykorzystuje obecny język projektu, lecz użytkownik wybrał React.
- React z serwerem w Pythonie: umożliwia późniejsze przetwarzanie korpusu na serwerze, ale obecny kreator nie wymaga takiego połączenia.
- React z TypeScriptem działający w przeglądarce: rekomendowany wariant, pozwala łatwo udostępnić aplikację jako stronę statyczną i niezależnie testować reguły językowe.

## Zakres

- Co najmniej 100 różnych haseł rzeczownikowych, 100 czasownikowych i 100 przymiotnikowych; formy odmienione nie zwiększają liczby haseł.
- Podmiot jako zaimek osobowy albo fraza rzeczownikowa, z opcjonalnym przymiotnikiem.
- Wybór liczby, czasownika, obsługiwanej konstrukcji i czasu.
- Zdania SVO dla konstrukcji z dopełnieniem bliższym oraz SV dla konstrukcji bez dopełnienia bliższego.
- Czasy docelowe: presente, imperfetto i futuro semplice; najpierw pełny przepływ dla presente, następnie pozostałe dwa czasy przed uznaniem zakresu za ukończony.
- Zdania oznajmujące, twierdzące, w stronie czynnej. Rodzajnik określony lub nieokreślony, z ograniczeniami opisanymi niżej.
- Wyjaśnienia użytych form, losowanie kompletnego przykładu i reset kreatora.
- Instrukcja uruchomienia i użytkowania, materiały do sprawozdania ze zrzutami ekranu. Publikacja strony jest oddzielną czynnością; wynik lokalny ma być gotowy do statycznego hostingu.

Zdania złożone, pytania, negacja, czasowniki zwrotne, zaimki dopełnieniowe, czasy złożone, konta i automatyczne tłumaczenie całych zdań pozostają poza pierwszym zakresem. Ocena sensowności semantycznej należy do późniejszego etapu.

## Układ i działanie

Na szerokim ekranie kreator zajmuje lewą kolumnę, a podgląd zdania i objaśnienia prawą. Podgląd pozostaje widoczny przy przewijaniu, o ile wysokość okna na to pozwala. Na telefonie podgląd jest nad kreatorem w jednej kolumnie. Nagłówek jest krótki i informuje o celu narzędzia.

Kreator zawiera cztery ponumerowane sekcje: „Kto?”, „Co robi?”, „Kiedy?” i „Kogo/co?”. Kolor niebieski oznacza podmiot, pomarańczowy czasownik, a zielony dopełnienie. Etykiety tekstowe przekazują te same informacje niezależnie od kolorów.

1. „Kto?” pozwala wybrać zaimek lub rzeczownik. Zaimki mają tabelę z trzema wierszami osób i dwiema kolumnami liczby; trzecia osoba oferuje warianty lui/lei oraz loro. Fraza rzeczownikowa ma wyszukiwanie po włosku i po polsku, wybór liczby, rodzaju rodzajnika oraz opcjonalnego przymiotnika. Rodzaj gramatyczny pochodzi ze słownika, a nie z dowolnego wyboru użytkownika.
2. „Co robi?” udostępnia wyszukiwarkę czasowników i opis dostępnych konstrukcji. Dla hasła z dwoma obsługiwanymi użyciami użytkownik wybiera konstrukcję „z dopełnieniem” lub „bez dopełnienia”. Wybór dotyczy konkretnego opisanego znaczenia.
3. „Kiedy?” pozwala wybrać jeden z trzech czasów i pokazuje krótką wskazówkę zastosowania. Domyślny jest presente.
4. „Kogo/co?” pojawia się tylko dla wybranej konstrukcji z dopełnieniem. Zawiera frazę rzeczownikową z takimi samymi opcjami jak podmiot, bez zaimków osobowych.

Podgląd aktualizuje się po każdym wyborze. Przed ukończeniem pokazuje oznaczone brakujące elementy i informację „Uzupełnij zdanie”; dopiero kompletna konstrukcja jest przedstawiana jako gotowe zdanie. Przycisk „Wyjaśnij formy” rozwija uzasadnienia rodzajników, liczby, formy czasownika i przymiotników. Reset przywraca pusty kreator z domyślnym czasem. Losowanie korzysta z zestawu zweryfikowanych, sensownych przykładów i ustawia odpowiadające im pola kreatora.

Zmiana rodzaju podmiotu resetuje jego poprzednie pola. Zmiana podmiotu lub czasu ponownie oblicza formę czasownika. Przejście do konstrukcji bez dopełnienia usuwa dopełnienie ze stanu i wyniku. Nieobsługiwane kombinacje mają zrozumiały opis i są niedostępne; program nie zgaduje brakujących form.

## Słownik i reguły językowe

Rzeczownik zawiera stabilny identyfikator, lemat, tłumaczenie, rodzaj, jawne formy liczby pojedynczej i mnogiej oraz informacje potrzebne do wyboru rodzajnika. Przymiotnik zawiera tłumaczenie, komplet obsługiwanych form rodzaju i liczby oraz dozwoloną pozycję. Pierwszy słownik obejmuje przymiotniki nadające się do jednolitego, zweryfikowanego użycia po rzeczowniku; nie narzucamy kolejności przymiotnik-rzeczownik z polskiego opisu wymagania.

Czasownik zawiera lemat, tłumaczenie, listę obsługiwanych konstrukcji i komplet sześciu form osobowych dla każdego z trzech czasów. Pierwsza wersja przechowuje zweryfikowane formy jawnie, aby nie opierać poprawności 100 czasowników na uproszczonym odcinaniu końcówek. Model można później rozszerzyć o wzorce odmiany z wyjątkami. Każde hasło zawiera źródło weryfikacji; wykorzystanie zewnętrznego zbioru wymaga sprawdzenia jego licencji.

Dobór rodzajników i uzgodnienie przymiotników wymagają weryfikacji na źródłach językowych przed wdrożeniem. W pierwszym zakresie rodzajnik nieokreślony jest dostępny wyłącznie w liczbie pojedynczej; liczba mnoga używa rodzajnika określonego. Interfejs wyjaśnia to ograniczenie. Słownik powinien unikać na początku haseł wymagających nieobsługiwanych konstrukcji, np. obowiązkowego dopełnienia przyimkowego, konstrukcji zwrotnej czy orzecznika.

Osoba i liczba czasownika wynikają z podmiotu; podmiot rzeczownikowy wymusza trzecią osobę. Generator łączy poprawnie utworzone frazy, stosuje wielką literę na początku i końcową kropkę. Objaśnienia wynikają z tych samych danych gramatycznych co wynik, aby nie utrzymywać dwóch rozbieżnych interpretacji.

Możliwe są zdania poprawne gramatycznie, lecz nietypowe znaczeniowo. Interfejs opisuje zakres jako ćwiczenie składni i odmiany; nie deklaruje pełnej poprawności semantycznej ani nie tworzy automatycznego polskiego przekładu całego zdania.

## Organizacja aplikacji

Nowa aplikacja znajduje się w `cwl/kreator-zdan/`. Istniejące skrypty, korpus i notebook nie wymagają modyfikacji. Warstwy obejmują dane słownikowe, czyste funkcje gramatyczne i walidację, stan kreatora oraz komponenty React. Narzędzie budowania i zależności zostaną dobrane w planie wykonawczym po sprawdzeniu aktualnej dokumentacji.

Stan przechowuje identyfikatory haseł, wybrane cechy i konstrukcję, a gotowy tekst oraz objaśnienia są obliczane. Nie przechowujemy wyniku jako niezależnego, ręcznie aktualizowanego pola. Słownik jest lokalny; podczas układania zdań aplikacja nie wymaga zewnętrznych usług. Odświeżenie strony rozpoczyna nową sesję.

## Dostępność i wygląd

Jasne neutralne tło, ciemny tekst, delikatne obramowania, spójne odstępy i czytelne karty. Interfejs korzysta z tekstowych przycisków i ma wyraźne stany aktywne, brak zbędnych animacji oraz obsługę ograniczenia ruchu. Pola mają etykiety, widoczny fokus i obsługę klawiaturą. Podgląd ogłasza kompletną zmianę zdania w sposób, który nie przerywa wpisywania w wyszukiwarkę. Układ musi działać na wąskim ekranie bez przewijania całej strony w poziomie.

## Kryteria odbioru

- Walidacja potwierdza co najmniej 100 kompletnych haseł każdej wymaganej części mowy, unikalność identyfikatorów i obecność wszystkich deklarowanych form.
- Testy reguł obejmują sześć osób, trzy czasy, odmiany nieregularne, rodzajniki z elizją i wariantami początków wyrazu, zgodność liczby i rodzaju oraz podmiot rzeczownikowy.
- Testy przepływu sprawdzają zmianę podmiotu, zmianę czasu, usuwanie dopełnienia przy przejściu do SV, brak gotowego wyniku przy niepełnym wyborze, reset i losowanie.
- Zweryfikowane przykłady zawierają m.in. „Le ragazze piccole mangiano una mela.” oraz „Noi dormiamo.”; osobne przypadki sprawdzają rzeczowniki zaczynające się od samogłoski i formy nieregularne.
- Aplikacja działa z klawiatury oraz w układzie komputerowym i mobilnym. Produkcyjna kompilacja przechodzi, a instrukcja opisuje rzeczywiste kroki uruchomienia.
- Przed odbiorem słownik i przykłady wymagają weryfikacji językowej, a kluczowe widoki - oględzin w przeglądarce. Syntaktyczna poprawność dotyczy zadeklarowanego zakresu, nie dowolnych konstrukcji języka włoskiego.

## Kolejność wykonania

Najpierw niewielki zweryfikowany słownik i pełny przepływ w presente, następnie rozszerzenie reguł i trzech kategorii do wymaganych liczebności, imperfetto i futuro semplice, objaśnienia i dopracowanie dostępności. Na końcu weryfikacja kompletności, instrukcja i zrzuty do sprawozdania. Prototyp z małym słownikiem jest etapem prac, nie gotowym rozwiązaniem wymagań.
