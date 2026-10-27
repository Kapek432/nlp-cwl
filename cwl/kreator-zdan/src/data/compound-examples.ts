import type { BuilderState, PhraseChoice } from "../domain/types";
import type { CompoundExample } from "../state/composition";
const phrase = (
  nounId: string,
  article: PhraseChoice["article"] = "definite",
): PhraseChoice => ({ nounId, number: "sg", article, adjectiveId: null });
const pronoun = (
  id: string,
  verbId: string,
  object: PhraseChoice | null = null,
): BuilderState => ({
  subject: { kind: "pronoun", pronounId: id },
  verbId,
  construction: object ? "svo" : "sv",
  tense: "presente",
  object,
});
export const compoundExamples: CompoundExample[] = [
  {
    clauses: [
      pronoun("io", "leggere", phrase("libro", "indefinite")),
      pronoun("tu", "ascoltare", phrase("canzone", "indefinite")),
    ],
    conjunction: "e",
    text: "Io leggo un libro e tu ascolti una canzone.",
  },
  {
    clauses: [pronoun("io", "lavorare"), pronoun("tu", "riposare")],
    conjunction: "ma",
    text: "Io lavoro, ma tu riposi.",
  },
  {
    clauses: [
      {
        ...pronoun("io", "leggere", phrase("libro", "indefinite")),
        subject: { kind: "noun", phrase: phrase("ragazza") },
      },
      {
        ...pronoun("tu", "dormire"),
        subject: { kind: "noun", phrase: phrase("bambino") },
      },
    ],
    conjunction: "perché",
    text: "La ragazza legge un libro perché il bambino dorme.",
  },
];
