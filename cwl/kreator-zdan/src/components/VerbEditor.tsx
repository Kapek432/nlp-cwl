import { ArrowRight, Info } from "lucide-react";
import { lexicon } from "../data/lexicon";
import type { BuilderState } from "../domain/types";
import type { BuilderAction } from "../state/builder";
import { WordPicker } from "./WordPicker";
export function VerbEditor({
  state,
  dispatch,
}: {
  state: BuilderState;
  dispatch: (action: BuilderAction) => void;
}) {
  const verb = lexicon.verbs.find((v) => v.id === state.verbId);
  return (
    <>
      <WordPicker
        label="Czasownik"
        words={lexicon.verbs}
        value={state.verbId}
        onChange={(id) => dispatch({ type: "verb", id })}
        placeholder="Wybierz czynność…"
      />
      {verb?.reflexive && (
        <p className="field-note">
          Czasownik zwrotny. Dobieramy mi, ti, si, ci, vi lub si do podmiotu, a
          czasy złożone tworzymy z essere.
        </p>
      )}
      {verb && (
        <div className="construction">
          <span className="field-label">Konstrukcja zdania</span>
          {verb.constructions.length > 1 ? (
            <div
              className="segmented"
              role="group"
              aria-label="Konstrukcja czasownika"
            >
              {verb.constructions.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={state.construction === c}
                  onClick={() =>
                    dispatch({ type: "construction", construction: c })
                  }
                >
                  {c === "svo" ? "Z dopełnieniem" : "Bez dopełnienia"}{" "}
                  <span>{c.toUpperCase()}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="construction-line">
              <ArrowRight size={15} />
              {state.construction === "svo"
                ? "Z dopełnieniem bliższym"
                : "Bez dopełnienia bliższego"}
              <span className="tiny-pill">
                {state.construction.toUpperCase()}
              </span>
            </p>
          )}
          <p className="field-note">
            <Info size={13} />{" "}
            {state.construction === "svo"
              ? "W wybranej konstrukcji dodaj kogoś lub coś, czego dotyczy czynność."
              : "Ta konstrukcja kończy się na czasowniku. Nie wymaga dopełnienia bliższego."}
          </p>
        </div>
      )}
    </>
  );
}
