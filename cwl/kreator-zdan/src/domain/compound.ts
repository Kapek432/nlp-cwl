import { buildSentence } from "./grammar";
import type { BuilderState, Lexicon, SentenceResult } from "./types";
export type Conjunction = "e" | "ma" | "perché";
export const conjunctions: Record<
  Conjunction,
  { translation: string; relation: string; description: string }
> = {
  e: {
    translation: "i",
    relation: "Łączenie",
    description: "Dodaje drugą informację. Łączy dwa zdania współrzędne.",
  },
  ma: {
    translation: "ale",
    relation: "Przeciwstawienie",
    description:
      "Zestawia przeciwstawne informacje. W tym schemacie przed ma stawiamy przecinek.",
  },
  perché: {
    translation: "ponieważ",
    relation: "Przyczyna",
    description:
      "Drugie zdanie wyjaśnia przyczynę pierwszego. Tutaj używamy perché w znaczeniu przyczynowym i trybu oznajmującego.",
  },
};
export interface CompoundResult {
  clauses: [SentenceResult, SentenceResult];
  conjunction: Conjunction;
  leftText: string;
  rightText: string;
  separator: string;
  text: string;
  complete: boolean;
  missing: string[];
  explanations: string[];
}
export function buildCompoundSentence(
  clauses: [BuilderState, BuilderState],
  conjunction: Conjunction,
  lexicon: Lexicon,
): CompoundResult {
  const results = clauses.map((c) => buildSentence(c, lexicon)) as [
    SentenceResult,
    SentenceResult,
  ];
  const missing = results.flatMap((r, i) =>
    r.missing.map((m) => `Zdanie ${i + 1}: ${m}`),
  );
  if (clauses.some((c) => c.question))
    missing.push("W trybie złożonym używamy zdań oznajmujących");
  if (clauses.some((c) => c.tense !== "presente"))
    missing.push("Oba zdania muszą być w presente");
  const complete = results.every((r) => r.complete) && missing.length === 0;
  const leftText = results[0].text.replace(/\.$/, "");
  const right = results[1].text.replace(/\.$/, "");
  const rightText = right
    ? right[0].toLocaleLowerCase("it") + right.slice(1)
    : "";
  const separator = conjunction === "ma" ? ", ma " : ` ${conjunction} `;
  const text = leftText + separator + rightText + (complete ? "." : "");
  const explanations = [
    `„${conjunction}” — ${conjunctions[conjunction].translation}: ${conjunctions[conjunction].description}`,
    "Łączymy dwa zdania w presente. Drugie zaczyna się małą literą; jedna kropka kończy całą wypowiedź.",
    ...results.flatMap((r, i) =>
      r.explanations.map((e) => `Zdanie ${i + 1}: ${e}`),
    ),
  ];
  return {
    clauses: results,
    conjunction,
    leftText,
    rightText,
    separator,
    text,
    complete,
    missing,
    explanations,
  };
}
