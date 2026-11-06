import { moods } from "./tenses";
import type { SimpleTense, Lexicon } from "./types";
export function validateLexicon(lexicon: Lexicon): string[] {
  const errors: string[] = [];
  for (const [category, entries] of Object.entries(lexicon)) {
    if (entries.length < 100) errors.push(`${category}: mniej niż 100 haseł`);
    const ids = new Set<string>();
    for (const word of entries) {
      if (ids.has(word.id)) errors.push(`${category}: duplikat ${word.id}`);
      ids.add(word.id);
      if (!word.id || !word.lemma || !word.translation || !word.source)
        errors.push(`${category}: niepełne hasło ${word.id}`);
    }
  }
  for (const n of lexicon.nouns)
    if (
      !n.forms.sg ||
      !n.forms.pl ||
      !["m", "f"].includes(n.gender) ||
      !["normal", "vowel", "special"].includes(n.onset)
    )
      errors.push(`${n.id}: niepełny rzeczownik`);
  for (const a of lexicon.adjectives)
    if (
      ["m_sg", "f_sg", "m_pl", "f_pl"].some(
        (k) => !a.forms[k as keyof typeof a.forms],
      ) ||
      a.position !== "after"
    )
      errors.push(`${a.id}: niepełny przymiotnik`);
  for (const v of lexicon.verbs) {
    if (
      !v.constructions.length ||
      v.constructions.some((c) => !["sv", "svo"].includes(c))
    )
      errors.push(`${v.id}: brak konstrukcji`);
    if (
      !v.participle?.endsWith("o") ||
      !v.base ||
      !["avere", "essere"].includes(v.auxiliary)
    )
      errors.push(`${v.id}: niepełna morfologia`);
    const simpleTenses = [
      ...moods.Indicativo.filter((t) =>
        ["presente", "imperfetto", "futuro", "passatoRemoto"].includes(t),
      ),
      "congiuntivoPresente",
      "congiuntivoImperfetto",
      "condizionalePresente",
      "imperativo",
    ] as SimpleTense[];
    for (const tense of simpleTenses)
      if (
        v.forms[tense]?.length !== 6 ||
        v.forms[tense].some((f, i) =>
          tense === "imperativo" && i === 0
            ? f !== ""
            : !f.trim() || /\s/.test(f),
        )
      )
        errors.push(`${v.id}: niepełne formy ${tense}`);
  }
  return errors;
}
