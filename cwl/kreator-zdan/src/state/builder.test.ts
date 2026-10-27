import { expect, it } from "vitest";
import { builderReducer, initialState } from "./builder";
import { buildSentence } from "../domain/grammar";
import { lexicon } from "../data/lexicon";
import { examples } from "../data/examples";
import type { BuilderState } from "../domain/types";
const filled: BuilderState = {
  subject: {
    kind: "noun",
    phrase: {
      nounId: "ragazza",
      number: "sg",
      article: "indefinite",
      adjectiveId: "piccolo",
    },
  },
  verbId: "mangiare",
  construction: "svo",
  tense: "presente",
  object: {
    nounId: "mela",
    number: "sg",
    article: "indefinite",
    adjectiveId: null,
  },
};
it("zmiana rodzaju podmiotu czyści poprzednie wybory", () =>
  expect(
    builderReducer(filled, { type: "subjectKind", kind: "pronoun" }).subject,
  ).toEqual({ kind: "pronoun", pronounId: null }));
it("przejście SV usuwa dopełnienie, które nie powraca w SVO", () => {
  const sv = builderReducer(filled, {
    type: "construction",
    construction: "sv",
  });
  expect(sv.object).toBeNull();
  const svo = builderReducer(sv, { type: "construction", construction: "svo" });
  expect(svo.object?.nounId).toBeNull();
});
it("liczba mnoga wymusza rodzajnik określony", () => {
  const next = builderReducer(filled, {
    type: "phrase",
    target: "subject",
    patch: { number: "pl" },
  });
  expect(next.subject.kind === "noun" && next.subject.phrase.article).toBe(
    "definite",
  );
  expect(buildSentence(next, lexicon).text).toBe(
    "Le ragazze piccole mangiano una mela.",
  );
});
it("zmiana czasownika na nieprzechodni czyści dopełnienie", () => {
  const next = builderReducer(filled, { type: "verb", id: "dormire" });
  expect(next.construction).toBe("sv");
  expect(next.object).toBeNull();
});
it("zmiana czasu aktualizuje wynik", () =>
  expect(
    buildSentence(
      builderReducer(filled, { type: "tense", tense: "futuro" }),
      lexicon,
    ).text,
  ).toBe("Una ragazza piccola mangerà una mela."));
it("reset daje pusty kreator z presente", () => {
  const next = builderReducer(filled, { type: "reset" });
  expect(next).toEqual(initialState);
  expect(buildSentence(next, lexicon).complete).toBe(false);
});
it("każdy przykład ładuje spójny kompletny stan", () => {
  expect(examples.length).toBeGreaterThanOrEqual(8);
  for (const example of examples) {
    const result = buildSentence(
      builderReducer(initialState, { type: "example", state: example.state }),
      lexicon,
    );
    expect(result.complete).toBe(true);
    expect(result.text).toBe(example.text);
  }
});
