# Weryfikacja aplikacji Frase

Kontrola z 6 listopada 2026 obejmuje rozszerzony generator, pełny słownik i interakcje w środowisku DOM.

## Testy automatyczne

Przechodzi 150 testów w sześciu plikach. Zachowano wcześniejsze 61 testów i rozszerzono zestaw o nowe konstrukcje. Polecenia zakończyły się powodzeniem.

```bash
npm test -- --run
npm run build
git diff --check -- cwl/kreator-zdan
```

Testy z literalnymi oczekiwaniami obejmują sześć osób form regularnych i nieregularnych, osiem czasów indicativo, cztery congiuntivo, dwa condizionale i imperativo. Sprawdzają także auxiliaria, zgodność imiesłowów, wszystkie osiem klityk dopełnienia, enklizę i proklizę, rozkaz przeczący, stronę bierną, cztery hasła zwrotne, pytania, określenia mio/questo oraz ograniczenia przymiotnika prenominalnego.

Osobny test przechodzi przez każde z 114 haseł, 15 kombinacji czasu i trybu, sześć osób z pominięciem io w imperativo, dwa rodzaje oraz stronę bierną przy dopuszczających ją hasłach. Kontroluje kompletność realizacji, a niezależne testy literalne kontrolują wybrane pełne formy. Sprawdzono także korekty błędnych pierwszych osób futuro i formy riempie w danych źródłowych.

Testy interfejsu obejmują poprzednie ścieżki SVO/SV i dwóch zdań oraz nowe wybory trybu, strony, rodzaju, pytania, przeczenia, zwrotności, klityki i pozycji przymiotnika. Sprawdzają wymuszenie tu zamiast io w rozkazie, pytanie dla congiuntivo passato, blokadę współreferencyjnych klityk i reset.

Kompilacja produkcyjna przechodzi kontrolę TypeScript i budowanie Vite. Ponowny import tych samych plików Morph-it! i UniMorph daje identyczne bajtowo pliki JSON. Importer potwierdza zgodność 4654 komórek osobowych pomiędzy źródłami. Pełne tabele źródłowe są pobierane do katalogu tymczasowego, a aplikacja korzysta z lokalnego podzbioru.

## Kontrola wizualna

W tej sesji dostęp do przeglądarki przez narzędzie sterowania był wyłączony w ustawieniach środowiska. Nowe interakcje sprawdzono testami Testing Library w jsdom. Zrzuty w screenshots/ przedstawiają wcześniejszy interfejs z 4 listopada i wymagają odświeżenia po włączeniu przeglądarki.

Historyczne sprawdzenie obejmowało układy 1440 i 360 pikseli, podstawową obsługę klawiaturą, przykład SVO, SV i dwóch zdań. Zakres tej kontroli dotyczy wersji sprzed rozszerzenia.
