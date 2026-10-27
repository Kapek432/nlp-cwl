import { useId, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import type { Word } from "../domain/types";
const fold = (s: string) =>
  s
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
interface Props {
  label: string;
  words: Word[];
  value: string | null;
  onChange: (id: string | null) => void;
  placeholder?: string;
}
export function WordPicker({
  label,
  words,
  value,
  onChange,
  placeholder = "Wybierz słowo…",
}: Props) {
  const [query, setQuery] = useState("");
  const id = useId();
  const filtered = words.filter((w) =>
    fold(w.lemma + " " + w.translation).includes(fold(query.trim())),
  );
  const selected = words.find((w) => w.id === value);
  const options =
    selected && !filtered.some((w) => w.id === value)
      ? [selected, ...filtered]
      : filtered;
  return (
    <div className="word-picker">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="word-controls">
        <div className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            aria-label={`Szukaj: ${label}`}
            placeholder="Szukaj po polsku lub włosku"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="select-field">
          <select
            id={id}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value || null)}
          >
            <option value="">{placeholder}</option>
            {options.map((w) => (
              <option key={w.id} value={w.id}>
                {w.lemma} — {w.translation}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>
      {query.trim() && filtered.length === 0 && (
        <p className="field-note" role="status">
          Brak pasujących słów. Zmień wyszukiwanie.
        </p>
      )}
    </div>
  );
}
