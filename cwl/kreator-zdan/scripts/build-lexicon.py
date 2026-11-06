"""Rebuild the authored noun/adjective lists and a UniMorph verb subset.
Usage: python3 scripts/build-lexicon.py /path/to/unimorph/ita /path/to/morph-it_048.txt
The downloaded source is not part of the application runtime.
"""

from collections import defaultdict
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
    source, morph = map(Path, sys.argv[1:3])
    entries = [line.split("|") for line in VERBS.splitlines()]
    entries.extend([
        ["lavarsi", "myć się", "sv"], ["vestirsi", "ubierać się", "sv"],
        ["alzarsi", "wstawać", "sv"], ["svegliarsi", "budzić się", "sv"],
    ])
    bases = {base_lemma(lemma) for lemma, _, _ in entries} | {"essere"}
    tables = read_morph_it(morph, bases)
    unimorph = read_unimorph(source, bases)
    matches = 0
    paradigms = {}
    for lemma in sorted(bases):
        forms = {}
        for tense, (morph_tag, uni_tag) in TENSE_TAGS.items():
            values = []
            for person, number in PERSONS:
                if tense == "imperativo" and (person, number) == (1, "s"):
                    values.append("")
                    continue
                # Italian uses the present subjunctive for a third-person exhortation.
                tag = "sub+pres" if tense == "imperativo" and person == 3 else morph_tag
                candidates = tables[lemma, f"{tag}+{person}+{number}"]
                union_tag = uni_tag.format(p=person, n=number.upper() + ("G" if number == "s" else "L"))
                uni_forms = unimorph[lemma, union_tag]
                # Correct mistagged 1sg future forms and riempire 3sg in Morph-it!.
                if tense == "futuro" and person == 1 and number == "s" and not any(f.endswith("ò") for f in candidates):
                    candidates = {f for f in uni_forms if f.endswith("ò")}
                if (lemma, tense, person, number) == ("riempire", "presente", 3, "s"):
                    candidates = uni_forms
                agreement = candidates & uni_forms
                matches += bool(agreement)
                preferred = PREFERRED.get((lemma, tense, person, number))
                if preferred:
                    assert preferred in candidates, (lemma, tense, preferred, candidates)
                values.append(preferred or select(agreement or candidates, (lemma, tense, person, number)))
            forms[tense] = values
        participles = tables[lemma, "part+past+s+m"]
        participle = "perso" if lemma == "perdere" else select(participles, (lemma, "participio"))
        paradigms[lemma] = dict(forms=forms, participle=participle)
    verbs = []
    for lemma, translation, constructions in entries:
        base = base_lemma(lemma)
        reflexive = lemma != base
        verbs.append(dict(
            id=lemma, lemma=lemma, translation=translation, constructions=constructions.split(","),
            **paradigms[base], base=base, reflexive=reflexive,
            auxiliary="essere" if reflexive or lemma in ESSERE_VERBS else "avere",
            passivizable="svo" in constructions and lemma != "avere",
            source=MORPH_URL, usageSource=f"https://www.treccani.it/vocabolario/{base}/",
        ))
    save("nouns", nouns)
    save("adjectives", adjectives)
    save("verbs", verbs)
    save("essere", paradigms["essere"])
    save("provenance", dict(
        verbSource=MORPH_URL, verbAuthors="Marco Baroni and Eros Zanchetta, Morph-it! 0.48 (2009)",
        morphMirror="https://raw.githubusercontent.com/giodegas/morphit-lemmatizer/master/master/morph-it_048.txt",
        morphSha256=hashlib.sha256(morph.read_bytes()).hexdigest(),
        unimorphSource="https://github.com/unimorph/ita/blob/master/ita",
        unimorphSha256=hashlib.sha256(source.read_bytes()).hexdigest(),
        verbLicense="Morph-it!: CC BY-SA 2.0; UniMorph Italian: CC BY-SA 3.0; combined derivative table: CC BY-SA 3.0.",
        modifications="Selected explicit personal forms from Morph-it!; used matching UniMorph forms to resolve alternatives; discarded truncated variants and cliticized source forms; supplied metadata, reflexive entries and Polish translations. Compound forms are composed at runtime.",
        matchingUniMorphSlots=matches,
        corrections=[
            "Morph-it!: 1sg future for prendere, scegliere, ricevere, piangere, accendere, spegnere, proteggere corrected from mislabeled 3sg using UniMorph.",
            "Morph-it!: riempire 3sg present riempe corrected to riempie using UniMorph.",
            "UniMorph mangiare future/conditional mangier- avoided in favour of Morph-it! manger-.",
            "Unambiguous full forms selected; avere/essere imperatives abbi/abbiate and sii/siate selected; ricevere past ricevetti/ricevette/ricevettero and perdere participle perso selected."
        ],
        licenseSource=MORPH_URL + "#licensing_information",
        derivativeLicense="https://creativecommons.org/licenses/by-sa/3.0/",
        derivativeLicenseBasis="https://creativecommons.org/licenses/by-sa/2.0/legalcode.en#section4",
        warranty="Source data are supplied as-is, without warranty. See the source licenses.",
        grammaticalScope="Personal indicative, subjunctive, conditional and imperative. Passive with essere; four authored reflexive lemma entries; simple and compound forms; intransitive motion/activity readings with their selected auxiliary.",

        nounAdjectiveMethod="Authored lists and explicit inflections; Treccani links are lookup references.",
        counts=dict(nouns=len(nouns), adjectives=len(adjectives), verbs=len(verbs)),
    ))
    print(f"{len(verbs)} verbs; {matches} personal slots independently matched in UniMorph.")


MORPH_URL = "https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it"
PERSONS = [(p, n) for n in ("s", "p") for p in range(1, 4)]
TENSE_TAGS = {
    "presente": ("ind+pres", "V;IND;PRS;{p};{n}"),
    "imperfetto": ("ind+impf", "V;IND;PST;{p};{n};IPFV"),
    "futuro": ("ind+fut", "V;IND;FUT;{p};{n}"),
    "passatoRemoto": ("ind+past", "V;IND;PST;{p};{n};PFV"),
    "congiuntivoPresente": ("sub+pres", "V;SBJV;PRS;{p};{n}"),
    "congiuntivoImperfetto": ("sub+impf", "V;SBJV;PST;{p};{n}"),
    "condizionalePresente": ("cond+pres", "V;COND;{p};{n}"),
    "imperativo": ("impr+pres", "V;POS;IMP;{p};{n}"),
}
ESSERE_VERBS = {"partire", "arrivare", "entrare", "uscire", "andare", "tornare", "restare", "cadere"}
PREFERRED = {
    ("essere", "presente", 3, "s"): "è",
    ("essere", "imperativo", 2, "s"): "sii", ("essere", "imperativo", 2, "p"): "siate",
    ("avere", "imperativo", 2, "s"): "abbi", ("avere", "imperativo", 2, "p"): "abbiate",
    ("ricevere", "passatoRemoto", 1, "s"): "ricevetti",
    ("ricevere", "passatoRemoto", 3, "s"): "ricevette",
    ("ricevere", "passatoRemoto", 3, "p"): "ricevettero",
}


def base_lemma(lemma):
    return lemma[:-2] + "e" if lemma.endswith("si") else lemma


def select(forms, slot):
    if len(forms) != 1:
        raise ValueError(f"Missing or ambiguous form {slot}: {sorted(forms)}")
    return next(iter(forms))


def read_morph_it(path, wanted):
    tables = defaultdict(set)
    for row in path.read_text(encoding="latin1").splitlines():
        fields = row.split("\t")
        if len(fields) != 3:
            continue
        form, lemma, tags = fields
        if lemma in wanted and tags.startswith(("VER:", "AUX:")) and form[-1] in "aeiouàèéìòù":
            tables[lemma, tags.split(":")[1]].add(form)
    return tables


def read_unimorph(path, wanted):
    tables = defaultdict(set)
    for row in path.read_text().splitlines():
        fields = row.split("\t")
        if len(fields) != 3:
            continue
        lemma, form, tags = fields
        base = base_lemma(lemma)
        if base not in wanted:
            continue
        # Keep only independent finite forms or an explicitly separated reflexive clitic.
        words = form.split()
        if lemma != base and len(words) == 2 and words[0] in {"mi","ti","si","ci","vi"}:
            form = words[1]
        elif lemma != base or len(words) != 1:
            continue
        tables[base, tags].add(form)
    return tables


if __name__ == "__main__":
    main()
