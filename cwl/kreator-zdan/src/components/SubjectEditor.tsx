import type { BuilderAction } from "../state/builder";
import type { Subject } from "../domain/types";
import { pronouns } from "../domain/grammar";
import { PhraseEditor } from "./PhraseEditor";
import { UserRound, BookOpen } from "lucide-react";
export function SubjectEditor({
  value,
  dispatch,
}: {
  value: Subject;
  dispatch: (action: BuilderAction) => void;
}) {
  const button = (id: string) => {
    const p = pronouns.find((p) => p.id === id)!;
    return (
      <button
        type="button"
        lang="it"
        key={id}
        aria-label={`${p.label} — ${p.translation}`}
        aria-pressed={value.kind === "pronoun" && value.pronounId === id}
        onClick={() => dispatch({ type: "pronoun", id })}
      >
        <strong>{p.label}</strong>
        <span lang="pl">{p.translation}</span>
      </button>
    );
  };
  return (
    <>
      <div
        className="segmented subject-tabs"
        role="group"
        aria-label="Rodzaj podmiotu"
      >
        <button
          type="button"
          aria-pressed={value.kind === "pronoun"}
          onClick={() => dispatch({ type: "subjectKind", kind: "pronoun" })}
        >
          <UserRound size={15} /> Zaimek osobowy
        </button>
        <button
          type="button"
          aria-pressed={value.kind === "noun"}
          onClick={() => dispatch({ type: "subjectKind", kind: "noun" })}
        >
          <BookOpen size={15} /> Rzeczownik
        </button>
      </div>
      {value.kind === "noun" ? (
        <PhraseEditor
          target="subject"
          value={value.phrase}
          onChange={(patch) =>
            dispatch({ type: "phrase", target: "subject", patch })
          }
        />
      ) : (
        <div className="pronoun-wrap">
          <table className="pronoun-table">
            <caption className="sr-only">Wybierz osobę i liczbę zaimka</caption>
            <thead>
              <tr>
                <th scope="col">Osoba</th>
                <th scope="col">Liczba pojedyncza</th>
                <th scope="col">Liczba mnoga</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3].map((person) => (
                <tr key={person}>
                  <th scope="row">{person}.</th>
                  <td>
                    <div className="pronoun-cell">
                      {pronouns
                        .filter((p) => p.person === person && p.number === "sg")
                        .map((p) => button(p.id))}
                    </div>
                  </td>
                  <td>
                    <div className="pronoun-cell">
                      {pronouns
                        .filter((p) => p.person === person && p.number === "pl")
                        .map((p) => button(p.id))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="field-note">
            Wybierz zaimek, a dopasujemy do niego formę czasownika.
          </p>
        </div>
      )}
    </>
  );
}
