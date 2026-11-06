import type { ObjectPronoun, Subject } from "./types";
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

export function requiresReflexive(
  subject: Subject,
  objectPronoun?: ObjectPronoun | null,
): boolean {
  if (subject.kind !== "pronoun" || !objectPronoun) return false;
  const matching: Record<string, ObjectPronoun> = {
    io: "mi",
    tu: "ti",
    noi: "ci",
    voi: "vi",
  };
  return matching[subject.pronounId ?? ""] === objectPronoun;
}
