import type { BuilderState, Gender, Lexicon, SentenceResult } from "./types";
import { pronouns, requiresReflexive } from "./pronouns";
import { realizePhrase } from "./phrases";
import { conjugate } from "./conjugation";
import { tenses, moodOf } from "./tenses";
export { pronouns } from "./pronouns";
export { realizePhrase } from "./phrases";
export { tenses } from "./tenses";

export function buildSentence(
  state: BuilderState,
  lexicon: Lexicon,
): SentenceResult {
  let subject = "";
  let index: number | null = null;
  let gender: Gender = state.gender ?? "m";
  const missing: string[] = [];
  const explanations: string[] = [];
  if (state.subject.kind === "pronoun") {
    const p = pronouns.find(
      (p) =>
        p.id === (state.subject.kind === "pronoun" && state.subject.pronounId),
    );
    if (p) {
      subject = p.label;
      index = p.index;
      if (p.id === "lei") gender = "f";
      if (p.id === "lui") gender = "m";
      explanations.push(
        `„${p.label}”: ${p.person}. osoba, liczba ${p.number === "sg" ? "pojedyncza" : "mnoga"}.`,
      );
    }
  } else {
    const phrase = realizePhrase(state.subject.phrase, lexicon);
    if (phrase) {
      subject = phrase.text;
      index = phrase.number === "sg" ? 2 : 5;
      gender = phrase.gender;
      explanations.push(...phrase.explanations);
    }
  }
  if (!subject) missing.push("podmiot");
  const entry = lexicon.verbs.find((v) => v.id === state.verbId);
  const passive = state.voice === "passive";
  let verb = "";
  let object = "";
  if (!entry) missing.push("czasownik");
  else if (!entry.constructions.includes(state.construction))
    missing.push("obsługiwana konstrukcja czasownika");
  else if (
    passive &&
    (!entry.passivizable || entry.reflexive || state.construction !== "svo")
  )
    missing.push("czasownik przechodni dopuszczający stronę bierną");
  else if (!passive && requiresReflexive(state.subject, state.objectPronoun))
    missing.push("czasownik zwrotny dla czynności skierowanej na siebie");
  else if (state.tense === "imperativo" && index === 0)
    missing.push("osoba rozkazu (tu, noi, voi lub 3. osoba)");
  else {
    if (index !== null) {
      verb = conjugate(entry, state, index, gender, lexicon);
      if (!verb) missing.push("forma czasownika");
      explanations.push(
        `„${entry.lemma}” → „${verb}”: ${tenses[state.tense].label}, ${(index % 3) + 1}. osoba liczby ${index < 3 ? "pojedynczej" : "mnogiej"}${state.subject.kind === "noun" ? " (podmiot rzeczownikowy wymaga 3. osoby)" : ""}.`,
      );
    }
    if (entry.reflexive)
      explanations.push(
        "Czasownik zwrotny wymaga mi, ti, si, ci, vi lub si. Czasy złożone używają essere, a imiesłów zgadza się z podmiotem.",
      );
    if (passive)
      explanations.push(
        "W stronie biernej podmiot oznacza odbiorcę czynności. Essere i imiesłów zgadzają się z nim. Wykonawca jest pominięty.",
      );
    else
      explanations.push(
        state.construction === "svo"
          ? "Konstrukcja SVO: podmiot + orzeczenie + dopełnienie bliższe."
          : "Konstrukcja SV: podmiot + orzeczenie, bez dopełnienia bliższego.",
      );
  }
  if (state.construction === "svo" && !passive) {
    if (state.objectPronoun) {
      object = state.objectPronoun;
      explanations.push(
        "Zaimek dopełnienia łączy się z orzeczeniem. Lo, la, li i le uzgadniają imiesłów w czasie złożonym. Dla mi, ti, ci i vi wybieramy dopuszczalną formę imiesłowu bez uzgodnienia.",
      );
    } else {
      const phrase = state.object ? realizePhrase(state.object, lexicon) : null;
      if (phrase) {
        object = phrase.text;
        explanations.push(...phrase.explanations);
      } else missing.push("dopełnienie");
    }
  }
  if (state.question && state.tense === "imperativo")
    missing.push("tryb inny niż rozkazujący dla pytania");
  if (state.tense === "imperativo")
    explanations.push(
      "W rozkazie pomijamy zaimek podmiotu. W 3. osobie używamy congiuntivo esortativo. Rzeczownikowy podmiot pozostaje widoczny. Klityka po dodatnim rozkazie tu/noi/voi łączy się z czasownikiem; w przeczeniu wybieramy szyk przed czasownikiem.",
    );
  if (state.negative) explanations.push("Non poprzedza czasownik i klitykę.");
  if (state.question)
    explanations.push(
      "Pytanie zachowuje szyk zdania i kończy się znakiem zapytania.",
    );
  const question = state.question || state.tense === "congiuntivoPassato";
  const subjunctive = moodOf(state.tense) === "Congiuntivo";
  const prefix = subjunctive
    ? question ||
      ["congiuntivoPresente", "congiuntivoPassato"].includes(state.tense)
      ? "che"
      : "magari"
    : "";
  if (subjunctive) explanations.push(tenses[state.tense].description);
  if (state.tense === "trapassatoRemoto")
    explanations.push(tenses.trapassatoRemoto.description);
  const omitSubject =
    state.tense === "imperativo" && state.subject.kind === "pronoun";
  const complete = missing.length === 0 && !!subject && !!verb;
  const words = [
    prefix,
    omitSubject ? "" : subject,
    verb,
    state.objectPronoun ? "" : object,
  ]
    .filter(Boolean)
    .join(" ");
  const capitalized = words
    ? words[0].toLocaleUpperCase("it") + words.slice(1)
    : "";
  const punctuation = question
    ? "?"
    : state.tense === "imperativo" || subjunctive
      ? "!"
      : ".";
  const text = capitalized + (complete ? punctuation : "");
  subject = subject
    ? subject[0].toLocaleUpperCase("it") + subject.slice(1)
    : "";
  return { subject, verb, object, text, complete, missing, explanations };
}
