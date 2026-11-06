# Analiza języka włoskiego

Projekt z przedmiotu **Przetwarzanie języka naturalnego w systemach sztucznej inteligencji**. Autorzy: **Kacper Lipiec i Bartosz Lech**.

Projekt obejmuje trzy etapy: analizę statystyczną korpusu, edukacyjny kreator zdań Frase oraz analizę semantyczną z wykorzystaniem mapy Kohonena.

## Uruchomienie aplikacji Frase

Wymagane są Git, Node.js 22.12 lub nowszy oraz npm. Pierwsza instalacja wymaga internetu.

```bash
git clone https://github.com/Kapek432/nlp-cwl.git
cd nlp-cwl/cwl/kreator-zdan
npm ci
npm run dev
```

Otwórz adres wyświetlony w terminalu, domyślnie **http://127.0.0.1:5173/**. Terminal powinien pozostać otwarty podczas korzystania z aplikacji; `Ctrl+C` zatrzymuje serwer. Jeśli port jest zajęty, aplikacja uruchomi się na kolejnym wolnym porcie.

Słownik jest dołączony do aplikacji. Do jej uruchomienia nie trzeba instalować Pythona, pobierać korpusu ani modelu językowego. Aplikacja pozwala budować zdania SVO i SV, wybierać czas i tryb, ćwiczyć stronę bierną, pytania, przeczenia oraz łączyć dwa człony spójnikami. [Przewodnik użytkownika](cwl/kreator-zdan/docs/przewodnik.md) opisuje kolejne kroki.

## Sprawozdanie i części projektu

- [Finalne sprawozdanie PDF](report/sprawozdanie.pdf).
- [Źródła sprawozdania LaTeX i kompilacja](report/README.md).
- [Etap 1 - notebook analizy statystycznej](cwl/korpus_wloski/statistical_analysis.ipynb).
- [Etap 2 - aplikacja Frase](cwl/kreator-zdan/README.md).
- [Etap 3 - analiza semantyczna](cwl/semantyka/README.md).

Notebooki zawierają zapisane wyniki. Ich ponowne wykonanie wymaga przygotowania odpowiedniego środowiska i lokalnego korpusu; surowe teksty oraz cache nie są przechowywane w Git. Uruchomienie samej aplikacji jest niezależne od tych analiz.

## Sprawdzenie aplikacji

Z katalogu `cwl/kreator-zdan/`:

```bash
npm test -- --run
npm run build
npm run preview
```

`npm run build` tworzy wersję produkcyjną w `dist/`, a `npm run preview` udostępnia ją lokalnie. Szczegóły opisano w [raporcie weryfikacji aplikacji](cwl/kreator-zdan/docs/weryfikacja.md).
