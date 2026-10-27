export type Person = 1 | 2 | 3;
export type Number = "sg" | "pl";
export type Gender = "m" | "f";
export type Tense = "presente" | "imperfetto" | "futuro";
export type ArticleKind = "definite" | "indefinite";
export type Construction = "sv" | "svo";
export interface Word {
  id: string;
  lemma: string;
  translation: string;
  source: string;
}
export interface Noun extends Word {
  gender: Gender;
  pluralGender?: Gender;
  forms: Record<Number, string>;
  onset: "vowel" | "special" | "normal";
}
export interface Adjective extends Word {
  forms: Record<"m_sg" | "f_sg" | "m_pl" | "f_pl", string>;
  position: "after";
}
export interface Verb extends Word {
  constructions: Construction[];
  forms: Record<Tense, string[]>;
}
export interface Lexicon {
  nouns: Noun[];
  adjectives: Adjective[];
  verbs: Verb[];
}
export interface PhraseChoice {
  nounId: string | null;
  adjectiveId: string | null;
  number: Number;
  article: ArticleKind;
}
export type Subject =
  | { kind: "pronoun"; pronounId: string | null }
  | { kind: "noun"; phrase: PhraseChoice };
export interface BuilderState {
  subject: Subject;
  verbId: string | null;
  construction: Construction;
  tense: Tense;
  object: PhraseChoice | null;
}
export interface PhraseResult {
  text: string;
  gender: Gender;
  number: Number;
  explanations: string[];
}
export interface SentenceResult {
  subject: string;
  verb: string;
  object: string;
  text: string;
  complete: boolean;
  missing: string[];
  explanations: string[];
}
