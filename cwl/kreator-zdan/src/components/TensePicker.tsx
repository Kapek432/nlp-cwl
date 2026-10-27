import type { Tense } from "../domain/types";
import { tenses } from "../domain/grammar";
import { Check } from "lucide-react";
export function TensePicker({
  value,
  onChange,
}: {
  value: Tense;
  onChange: (tense: Tense) => void;
}) {
  return (
    <div>
      <div className="tense-grid" role="group" aria-label="Czas zdania">
        {(Object.keys(tenses) as Tense[]).map((t) => (
          <button
            type="button"
            key={t}
            className={value === t ? "selected" : ""}
            aria-pressed={value === t}
            onClick={() => onChange(t)}
          >
            <span className="tense-top">
              {t === "presente"
                ? "TERAZ"
                : t === "imperfetto"
                  ? "WCZEŚNIEJ"
                  : "PÓŹNIEJ"}
              {value === t && <Check size={13} />}
            </span>
            <strong>{tenses[t].label}</strong>
            <span>
              {t === "presente"
                ? "Teraźniejszość"
                : t === "imperfetto"
                  ? "Przeszłość"
                  : "Przyszłość"}
            </span>
          </button>
        ))}
      </div>
      <p className="tense-description">
        {tenses[value].description} <span>{tenses[value].example}</span>
      </p>
    </div>
  );
}
