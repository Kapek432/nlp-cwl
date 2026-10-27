# Źródła językowe i pochodzenie danych

## Czasowniki

Podstawą jawnych form jest otwarty zbiór [UniMorph Italian](https://github.com/unimorph/ita), udostępniany na [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Autorstwo i pochodzenie: projekt UniMorph, włoskie dane pochodzące według jego README z Wikipedii. Wybrano formy trybu oznajmującego: presente, imperfetto i futuro semplice. Tam, gdzie zbiór zawiera tylko hasło zaimkowe, z jego form prostych usunięto mi/ti/si/ci/vi, zachowując formę czasownika. Nie przenosi to konstrukcji zwrotnej do interfejsu.

Brakujące paradygmaty uzupełniono autorskimi rozwinięciami wzorców, a nie zapytaniami do usługi w czasie pracy aplikacji. Modele i nieregularności sprawdzano na podstawie [tabel Zanichelli, „Modelli di coniugazione dei verbi italiani”](https://static.zanichelli.it/catalogo/assets/a03.9788808128300.pdf). Dane wejściowe, wybrane formy, tłumaczenia i konstrukcje można odtworzyć skryptem `scripts/build-lexicon.py`. Plik `src/data/provenance.json` zawiera skrót SHA-256 pobranego zbioru. Nie dołączamy całego zewnętrznego korpusu.

Zmiany względem UniMorph: wybór podzbioru, usunięcie zaimków z części form prostych, dodanie polskich objaśnień i ograniczonych konstrukcji, uzupełnienie brakujących paradygmatów. W źródle dla mangiare występuje futuro z dodatkowym „i”; w aplikacji używamy współczesnych form mangerò, mangerai itd. Tę korektę zabezpiecza osobny test. Pochodna tabela `src/data/verbs.json` jest udostępniana na CC BY-SA 3.0; informacja ta dotyczy danych, nie ustanawia licencji dla całego repozytorium. Przy redystrybucji należy zachować autorstwo, opis zmian i licencję.

## Rzeczowniki i przymiotniki

Listy, polskie tłumaczenia i jawne formy utworzono na potrzeby aplikacji. Odmianę sprawdzono regułowo, z uwzględnieniem zmian pisowni, form nieregularnych oraz zmiany rodzaju uovo → uova. Odnośnik przy haśle prowadzi do konkretnego hasła słownikowego jako punkt dalszej kontroli; nie oznacza indywidualnej certyfikacji wszystkich 220 haseł przez redakcję słownika. Przed wykorzystaniem jako ocenianego materiału dydaktycznego zalecana jest również kontrola prowadzącego lub osoby znającej włoski.

Reguły odniesienia:

- [Treccani: rodzajniki określone](https://www.treccani.it/enciclopedia/articoli-determinativi_%28La-grammatica-italiana%29/) - dobór il/lo/l’/la/i/gli/le według rodzaju, liczby i początku rzeczownika.
- [Treccani: rodzajniki nieokreślone](https://www.treccani.it/enciclopedia/articoli-indeterminativi_%28La-grammatica-italiana%29/) - un/uno/una/un’ oraz brak liczby mnogiej. Interfejs stosuje przy liczbie mnogiej rodzajnik określony, bez udawania, że jest to odpowiednik znaczeniowy nieokreśloności.
- [Treccani: rodzaj i liczba przymiotników](https://www.treccani.it/enciclopedia/genere-e-numero-degli-aggettivi_%28La-grammatica-italiana%29/) - zgodność form cztero- i dwukońcówkowych.
- [Treccani: przymiotniki kwalifikujące](https://www.treccani.it/enciclopedia/aggettivi-qualificativi_%28Enciclopedia-dell%27Italiano%29/) - pozycja przymiotnika zależy od konstrukcji i znaczenia. Słownik aplikacji ogranicza się do użyć po rzeczowniku.
- [Treccani: czasowniki przechodnie i nieprzechodnie](https://www.treccani.it/enciclopedia/transitivi-e-intransitivi-verbi_%28La-grammatica-italiana%29/) - rozróżnienie konstrukcji z dopełnieniem bliższym i bez niego; część haseł dopuszcza obie.

## Zakres weryfikacji

Testy automatyczne sprawdzają kompletność haseł i wszystkie deklarowane komórki odmiany; wybrane przypadki porównują z niezależnymi oczekiwaniami. Nie dowodzi to poprawności każdej możliwej kombinacji semantycznej. Polskie tłumaczenia dotyczą wybranego użycia, a lista konstrukcji nie jest pełnym opisem wszystkich znaczeń danego czasownika. Aplikacja nie obsługuje m.in. wymaganego orzecznika, obowiązkowych dopełnień przyimkowych i konstrukcji zwrotnych.

## Zdania złożone w presente

Rozszerzenie ogranicza się do dwóch zdań twierdzących w trybie oznajmującym. E realizuje połączenie współrzędne łączne, ma współrzędne przeciwstawne, a perché podrzędne przyczynowe umieszczone po zdaniu głównym. Przecinek przed ma jest przyjętym schematem redakcyjnym tego ćwiczenia, nie uniwersalnym obowiązkiem dla wszystkich użyć spójnika. Wybór obu zdań w presente jest ograniczeniem aplikacji, nie ogólną regułą uzgadniania włoskich czasów.

- [Treccani: congiunzioni copulative](https://www.treccani.it/enciclopedia/congiunzioni-copulative_%28La-grammatica-italiana%29/) - funkcja łącząca e.
- [Treccani: congiunzioni avversative](https://www.treccani.it/enciclopedia/congiunzioni-avversative_%28La-grammatica-italiana%29/) - relacja przeciwstawienia z ma.
- [Treccani: proposizioni causali](https://www.treccani.it/enciclopedia/proposizioni-causali_%28La-grammatica-italiana%29/) - przyczynowe perché i użycie trybu oznajmującego w typowych zdaniach oznajmujących.
- [Treccani: przecinek przed spójnikami przeciwstawnymi](https://www.treccani.it/magazine/lingua_italiana/domande_e_risposte/grammatica/grammatica_1796.html) - interpunkcja zależy od budowy i zamierzonego podziału wypowiedzi.
