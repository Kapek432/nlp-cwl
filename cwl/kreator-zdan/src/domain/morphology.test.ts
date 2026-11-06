import { expect, it } from "vitest";
import { lexicon } from "../data/lexicon";
import { buildSentence, realizePhrase } from "./grammar";
import type { BuilderState, PhraseChoice, Tense } from "./types";
const book: PhraseChoice = {
  nounId: "libro",
  adjectiveId: null,
  number: "sg",
  article: "definite",
};
const io: BuilderState = {
  subject: { kind: "pronoun", pronounId: "io" },
  verbId: "leggere",
  construction: "svo",
  object: book,
  tense: "presente",
};
const sentence = (patch: Partial<BuilderState>) =>
  buildSentence({ ...io, ...patch }, lexicon);
it.each([
  ["passatoProssimo", "Io ho letto il libro."],
  ["passatoRemoto", "Io lessi il libro."],
  ["trapassatoProssimo", "Io avevo letto il libro."],
  ["trapassatoRemoto", "Io ebbi letto il libro."],
  ["futuroAnteriore", "Io avrò letto il libro."],
  ["congiuntivoPresente", "Che io legga il libro!"],
  ["congiuntivoPassato", "Che io abbia letto il libro?"],
  ["congiuntivoImperfetto", "Magari io leggessi il libro!"],
  ["congiuntivoTrapassato", "Magari io avessi letto il libro!"],
  ["condizionalePresente", "Io leggerei il libro."],
  ["condizionalePassato", "Io avrei letto il libro."],
] as [Tense, string][])("%s", (tense, text) =>
  expect(sentence({ tense }).text).toBe(text),
);
it.each([
  ["io", "mi lavo"],
  ["tu", "ti lavi"],
  ["lei", "si lava"],
  ["noi", "ci laviamo"],
  ["voi", "vi lavate"],
  ["loro", "si lavano"],
])("zwrotność %s", (pronounId, verb) =>
  expect(
    sentence({
      subject: { kind: "pronoun", pronounId },
      construction: "sv",
      verbId: "lavarsi",
      object: null,
    }).verb,
  ).toBe(verb),
);
it("łączy negację, pytanie i zgodność żeńskiego podmiotu zwrotnego", () => {
  expect(
    sentence({
      subject: { kind: "pronoun", pronounId: "noi" },
      gender: "f",
      verbId: "vestirsi",
      construction: "sv",
      tense: "passatoProssimo",
      negative: true,
      question: true,
    }).text,
  ).toBe("Noi non ci siamo vestite?");
});
it("uzgadnia bierną formę z pacjentem i pomija wykonawcę", () => {
  expect(
    sentence({
      subject: {
        kind: "noun",
        phrase: { ...book, nounId: "lettera", number: "pl" },
      },
      voice: "passive",
      tense: "passatoProssimo",
      object: null,
    }).text,
  ).toBe("Le lettere sono state lette.");
});
it("uzgadnia imiesłów z klityką biernikową", () => {
  expect(
    sentence({ objectPronoun: "le", tense: "passatoProssimo", negative: true })
      .text,
  ).toBe("Io non le ho lette.");
  expect(sentence({ objectPronoun: "la", tense: "passatoProssimo" }).text).toBe(
    "Io l’ho letta.",
  );
});
it.each([
  ["tu", "fare", "lo", false, "Fallo!"],
  ["tu", "leggere", "la", true, "Non la leggere!"],
  ["noi", "leggere", "lo", false, "Leggiamolo!"],
  ["voi", "leggere", "le", false, "Leggetele!"],
  ["lei", "leggere", "lo", false, "Lo legga!"],
  ["loro", "leggere", "lo", false, "Lo leggano!"],
] as const)(
  "rozkaz %s %s %s",
  (pronounId, verbId, objectPronoun, negative, text) =>
    expect(
      sentence({
        subject: { kind: "pronoun", pronounId },
        verbId,
        objectPronoun,
        negative,
        tense: "imperativo",
      }).text,
    ).toBe(text),
);
it("odrzuca rozkaz dla io i stronę bierną dla zwrotnego", () => {
  expect(sentence({ tense: "imperativo" }).complete).toBe(false);
  expect(
    sentence({ voice: "passive", verbId: "lavarsi", construction: "sv" })
      .complete,
  ).toBe(false);
});
it("dobiera rodzajnik do pierwszego wymawianego słowa", () => {
  expect(
    realizePhrase(
      { ...book, nounId: "amica", adjectiveId: "piccolo", position: "before" },
      lexicon,
    )?.text,
  ).toBe("la piccola amica");
  expect(
    realizePhrase(
      {
        ...book,
        nounId: "studente",
        adjectiveId: "vecchio",
        position: "before",
      },
      lexicon,
    )?.text,
  ).toBe("il vecchio studente");
});

it.each([
  [
    "passatoRemoto",
    "mangiare",
    ["mangiai", "mangiasti", "mangiò", "mangiammo", "mangiaste", "mangiarono"],
  ],
  [
    "congiuntivoPresente",
    "mangiare",
    ["mangi", "mangi", "mangi", "mangiamo", "mangiate", "mangino"],
  ],
  [
    "congiuntivoImperfetto",
    "mangiare",
    [
      "mangiassi",
      "mangiassi",
      "mangiasse",
      "mangiassimo",
      "mangiaste",
      "mangiassero",
    ],
  ],
  [
    "condizionalePresente",
    "mangiare",
    [
      "mangerei",
      "mangeresti",
      "mangerebbe",
      "mangeremmo",
      "mangereste",
      "mangerebbero",
    ],
  ],
  [
    "passatoRemoto",
    "bere",
    ["bevvi", "bevesti", "bevve", "bevemmo", "beveste", "bevvero"],
  ],
  [
    "congiuntivoPresente",
    "fare",
    ["faccia", "faccia", "faccia", "facciamo", "facciate", "facciano"],
  ],
  [
    "congiuntivoImperfetto",
    "fare",
    ["facessi", "facessi", "facesse", "facessimo", "faceste", "facessero"],
  ],
  [
    "condizionalePresente",
    "andare",
    ["andrei", "andresti", "andrebbe", "andremmo", "andreste", "andrebbero"],
  ],
  [
    "passatoProssimo",
    "leggere",
    [
      "ho letto",
      "hai letto",
      "ha letto",
      "abbiamo letto",
      "avete letto",
      "hanno letto",
    ],
  ],
  [
    "trapassatoProssimo",
    "leggere",
    [
      "avevo letto",
      "avevi letto",
      "aveva letto",
      "avevamo letto",
      "avevate letto",
      "avevano letto",
    ],
  ],
  [
    "trapassatoRemoto",
    "leggere",
    [
      "ebbi letto",
      "avesti letto",
      "ebbe letto",
      "avemmo letto",
      "aveste letto",
      "ebbero letto",
    ],
  ],
  [
    "futuroAnteriore",
    "leggere",
    [
      "avrò letto",
      "avrai letto",
      "avrà letto",
      "avremo letto",
      "avrete letto",
      "avranno letto",
    ],
  ],
  [
    "congiuntivoPassato",
    "leggere",
    [
      "abbia letto",
      "abbia letto",
      "abbia letto",
      "abbiamo letto",
      "abbiate letto",
      "abbiano letto",
    ],
  ],
  [
    "congiuntivoTrapassato",
    "leggere",
    [
      "avessi letto",
      "avessi letto",
      "avesse letto",
      "avessimo letto",
      "aveste letto",
      "avessero letto",
    ],
  ],
  [
    "condizionalePassato",
    "leggere",
    [
      "avrei letto",
      "avresti letto",
      "avrebbe letto",
      "avremmo letto",
      "avreste letto",
      "avrebbero letto",
    ],
  ],
] as [Tense, string, string[]][])(
  "sześć osób %s %s",
  (tense, verbId, expected) => {
    const verb = lexicon.verbs.find((v) => v.id === verbId)!;
    expect(
      ["io", "tu", "lui", "noi", "voi", "loro"].map(
        (pronounId) =>
          sentence({
            tense,
            verbId,
            construction: verb.constructions[0],
            subject: { kind: "pronoun", pronounId },
          }).verb,
      ),
    ).toEqual(expected);
  },
);
it.each([
  ["presente", "sono lette"],
  ["imperfetto", "erano lette"],
  ["passatoRemoto", "furono lette"],
  ["futuro", "saranno lette"],
  ["trapassatoProssimo", "erano state lette"],
  ["trapassatoRemoto", "furono state lette"],
  ["futuroAnteriore", "saranno state lette"],
  ["congiuntivoPresente", "siano lette"],
  ["congiuntivoImperfetto", "fossero lette"],
  ["congiuntivoPassato", "siano state lette"],
  ["congiuntivoTrapassato", "fossero state lette"],
  ["condizionalePresente", "sarebbero lette"],
  ["condizionalePassato", "sarebbero state lette"],
  ["imperativo", "siano lette"],
] as [Tense, string][])("bierna %s", (tense, verb) =>
  expect(
    sentence({
      tense,
      voice: "passive",
      subject: {
        kind: "noun",
        phrase: { ...book, nounId: "lettera", number: "pl" },
      },
    }).verb,
  ).toBe(verb),
);
it.each([
  ["lavarsi", "tu", false, "Lavati!"],
  ["lavarsi", "tu", true, "Non ti lavare!"],
  ["alzarsi", "noi", false, "Alziamoci!"],
  ["vestirsi", "voi", false, "Vestitevi!"],
  ["svegliarsi", "lei", false, "Si svegli!"],
  ["svegliarsi", "loro", true, "Non si sveglino!"],
] as const)("rozkaz zwrotny %s %s", (verbId, pronounId, negative, text) =>
  expect(
    sentence({
      verbId,
      subject: { kind: "pronoun", pronounId },
      construction: "sv",
      tense: "imperativo",
      negative,
    }).text,
  ).toBe(text),
);
it.each([
  ["lo", "l’ha salutato"],
  ["la", "l’ha salutata"],
  ["li", "li ha salutati"],
  ["le", "le ha salutate"],
  ["mi", "mi ha salutato"],
  ["ti", "ti ha salutato"],
  ["ci", "ci ha salutato"],
  ["vi", "vi ha salutato"],
] as const)("klityka %s w czasie złożonym", (objectPronoun, verb) =>
  expect(
    sentence({
      objectPronoun,
      verbId: "salutare",
      subject: { kind: "pronoun", pronounId: "lui" },
      tense: "passatoProssimo",
    }).verb,
  ).toBe(verb),
);
it("uzgadnia rodzaj i liczbę także dla intransytywnego essere", () => {
  expect(
    sentence({
      verbId: "andare",
      construction: "sv",
      subject: { kind: "pronoun", pronounId: "lei" },
      tense: "passatoProssimo",
    }).text,
  ).toBe("Lei è andata.");
  expect(
    sentence({
      verbId: "partire",
      construction: "sv",
      subject: { kind: "pronoun", pronounId: "noi" },
      gender: "f",
      tense: "condizionalePassato",
    }).text,
  ).toBe("Noi saremmo partite.");
  expect(
    sentence({
      verbId: "correre",
      construction: "sv",
      tense: "passatoProssimo",
    }).text,
  ).toBe("Io ho corso.");
});
it("odrzuca bierne avere i zachowuje formy irregularnych imiesłowów", () => {
  expect(sentence({ verbId: "avere", voice: "passive" }).complete).toBe(false);
  for (const [verbId, verb] of [
    ["tradurre", "ho tradotto"],
    ["scrivere", "ho scritto"],
    ["rompere", "ho rotto"],
    ["scegliere", "ho scelto"],
  ])
    expect(sentence({ verbId, tense: "passatoProssimo" }).verb).toBe(verb);
});
it("odróżnia przyszłą 1sg od 3sg i poprawia riempire", () => {
  for (const verbId of [
    "prendere",
    "scegliere",
    "ricevere",
    "piangere",
    "accendere",
    "spegnere",
    "proteggere",
  ]) {
    const forms = lexicon.verbs.find((v) => v.id === verbId)!.forms.futuro;
    expect(forms[0]).toMatch(/ò$/);
    expect(forms[2]).toMatch(/à$/);
  }
  expect(
    lexicon.verbs.find((v) => v.id === "riempire")!.forms.presente[2],
  ).toBe("riempie");
});
it("stosuje wskazanie, dzierżawczość i ograniczenia pozycji", () => {
  expect(
    realizePhrase({ ...book, nounId: "amica", determiner: "questo" }, lexicon)
      ?.text,
  ).toBe("questa amica");
  expect(
    realizePhrase({ ...book, nounId: "sorella", determiner: "mio" }, lexicon)
      ?.text,
  ).toBe("mia sorella");
  expect(
    realizePhrase(
      { ...book, nounId: "sorella", determiner: "mio", number: "pl" },
      lexicon,
    )?.text,
  ).toBe("le mie sorelle");
  expect(
    realizePhrase(
      {
        ...book,
        nounId: "sorella",
        determiner: "mio",
        adjectiveId: "piccolo",
        position: "before",
      },
      lexicon,
    )?.text,
  ).toBe("la mia piccola sorella");
  expect(
    realizePhrase(
      { ...book, adjectiveId: "rosso", position: "before" },
      lexicon,
    ),
  ).toBeNull();
  expect(
    realizePhrase(
      {
        ...book,
        nounId: "uovo",
        number: "pl",
        adjectiveId: "piccolo",
        position: "before",
      },
      lexicon,
    )?.text,
  ).toBe("le piccole uova");
});

it.each([
  ["io", "mi"],
  ["tu", "ti"],
  ["noi", "ci"],
  ["voi", "vi"],
] as const)(
  "odrzuca dopełnienie współreferencyjne %s %s",
  (pronounId, objectPronoun) => {
    const result = sentence({
      subject: { kind: "pronoun", pronounId },
      objectPronoun,
      verbId: "lavare",
      tense: "passatoProssimo",
    });
    expect(result.complete).toBe(false);
    expect(result.verb).toBe("");
    expect(result.missing.join(" ")).toContain("zwrotny");
  },
);

it("każde hasło tworzy wszystkie deklarowane osobowe czasy i strony", () => {
  const persons = ["io", "tu", "lui", "noi", "voi", "loro"];
  const allTenses: Tense[] = [
    "presente",
    "imperfetto",
    "passatoRemoto",
    "futuro",
    "passatoProssimo",
    "trapassatoProssimo",
    "trapassatoRemoto",
    "futuroAnteriore",
    "congiuntivoPresente",
    "congiuntivoImperfetto",
    "congiuntivoPassato",
    "congiuntivoTrapassato",
    "condizionalePresente",
    "condizionalePassato",
    "imperativo",
  ];
  for (const verb of lexicon.verbs) {
    for (const tense of allTenses) {
      for (const pronounId of persons) {
        if (tense === "imperativo" && pronounId === "io") continue;
        for (const gender of ["m", "f"] as const) {
          const active = sentence({
            verbId: verb.id,
            construction: verb.constructions[0],
            tense,
            gender,
            subject: { kind: "pronoun", pronounId },
          });
          expect(
            active.complete,
            `${verb.id} ${tense} ${pronounId} ${gender}`,
          ).toBe(true);
          if (verb.passivizable) {
            const passive = sentence({
              verbId: verb.id,
              construction: "svo",
              voice: "passive",
              tense,
              gender,
              subject: { kind: "pronoun", pronounId },
            });
            expect(
              passive.complete,
              `passive ${verb.id} ${tense} ${pronounId}`,
            ).toBe(true);
          }
        }
      }
    }
  }
});
