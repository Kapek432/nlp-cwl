import type { Tense } from "../domain/types";
import { tenses, moods, moodOf } from "../domain/tenses";
import type { Mood } from "../domain/tenses";
import { Check } from "lucide-react";

export function TensePicker({
  value,
  onChange,
}: {
  value: Tense;
  onChange: (tense: Tense) => void;
}) {
  const mood = moodOf(value);
  return (
    <div>
      <label className="article-label">
        <span className="field-label">Tryb czasownika</span>
        <select
          value={mood}
          onChange={(e) => onChange(moods[e.target.value as Mood][0])}
        >
          <option value="Indicativo">Indicativo - oznajmujący</option>
          <option value="Congiuntivo">
            Congiuntivo - życzenie i wątpliwość
          </option>
          <option value="Condizionale">Condizionale - przypuszczający</option>
          <option value="Imperativo">Imperativo - rozkazujący</option>
        </select>
      </label>
      <div className="tense-grid" role="group" aria-label="Czas zdania">
        {moods[mood].map((t) => (
          <button
            type="button"
            key={t}
            className={value === t ? "selected" : ""}
            aria-pressed={value === t}
            onClick={() => onChange(t)}
          >
            <strong>{tenses[t].label}</strong>
            {value === t && <Check size={13} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <p className="tense-description">
        {tenses[value].description} <span>{tenses[value].example}</span>
      </p>
    </div>
  );
}
