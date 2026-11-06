import { lexicon } from "../data/lexicon";
import type { BuilderState } from "../domain/types";
import type { BuilderAction } from "../state/builder";

export function SentenceOptions({
  state,
  dispatch,
  compound,
}: {
  state: BuilderState;
  dispatch: (action: BuilderAction) => void;
  compound: boolean;
}) {
  const entry = lexicon.verbs.find((v) => v.id === state.verbId);
  return (
    <div className="sentence-options">
      <div className="phrase-options">
        <label className="article-label">
          <span className="field-label">Strona czasownika</span>
          <select
            value={state.voice ?? "active"}
            onChange={(e) =>
              dispatch({
                type: "voice",
                voice: e.target.value as "active" | "passive",
              })
            }
          >
            <option value="active">Czynna</option>
            <option
              value="passive"
              disabled={!entry?.passivizable || state.construction !== "svo"}
            >
              Bierna
            </option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={!!state.negative}
            onChange={(e) =>
              dispatch({ type: "negative", value: e.target.checked })
            }
          />{" "}
          Przeczenie
        </label>
        <label>
          <input
            type="checkbox"
            checked={!!state.question || state.tense === "congiuntivoPassato"}
            disabled={
              compound ||
              ["imperativo", "congiuntivoPassato"].includes(state.tense)
            }
            onChange={(e) =>
              dispatch({ type: "question", value: e.target.checked })
            }
          />{" "}
          Pytanie
        </label>
      </div>
      <p className="field-note">
        Przeczenie dodaje non. Pytanie zachowuje szyk i zmienia intonację oraz
        znak końcowy. Rozkaz i ćwiczenie dwóch zdań używają własnej
        interpunkcji. Samodzielne congiuntivo passato pokazujemy zawsze jako
        pytanie wyrażające wątpliwość.
      </p>
      <p className="field-note">
        {state.voice === "passive"
          ? "Podmiot jest teraz odbiorcą czynności, np. la lettera è scritta. Wybierz w kroku 1 osobę lub rzecz, której dotyczy czynność. Wykonawcę pomijamy."
          : "Strona bierna jest dostępna dla czasowników przechodnich dopuszczających tę konstrukcję. Czasowniki zwrotne używają strony czynnej."}
      </p>
    </div>
  );
}
