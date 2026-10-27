import { describe, expect, it } from "vitest";
import { buildSentence, realizePhrase } from "./grammar";
import { lexicon } from "../data/lexicon";
import { validateLexicon } from "./validation";
import type { BuilderState, PhraseChoice } from "./types";
const phrase = (
  nounId: string,
  number: "sg" | "pl" = "sg",
  article: "definite" | "indefinite" = "definite",
  adjectiveId: string | null = null,
): PhraseChoice => ({ nounId, number, article, adjectiveId });
const state: BuilderState = {
  subject: {
    kind: "noun",
    phrase: phrase("ragazza", "pl", "definite", "piccolo"),
  },
  verbId: "mangiare",
  construction: "svo",
  tense: "presente",
  object: phrase("mela", "sg", "indefinite"),
};
describe("reguły zdań włoskich", () => {
  it("uzgadnia mnogi podmiot, przymiotnik i czasownik", () =>
    expect(buildSentence(state, lexicon).text).toBe(
      "Le ragazze piccole mangiano una mela.",
    ));
  it("tworzy SV z zaimkiem", () =>
    expect(
      buildSentence(
        {
          ...state,
          subject: { kind: "pronoun", pronounId: "noi" },
          verbId: "dormire",
          construction: "sv",
          object: null,
        },
        lexicon,
      ).text,
    ).toBe("Noi dormiamo."));
  it.each([
    ["amico", "sg", "definite", "l’amico"],
    ["amico", "pl", "definite", "gli amici"],
    ["amica", "sg", "indefinite", "un’amica"],
    ["studente", "sg", "definite", "lo studente"],
    ["zaino", "sg", "indefinite", "uno zaino"],
    ["libro", "pl", "definite", "i libri"],
    ["amica", "pl", "definite", "le amiche"],
    ["amico", "sg", "indefinite", "un amico"],
  ] as const)("dobiera rodzajnik: %s %s %s", (noun, number, article, text) =>
    expect(realizePhrase(phrase(noun, number, article), lexicon)?.text).toBe(
      text,
    ),
  );
  it("odmienia przymiotnik dwukońcówkowy", () =>
    expect(
      realizePhrase(phrase("ragazza", "pl", "definite", "gentile"), lexicon)
        ?.text,
    ).toBe("le ragazze gentili"));
  it("zachowuje apostrof na początku zdania", () =>
    expect(
      buildSentence(
        {
          ...state,
          subject: { kind: "noun", phrase: phrase("amica") },
          verbId: "dormire",
          construction: "sv",
          object: null,
        },
        lexicon,
      ).text,
    ).toBe("L’amica dorme."));
  it("nie uznaje brakującego dopełnienia za kompletne zdanie", () => {
    const r = buildSentence({ ...state, object: null }, lexicon);
    expect(r.complete).toBe(false);
    expect(r.text.endsWith(".")).toBe(false);
    expect(r.missing).toContain("dopełnienie");
  });
  it("nie uznaje braku czasownika za kompletne zdanie", () =>
    expect(buildSentence({ ...state, verbId: null }, lexicon).complete).toBe(
      false,
    ));
  it("odrzuca nieznane hasło i konstrukcję", () => {
    expect(realizePhrase(phrase("brak"), lexicon)).toBeNull();
    expect(
      buildSentence({ ...state, verbId: "dormire" }, lexicon).complete,
    ).toBe(false);
  });
  it.each([
    ["andare", "presente", "vado"],
    ["andare", "imperfetto", "andavo"],
    ["andare", "futuro", "andrò"],
    ["fare", "presente", "faccio"],
    ["fare", "imperfetto", "facevo"],
    ["fare", "futuro", "farò"],
  ] as const)("ma poprawną formę %s %s", (id, tense, want) =>
    expect(lexicon.verbs.find((v) => v.id === id)?.forms[tense][0]).toBe(want),
  );
  it.each([
    ["io", "mangio"],
    ["tu", "mangi"],
    ["lui", "mangia"],
    ["lei", "mangia"],
    ["noi", "mangiamo"],
    ["voi", "mangiate"],
    ["loro", "mangiano"],
  ])("uzgadnia osobę %s", (pronounId, want) =>
    expect(
      buildSentence(
        { ...state, subject: { kind: "pronoun", pronounId } },
        lexicon,
      ).verb,
    ).toBe(want),
  );
});
describe("kompletność leksykonu", () => {
  it("ma co najmniej 100 kompletnych unikalnych haseł każdej kategorii", () => {
    expect(validateLexicon(lexicon)).toEqual([]);
    for (const entries of [lexicon.nouns, lexicon.verbs, lexicon.adjectives])
      expect(entries.length).toBeGreaterThanOrEqual(100);
  });
  it("wykrywa brak formy i duplikaty", () => {
    const broken = structuredClone(lexicon);
    broken.verbs[0].forms.futuro[0] = "";
    broken.nouns.push(broken.nouns[0]);
    expect(validateLexicon(broken).length).toBeGreaterThanOrEqual(2);
  });
});
it("stosuje współczesną pisownię przyszłego mangiare", () =>
  expect(lexicon.verbs.find((v) => v.id === "mangiare")?.forms.futuro).toEqual([
    "mangerò",
    "mangerai",
    "mangerà",
    "mangeremo",
    "mangerete",
    "mangeranno",
  ]));
it("uwzględnia zmianę rodzaju uovo w liczbie mnogiej", () =>
  expect(
    realizePhrase(phrase("uovo", "pl", "definite", "fresco"), lexicon)?.text,
  ).toBe("le uova fresche"));
it.each([
  ["vecchio", "i libri vecchi"],
  ["grigio", "i libri grigi"],
  ["serio", "i libri seri"],
  ["necessario", "i libri necessari"],
])("przymiotnik na -io nie dostaje podwójnego i: %s", (adjective, want) =>
  expect(
    realizePhrase(phrase("libro", "pl", "definite", adjective), lexicon)?.text,
  ).toBe(want),
);
