import type {
  BuilderState,
  Construction,
  PhraseChoice,
  Subject,
  Tense,
} from "../domain/types";
import { lexicon } from "../data/lexicon";
export const emptyPhrase = (): PhraseChoice => ({
  nounId: null,
  adjectiveId: null,
  number: "sg",
  article: "definite",
});
export const initialState: BuilderState = {
  subject: { kind: "pronoun", pronounId: null },
  verbId: null,
  construction: "svo",
  tense: "presente",
  object: null,
};
export type BuilderAction =
  | { type: "subjectKind"; kind: Subject["kind"] }
  | { type: "pronoun"; id: string }
  | {
      type: "phrase";
      target: "subject" | "object";
      patch: Partial<PhraseChoice>;
    }
  | { type: "verb"; id: string | null }
  | { type: "construction"; construction: Construction }
  | { type: "tense"; tense: Tense }
  | { type: "reset" }
  | { type: "example"; state: BuilderState };
const normalize = (phrase: PhraseChoice): PhraseChoice =>
  phrase.number === "pl" ? { ...phrase, article: "definite" } : phrase;
export function builderReducer(
  state: BuilderState,
  action: BuilderAction,
): BuilderState {
  switch (action.type) {
    case "subjectKind":
      return {
        ...state,
        subject:
          action.kind === "pronoun"
            ? { kind: "pronoun", pronounId: null }
            : { kind: "noun", phrase: emptyPhrase() },
      };
    case "pronoun":
      return { ...state, subject: { kind: "pronoun", pronounId: action.id } };
    case "phrase": {
      if (action.target === "subject") {
        const phrase =
          state.subject.kind === "noun" ? state.subject.phrase : emptyPhrase();
        return {
          ...state,
          subject: {
            kind: "noun",
            phrase: normalize({ ...phrase, ...action.patch }),
          },
        };
      }
      if (state.construction === "sv") return state;
      return {
        ...state,
        object: normalize({
          ...(state.object ?? emptyPhrase()),
          ...action.patch,
        }),
      };
    }
    case "verb": {
      const verb = lexicon.verbs.find((v) => v.id === action.id);
      const construction = verb?.constructions.includes(state.construction)
        ? state.construction
        : (verb?.constructions[0] ?? "svo");
      return {
        ...state,
        verbId: verb?.id ?? null,
        construction,
        object: construction === "sv" ? null : state.object,
      };
    }
    case "construction": {
      const verb = lexicon.verbs.find((v) => v.id === state.verbId);
      if (!verb?.constructions.includes(action.construction)) return state;
      return {
        ...state,
        construction: action.construction,
        object:
          action.construction === "sv" ? null : (state.object ?? emptyPhrase()),
      };
    }
    case "tense":
      return { ...state, tense: action.tense };
    case "reset":
      return structuredClone(initialState);
    case "example":
      return structuredClone(action.state);
  }
}
