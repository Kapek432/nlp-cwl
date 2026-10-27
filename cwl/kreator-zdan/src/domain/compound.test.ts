import { expect, it } from "vitest";
import { buildCompoundSentence } from "./compound";
import { lexicon } from "../data/lexicon";
import type { BuilderState } from "./types";
const left: BuilderState = {
  subject: { kind: "pronoun", pronounId: "io" },
  verbId: "lavorare",
  construction: "sv",
  tense: "presente",
  object: null,
};
const right: BuilderState = {
  ...left,
  subject: { kind: "pronoun", pronounId: "tu" },
  verbId: "riposare",
};
it.each([
  ["e", "Io lavoro e tu riposi."],
  ["ma", "Io lavoro, ma tu riposi."],
  ["perché", "Io lavoro perché tu riposi."],
] as const)("łączy przez %s z jedną końcową kropką", (conjunction, text) => {
  const result = buildCompoundSentence([left, right], conjunction, lexicon);
  expect(result.complete).toBe(true);
  expect(result.text).toBe(text);
});
it("zachowuje apostrof i małą literę drugiego podmiotu", () => {
  const second: BuilderState = {
    ...right,
    subject: {
      kind: "noun",
      phrase: {
        nounId: "amica",
        number: "sg",
        article: "definite",
        adjectiveId: null,
      },
    },
    verbId: "dormire",
  };
  expect(buildCompoundSentence([left, second], "e", lexicon).text).toBe(
    "Io lavoro e l’amica dorme.",
  );
});
it("nie oznacza za kompletne zdania z pustą drugą częścią", () => {
  const result = buildCompoundSentence(
    [left, { ...right, verbId: null }],
    "ma",
    lexicon,
  );
  expect(result.complete).toBe(false);
  expect(result.text.endsWith(".")).toBe(false);
  expect(result.missing).toContain("Zdanie 2: czasownik");
});
it("odrzuca czas inny niż presente w tym zakresie", () => {
  const result = buildCompoundSentence(
    [{ ...left, tense: "futuro" }, right],
    "e",
    lexicon,
  );
  expect(result.complete).toBe(false);
  expect(result.missing).toContain("Oba zdania muszą być w presente");
});
it("objaśnia przyczynową funkcję perché i obie części", () => {
  const result = buildCompoundSentence([left, right], "perché", lexicon);
  expect(result.explanations.some((e) => e.includes("przyczyn"))).toBe(true);
  expect(result.explanations.some((e) => e.startsWith("Zdanie 1:"))).toBe(true);
  expect(result.explanations.some((e) => e.startsWith("Zdanie 2:"))).toBe(true);
});
