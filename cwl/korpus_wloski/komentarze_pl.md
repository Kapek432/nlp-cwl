---
tags:
  - ćwiczenia
  - nlp
data: 2026-10-07
---
# Komentarze do analizy statystycznej korpusu włoskiego (PL)

Polskie wersje komentarzy dodanych do notebooka `statistical_analysis_commented.ipynb`, w tej samej kolejności co w notebooku.

---

## 1. Statystyki podstawowe

- Cały korpus ma 617 974 tokeny i 60 023 typy (V/N ≈ 0,097). Trzy źródła mają podobną wielkość (po ≈190–230 tys. tokenów), więc można je porównywać bezpośrednio.
- V/N spada wraz z długością tekstu, dlatego uczciwszą miarą jest słownik w losowej próbce 100 tys. tokenów: Wikipedia (20 310) > Wikinews (17 507) > literatura (16 169). Tekst encyklopedyczny ma najbogatszy słownik (nazwy własne, terminy specjalistyczne), a podkorpus literacki jest najbardziej powtarzalny (ograniczony zasób słów i powracające imiona bohaterów).
- Hapaksy (słowa występujące dokładnie raz) stanowią około połowy każdego słownika (50–55%), co jest typowe dla języka naturalnego.
- Źródła w dużej części dzielą słownictwo: słowniki poszczególnych źródeł sumują się do 80 524 typów, a słownik łączny ma tylko 60 023.
- Średnia długość słowa jest najmniejsza w literaturze (4,63 litery), a największa w Wikipedii (5,31): proza narracyjna używa względnie więcej krótkich słów funkcyjnych, a encyklopedyczna więcej długich, specjalistycznych.

## 2. Częstość liter

- W korpusie występuje 41 różnych symboli. Najczęstsze litery to e, a i i (każda ≈11% wszystkich liter), potem o (≈9%); te cztery samogłoski razem stanowią ponad 40% tekstu. Dalej są n, r, l i t (po ≈6–7%).
- Litery spoza tradycyjnego alfabetu włoskiego (j, k, w, x, y) są bardzo rzadkie (mniej więcej 0,05–0,2% każda) i występują prawie wyłącznie w zapożyczeniach oraz obcych nazwach własnych.
- Wśród liter akcentowanych zdecydowanie najczęstsza jest è, która oznacza akcentowaną samogłoskę na końcu wyrazu (è, più, città, perché).
- Akcenty ostre na innych samogłoskach (í, ú, á) i cyrkumfleksy (â, î, û) występują głównie w podkorpusie literackim (np. ú: 0,0189% wobec 0,0003–0,0005% w pozostałych źródłach). Wynika to ze starszej ortografii tekstów z Project Gutenberg (np. „piú”, „perchè”), a nie ze współczesnego włoskiego, a takie warianty pisowni są liczone jako osobne typy.

### Litery według źródeł

Rozkłady liter są bardzo podobne we wszystkich trzech źródłach, a różnice są niewielkie, ale systematyczne. Literatura ma mniej liter t (≈5,6% wobec ≈6,6–6,9%), więcej v (≈2,2% wobec ≈1,45%) i q oraz mniejszy udział i (≈10,2% wobec ≈11,3%); Wikinews ma najmniejszy udział e (≈10,7%). Jest to zgodne z różnicami w słownictwie (np. przyrostki -zione/-ità, liczby i daty w tekstach prasowych i encyklopedycznych wobec starszego stylu narracyjnego tekstów literackich), choć sam wykres nie dowodzi przyczyny.

## 3. Entropia

- Entropia liter wynosi ≈4,07–4,08 bita na literę. Względem log₂(41) = 5,36 bita (maksimum dla 41 zaobserwowanych symboli) daje to ≈24% redundancji. Ponieważ maksimum zależy od licznych rzadkich symboli, jest to wartość zawyżona: względem zwykłego 26-literowego alfabetu (log₂26 = 4,70 bita) redundancja wynosi około 13%.
- Znajomość poprzedniego symbolu zmniejsza niepewność co do następnego do H(Y|X) ≈ 3,2–3,4 bita, czyli w łącznym korpusie o około 0,75 bita (≈19%). Pokazuje to wyraźne zależności między sąsiednimi literami. Obu wartości nie można porównywać ściśle, bo H(Y|X) liczono na bigramach zawierających symbol granicy słowa „_”, a H(litera) go nie zawiera.
- Literatura jest najbardziej przewidywalnym źródłem (H(Y|X) = 3,21), a Wikipedia najmniej (3,36), co zgadza się z jej bogatszym i bardziej zróżnicowanym słownictwem.
- Entropia słów wynosi 10,7–11,5 bita na słowo. Korpus łączny (11,53) ma wyższą entropię niż którekolwiek pojedyncze źródło, ponieważ mieszanie źródeł o różnych słownikach zwiększa niepewność.

## 4. Bigramy liter

- Najsilniejsza struktura występuje na granicach słów: cztery najczęstsze bigramy to samogłoski e, a, o i i na końcu słowa (3,6%, 3,35%, 2,95% i 2,78% wszystkich bigramów), a 80,2% tokenów kończy się samogłoską. To cecha charakterystyczna fonotaktyki włoskiej (słowa kończące się sylabami otwartymi), wyraźnie widoczna jako jasna kolumna „_” na mapie cieplnej.
- Litery początkowe są rozłożone znacznie równomierniej (najczęściej słowa zaczynają się od d, c, s, a i p, głównie przez częste słowa takie jak di, del, che, con, si, per).
- Mapa pokazuje też prawie deterministyczne przejścia: po q prawie zawsze następuje u, è prawie zawsze kończy słowo, po z najczęściej występuje i (-zione, -zia), a po h litera e (che, anche).
- Wewnątrz słów najczęstsze pary to typowe włoskie końcówki i rdzenie (er, on, re, an).

## 5. Częstość słów

- 30 najczęstszych słów to słowa funkcyjne: przyimki (di, in, per, con, da), rodzajniki (il, la, le, i, gli, un, una), spójniki (e, che, ma), czasowniki è i ha oraz zaimek si. Samo di stanowi 3,5% wszystkich tokenów.
- Wśród 30 najczęstszych są też l', dell' i d'. To fragmenty elizji powstałe w trybie apostrofów „split”, a nie samodzielne słowa, więc w sprawozdaniu należy je tak opisać.
- Pokrycie tekstu jest skrajnie nierówne: 293 słowa (0,49% słownika) pokrywają połowę tekstu, a 5 622 słowa (9,4%) pokrywają 80%, ale do 95% pokrycia potrzeba już 29 292 słów (48,8% słownika). Druga połowa słownika występuje tylko w 5% bieżącego tekstu, co zgadza się z wysokim odsetkiem hapaksów.

## 6. Prawo Zipfa

- Zależność ranga–częstość jest bardzo bliska prawu potęgowemu: dla rang 10–3000 wykładnik wynosi α ≈ 0,90 (Wikipedia), 0,93 (Wikinews), 1,07 (literatura) i 0,95 dla korpusu łącznego, przy R² ≥ 0,997 we wszystkich przypadkach. Wartości te są bliskie klasycznemu α ≈ 1.
- Literatura ma najbardziej strome nachylenie, czyli jej częste słowa dominują silniej, a ogon jest cieńszy (powtarzalne słownictwo narracyjne), natomiast Wikipedia ma najłagodniejsze nachylenie (bardziej zróżnicowane, specjalistyczne słownictwo).
- Dane odbiegają od prostej na obu końcach: najczęstsze słowa funkcyjne (głowa rozkładu) nie leżą dokładnie na dopasowanej prostej, a w ogonie krzywa zamienia się w schodki, bo wiele słów ma częstość 1, 2, 3… (hapaksy). Oszacowane α zależy więc od wybranego zakresu rang (tu 10–3000).

## 7. Prawo Heapsa

- Wzrost słownika opisuje V(n) ≈ K·n^β, gdzie β ≈ 0,69–0,73 dla pojedynczych źródeł i β ≈ 0,63 dla przetasowanego korpusu łącznego. Te wykładniki są wyższe niż 0,4–0,6 często podawane dla dużych korpusów; małe i niejednorodne korpusy z wieloma nazwami własnymi zwykle dają wyższe wartości. K i β są silnie skorelowane, więc do porównań należy używać β.
- Słownik nie nasyca się: pod koniec korpusu łącznego każde kolejne 100 tys. tokenów dodaje jeszcze mniej więcej 5 000 nowych typów, co zgadza się z dużym udziałem hapaksów i otwartym charakterem leksykonu.
- Pojedyncze źródła są mierzone w naturalnej kolejności, więc pokazują lokalne nieregularności (np. nowe imiona bohaterów po rozpoczęciu kolejnej książki w podkorpusie literackim). Korpus łączny został przetasowany, co usuwa to tematyczne grupowanie, dlatego daje gładszą krzywą i mniejsze β.

## 8. Długość słów

- Według tokenów rozkład jest zdominowany przez bardzo krótkie słowa: najczęstsze są słowa dwuliterowe (≈16–18%), potem trzyliterowe i jednoliterowe (≈9%; e, a, è, i, l', d'). Literatura ma proporcjonalnie więcej tokenów 2–3-literowych i mniej słów 7+ liter niż pozostałe źródła. Spadek przy długości 4 i garb przy 5 prawdopodobnie wynikają z częstych słów i form funkcyjnych (np. della, nella), ale nie sprawdzano tego bezpośrednio.
- Według typów rozkład ma szczyt przy 7–8 literach. Krótkie słowa to mało typów, ale dużo tokenów, a długie słowa to dużo typów, ale mało tokenów, czyli ten sam efekt, który daje prawo Zipfa.
- Kontrola jakości: wiele najdłuższych ciągów jest poprawnych (liczebniki zapisane słownie, np. millecentocinquantasette, termin chemiczny poliamminopolicarbossilici, przysłówek particolareggiatamente). Część to jednak artefakty: obce słowa w alfabecie łacińskim, których filtr alfabetu nie usuwa (niemieckie: reichsluftfahrtministerium, landschaftsmathematiker, geschichtswissenschaft; angielskie: waterpolodevelopmentworld) oraz sklejona fraza (ilgiornaledellaprotezionecivile, prawdopodobnie z adresu URL lub tekstu odnośnika). Wśród 618 tys. tokenów jest ich pomijalnie mało, ale każdy dodaje jeden typ.

## 9. Porównanie źródeł

### Odległość Jensena-Shannona

- Rozkłady liter są prawie identyczne we wszystkich źródłach (JSD ≤ 0,0056 bita). Wikinews i Wikipedia są praktycznie nieodróżnialne (0,0007), a literatura różni się od obu nieco bardziej (≈0,0054–0,0056), głównie przez opisane wyżej różnice w akcentach i pisowni.
- Rozkłady słów różnią się około dwa rzędy wielkości bardziej (JSD 0,25–0,37 bita, gdzie 1 to maksimum). Wikinews i Wikipedia są najbliższą parą (0,252, oba teksty współczesne), a literatura jest najdalsza od obu (0,369 i 0,375).
- Krótko: statystyki liter są w dużej mierze niezależne od gatunku tekstu, natomiast statystyki słów silnie zależą od gatunku i epoki.

### Słowa charakterystyczne

- **Literatura:** imiona bohaterów (pinocchio, burattino, dantès, danglars, villefort, caderousse) oraz starsza pisownia i słownictwo (nè, perchè, piú, sè, poichè, figliuolo, a także forma z elizją ch'). Pokazuje to, że podkorpus opiera się na kilku znanych powieściach (przy limicie 25 000 słów na książkę składa się z mniej więcej dziesięciu książek) i używa przedwspółczesnej ortografii.
- **Wikinews:** słownictwo prasowe (corriere, ansa, arbitro, milan, inter, berlusconi, napolitano, euro, record, quote) oraz elementy szablonu serwisu, takie jak wikinotizie, correlati i fonti (sekcje „artykuły powiązane” i „źródła”). Pojedyncza litera „t” to prawdopodobnie fragment tokenizacji i warto ją sprawdzić.
- **Wikipedia:** terminy encyklopedyczne i specjalistyczne (enteromius, cetacei, buddhismo, cortometraggio, regia, accelerazione, album), nazwiska (truffaut, guercino, francis) i znaczniki bibliograficzne (isbn).
- Takie słowa odpowiadają za różnice między źródłami w JSD na poziomie słów i pokazują też, jakie pozostałości (szablony, warianty pisowni) zostały w oczyszczonym korpusie.

## 10. Wpływ trybu apostrofów

Rozdzielanie form z elizją („split”) daje 617 974 tokeny i 60 023 typy, a zachowanie ich jako jednego słowa („keep”) daje 601 597 tokenów i 64 119 typów. Rozdzielenie dodaje więc 16 377 tokenów (+2,7%) i usuwa 4 096 typów (−6,4%), ponieważ formy takie jak l'anno czy dell'uomo tworzyłyby w przeciwnym razie wiele rzadkich typów złożonych. Ten wybór wpływa na rozmiar słownika, udział hapaksów, głowę krzywej Zipfa (l', dell', d' należą w trybie „split” do najczęstszych elementów) oraz parametry Heapsa, dlatego użyty tryb zawsze należy podać razem z wynikami.

---

## Podsumowanie i ograniczenia

**Wyniki.** Korpus włoski (≈618 tys. tokenów, 60 tys. typów) wykazuje oczekiwane prawidłowości statystyczne: częstość liter zdominowana przez samogłoski (e, a, i, o), 80% słów kończących się samogłoską, wykładnik Zipfa bliski 1 (0,90–1,07) oraz wykładnik Heapsa 0,63–0,73 bez nasycenia słownika. Statystyki na poziomie liter są prawie identyczne w różnych gatunkach, natomiast statystyki na poziomie słów różnią się silnie (JSD 0,25–0,37 bita).

**Ograniczenia.**
1. Podkorpus literacki składa się z niewielkiej liczby książek z XIX i początku XX wieku o starszej pisowni (perchè, piú, nè), więc warianty pisowni zawyżają słownik, a w podkorpusie dominują imiona bohaterów.
2. Pozostały pewne elementy szablonów i znaczników (isbn, wikinotizie, correlati, fragmenty takie jak „t”).
3. Obce słowa w alfabecie łacińskim (niemieckie, angielskie) nie są usuwane przez filtr alfabetu.
4. Wyniki zależą od decyzji przy przetwarzaniu wstępnym (tryb apostrofów, zamiana na małe litery, filtr alfabetu) oraz od zakresów rang użytych do dopasowania praw Zipfa i Heapsa.
