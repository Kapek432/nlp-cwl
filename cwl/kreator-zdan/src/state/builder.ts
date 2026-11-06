import type {
  BuilderState,
  Gender,
  Voice,
  ObjectPronoun,
  Construction,
  PhraseChoice,
  Subject,
  Tense,
} from "../domain/types";
import { requiresReflexive } from "../domain/pronouns";
import { prenominalAdjectives } from "../domain/phrases";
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
  | { type: "gender"; gender: Gender }
  | { type: "voice"; voice: Voice }
  | { type: "negative"; value: boolean }
  | { type: "question"; value: boolean }
  | { type: "objectPronoun"; pronoun: ObjectPronoun | null }
  | { type: "reset" }
  | { type: "example"; state: BuilderState };
const normalize = (phrase: PhraseChoice): PhraseChoice => {
  const normalized =
    phrase.number === "pl"
      ? { ...phrase, article: "definite" as const }
      : phrase;
  if (
    normalized.position === "before" &&
    normalized.adjectiveId &&
    !prenominalAdjectives.has(normalized.adjectiveId)
  )
    return { ...normalized, position: "after" };
  return normalized;
};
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
      if (state.tense === "imperativo" && action.id === "io") return state;
      return {
        ...state,
        subject: { kind: "pronoun", pronounId: action.id },
        objectPronoun: requiresReflexive(
          { kind: "pronoun", pronounId: action.id },
          state.objectPronoun,
        )
          ? null
          : state.objectPronoun,
      };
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
      if (state.construction === "sv" || state.voice === "passive")
        return state;
      return {
        ...state,
        objectPronoun: null,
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
        voice:
          verb?.passivizable && construction === "svo"
            ? (state.voice ?? "active")
            : "active",
        objectPronoun:
          construction === "sv" || state.voice === "passive"
            ? null
            : state.objectPronoun,
        object: construction === "sv" ? null : state.object,
      };
    }
    case "construction": {
      const verb = lexicon.verbs.find((v) => v.id === state.verbId);
      if (!verb?.constructions.includes(action.construction)) return state;
      return {
        ...state,
        construction: action.construction,
        voice: action.construction === "sv" ? "active" : state.voice,
        objectPronoun:
          action.construction === "sv" ? null : state.objectPronoun,
        object:
          action.construction === "sv" ? null : (state.object ?? emptyPhrase()),
      };
    }
    case "tense":
      return {
        ...state,
        tense: action.tense,
        objectPronoun:
          action.tense === "imperativo" &&
          state.subject.kind === "pronoun" &&
          state.subject.pronounId === "io" &&
          state.objectPronoun === "ti"
            ? null
            : state.objectPronoun,
        question:
          action.tense === "imperativo"
            ? false
            : action.tense === "congiuntivoPassato"
              ? true
              : state.question,
        subject:
          action.tense === "imperativo" &&
          state.subject.kind === "pronoun" &&
          state.subject.pronounId === "io"
            ? { kind: "pronoun", pronounId: "tu" }
            : state.subject,
      };
    case "gender":
      return { ...state, gender: action.gender };
    case "negative":
      return { ...state, negative: action.value };
    case "question":
      return ["imperativo", "congiuntivoPassato"].includes(state.tense)
        ? state
        : { ...state, question: action.value };
    case "voice": {
      const verb = lexicon.verbs.find((v) => v.id === state.verbId);
      if (
        action.voice === "passive" &&
        (!verb?.passivizable || state.construction !== "svo")
      )
        return state;
      return { ...state, voice: action.voice, objectPronoun: null };
    }
    case "objectPronoun":
      return state.construction !== "svo" ||
        state.voice === "passive" ||
        requiresReflexive(state.subject, action.pronoun)
        ? state
        : { ...state, objectPronoun: action.pronoun };
    case "reset":
      return structuredClone(initialState);
    case "example":
      return structuredClone(action.state);
  }
}
