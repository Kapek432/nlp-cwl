---
tags:
  - ćwiczenia
  - nlp
data: 2026-10-20
---
# Komentarze do analizy statystycznej korpusu włoskiego (PL)

Polskie wersje komentarzy dodanych do notebooka `statistical_analysis.ipynb`, w tej samej kolejności co w notebooku.

---

## 1. Statystyki podstawowe

- Cały korpus ma 610 816 tokenów i 59 837 typów (V/N ≈ 0,098). Trzy źródła mają podobną wielkość (po ≈190–230 tys. tokenów), więc można je porównywać bezpośrednio.
- V/N spada wraz z długością tekstu, dlatego uczciwszą miarą jest słownik w losowej próbce 100 tys. tokenów: Wikipedia (20 286) > Wikinews (17 264) > literatura (16 379). Tekst encyklopedyczny ma najbogatszy słownik (nazwy własne, terminy specjalistyczne), a podkorpus literacki jest najbardziej powtarzalny (ograniczony zasób słów i powracające imiona bohaterów).
- Hapaksy (słowa występujące dokładnie raz) stanowią około połowy każdego słownika (≈50–56%), co jest typowe dla języka naturalnego.
- Źródła w dużej części dzielą słownictwo: słowniki poszczególnych źródeł sumują się do 80 016 typów, a słownik łączny ma tylko 59 837.
- Średnia długość słowa jest najmniejsza w literaturze (4,63 litery), a największa w Wikipedii (5,34): proza narracyjna używa względnie więcej krótkich słów funkcyjnych, a encyklopedyczna więcej długich, specjalistycznych.

## 2. Częstość liter

- W korpusie występuje 41 różnych symboli. Najczęstsze litery to e, a i i (każda ≈11% wszystkich liter), potem o (≈9%); te cztery samogłoski razem stanowią ponad 40% tekstu. Dalej są n, l, r i t (po ≈6–7%).
- Litery spoza tradycyjnego alfabetu włoskiego (j, k, w, x, y) są bardzo rzadkie (mniej więcej 0,05–0,14% każda) i występują prawie wyłącznie w zapożyczeniach oraz obcych nazwach własnych.
- Wśród liter akcentowanych zdecydowanie najczęstsza jest è (≈0,23%), która oznacza akcentowaną samogłoskę na końcu wyrazu (è, più, città, perché).
- Akcenty ostre na innych samogłoskach (í, ú, á) i cyrkumfleksy (â, î, û) występują głównie w podkorpusie literackim (np. ú: 0,040% wobec 0,0005–0,0012% w pozostałych źródłach). Wynika to ze starszej ortografii tekstów z Project Gutenberg (np. „piú”, „perchè”), a nie ze współczesnego włoskiego, a takie warianty pisowni są liczone jako osobne typy.

### Litery według źródeł

Rozkłady liter są bardzo podobne we wszystkich trzech źródłach, a różnice są niewielkie, ale systematyczne. Literatura ma mniej liter t (≈5,6% wobec ≈6,6–6,9%), więcej v (≈2,2% wobec ≈1,45%) i q (≈0,61% wobec ≈0,31–0,35%) oraz mniejszy udział i (≈10,1% wobec ≈11,3%); Wikinews ma najmniejszy udział e (≈10,6%). Jest to zgodne z różnicami w słownictwie (np. przyrostki -zione/-ità, liczby i daty w tekstach prasowych i encyklopedycznych wobec starszego stylu narracyjnego tekstów literackich), choć sam wykres nie dowodzi przyczyny.

## 3. Entropia

- Entropia liter wynosi ≈4,06–4,08 bita na literę. Względem log₂(41) = 5,36 bita (maksimum dla 41 zaobserwowanych symboli) daje to ≈24% redundancji. Ponieważ maksimum zależy od licznych rzadkich symboli, jest to wartość zawyżona: względem zwykłego 26-literowego alfabetu (log₂26 = 4,70 bita) redundancja wynosi około 13%.
- Znajomość poprzedniego symbolu zmniejsza niepewność co do następnego do H(Y|X) ≈ 3,2–3,4 bita, czyli w łącznym korpusie o około 0,76 bita (≈19%). Pokazuje to wyraźne zależności między sąsiednimi literami. Obu wartości nie można porównywać ściśle, bo H(Y|X) liczono na bigramach zawierających symbol granicy słowa „_”, a H(litera) go nie zawiera.
- Literatura jest najbardziej przewidywalnym źródłem (H(Y|X) = 3,21), a Wikipedia najmniej (3,37), co zgadza się z jej bogatszym i bardziej zróżnicowanym słownictwem.
- Entropia słów wynosi 10,7–11,5 bita na słowo. Korpus łączny (11,55) ma wyższą entropię niż którekolwiek pojedyncze źródło, ponieważ mieszanie źródeł o różnych słownikach zwiększa niepewność.

## 4. Bigramy liter

- Najsilniejsza struktura występuje na granicach słów: cztery najczęstsze bigramy to samogłoski e, a, o i i na końcu słowa (3,61%, 3,38%, 2,96% i 2,75% wszystkich bigramów), a 80,3% tokenów kończy się samogłoską. To cecha charakterystyczna fonotaktyki włoskiej (słowa kończące się sylabami otwartymi), wyraźnie widoczna jako jasna kolumna „_” na mapie cieplnej.
- Litery początkowe są rozłożone znacznie równomierniej (najczęściej słowa zaczynają się od d, c, s, a i p, głównie przez częste słowa takie jak di, del, che, con, si, per).
- Mapa pokazuje też prawie deterministyczne przejścia: po q prawie zawsze następuje u, è prawie zawsze kończy słowo, po z najczęściej występuje i (-zione, -zia), a po h litera e (che, anche).
- Wewnątrz słów najczęstsze pary to typowe włoskie końcówki i rdzenie (er, on, re, an).

## 5. Częstość słów

- 30 najczęstszych słów to słowa funkcyjne: przyimki (di, in, per, con, da), rodzajniki (il, la, le, i, gli, un, una), spójniki (e, che, ma), czasowniki è i ha oraz zaimek si. Samo di stanowi 3,4% wszystkich tokenów.
- Wśród 30 najczęstszych są też l', dell' i d'. To fragmenty elizji powstałe w trybie apostrofów „split”, a nie samodzielne słowa, więc w sprawozdaniu należy je tak opisać.
- Pokrycie tekstu jest skrajnie nierówne: 295 słów (0,49% słownika) pokrywa połowę tekstu, a 5 661 słów (9,5%) pokrywa 80%, ale do 95% pokrycia potrzeba już 29 297 słów (49,0% słownika). Druga połowa słownika występuje tylko w 5% bieżącego tekstu, co zgadza się z wysokim odsetkiem hapaksów.

## 6. Słowa potrzebne do 90% pokrycia

- Do osiągnięcia 90% pokrycia tokenów potrzeba 15 999 najczęstszych typów (26,74% słownika). Na początku listy dominują słowa funkcyjne; ogon prefiksu 90% obejmuje już wiele średnio częstych słów treściowych.
- Pełna lista jest zapisana w `figures/coverage_90pct_words.csv`; tabela w notebooku pokazuje tylko pierwsze 50 pozycji.
- W porównaniu z progami 50%/80% z §5 (295 i 5 661 typów) skok do 90% pokazuje ciężki ogon: każdy kolejny punkt procentowy pokrycia kosztuje tysiące dodatkowych typów.

## 7. Rdzeń leksykalny (top 100 według sąsiadów)

- Stopień zależy od tego, z iloma *różnymi* słowami typ stoi bezpośrednio obok, a nie od samej częstości. Najsilniejsze huby to słowa funkcyjne, np. e (≈13,2 tys. sąsiadów), di (≈12,2 tys.), il, la, che i a (po ≈7 tys.).
- Nakładanie się z top-100 według frekwencji jest duże, ale niepełne (89/100): część częstych słów treściowych (np. italia, anni, tempo) ma węższy zakres kolokacji, a łączniki takie jak dove, già, molto, sia wchodzą do rdzenia stopniowego, nie będąc wśród 100 najczęstszych typów.
- Wykres pokazuje top 30 hubów; pełne top 100 (z częstością) jest w tabeli i w `figures/top100_core_neighbors.csv`.

## 8. Prawo Zipfa

- Zależność ranga–częstość jest bardzo bliska prawu potęgowemu: dla rang 10–3000 wykładnik wynosi α ≈ 0,89 (Wikipedia), 0,94 (Wikinews), 1,06 (literatura) i 0,95 dla korpusu łącznego, przy R² ≥ 0,997 we wszystkich przypadkach. Wartości te są bliskie klasycznemu α ≈ 1.
- Literatura ma najbardziej strome nachylenie, czyli jej częste słowa dominują silniej, a ogon jest cieńszy (powtarzalne słownictwo narracyjne), natomiast Wikipedia ma najłagodniejsze nachylenie (bardziej zróżnicowane, specjalistyczne słownictwo).
- Dane odbiegają od prostej na obu końcach: najczęstsze słowa funkcyjne (głowa rozkładu) nie leżą dokładnie na dopasowanej prostej, a w ogonie krzywa zamienia się w schodki, bo wiele słów ma częstość 1, 2, 3… (hapaksy). Oszacowane α zależy więc od wybranego zakresu rang (tu 10–3000).

## 9. Prawo Heapsa

- Wzrost słownika opisuje V(n) ≈ K·n^β, gdzie β ≈ 0,67–0,72 dla pojedynczych źródeł i β ≈ 0,63 dla przetasowanego korpusu łącznego. Te wykładniki są wyższe niż 0,4–0,6 często podawane dla dużych korpusów; małe i niejednorodne korpusy z wieloma nazwami własnymi zwykle dają wyższe wartości. K i β są silnie skorelowane, więc do porównań należy używać β.
- Słownik nie nasyca się: pod koniec korpusu łącznego każde kolejne 100 tys. tokenów dodaje jeszcze mniej więcej 5 300 nowych typów, co zgadza się z dużym udziałem hapaksów i otwartym charakterem leksykonu.
- Pojedyncze źródła są mierzone w naturalnej kolejności, więc pokazują lokalne nieregularności (np. nowe imiona bohaterów po rozpoczęciu kolejnej książki w podkorpusie literackim). Korpus łączny został przetasowany, co usuwa to tematyczne grupowanie, dlatego daje gładszą krzywą i mniejsze β.

## 10. Długość słów

- Według tokenów rozkład jest zdominowany przez bardzo krótkie słowa: najczęstsze są słowa dwuliterowe (≈17–19%), potem trzyliterowe i jednoliterowe (≈7–15%; e, a, è, i, l', d'). Literatura ma proporcjonalnie więcej tokenów 2–3-literowych i mniej słów 7+ liter niż pozostałe źródła. Spadek przy długości 4 i garb przy 5 prawdopodobnie wynikają z częstych słów i form funkcyjnych (np. della, nella), ale nie sprawdzano tego bezpośrednio.
- Według typów rozkład ma szczyt przy 7–8 literach. Krótkie słowa to mało typów, ale dużo tokenów, a długie słowa to dużo typów, ale mało tokenów, czyli ten sam efekt, który daje prawo Zipfa.
- Kontrola jakości: wiele najdłuższych ciągów jest poprawnych (termin chemiczny poliamminopolicarbossilici, przysłówek particolareggiatamente, formy typu internazionalizzazione). Część to jednak artefakty: obce słowa w alfabecie łacińskim, których filtr alfabetu nie usuwa (niemieckie: reichsluftfahrtministerium, landschaftsmathematiker, geschichtswissenschaft; angielskie: waterpolodevelopmentworld) oraz sklejone frazy (np. latuadietapersonalizzata). Wśród ≈611 tys. tokenów jest ich pomijalnie mało, ale każdy dodaje jeden typ.

## 11. Porównanie źródeł

### Odległość Jensena-Shannona

- Rozkłady liter są prawie identyczne we wszystkich źródłach (JSD ≤ 0,0057 bita). Wikinews i Wikipedia są praktycznie nieodróżnialne (0,0007), a literatura różni się od obu nieco bardziej (≈0,0056–0,0057), głównie przez opisane wyżej różnice w akcentach i pisowni.
- Rozkłady słów różnią się około dwa rzędy wielkości bardziej (JSD 0,25–0,38 bita, gdzie 1 to maksimum). Wikinews i Wikipedia są najbliższą parą (0,254, oba teksty współczesne), a literatura jest najdalsza od obu (0,373 i 0,379).
- Krótko: statystyki liter są w dużej mierze niezależne od gatunku tekstu, natomiast statystyki słów silnie zależą od gatunku i epoki.

### Słowa charakterystyczne

- **Literatura:** starsza pisownia i słownictwo (perchè, piú, nè, sí, cosí, poichè, figliuolo, ch', ella) oraz imiona / nazwy związane z konkretnymi utworami (pinocchio, burattino, sidrac). Przy limicie 25 000 słów na książkę podkorpus składa się z dziewięciu książek i używa przedwspółczesnej ortografii.
- **Wikinews:** słownictwo prasowe i sportowe (corriere, ansa, arbitro, milan, inter, juventus, berlusconi, euro, sabato, fonti) oraz elementy szablonu serwisu, takie jak wikinotizie. Wyróżniają się też iraq i montepremi.
- **Wikipedia:** terminy encyklopedyczne i specjalistyczne (enteromius, cetacei, buddhismo, cortometraggio, regia, accelerazione, amiga), nazwiska (truffaut, guercino, francis) i znaczniki bibliograficzne (isbn, biografia, bibliografia).
- Takie słowa odpowiadają za różnice między źródłami w JSD na poziomie słów i pokazują też, jakie pozostałości (szablony, warianty pisowni) zostały w oczyszczonym korpusie.

## 12. Wpływ trybu apostrofów

Rozdzielanie form z elizją („split”) daje 610 816 tokenów i 59 837 typów, a zachowanie ich jako jednego słowa („keep”) daje 594 647 tokenów i 63 969 typów. Rozdzielenie dodaje więc 16 169 tokenów (+2,7%) i usuwa 4 132 typów (−6,5%), ponieważ formy takie jak l'anno czy dell'uomo tworzyłyby w przeciwnym razie wiele rzadkich typów złożonych. Ten wybór wpływa na rozmiar słownika, udział hapaksów, głowę krzywej Zipfa (l', dell', d' należą w trybie „split” do najczęstszych elementów) oraz parametry Heapsa, dlatego użyty tryb zawsze należy podać razem z wynikami.

---

## 13. Kodowanie Huffmana

- **Kod literowy.** Huffman na 41 literach plus separator `_` (42 symbole, stała długość = 6 bitów) daje L = 4,08–4,10 bita na symbol przy H = 4,03–4,06. Kod jest w granicach 0,04–0,05 bita od entropii (sprawność ≈ 99%) i oszczędza ≈ 32% względem kodu stałej długości.
- **Kod słowny.** Przy V = 24–60 tys. typów Huffman daje L = 10,76–11,57 bita na słowo, w granicach 0,03–0,04 bita od H(słowo) = 10,73–11,55 (sprawność ≈ 99,7–99,8%).
- **Litery vs słowa.** Dla korpusu łącznego tekst literowy to ≈1 875 kB, słowny ≈884 kB; ze słownikiem ≈1 207 kB, nadal ≈36% mniej niż kod literowy.

---

## Podsumowanie i ograniczenia

**Wyniki.** Korpus włoski (≈611 tys. tokenów, ≈60 tys. typów) wykazuje oczekiwane prawidłowości statystyczne: częstość liter zdominowana przez samogłoski (e, a, i, o), 80% słów kończących się samogłoską, wykładnik Zipfa bliski 1 (0,89–1,06) oraz wykładnik Heapsa 0,63–0,72 bez nasycenia słownika. Statystyki na poziomie liter są prawie identyczne w różnych gatunkach, natomiast statystyki na poziomie słów różnią się silnie (JSD 0,25–0,38 bita).

**Ograniczenia.**
1. Podkorpus literacki składa się z niewielkiej liczby książek z XIX i początku XX wieku o starszej pisowni (perchè, piú, nè), więc warianty pisowni zawyżają słownik, a w podkorpusie dominują imiona bohaterów.
2. Pozostały pewne elementy szablonów i znaczników (isbn, wikinotizie, correlati/fonti, fragmenty takie jak „t”).
3. Obce słowa w alfabecie łacińskim (niemieckie, angielskie) nie są usuwane przez filtr alfabetu.
4. Wyniki zależą od decyzji przy przetwarzaniu wstępnym (tryb apostrofów, zamiana na małe litery, filtr alfabetu) oraz od zakresów rang użytych do dopasowania praw Zipfa i Heapsa.
