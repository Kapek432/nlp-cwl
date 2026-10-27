import { useState } from "react";
import {
  ArrowDown,
  Check,
  ChevronDown,
  Lightbulb,
  Sparkles,
  Layers,
} from "lucide-react";
import type { SentenceResult, Construction } from "../domain/types";
export function SentencePreview({
  result,
  construction,
}: {
  result: SentenceResult;
  construction: Construction;
}) {
  const [explain, setExplain] = useState(false);
  const segments = [
    {
      key: "subject",
      label: "Podmiot",
      text: result.subject,
      placeholder: "Kto?",
    },
    {
      key: "verb",
      label: "Orzeczenie",
      text: result.verb,
      placeholder: "Co robi?",
    },
    ...(construction === "svo"
      ? [
          {
            key: "object",
            label: "Dopełnienie",
            text: result.object,
            placeholder: "Kogo / co?",
          },
        ]
      : []),
  ];
  return (
    <aside className="preview-column" aria-label="Podgląd zdania">
      <section className="preview-card">
        <div className="preview-heading">
          <span className="eyebrow">
            <Sparkles size={15} /> TWOJE ZDANIE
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
        <p className="preview-intro">Małe wybory. Całe zdanie.</p>
        <div
          className={`sentence ${result.complete ? "complete" : ""}`}
          lang="it"
          data-testid="sentence"
          aria-live="polite"
          aria-atomic="true"
        >
          {segments.map((s, i) => (
            <span
              key={s.key}
              className={`sentence-part ${s.key} ${!s.text ? "placeholder" : ""}`}
            >
              {s.text || s.placeholder}
              {i === segments.length - 1 ? (result.complete ? "." : "") : " "}
            </span>
          ))}
        </div>
        <p className="completion-note">
          {result.complete
            ? "Możesz teraz zmienić czas lub sprawdzić użyte formy."
            : "Uzupełnij zdanie"}
        </p>
        <div className="sentence-divider">
          <span>JAK POWSTAJE ZDANIE</span>
          <ArrowDown size={13} />
        </div>
        <div className="structure-row">
          {segments.map((s, i) => (
            <div key={s.key} className={`structure-item ${s.key}`}>
              <span className="structure-marker">
                {i === 0 ? "S" : i === 1 ? "V" : "O"}
              </span>
              <strong>{s.label}</strong>
              <span>
                {s.key === "subject"
                  ? "Kto?"
                  : s.key === "verb"
                    ? "Co robi?"
                    : "Kogo / co?"}
              </span>
            </div>
          ))}
        </div>
        <button
          className="explain-button"
          type="button"
          aria-expanded={explain}
          aria-controls="form-explanations"
          onClick={() => setExplain(!explain)}
        >
          <Lightbulb size={17} />
          {explain ? "Ukryj wyjaśnienia" : "Wyjaśnij formy"}
          <ChevronDown size={16} className={explain ? "rotated" : ""} />
        </button>
        {explain && (
          <div id="form-explanations" className="explanations">
            {result.explanations.length ? (
              <ul>
                {result.explanations.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            ) : (
              <p>Wybierz podmiot i czasownik, aby zobaczyć wyjaśnienia.</p>
            )}
          </div>
        )}
      </section>
      <section className="tip-card">
        <span className="tip-icon">
          <Lightbulb size={19} />
        </span>
        <div>
          <h3>Ucz się, zmieniając jedno słowo</h3>
          <p>
            Zamień <span lang="it">io</span> na <span lang="it">noi</span> i
            zobacz, jak zmieni się czasownik. Gramatyka staje się prostsza,
            kiedy ją widzisz.
          </p>
        </div>
      </section>
      <p className="scope-note">
        <Layers size={15} /> Ćwiczymy składnię i odmianę. Sens zdania zależy od
        wybranych słów.
      </p>
    </aside>
  );
}
