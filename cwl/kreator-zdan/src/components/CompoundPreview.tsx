import { useState } from "react";
import { Check, ChevronDown, Lightbulb, Link2, Layers } from "lucide-react";
import { conjunctions } from "../domain/compound";
import type { CompoundResult } from "../domain/compound";
export function CompoundPreview({ result }: { result: CompoundResult }) {
  const [explain, setExplain] = useState(false);
  return (
    <aside className="preview-column" aria-label="Podgląd zdania złożonego">
      <section className="preview-card compound-preview">
        <div className="preview-heading">
          <span className="eyebrow">
            <Link2 size={15} /> TWOJE ZDANIE
          </span>
          <span className={`status ${result.complete ? "ready" : ""}`}>
            {result.complete ? (
              <Check size={12} />
            ) : (
              <span className="status-dot" />
            )}
            {result.complete ? "Zdanie gotowe" : "W budowie"}
          </span>
        </div>
        <p className="preview-intro">Dwa zdania. Jedna wypowiedź.</p>
        <div
          className={`sentence compound-sentence ${result.complete ? "complete" : ""}`}
          lang="it"
          data-testid="sentence"
          aria-live="polite"
          aria-atomic="true"
        >
          <span
            className={`compound-first ${result.leftText ? "" : "placeholder"}`}
            lang={result.leftText ? "it" : "pl"}
          >
            {result.leftText || "Uzupełnij zdanie 1"}
          </span>
          <span className="compound-join">{result.separator}</span>
          <span
            className={`compound-second ${result.rightText ? "" : "placeholder"}`}
            lang={result.rightText ? "it" : "pl"}
          >
            {result.rightText || "uzupełnij zdanie 2"}
          </span>
          {result.complete ? "." : ""}
        </div>
        <p className="completion-note">
          {result.complete
            ? "Zmień spójnik i porównaj relację między zdaniami."
            : "Uzupełnij oba zdania"}
        </p>
        <div className="compound-structure">
          <div>
            <span className="clause-badge">1</span>
            <strong>Zdanie 1</strong>
            <small>
              {result.clauses[0].complete ? "Uzupełnione" : "W budowie"}
            </small>
          </div>
          <span className="join-badge" lang="it">
            {result.conjunction}
          </span>
          <div>
            <span className="clause-badge second">2</span>
            <strong>Zdanie 2</strong>
            <small>
              {result.clauses[1].complete ? "Uzupełnione" : "W budowie"}
            </small>
          </div>
        </div>
        <p className="compound-relation">
          {conjunctions[result.conjunction].relation} · presente + presente
        </p>
        <button
          className="explain-button"
          type="button"
          aria-expanded={explain}
          aria-controls="compound-explanations"
          onClick={() => setExplain(!explain)}
        >
          <Lightbulb size={17} />
          {explain ? "Ukryj wyjaśnienia" : "Wyjaśnij formy"}
          <ChevronDown size={16} className={explain ? "rotated" : ""} />
        </button>
        {explain && (
          <div id="compound-explanations" className="explanations">
            <ul>
              {result.explanations.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <section className="tip-card">
        <span className="tip-icon">
          <Link2 size={19} />
        </span>
        <div>
          <h3>Ten sam spójnik, inna relacja</h3>
          <p>
            „e” dodaje informację, „ma” wprowadza przeciwstawienie, a „perché”
            wyjaśnia przyczynę. Dobierz słowa tak, aby całość miała sens.
          </p>
        </div>
      </section>
      <p className="scope-note">
        <Layers size={15} />
        Ćwiczymy dwa zdania twierdzące w presente. Program nie ocenia
        sensowności ich połączenia.
      </p>
    </aside>
  );
}
