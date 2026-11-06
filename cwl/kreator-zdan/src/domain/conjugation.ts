import essere from "../data/essere.json";
import { compoundAuxTense } from "./tenses";
import type {
  BuilderState,
  CompoundTense,
  Gender,
  Lexicon,
  ObjectPronoun,
  SimpleTense,
  Verb,
} from "./types";

export const objectPronouns: Record<ObjectPronoun, string> = {
  mi: "mnie",
  ti: "ciebie",
  lo: "jego / to (m.)",
  la: "ją / to (ż.)",
  ci: "nas",
  vi: "was",
  li: "ich (m.)",
  le: "je (ż.)",
};
const reflexives = ["mi", "ti", "si", "ci", "vi", "si"];

export function agreeParticiple(
  participle: string,
  gender: Gender,
  plural: boolean,
): string {
  return (
    participle.slice(0, -1) +
    (plural ? (gender === "f" ? "e" : "i") : gender === "f" ? "a" : "o")
  );
}

/** Finite forms come from the explicit lexicon. Only the auxiliary and agreement are composed. */
export function conjugate(
  entry: Verb,
  state: BuilderState,
  index: number,
  gender: Gender,
  lexicon: Lexicon,
): string {
  const passive = state.voice === "passive";
  const compound = compoundAuxTense[state.tense as CompoundTense];
  const tense = compound ?? (state.tense as SimpleTense);
  const auxiliary = passive || entry.reflexive ? "essere" : entry.auxiliary;
  const auxiliaryForms =
    auxiliary === "essere"
      ? essere.forms
      : lexicon.verbs.find((v) => v.id === "avere")!.forms;
  const pronoun =
    state.construction === "svo" && !passive ? state.objectPronoun : null;
  let participle = entry.participle;
  if (auxiliary === "essere")
    participle = agreeParticiple(participle, gender, index > 2);
  else if (pronoun && ["lo", "la", "li", "le"].includes(pronoun))
    participle = agreeParticiple(
      participle,
      pronoun === "la" || pronoun === "le" ? "f" : "m",
      pronoun === "li" || pronoun === "le",
    );

  let form: string;
  if (passive) {
    const finite = essere.forms[tense]?.[index] ?? "";
    const stato = compound
      ? agreeParticiple("stato", gender, index > 2) + " "
      : "";
    form = finite ? finite + " " + stato + participle : "";
  } else if (compound) {
    const finite = auxiliaryForms[tense]?.[index] ?? "";
    form = finite ? finite + " " + participle : "";
  } else form = entry.forms[tense]?.[index] ?? "";
  if (!form) return "";
  const clitic = entry.reflexive ? reflexives[index] : pronoun;

  if (state.tense === "imperativo") {
    // For negative tu use the infinitive. Third-person exhortations retain proclisis.
    if (state.negative && index === 1)
      form = passive ? "essere " + participle : entry.base;
    if (clitic && !state.negative && [1, 3, 4].includes(index)) {
      if (entry.base === "fare" && index === 1)
        form = "fa" + clitic[0] + clitic;
      else if (entry.base === "andare" && index === 1)
        form = "va" + clitic[0] + clitic;
      else form += clitic;
    } else if (clitic) form = clitic + " " + form;
  } else if (clitic) {
    // Elision of lo/la before a vowel or h, including ho/hai/ha/hanno.
    form =
      ["lo", "la"].includes(clitic) && /^[aeiouhàèéìòù]/.test(form)
        ? "l’" + form
        : clitic + " " + form;
  }
  return (state.negative ? "non " : "") + form;
}
