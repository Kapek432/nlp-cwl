# Sprawozdanie końcowe

Gotowy dokument znajduje się w [sprawozdanie.pdf](sprawozdanie.pdf). Autorzy: Kacper Lipiec i Bartosz Lech.

## Kompilacja

Wymagane są `make` oraz Tectonic. Z głównego katalogu repozytorium wykonaj:

```bash
make -C report pdf
```

Pierwsza kompilacja może wymagać internetu do pobrania zasobów TeX. Dokument korzysta z dołączonych tabel i ilustracji, więc kompilacja nie wymaga uruchamiania notebooków ani pobierania modelu językowego.

`main.tex` zawiera strukturę dokumentu, `sections/` rozdziały, `tables/` tabele, `figures/` ilustracje, a `data/` wyniki użyte przy przygotowaniu raportu. Pliki robocze kompilacji trafiają do ignorowanego katalogu `build/`.
