import type {
  BuilderState,
  Lexicon,
  PhraseChoice,
  PhraseResult,
  SentenceResult,
  Tense,
} from "./types";

export const pronouns = [
  {
    id: "io",
    label: "io",
    translation: "ja",
    person: 1,
    number: "sg",
    index: 0,
  },
  {
    id: "tu",
    label: "tu",
    translation: "ty",
    person: 2,
    number: "sg",
    index: 1,
  },
  {
    id: "lui",
    label: "lui",
    translation: "on",
    person: 3,
    number: "sg",
    index: 2,
  },
  {
    id: "lei",
    label: "lei",
    translation: "ona",
    person: 3,
    number: "sg",
    index: 2,
  },
  {
    id: "noi",
    label: "noi",
    translation: "my",
    person: 1,
    number: "pl",
    index: 3,
  },
  {
    id: "voi",
    label: "voi",
    translation: "wy",
    person: 2,
    number: "pl",
    index: 4,
  },
  {
    id: "loro",
    label: "loro",
    translation: "oni / one",
    person: 3,
    number: "pl",
    index: 5,
  },
] as const;
export const tenses: Record<
  Tense,
  { label: string; description: string; example: string }
> = {
  presente: {
    label: "Presente",
    description: "Czynności teraźniejsze i zwyczaje.",
    example: "Io leggo. · Czytam.",
  },
  imperfetto: {
    label: "Imperfetto",
    description: "Zwyczaje, opisy i czynności trwające w przeszłości.",
    example: "Io leggevo. · Czytałem / czytałam.",
  },
  futuro: {
    label: "Futuro semplice",
    description: "Czynności, które wydarzą się w przyszłości.",
    example: "Io leggerò. · Będę czytać.",
  },
};

/** Realize a supported noun phrase. Never guess a missing dictionary form. */
export function realizePhrase(
  choice: PhraseChoice,
  lexicon: Lexicon,
): PhraseResult | null {
  const noun = lexicon.nouns.find((n) => n.id === choice.nounId);
  if (!noun) return null;
  const adjective = choice.adjectiveId
    ? lexicon.adjectives.find((a) => a.id === choice.adjectiveId)
    : null;
  if (choice.adjectiveId && !adjective) return null;
  const number = choice.number;
  const gender =
    number === "pl" ? (noun.pluralGender ?? noun.gender) : noun.gender;
  const word = noun.forms[number];
  const indefinite = choice.article === "indefinite";
  if (indefinite && number === "pl") return null;
  let article: string;
  if (indefinite)
    article =
      gender === "f"
        ? noun.onset === "vowel"
          ? "un’"
          : "una"
        : noun.onset === "special"
          ? "uno"
          : "un";
  else if (number === "pl")
    article = gender === "f" ? "le" : noun.onset === "normal" ? "i" : "gli";
  else
    article =
      noun.onset === "vowel"
        ? "l’"
        : gender === "f"
          ? "la"
          : noun.onset === "special"
            ? "lo"
            : "il";
  const adj = adjective?.forms[`${gender}_${number}`];
  if (!word || (adjective && !adj)) return null;
  const text =
    article +
    (article.endsWith("’") ? "" : " ") +
    word +
    (adj ? " " + adj : "");
  const genderLabel = gender === "f" ? "żeński" : "męski";
  const numberLabel = number === "sg" ? "pojedyncza" : "mnoga";
  const explanations = [
    `„${article}” + „${word}”: rodzaj ${genderLabel}, liczba ${numberLabel}; rodzajnik ${indefinite ? "nieokreślony" : "określony"}${noun.onset === "vowel" && number === "sg" ? " przed samogłoską" : ""}${noun.onset === "special" && gender === "m" ? " przed szczególną grupą spółgłosek lub z" : ""}.`,
  ];
  if (adj)
    explanations.push(
      `„${adjective!.lemma}” → „${adj}”: przymiotnik zgadza się z rzeczownikiem (rodzaj ${genderLabel}, liczba ${numberLabel}).`,
    );
  if (number === "pl" && noun.pluralGender)
    explanations.push(
      `„${noun.lemma}” zmienia rodzaj w liczbie mnogiej: „${word}” ma rodzaj ${genderLabel}.`,
    );
  return { text, gender, number, explanations };
}

export function buildSentence(
  state: BuilderState,
  lexicon: Lexicon,
): SentenceResult {
  let subject = "",
    index: number | null = null;
  const missing: string[] = [],
    explanations: string[] = [];
  if (state.subject.kind === "pronoun") {
    const pronounId = state.subject.pronounId;
    const p = pronouns.find((p) => p.id === pronounId);
    if (p) {
      subject = p.label;
      index = p.index;
      explanations.push(
        `„${p.label}”: ${p.person}. osoba, liczba ${p.number === "sg" ? "pojedyncza" : "mnoga"}.`,
      );
    }
  } else {
    const phrase = realizePhrase(state.subject.phrase, lexicon);
    if (phrase) {
      subject = phrase.text;
      index = phrase.number === "sg" ? 2 : 5;
      explanations.push(...phrase.explanations);
    }
  }
  if (!subject) missing.push("podmiot");
  const verbEntry = lexicon.verbs.find((v) => v.id === state.verbId);
  let verb = "",
    object = "";
  if (!verbEntry) missing.push("czasownik");
  else if (!verbEntry.constructions.includes(state.construction))
    missing.push("obsługiwana konstrukcja czasownika");
  else {
    if (index !== null) {
      verb = verbEntry.forms[state.tense]?.[index] ?? "";
      if (!verb) missing.push("forma czasownika");
      else
        explanations.push(
          `„${verbEntry.lemma}” → „${verb}”: ${tenses[state.tense].label}, ${(index % 3) + 1}. osoba liczby ${index < 3 ? "pojedynczej" : "mnogiej"}${state.subject.kind === "noun" ? " (podmiot rzeczownikowy wymaga 3. osoby)" : ""}.`,
        );
    }
    explanations.push(
      state.construction === "svo"
        ? "Konstrukcja SVO: podmiot + orzeczenie + dopełnienie bliższe."
        : "Konstrukcja SV: podmiot + orzeczenie, bez dopełnienia bliższego.",
    );
  }
  if (state.construction === "svo") {
    const phrase = state.object ? realizePhrase(state.object, lexicon) : null;
    if (phrase) {
      object = phrase.text;
      explanations.push(...phrase.explanations);
    } else missing.push("dopełnienie");
  }
  if (subject) subject = subject[0].toLocaleUpperCase("it") + subject.slice(1);
  const complete = missing.length === 0 && !!subject && !!verb;
  const text =
    [subject, verb, object].filter(Boolean).join(" ") + (complete ? "." : "");
  return { subject, verb, object, text, complete, missing, explanations };
}
