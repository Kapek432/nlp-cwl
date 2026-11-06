import type { Lexicon, PhraseChoice, PhraseResult } from "./types";

// Descriptive uses permitted before the noun. Relational/colour adjectives retain their usual position.
export const prenominalAdjectives = new Set([
  "piccolo",
  "grande",
  "nuovo",
  "vecchio",
  "giovane",
  "caro",
  "povero",
  "bravo",
  "cattivo",
]);
export function onsetOf(word: string): "vowel" | "special" | "normal" {
  if (/^[aeiouàèéìòù]/i.test(word)) return "vowel";
  return /^(s[^aeiou]|z|gn|ps|pn|x|y)/i.test(word) ? "special" : "normal";
}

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
  const adj = adjective?.forms[`${gender}_${number}`];
  if (!word || (adjective && !adj)) return null;
  const before = choice.position === "before";
  if (before && adjective && !prenominalAdjectives.has(adjective.id))
    return null;
  const determiner = choice.determiner ?? "article";
  const possessive =
    determiner === "mio"
      ? gender === "f"
        ? number === "pl"
          ? "mie"
          : "mia"
        : number === "pl"
          ? "miei"
          : "mio"
      : "";
  const first = possessive || (before && adj ? adj : word);
  const onset = onsetOf(first);
  const indefinite = choice.article === "indefinite";
  if (indefinite && number === "pl") return null;
  let article: string;
  if (indefinite)
    article =
      gender === "f"
        ? onset === "vowel"
          ? "un’"
          : "una"
        : onset === "special"
          ? "uno"
          : "un";
  else if (number === "pl")
    article = gender === "f" ? "le" : onset === "normal" ? "i" : "gli";
  else
    article =
      onset === "vowel"
        ? "l’"
        : gender === "f"
          ? "la"
          : onset === "special"
            ? "lo"
            : "il";
  if (determiner === "questo")
    article =
      gender === "f"
        ? number === "pl"
          ? "queste"
          : "questa"
        : number === "pl"
          ? "questi"
          : "questo";
  if (
    possessive &&
    number === "sg" &&
    !adjective &&
    [
      "padre",
      "madre",
      "fratello",
      "sorella",
      "nonno",
      "nonna",
      "zio",
      "zia",
    ].includes(noun.id) &&
    !indefinite
  )
    article = "";
  const content = [possessive, before ? adj : "", word, before ? "" : adj]
    .filter(Boolean)
    .join(" ");
  const text =
    article + (!article || article.endsWith("’") ? "" : " ") + content;
  const genderLabel = gender === "f" ? "żeński" : "męski";
  const numberLabel = number === "sg" ? "pojedyncza" : "mnoga";
  const explanations = [
    `„${article}” + „${word}”: rodzaj ${genderLabel}, liczba ${numberLabel}; rodzajnik ${indefinite ? "nieokreślony" : "określony"}${onset === "vowel" && number === "sg" ? " przed samogłoską" : ""}${onset === "special" && gender === "m" ? " przed szczególną grupą spółgłosek lub z" : ""}.`,
  ];
  if (adj)
    explanations.push(
      `„${adjective!.lemma}” → „${adj}”: przymiotnik zgadza się z rzeczownikiem (rodzaj ${genderLabel}, liczba ${numberLabel}).`,
    );
  if (number === "pl" && noun.pluralGender)
    explanations.push(
      `„${noun.lemma}” zmienia rodzaj w liczbie mnogiej: „${word}” ma rodzaj ${genderLabel}.`,
    );
  if (before && adjective)
    explanations.push(
      "Przymiotnik przed rzeczownikiem opisuje cechę w sposób oceniający lub niedystynktywny. Rodzajnik dostosowuje się do słowa bezpośrednio po nim.",
    );
  if (determiner === "questo")
    explanations.push(
      "Questo wskazuje obiekt bliski mówiącemu i zastępuje rodzajnik. Odmienia się przez rodzaj i liczbę.",
    );
  if (possessive)
    explanations.push(
      "Mio oznacza przynależność do mówiącego i zgadza się z posiadanym obiektem. Przy pojedynczym, niezmodyfikowanym rzeczowniku pokrewieństwa pomijamy rodzajnik określony.",
    );
  return { text, gender, number, explanations };
}
