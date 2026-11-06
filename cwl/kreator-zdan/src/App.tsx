import { useReducer, useRef, useState } from "react";
import {
  BookOpen,
  ArrowUpRight,
  Check,
  ChevronRight,
  MessageCircle,
  RotateCcw,
  Shuffle,
  X,
  Info,
} from "lucide-react";
import { ObjectEditor } from "./components/ObjectEditor";
import { SentenceOptions } from "./components/SentenceOptions";
import type { BuilderAction } from "./state/builder";
import { compositionReducer, initialComposition } from "./state/composition";
import { buildCompoundSentence } from "./domain/compound";
import { compoundExamples } from "./data/compound-examples";
import { CompositionControls } from "./components/CompositionControls";
import { CompoundPreview } from "./components/CompoundPreview";
import { buildSentence } from "./domain/grammar";
import { lexicon } from "./data/lexicon";
import { examples } from "./data/examples";
import { SubjectEditor } from "./components/SubjectEditor";
import { VerbEditor } from "./components/VerbEditor";
import { TensePicker } from "./components/TensePicker";
import { SentencePreview } from "./components/SentencePreview";
import type { ReactNode } from "react";

function StepCard({
  number,
  title,
  subtitle,
  tone,
  done,
  children,
}: {
  number: string;
  title: string;
  subtitle: string;
  tone: string;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`step-card ${tone}`} aria-labelledby={`step-${number}`}>
      <header className="step-heading">
        <span className="step-number">{number}</span>
        <div>
          <h2 id={`step-${number}`}>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {done && (
          <span className="step-done" aria-label="Uzupełniono">
            <Check size={15} />
          </span>
        )}
      </header>
      <div className="step-content">{children}</div>
    </section>
  );
}
export default function App() {
  const [composition, dispatchComposition] = useReducer(
    compositionReducer,
    initialComposition,
  );
  const state = composition.clauses[composition.activeClause];
  const dispatch = (action: BuilderAction) =>
    dispatchComposition({ type: "edit", action });
  const compoundResult =
    composition.mode === "compound"
      ? buildCompoundSentence(
          composition.clauses,
          composition.conjunction,
          lexicon,
        )
      : null;
  const [generation, setGeneration] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const result = buildSentence(state, lexicon);
  const hasObject = state.construction === "svo" && state.voice !== "passive";
  const total = hasObject ? 4 : 3;
  const completeSteps = [
    !!result.subject,
    !!result.verb,
    true,
    ...(hasObject ? [!!result.object] : []),
  ];
  const count = completeSteps.filter(Boolean).length;
  const reset = () => {
    dispatchComposition({ type: "reset" });
    setGeneration((g) => g + 1);
  };
  const random = () => {
    if (composition.mode === "compound") {
      let index = Math.floor(Math.random() * compoundExamples.length);
      if (compoundExamples[index].text === compoundResult?.text)
        index = (index + 1) % compoundExamples.length;
      dispatchComposition({
        type: "example",
        example: compoundExamples[index],
      });
    } else {
      let index = Math.floor(Math.random() * examples.length);
      if (examples[index].text === result.text)
        index = (index + 1) % examples.length;
      dispatch({ type: "example", state: examples[index].state });
    }
    setGeneration((g) => g + 1);
  };
  return (
    <>
      <a className="skip-link" href="#kreator">
        Przejdź do kreatora
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#">
            <span className="brand-icon">
              <MessageCircle size={23} strokeWidth={2.2} />
              <span />
            </span>
            frase<span className="brand-period">.</span>
          </a>
          <nav aria-label="Nawigacja główna">
            <a className="nav-active" href="#kreator">
              Kreator zdań
            </a>
            <button type="button" onClick={() => dialog.current?.showModal()}>
              O projekcie <ArrowUpRight size={13} />
            </button>
          </nav>
          <span className="language-badge">
            <span className="italian-flag" /> Włoski{" "}
            <span className="language-code">IT</span>
          </span>
        </div>
      </header>
      <main className="page-shell">
        <div className="hero">
          <div>
            <p className="eyebrow hero-eyebrow">
              <span className="eyebrow-line" /> TWÓJ MAŁY WARSZTAT JĘZYKOWY
            </p>
            <h1>
              Włoski, <span>słowo po słowie.</span>
            </h1>
            <p className="hero-description">
              Zbuduj własne zdanie. Wybieraj słowa, odkrywaj reguły
              <br className="desktop-break" /> i zobacz, jak wszystko układa się
              w całość.
            </p>
          </div>
          <div className="hero-stat">
            <BookOpen size={19} />
            <div>
              <strong>
                {lexicon.nouns.length +
                  lexicon.verbs.length +
                  lexicon.adjectives.length}{" "}
                słów. Wiele możliwości.
              </strong>
              <span>Zdania proste i złożone · Twój rytm</span>
            </div>
          </div>
        </div>
        <div className="workspace-toolbar" id="kreator">
          <div className="workspace-label">
            <span className="workshop-dot" />
            <h2>Kreator zdania</h2>
            <span className="level-badge">PODSTAWY</span>
          </div>
          <div className="toolbar-actions">
            <button
              className="text-button reset-button"
              type="button"
              onClick={reset}
            >
              <RotateCcw size={14} />
              <span>Zacznij od nowa</span>
            </button>
            <button className="random-button" type="button" onClick={random}>
              <Shuffle size={15} />
              Wylosuj przykład
            </button>
          </div>
        </div>
        <CompositionControls
          state={composition}
          dispatch={dispatchComposition}
          complete={
            composition.clauses.map(
              (c) => buildSentence(c, lexicon).complete,
            ) as [boolean, boolean]
          }
        />
        <div className="progress-strip" aria-label="Etapy budowania zdania">
          {[
            "Podmiot",
            "Czasownik",
            "Czas",
            ...(hasObject ? ["Dopełnienie"] : []),
          ].map((label, i) => (
            <div
              className={`progress-step ${completeSteps[i] ? "done" : ""}`}
              key={label}
            >
              <span>{completeSteps[i] ? <Check size={12} /> : i + 1}</span>
              <strong>{label}</strong>
              {i < total - 1 && (
                <ChevronRight size={14} className="progress-chevron" />
              )}
            </div>
          ))}
          <span className="progress-count">
            {count} z {total} kroków
          </span>
        </div>
        <div className="workspace-grid">
          <div
            className="editor-column"
            key={`${generation}-${composition.mode}-${composition.activeClause}`}
          >
            <StepCard
              number="01"
              title={
                state.voice === "passive"
                  ? "Kto lub co odbiera czynność?"
                  : "Kto wykonuje czynność?"
              }
              subtitle="Zacznij od podmiotu Twojego zdania."
              tone="subject"
              done={!!result.subject}
            >
              <SubjectEditor
                value={state.subject}
                gender={state.gender}
                tense={state.tense}
                dispatch={dispatch}
              />
            </StepCard>
            <StepCard
              number="02"
              title={state.voice === "passive" ? "Jaka czynność?" : "Co robi?"}
              subtitle="Wybierz czasownik. My zajmiemy się odmianą."
              tone="verb"
              done={!!result.verb}
            >
              <VerbEditor state={state} dispatch={dispatch} />
              <SentenceOptions
                state={state}
                dispatch={dispatch}
                compound={composition.mode === "compound"}
              />
            </StepCard>
            <StepCard
              number="03"
              title="Kiedy to się dzieje?"
              subtitle="Ta sama czynność, inny moment."
              tone="tense"
              done
            >
              {composition.mode === "compound" ? (
                <p className="tense-lock">
                  <Check size={16} />
                  <span>
                    <strong>Presente</strong>Oba zdania budujemy w czasie
                    teraźniejszym. Pozostałe czasy są dostępne w trybie zdania
                    prostego.
                  </span>
                </p>
              ) : (
                <TensePicker
                  value={state.tense}
                  onChange={(tense) => dispatch({ type: "tense", tense })}
                />
              )}
            </StepCard>
            {hasObject ? (
              <StepCard
                number="04"
                title="Kogo lub czego dotyczy czynność?"
                subtitle="Dodaj dopełnienie bliższe: kogo? co?"
                tone="object"
                done={!!result.object}
              >
                <ObjectEditor state={state} dispatch={dispatch} />
              </StepCard>
            ) : (
              <div className="sv-note">
                <Check size={18} />
                <div>
                  <strong>
                    {state.voice === "passive"
                      ? "Podmiot odbiera czynność"
                      : "To już cała konstrukcja SV"}
                  </strong>
                  <p>
                    {state.voice === "passive"
                      ? "Zdanie bierne jest gotowe po wyborze podmiotu i formy czasownika. Wykonawcę pomijamy."
                      : "Wybrany czasownik nie potrzebuje tutaj dopełnienia bliższego."}
                  </p>
                </div>
              </div>
            )}
          </div>
          {compoundResult ? (
            <CompoundPreview result={compoundResult} />
          ) : (
            <SentencePreview
              result={result}
              construction={hasObject ? "svo" : "sv"}
            />
          )}
        </div>
        <footer className="page-footer">
          <span>
            <span className="italian-flag" /> Z ciekawości do języka.
          </span>
          <span>Frase · Laboratorium języka włoskiego</span>
          <button type="button" onClick={() => dialog.current?.showModal()}>
            <Info size={13} /> Zakres i źródła
          </button>
        </footer>
      </main>
      <dialog
        ref={dialog}
        className="about-dialog"
        aria-labelledby="about-title"
      >
        <div className="dialog-heading">
          <span className="eyebrow">O PROJEKCIE</span>
          <button
            type="button"
            className="icon-button"
            aria-label="Zamknij informacje"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <h2 id="about-title">Gramatyka, którą widać.</h2>
        <p>
          Frase to edukacyjny generator zdań włoskich, przygotowany na etap
          analizy składniowej CWL.
        </p>
        <ul>
          <li>
            110 rzeczowników, 114 czasowników (w tym 4 zwrotne) i 110
            przymiotników.
          </li>
          <li>
            8 czasów indicativo, 4 congiuntivo, 2 condizionale oraz imperativo.
          </li>
          <li>
            SVO i SV, pytania, przeczenia, strona bierna, dopełnienia zaimkowe,
            przymiotniki przed i po rzeczowniku oraz mio i questo.
          </li>
          <li>Dwa zdania w presente połączone przez e, ma lub perché.</li>
        </ul>
        <p>
          Ćwiczymy osobowe formy czasownika. Bezokolicznik występuje w
          przeczącym rozkazie tu, a participio passato w czasach złożonych i
          stronie biernej. Gerundio oraz samodzielne ćwiczenia form nieosobowych
          wykraczają poza zakres kreatora. Trapassato remoto pokazujemy jako
          człon wymagający kontekstu narracji. Aplikacja pozostawia ocenę sensu
          zdania użytkownikowi. Rodzajnik nieokreślony jest dostępny tylko w
          liczbie pojedynczej. Odświeżenie strony rozpoczyna nową sesję.
        </p>
        <h3>Źródła językowe</h3>
        <p>
          Reguły:{" "}
          <a
            href="https://www.treccani.it/enciclopedia/articoli_(La-grammatica-italiana)/"
            target="_blank"
            rel="noreferrer"
          >
            Treccani
          </a>{" "}
          i{" "}
          <a
            href="https://static.zanichelli.it/catalogo/assets/a03.9788808128300.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Zanichelli
          </a>
          . Formy czasowników:{" "}
          <a
            href="https://docs.sslmit.unibo.it/doku.php?id=resources:morph-it"
            target="_blank"
            rel="noreferrer"
          >
            Morph-it! 0.48 (Marco Baroni, Eros Zanchetta, CC BY-SA 2.0)
          </a>{" "}
          oraz{" "}
          <a
            href="https://github.com/unimorph/ita"
            target="_blank"
            rel="noreferrer"
          >
            UniMorph Italian
          </a>
          , dane pochodzące z Wikipedii, na licencji{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/3.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA 3.0
          </a>
          . Wybraliśmy pełne paradygmaty osobowe, usunęliśmy skrócone warianty,
          poprawiliśmy błędy oznaczeń na podstawie drugiego źródła i dodaliśmy
          polskie tłumaczenia. Pochodna tabela zachowuje CC BY-SA 3.0.
        </p>
        <p className="field-note">
          Dane rzeczowników i przymiotników sprawdzono regułowo. Pełne
          pochodzenie danych i ograniczenia opisano w dokumentacji projektu.
        </p>
        <button
          className="random-button dialog-close"
          type="button"
          onClick={() => dialog.current?.close()}
        >
          Wracam do zdań <ChevronRight size={15} />
        </button>
      </dialog>
    </>
  );
}
