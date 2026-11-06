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

it("przełączenia strony i czasownika czyszczą niedopuszczalne klityki", () => {
  let state = builderReducer(filled, { type: "objectPronoun", pronoun: "le" });
  state = builderReducer(state, { type: "voice", voice: "passive" });
  expect(state.objectPronoun).toBeNull();
  expect(buildSentence(state, lexicon).text).toBe(
    "Una ragazza piccola è mangiata.",
  );
  state = builderReducer(state, { type: "verb", id: "lavarsi" });
  expect(state.voice).toBe("active");
  expect(state.object).toBeNull();
  expect(buildSentence(state, lexicon).text).toBe(
    "Una ragazza piccola si lava.",
  );
  expect(builderReducer(state, { type: "voice", voice: "passive" })).toBe(
    state,
  );
});
it("rozkaz wyłącza pytanie i wybiera tu zamiast io", () => {
  let state = builderReducer(filled, { type: "pronoun", id: "io" });
  state = builderReducer(state, { type: "question", value: true });
  state = builderReducer(state, { type: "tense", tense: "imperativo" });
  expect(state.subject).toEqual({ kind: "pronoun", pronounId: "tu" });
  expect(state.question).toBe(false);
  expect(builderReducer(state, { type: "pronoun", id: "io" })).toBe(state);
  expect(builderReducer(state, { type: "question", value: true })).toBe(state);
});
it("zmiana przymiotnika przywraca dozwoloną pozycję", () => {
  const state = builderReducer(
    {
      ...filled,
      subject: {
        kind: "noun",
        phrase: {
          ...filled.object!,
          position: "before",
          adjectiveId: "piccolo",
        },
      },
    },
    { type: "phrase", target: "subject", patch: { adjectiveId: "rosso" } },
  );
  expect(state.subject.kind === "noun" && state.subject.phrase.position).toBe(
    "after",
  );
});

it("zmiana osoby usuwa klitykę wymagającą zwrotności", () => {
  const state = {
    ...filled,
    subject: { kind: "pronoun", pronounId: "lui" } as const,
    objectPronoun: "mi" as const,
  };
  const next = builderReducer(state, { type: "pronoun", id: "io" });
  expect(next.objectPronoun).toBeNull();
  expect(builderReducer(next, { type: "objectPronoun", pronoun: "mi" })).toBe(
    next,
  );
});
it("congiuntivo passato jest samodzielnym pytaniem dubitatywnym", () => {
  const state = builderReducer(filled, {
    type: "tense",
    tense: "congiuntivoPassato",
  });
  expect(state.question).toBe(true);
  expect(builderReducer(state, { type: "question", value: false })).toBe(state);
  expect(buildSentence(state, lexicon).text).toBe(
    "Che una ragazza piccola abbia mangiato una mela?",
  );
});
