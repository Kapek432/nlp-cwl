# Weryfikacja aplikacji Frase

Kontrola z 4 listopada 2026 obejmuje bieżącą wersję aplikacji i jej słownik.

## Testy automatyczne

Przechodzi 61 testów w pięciu plikach. Obejmują dobór rodzajników, zgodność rodzaju i liczby, odmianę czasowników w sześciu osobach i trzech czasach, kompletność słownika, konstrukcje SVO i SV, zdania złożone oraz interakcje z interfejsem. Sprawdzane są także reset, losowanie przykładów i wyszukiwanie polsko-włoskie.

```bash
npm test -- --run
npm run build
```

Kompilacja produkcyjna przechodzi kontrolę TypeScript i zapisuje gotową stronę w `dist/`.

## Kontrola w przeglądarce

Sprawdzono budowę „Io mangio la mela.”, zmianę czasu na „Io mangerò la mela.” wraz z objaśnieniami, konstrukcję SV „Io dormirò.” oraz połączenie dwóch zdań „Io dormo e tu leggi il libro.”. Ilustracje tych przypadków znajdują się w sprawozdaniu.

Wcześniej sprawdzono układy o szerokości 1440 i 360 pikseli oraz podstawową obsługę klawiaturą. Zrzuty w `screenshots/` ilustrują te układy. Testy wykonano w przeglądarce na komputerze, bez osobnego badania na fizycznym telefonie i bez pełnego audytu czytników ekranu.
