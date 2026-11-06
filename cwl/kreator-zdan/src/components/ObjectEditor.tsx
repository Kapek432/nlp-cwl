import type { BuilderState, ObjectPronoun } from "../domain/types";
import type { BuilderAction } from "../state/builder";
import { emptyPhrase } from "../state/builder";
import { requiresReflexive } from "../domain/pronouns";
import { objectPronouns } from "../domain/conjugation";
import { PhraseEditor } from "./PhraseEditor";

export function ObjectEditor({
  state,
  dispatch,
}: {
  state: BuilderState;
  dispatch: (action: BuilderAction) => void;
}) {
  return (
    <>
      <div className="segmented" role="group" aria-label="Rodzaj dopełnienia">
        <button
          type="button"
          aria-pressed={!state.objectPronoun}
          onClick={() => dispatch({ type: "objectPronoun", pronoun: null })}
        >
          Fraza rzeczownikowa
        </button>
        <button
          type="button"
          aria-pressed={!!state.objectPronoun}
          onClick={() => dispatch({ type: "objectPronoun", pronoun: "lo" })}
        >
          Zaimek dopełnienia
        </button>
      </div>
      {state.objectPronoun ? (
        <>
          <label className="article-label">
            <span className="field-label">Zaimek dopełnienia bliższego</span>
            <select
              value={state.objectPronoun}
              onChange={(e) =>
                dispatch({
                  type: "objectPronoun",
                  pronoun: e.target.value as ObjectPronoun,
                })
              }
            >
              {Object.entries(objectPronouns).map(([id, translation]) => (
                <option
                  key={id}
                  value={id}
                  disabled={requiresReflexive(
                    state.subject,
                    id as ObjectPronoun,
                  )}
                >
                  {id} - {translation}
                </option>
              ))}
            </select>
          </label>
          <p className="field-note">
            Zaimek atoniczny zwykle poprzedza czasownik. W dodatnim rozkazie tu,
            noi i voi łączy się z jego końcem, np. leggilo. Dla czynności
            skierowanej na siebie wybierz czasownik zwrotny, np. lavarsi.
            Odpowiadające podmiotowi mi, ti, ci i vi są tutaj wyłączone.
          </p>
        </>
      ) : (
        <PhraseEditor
          target="object"
          value={state.object ?? emptyPhrase()}
          onChange={(patch) =>
            dispatch({ type: "phrase", target: "object", patch })
          }
        />
      )}
    </>
  );
}
