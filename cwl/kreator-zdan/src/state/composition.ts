import { builderReducer, initialState } from "./builder";
import type { BuilderAction } from "./builder";
import type { BuilderState } from "../domain/types";
import type { Conjunction } from "../domain/compound";
export interface CompositionState {
  mode: "simple" | "compound";
  activeClause: 0 | 1;
  conjunction: Conjunction;
  clauses: [BuilderState, BuilderState];
}
export interface CompoundExample {
  clauses: [BuilderState, BuilderState];
  conjunction: Conjunction;
  text: string;
}
export const initialComposition: CompositionState = {
  mode: "simple",
  activeClause: 0,
  conjunction: "e",
  clauses: [structuredClone(initialState), structuredClone(initialState)],
};
export type CompositionAction =
  | { type: "mode"; mode: CompositionState["mode"] }
  | { type: "activeClause"; index: 0 | 1 }
  | { type: "conjunction"; conjunction: Conjunction }
  | { type: "edit"; action: BuilderAction }
  | { type: "reset" }
  | { type: "example"; example: CompoundExample };
export function compositionReducer(
  state: CompositionState,
  action: CompositionAction,
): CompositionState {
  switch (action.type) {
    case "mode":
      return {
        ...state,
        mode: action.mode,
        activeClause: 0,
        clauses:
          action.mode === "compound"
            ? (state.clauses.map((c) => ({
                ...c,
                tense: "presente",
                question: false,
              })) as CompositionState["clauses"])
            : state.clauses,
      };
    case "activeClause":
      return state.mode === "compound"
        ? { ...state, activeClause: action.index }
        : state;
    case "conjunction":
      return { ...state, conjunction: action.conjunction };
    case "edit": {
      const clauses = [...state.clauses] as CompositionState["clauses"];
      const edited = builderReducer(clauses[state.activeClause], action.action);
      clauses[state.activeClause] =
        state.mode === "compound"
          ? { ...edited, tense: "presente", question: false }
          : edited;
      return { ...state, clauses };
    }
    case "reset":
      return { ...structuredClone(initialComposition), mode: state.mode };
    case "example":
      return {
        mode: "compound",
        activeClause: 0,
        conjunction: action.example.conjunction,
        clauses: structuredClone(action.example.clauses).map((c) => ({
          ...c,
          tense: "presente",
          question: false,
        })) as CompositionState["clauses"],
      };
  }
}
