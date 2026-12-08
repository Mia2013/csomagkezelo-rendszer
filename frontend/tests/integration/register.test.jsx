import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import Home from "../../src/pages/Home";
import Register from "../../src/pages/Register";

const api = "https://localhost:7259/api";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderRegister() {
  render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function register(user) {
  await user.type(screen.getByLabelText(/Felhasználónév/), "kisanna");
  await user.type(screen.getByLabelText(/Email cím/), "anna@example.com");
  await user.type(screen.getByLabelText(/^Jelszó\*$/), "Jelszo123");
  await user.type(screen.getByLabelText(/Jelszó újra/), "Jelszo123");
  await user.type(screen.getByLabelText(/Vezetéknév/), "Kis");
  await user.type(screen.getByLabelText(/Keresztnév/), "Anna");
  await user.type(screen.getByLabelText(/Lakcím/), "Veszprém, Fő utca 1.");
  await user.click(screen.getByRole("button", { name: "Fiók létrehozása" }));
}

describe("Regisztráció", () => {
  it("sikeres regisztráció után a belépéshez visz", async () => {
    server.use(http.post(`${api}/Auth/register`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderRegister();

    await register(user);

    expect(await screen.findByText("Sikeres regisztráció!")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Belépés" })).toBeInTheDocument();
  });

  it("foglalt felhasználónévnél a szerver üzenetét mutatja", async () => {
    server.use(
      http.post(`${api}/Auth/register`, () =>
        HttpResponse.text("Ez a felhasználónév már foglalt!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderRegister();

    await register(user);

    expect(await screen.findByText("Ez a felhasználónév már foglalt!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fiók létrehozása" })).toBeInTheDocument();
  });
});
