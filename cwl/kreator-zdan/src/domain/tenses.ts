import type { CompoundTense, SimpleTense, Tense } from "./types";

export const moods = {
  Indicativo: [
    "presente",
    "passatoProssimo",
    "imperfetto",
    "trapassatoProssimo",
    "passatoRemoto",
    "trapassatoRemoto",
    "futuro",
    "futuroAnteriore",
  ],
  Congiuntivo: [
    "congiuntivoPresente",
    "congiuntivoPassato",
    "congiuntivoImperfetto",
    "congiuntivoTrapassato",
  ],
  Condizionale: ["condizionalePresente", "condizionalePassato"],
  Imperativo: ["imperativo"],
} as const;
export type Mood = keyof typeof moods;
export function moodOf(tense: Tense): Mood {
  return (Object.keys(moods) as Mood[]).find((m) =>
    (moods[m] as readonly Tense[]).includes(tense),
  )!;
}
const tense = (label: string, description: string, example: string) => ({
  label,
  description,
  example,
});
export const tenses = {
  presente: tense(
    "Presente",
    "Teraźniejszość i zwyczaje.",
    "Io leggo. · Czytam.",
  ),
  passatoProssimo: tense(
    "Passato prossimo",
    "Zakończone zdarzenie w przeszłości.",
    "Io ho letto. · Przeczytałem / przeczytałam.",
  ),
  imperfetto: tense(
    "Imperfetto",
    "Opisy, zwyczaje i czynności trwające w przeszłości.",
    "Io leggevo. · Czytałem / czytałam.",
  ),
  trapassatoProssimo: tense(
    "Trapassato prossimo",
    "Czynność wcześniejsza od innej czynności przeszłej.",
    "Io avevo letto. · Miałem / miałam już za sobą lekturę.",
  ),
  passatoRemoto: tense(
    "Passato remoto",
    "Zamknięte zdarzenie w narracji o przeszłości.",
    "Io lessi. · Przeczytałem / przeczytałam.",
  ),
  trapassatoRemoto: tense(
    "Trapassato remoto",
    "Czas literacki, zwykle w zdaniu czasowym opisującym czynność poprzedzającą inną w passato remoto. Kreator pokazuje pojedynczy człon.",
    "Appena ebbi letto, uscii. · Gdy tylko skończyłem czytać, wyszedłem.",
  ),
  futuro: tense(
    "Futuro semplice",
    "Przyszłe zdarzenie lub przewidywanie.",
    "Io leggerò. · Będę czytać.",
  ),
  futuroAnteriore: tense(
    "Futuro anteriore",
    "Czynność ukończona przed innym przyszłym zdarzeniem.",
    "Io avrò letto. · Będę już po lekturze.",
  ),
  congiuntivoPresente: tense(
    "Congiuntivo presente",
    "Samodzielne życzenie z che lub pytanie wyrażające wątpliwość.",
    "Che lui legga! · Niech czyta!",
  ),
  congiuntivoPassato: tense(
    "Congiuntivo passato",
    "Samodzielne pytanie wyrażające wątpliwość co do czynności już zakończonej. Ten czas automatycznie włącza pytanie.",
    "Che lui abbia letto? · Czyżby przeczytał?",
  ),
  congiuntivoImperfetto: tense(
    "Congiuntivo imperfetto",
    "Magari wprowadza życzenie trudne do spełnienia.",
    "Magari lui leggesse! · Gdybyż czytał!",
  ),
  congiuntivoTrapassato: tense(
    "Congiuntivo trapassato",
    "Magari wprowadza niespełnione życzenie dotyczące przeszłości.",
    "Magari lui avesse letto! · Gdybyż był przeczytał!",
  ),
  condizionalePresente: tense(
    "Condizionale presente",
    "Hipoteza, życzenie lub uprzejma prośba.",
    "Io leggerei. · Czytałbym / czytałabym.",
  ),
  condizionalePassato: tense(
    "Condizionale passato",
    "Hipotetyczna czynność w przeszłości.",
    "Io avrei letto. · Byłbym przeczytał / byłabym przeczytała.",
  ),
  imperativo: tense(
    "Imperativo",
    "Polecenie skierowane do tu, noi, voi. Trzecia osoba używa congiuntivo esortativo. Pierwsza osoba liczby pojedynczej nie tworzy rozkazu.",
    "Leggi! · Czytaj!",
  ),
} satisfies Record<Tense, ReturnType<typeof tense>>;
export const compoundAuxTense: Record<CompoundTense, SimpleTense> = {
  passatoProssimo: "presente",
  trapassatoProssimo: "imperfetto",
  trapassatoRemoto: "passatoRemoto",
  futuroAnteriore: "futuro",
  congiuntivoPassato: "congiuntivoPresente",
  congiuntivoTrapassato: "congiuntivoImperfetto",
  condizionalePassato: "condizionalePresente",
};
