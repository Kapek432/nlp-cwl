import { expect, it } from "vitest";
import { compositionReducer, initialComposition } from "./composition";
import { compoundExamples } from "../data/compound-examples";
import { buildCompoundSentence } from "../domain/compound";
import { lexicon } from "../data/lexicon";
it("wejście w tryb złożony zachowuje słowa i wymusza presente", () => {
  let state = compositionReducer(initialComposition, {
    type: "edit",
    action: { type: "pronoun", id: "io" },
  });
  state = compositionReducer(state, {
    type: "edit",
    action: { type: "tense", tense: "futuro" },
  });
  state = compositionReducer(state, { type: "mode", mode: "compound" });
  expect(state.clauses[0].subject).toEqual({
    kind: "pronoun",
    pronounId: "io",
  });
  expect(state.clauses.map((c) => c.tense)).toEqual(["presente", "presente"]);
  state = compositionReducer(state, {
    type: "edit",
    action: { type: "tense", tense: "imperfetto" },
  });
  expect(state.clauses[0].tense).toBe("presente");
});
it("zmiany drugiego zdania nie nadpisują pierwszego", () => {
  let state = compositionReducer(initialComposition, {
    type: "mode",
    mode: "compound",
  });
  state = compositionReducer(state, {
    type: "edit",
    action: { type: "pronoun", id: "io" },
  });
  state = compositionReducer(state, { type: "activeClause", index: 1 });
  state = compositionReducer(state, {
    type: "edit",
    action: { type: "pronoun", id: "tu" },
  });
  expect(state.clauses.map((c) => c.subject)).toEqual([
    { kind: "pronoun", pronounId: "io" },
    { kind: "pronoun", pronounId: "tu" },
  ]);
});
it("powrót do prostego wybiera pierwszą część i odblokowuje czas", () => {
  let state = compositionReducer(initialComposition, {
    type: "mode",
    mode: "compound",
  });
  state = compositionReducer(state, { type: "activeClause", index: 1 });
  state = compositionReducer(state, { type: "mode", mode: "simple" });
  state = compositionReducer(state, {
    type: "edit",
    action: { type: "tense", tense: "futuro" },
  });
  expect(state.activeClause).toBe(0);
  expect(state.clauses[0].tense).toBe("futuro");
});
it("reset czyści obie części, zachowując tryb ćwiczenia", () => {
  let state = compositionReducer(initialComposition, {
    type: "example",
    example: compoundExamples[0],
  });
  state = compositionReducer(state, { type: "reset" });
  expect(state.mode).toBe("compound");
  expect(state.conjunction).toBe("e");
  expect(state.activeClause).toBe(0);
  expect(
    state.clauses.every(
      (c) =>
        c.verbId === null &&
        c.subject.kind === "pronoun" &&
        c.subject.pronounId === null,
    ),
  ).toBe(true);
});
it("przykłady trzech spójników dają podane kompletne zdania", () => {
  expect(compoundExamples.length).toBeGreaterThanOrEqual(3);
  for (const example of compoundExamples) {
    const state = compositionReducer(initialComposition, {
      type: "example",
      example,
    });
    const result = buildCompoundSentence(
      state.clauses,
      state.conjunction,
      lexicon,
    );
    expect(result.complete).toBe(true);
    expect(result.text).toBe(example.text);
  }
});
