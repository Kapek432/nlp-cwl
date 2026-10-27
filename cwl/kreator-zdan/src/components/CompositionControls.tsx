import { Check, Link2 } from "lucide-react";
import { conjunctions } from "../domain/compound";
import type { Conjunction } from "../domain/compound";
import type { CompositionAction, CompositionState } from "../state/composition";
export function CompositionControls({
  state,
  dispatch,
  complete,
}: {
  state: CompositionState;
  dispatch: (action: CompositionAction) => void;
  complete: [boolean, boolean];
}) {
  return (
    <section
      className="composition-controls"
      aria-label="Rodzaj i części wypowiedzi"
    >
      <div className="mode-row">
        <span className="field-label">Co chcesz zbudować?</span>
        <div
          className="segmented mode-switch"
          role="group"
          aria-label="Rodzaj zdania"
        >
          {(["simple", "compound"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={state.mode === mode}
              onClick={() => dispatch({ type: "mode", mode })}
            >
              {mode === "simple" ? "Zdanie proste" : "Zdanie złożone"}
            </button>
          ))}
        </div>
      </div>
      {state.mode === "compound" && (
        <div className="compound-controls">
          <p className="compound-intro">
            <Link2 size={16} />
            Połącz dwa zdania. W tym trybie oba są w presente; wybrane wcześniej
            słowa pozostają zachowane.
          </p>
          <span className="field-label">Spójnik — jak łączymy informacje?</span>
          <div className="conjunction-grid" role="group" aria-label="Spójnik">
            {(Object.keys(conjunctions) as Conjunction[]).map((c) => (
              <button
                type="button"
                key={c}
                aria-label={`${c} — ${conjunctions[c].translation}`}
                aria-pressed={state.conjunction === c}
                onClick={() =>
                  dispatch({ type: "conjunction", conjunction: c })
                }
              >
                <strong lang="it">{c}</strong>
                <span>{conjunctions[c].translation}</span>
                <small>{conjunctions[c].relation}</small>
              </button>
            ))}
          </div>
          <p className="conjunction-description">
            {conjunctions[state.conjunction].description}
          </p>
          <div
            className="clause-tabs"
            role="group"
            aria-label="Edytowane zdanie"
          >
            {([0, 1] as const).map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`Zdanie ${i + 1}`}
                aria-pressed={state.activeClause === i}
                onClick={() => dispatch({ type: "activeClause", index: i })}
              >
                <span className="clause-number">
                  {complete[i] ? <Check size={14} /> : i + 1}
                </span>
                <span>
                  <strong>Zdanie {i + 1}</strong>
                  <small>
                    {complete[i] ? "Uzupełnione" : "Do uzupełnienia"}
                  </small>
                </span>
                {state.activeClause === i && (
                  <span className="editing-label">Edytujesz</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
