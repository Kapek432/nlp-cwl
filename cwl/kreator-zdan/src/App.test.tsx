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
