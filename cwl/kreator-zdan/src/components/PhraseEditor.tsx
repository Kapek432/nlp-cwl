import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { PhraseChoice } from "../domain/types";
import { lexicon } from "../data/lexicon";
import { WordPicker } from "./WordPicker";
interface Props {
  target: "subject" | "object";
  value: PhraseChoice;
  onChange: (patch: Partial<PhraseChoice>) => void;
}
export function PhraseEditor({ target, value, onChange }: Props) {
  const [adding, setAdding] = useState(false);
  const title = target === "subject" ? "Podmiot" : "Dopełnienie";
  const showAdjective = adding || !!value.adjectiveId;
  const selected = lexicon.nouns.find((n) => n.id === value.nounId);
  return (
    <div className="phrase-editor">
      <WordPicker
        label={`${title} — rzeczownik`}
        words={lexicon.nouns}
        value={value.nounId}
        onChange={(nounId) => onChange({ nounId })}
        placeholder="Wybierz rzeczownik…"
      />
      <div className="phrase-options">
        <div>
          <span className="field-label">Liczba</span>
          <div
            className="segmented compact"
            role="group"
            aria-label={`${title} — liczba`}
          >
            <button
              type="button"
              aria-label={`${title} — liczba pojedyncza`}
              aria-pressed={value.number === "sg"}
              onClick={() => onChange({ number: "sg" })}
            >
              Pojedyncza
            </button>
            <button
              type="button"
              aria-label={`${title} — liczba mnoga`}
              aria-pressed={value.number === "pl"}
              onClick={() => onChange({ number: "pl" })}
            >
              Mnoga
            </button>
          </div>
        </div>
        <label className="article-label">
          <span className="field-label">{title} — rodzajnik</span>
          <select
            aria-label={`${title} — rodzajnik`}
            value={value.article}
            onChange={(e) =>
              onChange({ article: e.target.value as PhraseChoice["article"] })
            }
          >
            <option value="definite">Określony</option>
            <option value="indefinite" disabled={value.number === "pl"}>
              Nieokreślony
            </option>
          </select>
        </label>
      </div>
      {value.number === "pl" && (
        <p className="field-note">
          W tym ćwiczeniu liczba mnoga używa rodzajnika określonego.
          Nieokreślony ma tylko liczbę pojedynczą.
        </p>
      )}
      {selected && (
        <p className="noun-meta">
          <span className={`gender ${selected.gender}`}>
            {selected.gender === "f" ? "f" : "m"}
          </span>{" "}
          Rodzaj{" "}
          {value.number === "pl" && selected.pluralGender === "f"
            ? "żeński w liczbie mnogiej"
            : selected.gender === "f"
              ? "żeński"
              : "męski"}
          <span className="meta-dot">·</span>
          <span lang="it">
            {selected.forms.sg} / {selected.forms.pl}
          </span>
        </p>
      )}
      {showAdjective ? (
        <div className="adjective-editor">
          <div className="optional-heading">
            <span>Dodaj trochę szczegółów</span>
            <button
              className="icon-text"
              type="button"
              aria-label={`Usuń przymiotnik ${target === "subject" ? "podmiotu" : "dopełnienia"}`}
              onClick={() => {
                setAdding(false);
                onChange({ adjectiveId: null });
              }}
            >
              <X size={14} /> Usuń
            </button>
          </div>
          <WordPicker
            label={`${title} — przymiotnik`}
            words={lexicon.adjectives}
            value={value.adjectiveId}
            onChange={(adjectiveId) => onChange({ adjectiveId })}
            placeholder="Wybierz przymiotnik…"
          />
        </div>
      ) : (
        <button
          className="add-adjective"
          type="button"
          aria-label={`Dodaj przymiotnik do ${target === "subject" ? "podmiotu" : "dopełnienia"}`}
          onClick={() => setAdding(true)}
        >
          <Plus size={15} /> Dodaj przymiotnik <span>opcjonalnie</span>
        </button>
      )}
    </div>
  );
}
