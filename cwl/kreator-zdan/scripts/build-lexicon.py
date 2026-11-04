"""Rebuild the authored noun/adjective lists and a UniMorph verb subset.
Usage: python3 scripts/build-lexicon.py /path/to/unimorph/ita
The downloaded source is not part of the application runtime.
"""

import csv
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/data"
NOUNS = """ragazza|ragazze|f|dziewczynka
ragazzo|ragazzi|m|chłopiec
bambino|bambini|m|dziecko, chłopiec
bambina|bambine|f|dziewczynka, dziecko
donna|donne|f|kobieta
uomo|uomini|m|mężczyzna
amico|amici|m|przyjaciel
amica|amiche|f|przyjaciółka
studente|studenti|m|student
studentessa|studentesse|f|studentka
insegnante|insegnanti|m|nauczyciel (rodzaj męski)
medico|medici|m|lekarz
cuoco|cuochi|m|kucharz
fratello|fratelli|m|brat
sorella|sorelle|f|siostra
padre|padri|m|ojciec
madre|madri|f|matka
nonno|nonni|m|dziadek
nonna|nonne|f|babcia
zio|zii|m|wujek
zia|zie|f|ciocia
vicino|vicini|m|sąsiad
vicina|vicine|f|sąsiadka
attore|attori|m|aktor
attrice|attrici|f|aktorka
cantante|cantanti|m|piosenkarz (rodzaj męski)
pittore|pittori|m|malarz
scrittore|scrittori|m|pisarz
cane|cani|m|pies
gatto|gatti|m|kot
cavallo|cavalli|m|koń
uccello|uccelli|m|ptak
pesce|pesci|m|ryba
coniglio|conigli|m|królik
leone|leoni|m|lew
tigre|tigri|f|tygrys
mucca|mucche|f|krowa
pecora|pecore|f|owca
farfalla|farfalle|f|motyl
ape|api|f|pszczoła
libro|libri|m|książka
quaderno|quaderni|m|zeszyt
giornale|giornali|m|gazeta
lettera|lettere|f|list
penna|penne|f|długopis
matita|matite|f|ołówek
tavolo|tavoli|m|stół
sedia|sedie|f|krzesło
porta|porte|f|drzwi
finestra|finestre|f|okno
casa|case|f|dom
scuola|scuole|f|szkoła
negozio|negozi|m|sklep
strada|strade|f|ulica
piazza|piazze|f|plac
giardino|giardini|m|ogród
parco|parchi|m|park
albero|alberi|m|drzewo
fiore|fiori|m|kwiat
foglia|foglie|f|liść
mela|mele|f|jabłko
pera|pere|f|gruszka
arancia|arance|f|pomarańcza
banana|banane|f|banan
limone|limoni|m|cytryna
pomodoro|pomodori|m|pomidor
patata|patate|f|ziemniak
carota|carote|f|marchewka
pizza|pizze|f|pizza
panino|panini|m|kanapka
biscotto|biscotti|m|ciastko
torta|torte|f|ciasto
gelato|gelati|m|lody, porcja lodów
uovo|uova|m|jajko
piatto|piatti|m|talerz
bicchiere|bicchieri|m|szklanka
tazza|tazze|f|filiżanka
bottiglia|bottiglie|f|butelka
cucchiaio|cucchiai|m|łyżka
forchetta|forchette|f|widelec
coltello|coltelli|m|nóż
borsa|borse|f|torba
zaino|zaini|m|plecak
ombrello|ombrelli|m|parasol
orologio|orologi|m|zegarek
telefono|telefoni|m|telefon
chiave|chiavi|f|klucz
macchina|macchine|f|samochód
bicicletta|biciclette|f|rower
treno|treni|m|pociąg
aereo|aerei|m|samolot
barca|barche|f|łódź
fotografia|fotografie|f|fotografia
quadro|quadri|m|obraz
canzone|canzoni|f|piosenka
storia|storie|f|historia
parola|parole|f|słowo
domanda|domande|f|pytanie
risposta|risposte|f|odpowiedź
problema|problemi|m|problem
esercizio|esercizi|m|ćwiczenie
regalo|regali|m|prezent
vestito|vestiti|m|sukienka, ubranie
camicia|camicie|f|koszula
scarpa|scarpe|f|but
cappello|cappelli|m|kapelusz
valigia|valigie|f|walizka
specchio|specchi|m|lustro
spettacolo|spettacoli|m|przedstawienie
sogno|sogni|m|sen"""
# Four forms are explicit in the emitted JSON. Exceptional plurals are authored here.
ADJECTIVES = """piccolo|mały
grande|duży
alto|wysoki
basso|niski
lungo|długi
corto|krótki
nuovo|nowy
vecchio|stary
giovane|młody
rosso|czerwony
nero|czarny
bianco|biały
verde|zielony
giallo|żółty
azzurro|błękitny
grigio|szary
caldo|ciepły
freddo|zimny
pulito|czysty
sporco|brudny
aperto|otwarty
chiuso|zamknięty
pieno|pełny
vuoto|pusty
ricco|bogaty
povero|biedny
facile|łatwy
difficile|trudny
semplice|prosty
complicato|skomplikowany
veloce|szybki
lento|powolny
forte|silny
debole|słaby
felice|szczęśliwy
triste|smutny
contento|zadowolony
stanco|zmęczony
sano|zdrowy
malato|chory
tranquillo|spokojny
nervoso|nerwowy
gentile|uprzejmy
simpatico|sympatyczny
antipatico|niesympatyczny
intelligente|inteligentny
curioso|ciekawy, dociekliwy
attento|uważny
distratto|roztargniony
coraggioso|odważny
timido|nieśmiały
generoso|hojny
onesto|uczciwy
sincero|szczery
serio|poważny
divertente|zabawny
interessante|interesujący
noioso|nudny
famoso|sławny
importante|ważny
utile|użyteczny
inutile|bezużyteczny
necessario|potrzebny
possibile|możliwy
impossibile|niemożliwy
normale|normalny
speciale|specjalny
diverso|różny
uguale|jednakowy
libero|wolny, swobodny
occupato|zajęty
pronto|gotowy
sicuro|bezpieczny, pewny
pericoloso|niebezpieczny
caro|drogi
economico|ekonomiczny, niedrogi
costoso|kosztowny
leggero|lekki
pesante|ciężki
duro|twardy
morbido|miękki
dolce|słodki
amaro|gorzki
salato|słony
fresco|świeży
secco|suchy
bagnato|mokry
rotondo|okrągły
quadrato|kwadratowy
stretto|wąski
largo|szeroki
profondo|głęboki
luminoso|jasny, świetlisty
scuro|ciemny
silenzioso|cichy
rumoroso|hałaśliwy
moderno|nowoczesny
antico|dawny, zabytkowy
italiano|włoski
polacco|polski
francese|francuski
inglese|angielski
tedesco|niemiecki
spagnolo|hiszpański
sportivo|sportowy
musicale|muzyczny
naturale|naturalny
artificiale|sztuczny
locale|lokalny
internazionale|międzynarodowy"""
VERBS = """mangiare|jeść|svo,sv
bere|pić|svo,sv
leggere|czytać|svo,sv
scrivere|pisać|svo,sv
guardare|oglądać|svo
ascoltare|słuchać|svo
comprare|kupować|svo
vendere|sprzedawać|svo
aprire|otwierać|svo
chiudere|zamykać|svo
prendere|brać|svo
portare|nieść|svo
cercare|szukać|svo
trovare|znajdować|svo
vedere|widzieć|svo
conoscere|znać|svo
amare|kochać|svo
odiare|nienawidzić|svo
preferire|woleć|svo
scegliere|wybierać|svo
preparare|przygotowywać|svo
cucinare|gotować|svo,sv
lavare|myć|svo
pulire|czyścić|svo
tagliare|ciąć|svo
usare|używać|svo
imparare|uczyć się czegoś|svo
studiare|studiować, uczyć się|svo,sv
insegnare|uczyć, nauczać czegoś|svo
spiegare|wyjaśniać|svo
capire|rozumieć|svo
ricordare|pamiętać|svo
dimenticare|zapominać|svo
aspettare|czekać na|svo
aiutare|pomagać|svo
chiamare|wołać|svo
salutare|pozdrawiać|svo
incontrare|spotykać|svo
visitare|odwiedzać|svo
invitare|zapraszać|svo
ringraziare|dziękować komuś|svo
accompagnare|towarzyszyć komuś|svo
seguire|śledzić, podążać za|svo
fermare|zatrzymywać kogoś lub coś|svo
lasciare|zostawiać|svo
perdere|gubić, tracić|svo
ricevere|otrzymywać|svo
mandare|wysyłać|svo
spedire|wysyłać pocztą|svo
pagare|opłacać coś|svo
contare|liczyć|svo
misurare|mierzyć|svo
pesare|ważyć coś|svo
costruire|budować|svo
riparare|naprawiać|svo
disegnare|rysować|svo,sv
dipingere|malować|svo,sv
fotografare|fotografować|svo
cantare|śpiewać|svo,sv
suonare|grać na instrumencie|svo
ballare|tańczyć|sv
nuotare|pływać|sv
camminare|chodzić|sv
correre|biegać|sv
dormire|spać|sv
riposare|odpoczywać|sv
lavorare|pracować|sv
viaggiare|podróżować|sv
partire|wyjeżdżać|sv
arrivare|przybywać|sv
entrare|wchodzić|sv
uscire|wychodzić|sv
andare|iść|sv
tornare|wracać|sv
restare|pozostawać|sv
ridere|śmiać się|sv
piangere|płakać|sv
sorridere|uśmiechać się|sv
cadere|upadać|sv
saltare|skakać|sv
volare|latać|sv
telefonare|telefonować (bez wskazania odbiorcy)|sv
parlare|mówić (bez wskazania rozmówcy)|sv
fare|robić|svo
avere|mieć, posiadać|svo
finire|kończyć coś|svo
cominciare|zaczynać coś|svo
continuare|kontynuować coś|svo
ripetere|powtarzać|svo
tradurre|tłumaczyć|svo
correggere|poprawiać|svo
accendere|włączać|svo
spegnere|wyłączać|svo
rompere|łamać, tłuc|svo
coprire|przykrywać|svo
scoprire|odkrywać|svo
riempire|napełniać|svo
svuotare|opróżniać|svo
spostare|przesuwać|svo
raccogliere|zbierać|svo
ordinare|zamawiać|svo
servire|serwować coś|svo
offrire|oferować|svo
accettare|akceptować|svo
rifiutare|odrzucać|svo
rispettare|szanować|svo
proteggere|chronić|svo
abbracciare|obejmować|svo
baciare|całować|svo
sognare|śnić|sv"""


def save(name, values):
    (DATA / f"{name}.json").write_text(
        json.dumps(values, ensure_ascii=False, indent=2) + "\n"
    )


def main():
    nouns = []
    for line in NOUNS.splitlines():
        lemma, plural, gender, translation = line.split("|")
        onset = (
            "vowel"
            if lemma[0] in "aeiou"
            else "special"
            if re.match(r"(s[^aeiou]|z|gn|ps|pn|x|y)", lemma)
            else "normal"
        )
        nouns.append(
            dict(
                id=lemma,
                lemma=lemma,
                translation=translation,
                gender=gender,
                forms=dict(sg=lemma, pl=plural),
                onset=onset,
                source=f"https://www.treccani.it/vocabolario/{lemma}/",
            )
        )
    # uovo changes gender in the plural; make the exception explicit in the data.
    next(n for n in nouns if n["id"] == "uovo")["pluralGender"] = "f"
    adjectives = []
    exceptions = {
        "lungo": ["lungo", "lunga", "lunghi", "lunghe"],
        "bianco": ["bianco", "bianca", "bianchi", "bianche"],
        "ricco": ["ricco", "ricca", "ricchi", "ricche"],
        "simpatico": ["simpatico", "simpatica", "simpatici", "simpatiche"],
        "antipatico": ["antipatico", "antipatica", "antipatici", "antipatiche"],
        "economico": ["economico", "economica", "economici", "economiche"],
        "fresco": ["fresco", "fresca", "freschi", "fresche"],
        "secco": ["secco", "secca", "secchi", "secche"],
        "largo": ["largo", "larga", "larghi", "larghe"],
        "antico": ["antico", "antica", "antichi", "antiche"],
        "polacco": ["polacco", "polacca", "polacchi", "polacche"],
        "tedesco": ["tedesco", "tedesca", "tedeschi", "tedesche"],
    }
    for line in ADJECTIVES.splitlines():
        lemma, translation = line.split("|")
        forms = exceptions.get(
            lemma,
            [
                lemma,
                lemma[:-1] + "a",
                lemma[:-1] if lemma.endswith("io") else lemma[:-1] + "i",
                lemma[:-1] + "e",
            ]
            if lemma.endswith("o")
            else [lemma, lemma, lemma[:-1] + "i", lemma[:-1] + "i"],
        )
        adjectives.append(
            dict(
                id=lemma,
                lemma=lemma,
                translation=translation,
                forms=dict(zip(["m_sg", "f_sg", "m_pl", "f_pl"], forms)),
                position="after",
                source=f"https://www.treccani.it/vocabolario/{lemma}/",
            )
        )
    wanted = {l.split("|")[0] for l in VERBS.splitlines()}
    tables = {}
    source = Path(sys.argv[1])
    for row in csv.reader(source.open(), delimiter="\t"):
        if len(row) != 3:
            continue
        lemma, form, tags = row
        reflexive = lemma.endswith("si") and lemma[:-2] + "e" in wanted
        if reflexive:
            lemma = lemma[:-2] + "e"
            if form.split(" ")[0] not in ["mi", "ti", "si", "ci", "vi"]:
                continue
            form = form.split(" ", 1)[1]
        if lemma not in wanted:
            continue
        for tense, pattern in [
            ("presente", "V;IND;PRS;"),
            ("imperfetto", "V;IND;PST;"),
            ("futuro", "V;IND;FUT;"),
        ]:
            if not tags.startswith(pattern):
                continue
            if tense == "imperfetto" and "IPFV" not in tags:
                continue
            fields = tags.split(";")
            if fields[3] not in ["1", "2", "3"] or fields[4] not in ["SG", "PL"]:
                continue
            key = (lemma, tense, int(fields[3]) - 1 + (3 if fields[4] == "PL" else 0))
            tables.setdefault(key, []).append(form)
    verbs = []
    missing = []

    # Independent, authored paradigm expansions for entries absent from UniMorph.
    # Runtime always consumes explicit JSON forms, never these expansion rules.
    def authored(lemma, tense):
        if lemma == "avere":
            return {
                "presente": "ho hai ha abbiamo avete hanno",
                "imperfetto": "avevo avevi aveva avevamo avevate avevano",
                "futuro": "avrò avrai avrà avremo avrete avranno",
            }[tense].split()
        if lemma == "uscire" and tense == "presente":
            return "esco esci esce usciamo uscite escono".split()
        if lemma == "tradurre":
            return {
                "presente": "traduco traduci traduce traduciamo traducete traducono",
                "imperfetto": "traducevo traducevi traduceva traducevamo traducevate traducevano",
                "futuro": "tradurrò tradurrai tradurrà tradurremo tradurrete tradurranno",
            }[tense].split()
        root = lemma[:-3]
        vowel = lemma[-3]
        if tense == "imperfetto":
            return [
                root + vowel + e for e in ["vo", "vi", "va", "vamo", "vate", "vano"]
            ]
        if tense == "futuro":
            stem = root + ("e" if vowel == "a" else vowel) + "r"
            if lemma.endswith(("ciare", "giare")):
                stem = root[:-1] + "er"
            if lemma.endswith(("care", "gare")):
                stem = root + "her"
            return [stem + e for e in ["ò", "ai", "à", "emo", "ete", "anno"]]
        if lemma == "finire":
            return "finisco finisci finisce finiamo finite finiscono".split()
        endings = {
            "a": ["o", "i", "a", "iamo", "ate", "ano"],
            "e": ["o", "i", "e", "iamo", "ete", "ono"],
            "i": ["o", "i", "e", "iamo", "ite", "ono"],
        }[vowel]
        return [
            (root[:-1] if root.endswith("i") and e.startswith("i") else root) + e
            for e in endings
        ]

    for line in VERBS.splitlines():
        lemma, translation, constructions = line.split("|")
        forms = {}
        for tense in ["presente", "imperfetto", "futuro"]:
            fs = []
            for i in range(6):
                candidates = tables.get((lemma, tense, i), [])
                if not candidates:
                    fs.append(authored(lemma, tense)[i])
                else:
                    fs.append(candidates[0])
            forms[tense] = fs
        if lemma == "mangiare":
            forms["futuro"] = [
                "mangerò",
                "mangerai",
                "mangerà",
                "mangeremo",
                "mangerete",
                "mangeranno",
            ]
        verbs.append(
            dict(
                id=lemma,
                lemma=lemma,
                translation=translation,
                constructions=constructions.split(","),
                forms=forms,
                source=(
                    "https://github.com/unimorph/ita"
                    if (lemma, "presente", 0) in tables
                    else "https://static.zanichelli.it/catalogo/assets/a03.9788808128300.pdf"
                ),
                usageSource=f"https://www.treccani.it/vocabolario/{lemma}/",
            )
        )
    if missing:
        raise ValueError(missing)
    save("nouns", nouns)
    save("adjectives", adjectives)
    save("verbs", verbs)
    save(
        "provenance",
        dict(
            verbSource="https://github.com/unimorph/ita/blob/master/ita",
            verbLicense="CC BY-SA 3.0",
            verbSourceSha256=hashlib.sha256(source.read_bytes()).hexdigest(),
            modifications="Selected indicative forms from direct or pronominal paradigms (clitics removed in simple tenses); supplied absent paradigms from authored rule expansions; added Polish translations and supported construction labels.",
            nounAdjectiveMethod="Authored lists and explicit inflections; rule-based review with Treccani. Per-entry links are lookup references, not a claim of independent dictionary certification.",
            counts=dict(nouns=len(nouns), adjectives=len(adjectives), verbs=len(verbs)),
        ),
    )
    print(
        "Wrote",
        len(nouns),
        "nouns,",
        len(adjectives),
        "adjectives,",
        len(verbs),
        "verbs",
    )


if __name__ == "__main__":
    main()
