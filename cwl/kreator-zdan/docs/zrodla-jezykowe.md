# Źródła językowe i zakres weryfikacji

## Formy czasowników

Podstawą jawnych paradygmatów jest Morph-it! 0.48 autorstwa Marco Baroniego i Erosa Zanchetty z Uniwersytetu Bolońskiego. Wersję pliku identyfikuje SHA-256 zapisany w provenance.json. Oficjalna strona opisuje konstrukcję zasobu i jego dwie licencje. W projekcie korzystamy z wariantu CC BY-SA 2.0. Kopia pobrana do przebudowania słownika pochodzi z repozytorium giodegas/morphit-lemmatizer, a adres kopii jest jawnie zapisany w metadanych. [Morph-it! autorów](https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it)

Drugim źródłem jest UniMorph Italian. README projektu podaje pochodzenie z Wikipedii oraz licencję CC BY-SA 3.0. Importer porównuje identyczne komórki paradygmatów, rozróżniając oznaczenia czasu, trybu, osoby i aspektu. Dla czasu przeszłego PFV odpowiada passato remoto, a IPFV imperfetto. Przy paradygmatach zwrotnych odłącza tylko jawnie zapisany klityk, a odrębne metadane hasła wskazują jego późniejsze użycie w zdaniu. [UniMorph Italian](https://github.com/unimorph/ita)

4654 komórki osobowe wybranych bazowych paradygmatów uzyskały zgodne formy w obu źródłach. Samą zgodność traktujemy jako kontrolę danych, a nie dowód poprawności każdej konstrukcji. Importer odrzuca formy skrócone, wymaga jednoznacznej formy w pozostałych komórkach i ma jawny wybór dopuszczalnych wariantów. Dla essere/avere wybiera imperativo sii/siate oraz abbi/abbiate. Dla ricevere wybiera passato remoto ricevetti/ricevette/ricevettero, a dla perdere imiesłów perso.

W Morph-it! poprawiono błędnie oznaczoną pierwszą osobę futuro w prendere, scegliere, ricevere, piangere, accendere, spegnere i proteggere, wykorzystując zgodną z osobą formę UniMorph. W riempire przyjęto riempie z UniMorph zamiast riempe. W mangiare wybrano współczesne manger- z Morph-it!, zamiast mangier- z UniMorph. Wszystkie korekty są opisane w provenance.json i testowane.

Tabele verbs.json oraz essere.json są pochodnymi udostępnianymi na CC BY-SA 3.0, z zachowaniem autorstwa obu źródeł. Wybór późniejszej wersji o tych samych elementach licencji dopuszcza §4b CC BY-SA 2.0. Źródła udostępniają dane bez gwarancji. [CC BY-SA 2.0, §4b](https://creativecommons.org/licenses/by-sa/2.0/legalcode.en), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

## Reguły składni i morfologii

- Rodzajniki zależą od rodzaju, liczby i początku słowa bezpośrednio po nich. To słowo może być przymiotnikiem lub określeniem dzierżawczym. [Treccani, articoli](https://www.treccani.it/enciclopedia/articoli_(La-grammatica-italiana)/)
- Pozycja przymiotnika zależy od jego znaczenia i funkcji. Przed rzeczownikiem udostępniono opisowe użycia piccolo, grande, nuovo, vecchio, giovane, caro, povero, bravo i cattivo. Kolory i przymiotniki relacyjne pozostają po rzeczowniku. [Treccani, aggettivi qualificativi](https://www.treccani.it/enciclopedia/aggettivi-qualificativi_(Enciclopedia-dell%27Italiano)/)
- W czasach złożonych wybór essere lub avere zależy od czasownika i jego użycia. Przy correre, volare i saltare przyjęto znaczenie aktywności z avere. Przy lavarsi, vestirsi, alzarsi i svegliarsi używane jest essere oraz uzgodnienie imiesłowu z podmiotem. [Treccani, avere o essere](https://www.treccani.it/enciclopedia/avere-o-essere_(La-grammatica-italiana)/)
- Strona bierna używa osobowej formy essere oraz uzgodnionego imiesłowu. W czasach złożonych zgadzają się zarówno stato, jak i imiesłów czasownika głównego. Wykonawca jest pominięty. [Treccani, ausiliari del passivo](https://www.treccani.it/magazine/lingua_italiana/speciali/i-perche-dell-italiano/09_sanso.html)
- Klityki dopełnienia występują przed czasownikiem osobowym. Lo, la, li i le poprzedzające złożoną formę wymagają uzgodnienia imiesłowu. Dla mi, ti, ci i vi generator wybiera dopuszczalny brak uzgodnienia. [Treccani, uso degli ausiliari e accordo](https://www.treccani.it/magazine/lingua_italiana/domande_e_risposte/grammatica/grammatica_084.html)
- W dodatnim imperativo tu/noi/voi klityk przyłącza się do końca czasownika. Rozkaz trzeciej osoby używa congiuntivo esortativo z klityką przed czasownikiem. Fa + lo daje fallo. W przeczącym tu używa się bezokolicznika. Generator konsekwentnie wybiera klitykę przed przeczącym rozkazem. [Treccani, imperativo](https://www.treccani.it/enciclopedia/imperativo_(Enciclopedia-dell%27Italiano)/), [Treccani, imperativo negativo](https://www.treccani.it/enciclopedia/imperativo-negativo_(La-grammatica-italiana)/)
- Samodzielne congiuntivo wyraża m.in. życzenie, zachętę lub wątpliwość. Generator stosuje che dla presente i pytania dubitatywnego, a magari dla życzeń w imperfetto i trapassato. Passato realizuje wyłącznie jako samodzielne pytanie dubitatywne. [Treccani, congiuntivo](https://www.treccani.it/enciclopedia/congiuntivo_(La-grammatica-italiana)/)
- Mio uzgadnia się z obiektem posiadanym. Przed niezmodyfikowaną pojedynczą nazwą krewnego pomijany jest rodzajnik określony. Qualificativo lub liczba mnoga przywracają rodzajnik. [Treccani, possessivi](https://www.treccani.it/enciclopedia/aggettivi-e-pronomi-possessivi_(La-grammatica-italiana)/)

## Rzeczowniki, przymiotniki i interpretacja

Listy 110 rzeczowników i 110 przymiotników, polskie tłumaczenia oraz konstrukcje czasowników są opracowane dla ćwiczenia. Formy mają jawny zapis w JSON. Odnośnik słownikowy przy haśle wskazuje miejsce weryfikacji, a nie indywidualne potwierdzenie każdej kombinacji przez słownik. Uovo zmienia rodzaj w liczbie mnogiej, a przymiotniki zgadzają się z uova w rodzaju żeńskim.

Dopełnienia lo/la/li/le są interpretowane jako inni uczestnicy niż podmiot. Jednoznaczne zbieżności io-mi, tu-ti, noi-ci i voi-vi wymagają wybrania hasła zwrotnego. Program kontroluje konstrukcję, uzgodnienie i szyk, a sens połączenia słów zależy od użytkownika. Rozszerzenie obejmuje osobowe formy czasowników, z bezokolicznikiem i participio passato używanymi wewnątrz konstrukcji. Gerundio i osobne ćwiczenie wszystkich form nieosobowych pozostają poza zakresem.

## Dwa zdania w presente

E łączy dwa zdania, ma wprowadza przeciwstawienie, a perché jest używane przyczynowo z indicativo. Obie części pozostają w presente. Mogą zawierać negację, stronę bierną i zwrotność. W tym ćwiczeniu pytanie jest wyłączone. Przecinek przed ma i jedna końcowa kropka są wybranym schematem redakcyjnym. Ograniczenie do presente jest cechą ćwiczenia.
