import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import Home from "../../src/pages/Home";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "1", role: "Customer", firstName: "Anna" }))}.y`;

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderHome() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<Home />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function logIn(user) {
  await user.type(screen.getByLabelText(/Felhasználónév/), "anna");
  await user.type(screen.getByLabelText(/Jelszó/), "Jelszo123");
  await user.click(screen.getByRole("button", { name: "Belépés" }));
}

describe("Bejelentkezés", () => {
  it("helyes adatokkal bejelentkezik", async () => {
    server.use(http.post(`${api}/Auth/login`, () => HttpResponse.json({ token })));
    const user = userEvent.setup();
    renderHome();

    await logIn(user);

    expect(await screen.findByText("Sikeres bejelentkezés!")).toBeInTheDocument();
    expect(screen.getByText("Üdv, Anna!")).toBeInTheDocument();
    expect(localStorage.getItem("csomagkezelo_token")).toBe(token);
  });

  it("hibás jelszónál a szerver üzenetét mutatja", async () => {
    server.use(
      http.post(`${api}/Auth/login`, () =>
        HttpResponse.text("Hibás felhasználónév vagy jelszó!", { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    renderHome();

    await logIn(user);

    expect(await screen.findByText("Hibás felhasználónév vagy jelszó!")).toBeInTheDocument();
    expect(localStorage.getItem("csomagkezelo_token")).toBeNull();
  });
});
