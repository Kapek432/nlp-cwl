export type Person = 1 | 2 | 3;
export type Number = "sg" | "pl";
export type Gender = "m" | "f";
export type SimpleTense =
  | "presente"
  | "imperfetto"
  | "futuro"
  | "passatoRemoto"
  | "congiuntivoPresente"
  | "congiuntivoImperfetto"
  | "condizionalePresente"
  | "imperativo";
export type CompoundTense =
  | "passatoProssimo"
  | "trapassatoProssimo"
  | "trapassatoRemoto"
  | "futuroAnteriore"
  | "congiuntivoPassato"
  | "congiuntivoTrapassato"
  | "condizionalePassato";
export type Tense = SimpleTense | CompoundTense;
export type ObjectPronoun =
  | "mi"
  | "ti"
  | "lo"
  | "la"
  | "ci"
  | "vi"
  | "li"
  | "le";
export type Voice = "active" | "passive";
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
  forms: Record<SimpleTense, string[]>;
  base: string;
  participle: string;
  auxiliary: "avere" | "essere";
  reflexive: boolean;
  passivizable: boolean;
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
  position?: "before" | "after";
  determiner?: "article" | "questo" | "mio";
}
export type Subject =
  | { kind: "pronoun"; pronounId: string | null }
  | { kind: "noun"; phrase: PhraseChoice };
export interface BuilderState {
  subject: Subject;
  verbId: string | null;
  construction: Construction;
  tense: Tense;
  gender?: Gender;
  voice?: Voice;
  question?: boolean;
  negative?: boolean;
  objectPronoun?: ObjectPronoun | null;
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
