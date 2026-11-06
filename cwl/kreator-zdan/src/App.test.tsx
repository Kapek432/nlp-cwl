import { expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
it("użytkownik buduje SVO, zmienia czas i resetuje kreator", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Rzeczownik" }));
  await user.selectOptions(
    screen.getByLabelText("Podmiot — rzeczownik"),
    "ragazza",
  );
  await user.click(
    screen.getByRole("button", { name: "Podmiot — liczba mnoga" }),
  );
  await user.click(
    screen.getByRole("button", { name: "Dodaj przymiotnik do podmiotu" }),
  );
  await user.selectOptions(
    screen.getByLabelText("Podmiot — przymiotnik"),
    "piccolo",
  );
  await user.selectOptions(screen.getByLabelText("Czasownik"), "mangiare");
  await user.selectOptions(
    screen.getByLabelText("Dopełnienie — rzeczownik"),
    "mela",
  );
  await user.selectOptions(
    screen.getByLabelText("Dopełnienie — rodzajnik"),
    "indefinite",
  );
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Le ragazze piccole mangiano una mela.",
  );
  await user.click(screen.getByRole("button", { name: /Futuro semplice/ }));
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Le ragazze piccole mangeranno una mela.",
  );
  await user.click(screen.getByRole("button", { name: "Wyjaśnij formy" }));
  expect(
    screen.getByText(/podmiot rzeczownikowy wymaga 3. osoby/),
  ).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Zacznij od nowa" }));
  expect(screen.getByText("Uzupełnij zdanie")).toBeVisible();
  expect(screen.getByLabelText("Czasownik")).toHaveValue("");
});
it("użytkownik buduje SV bez dopełnienia", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "noi — my" }));
  await user.selectOptions(screen.getByLabelText("Czasownik"), "dormire");
  expect(screen.getByTestId("sentence")).toHaveTextContent("Noi dormiamo.");
  expect(
    screen.queryByLabelText("Dopełnienie — rzeczownik"),
  ).not.toBeInTheDocument();
});
it("wyszukiwanie polsko-włoskie i brak wyników zachowują wybrane hasło", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Rzeczownik" }));
  const search = screen.getByLabelText("Szukaj: Podmiot — rzeczownik");
  await user.type(search, "dziewczynka");
  expect(
    within(screen.getByLabelText("Podmiot — rzeczownik")).getByRole("option", {
      name: /ragazza/,
    }),
  ).toBeInTheDocument();
  await user.selectOptions(
    screen.getByLabelText("Podmiot — rzeczownik"),
    "ragazza",
  );
  await user.clear(search);
  await user.type(search, "zzzzzz");
  expect(
    screen.getByText("Brak pasujących słów. Zmień wyszukiwanie."),
  ).toBeVisible();
  expect(screen.getByLabelText("Podmiot — rzeczownik")).toHaveValue("ragazza");
  await user.clear(search);
  await user.type(search, "ragazza");
  expect(screen.getByLabelText("Podmiot — rzeczownik")).toHaveValue("ragazza");
});
it("losowanie wypełnia kreator kompletnym przykładem", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Wylosuj przykład" }));
  expect(screen.getByText("Zdanie gotowe")).toBeVisible();
  expect(screen.getByTestId("sentence").textContent).toMatch(/\.$/);
});
it("buduje dwa niezależne zdania i zmienia spójnik oraz interpunkcję", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Zdanie złożone" }));
  expect(
    screen.queryByRole("button", { name: /Futuro semplice/ }),
  ).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "io — ja" }));
  await user.selectOptions(screen.getByLabelText("Czasownik"), "lavorare");
  expect(screen.getByText("Uzupełnij oba zdania")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Zdanie 2" }));
  await user.click(screen.getByRole("button", { name: "tu — ty" }));
  await user.selectOptions(screen.getByLabelText("Czasownik"), "riposare");
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Io lavoro e tu riposi.",
  );
  await user.click(screen.getByRole("button", { name: "ma — ale" }));
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Io lavoro, ma tu riposi.",
  );
  await user.click(screen.getByRole("button", { name: "perché — ponieważ" }));
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Io lavoro perché tu riposi.",
  );
  await user.click(screen.getByRole("button", { name: "Wyjaśnij formy" }));
  expect(
    within(screen.getByRole("list")).getByText(
      /Drugie zdanie wyjaśnia przyczynę pierwszego/,
    ),
  ).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Zdanie 1" }));
  expect(screen.getByLabelText("Czasownik")).toHaveValue("lavorare");
  expect(screen.getByRole("button", { name: "io — ja" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await user.selectOptions(screen.getByLabelText("Czasownik"), "mangiare");
  await user.click(screen.getByRole("button", { name: /Z dopełnieniem/ }));
  expect(screen.getByText("Uzupełnij oba zdania")).toBeVisible();
  expect(screen.getByTestId("sentence").textContent).not.toMatch(/\.$/);
  await user.click(screen.getByRole("button", { name: "Zdanie proste" }));
  expect(screen.getByRole("button", { name: /Futuro semplice/ })).toBeVisible();
  expect(screen.getByLabelText("Czasownik")).toHaveValue("mangiare");
});
it("losuje przykład złożony i resetuje obie części bez zmiany trybu", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Zdanie złożone" }));
  await user.click(screen.getByRole("button", { name: "Wylosuj przykład" }));
  expect(screen.getByText("Zdanie gotowe")).toBeVisible();
  expect(screen.getByTestId("sentence").textContent).toMatch(/\.$/);
  await user.click(screen.getByRole("button", { name: "Zacznij od nowa" }));
  expect(
    screen.getByRole("button", { name: "Zdanie złożone" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText("Uzupełnij oba zdania")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Zdanie 2" }));
  expect(screen.getByLabelText("Czasownik")).toHaveValue("");
});

it("nowe tryby, klityki, negacja, rozkaz i reset działają w UI", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "io — ja" }));
  await user.selectOptions(screen.getByLabelText("Czasownik"), "leggere");
  await user.click(screen.getByRole("button", { name: "Zaimek dopełnienia" }));
  await user.selectOptions(
    screen.getByLabelText("Zaimek dopełnienia bliższego"),
    "le",
  );
  await user.click(screen.getByRole("button", { name: "Passato prossimo" }));
  expect(screen.getByTestId("sentence")).toHaveTextContent("Io le ho lette.");
  await user.click(screen.getByLabelText("Przeczenie"));
  await user.click(screen.getByLabelText("Pytanie"));
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Io non le ho lette?",
  );
  await user.selectOptions(
    screen.getByLabelText("Tryb czasownika"),
    "Condizionale",
  );
  await user.click(
    screen.getByRole("button", { name: "Condizionale passato" }),
  );
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Io non le avrei lette?",
  );
  await user.selectOptions(
    screen.getByLabelText("Tryb czasownika"),
    "Imperativo",
  );
  expect(screen.getByRole("button", { name: "io — ja" })).toBeDisabled();
  expect(screen.getByTestId("sentence")).toHaveTextContent("Non le leggere!");
  await user.click(screen.getByLabelText("Przeczenie"));
  expect(screen.getByTestId("sentence")).toHaveTextContent("Leggile!");
  await user.click(screen.getByRole("button", { name: "Zacznij od nowa" }));
  expect(screen.getByLabelText("Tryb czasownika")).toHaveValue("Indicativo");
  expect(screen.getByLabelText("Przeczenie")).not.toBeChecked();
  expect(screen.getByLabelText("Strona czasownika")).toHaveValue("active");
});
it("strona bierna i zwrotne uzgadniają podmiot także po zmianie czasownika", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "noi — my" }));
  await user.selectOptions(
    screen.getByLabelText("Rodzaj podmiotu w uzgodnieniu"),
    "f",
  );
  await user.selectOptions(screen.getByLabelText("Czasownik"), "chiamare");
  await user.selectOptions(
    screen.getByLabelText("Strona czasownika"),
    "passive",
  );
  await user.click(screen.getByRole("button", { name: "Passato prossimo" }));
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Noi siamo state chiamate.",
  );
  expect(
    screen.queryByLabelText("Dopełnienie — rzeczownik"),
  ).not.toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText("Czasownik"), "vestirsi");
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Noi ci siamo vestite.",
  );
  expect(screen.getByLabelText("Strona czasownika")).toHaveValue("active");
  expect(screen.getByRole("option", { name: "Bierna" })).toBeDisabled();
  await user.selectOptions(
    screen.getByLabelText("Tryb czasownika"),
    "Congiuntivo",
  );
  await user.click(
    screen.getByRole("button", { name: "Congiuntivo trapassato" }),
  );
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Magari noi ci fossimo vestite!",
  );
  await user.click(screen.getByRole("button", { name: "Zdanie złożone" }));
  expect(screen.getByLabelText("Pytanie")).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Zdanie 2" }));
  await user.click(screen.getByRole("button", { name: "tu — ty" }));
  await user.selectOptions(screen.getByLabelText("Czasownik"), "dormire");
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Noi ci vestiamo e tu dormi.",
  );
});
it("przymiotnik prenominalny zmienia rodzajnik i współdziała z mio", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Rzeczownik" }));
  await user.selectOptions(
    screen.getByLabelText("Podmiot — rzeczownik"),
    "amica",
  );
  await user.click(
    screen.getByRole("button", { name: "Dodaj przymiotnik do podmiotu" }),
  );
  await user.selectOptions(
    screen.getByLabelText("Podmiot — przymiotnik"),
    "piccolo",
  );
  await user.selectOptions(
    screen.getByLabelText("Podmiot - pozycja przymiotnika"),
    "before",
  );
  await user.selectOptions(screen.getByLabelText("Czasownik"), "dormire");
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "La piccola amica dorme.",
  );
  await user.selectOptions(
    screen.getByLabelText("Podmiot - określenie rzeczownika"),
    "mio",
  );
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "La mia piccola amica dorme.",
  );
  await user.selectOptions(
    screen.getByLabelText("Podmiot — przymiotnik"),
    "italiano",
  );
  expect(screen.getByLabelText("Podmiot - pozycja przymiotnika")).toHaveValue(
    "after",
  );
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "La mia amica italiana dorme.",
  );
});

it("klityka podmiotu jest wyłączona, a congiuntivo passato wymusza pytanie", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "io — ja" }));
  await user.selectOptions(screen.getByLabelText("Czasownik"), "lavare");
  await user.click(screen.getByRole("button", { name: "Zaimek dopełnienia" }));
  expect(screen.getByRole("option", { name: "mi - mnie" })).toBeDisabled();
  await user.selectOptions(
    screen.getByLabelText("Tryb czasownika"),
    "Congiuntivo",
  );
  await user.click(screen.getByRole("button", { name: "Congiuntivo passato" }));
  expect(screen.getByLabelText("Pytanie")).toBeChecked();
  expect(screen.getByLabelText("Pytanie")).toBeDisabled();
  expect(screen.getByTestId("sentence")).toHaveTextContent(
    "Che io l’abbia lavato?",
  );
  await user.click(screen.getByRole("button", { name: "noi — my" }));
  expect(screen.getByRole("option", { name: "ci - nas" })).toBeDisabled();
  expect(screen.getByRole("option", { name: "mi - mnie" })).not.toBeDisabled();
});
