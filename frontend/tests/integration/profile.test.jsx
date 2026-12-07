import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import Profile from "../../src/pages/Profile";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "1", role: "Customer", firstName: "Anna" }))}.y`;
const profile = {
  lastName: "Kis",
  firstName: "Anna",
  email: "anna@example.com",
  phoneNumber: "+36301234567",
  address: "Veszprém, Fő utca 1.",
};

beforeAll(() => server.listen());
beforeEach(() => localStorage.setItem("csomagkezelo_token", token));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<Profile />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function changeAddress(user) {
  await user.click(await screen.findByRole("button", { name: "Szerkesztés" }));
  const address = screen.getByLabelText(/^Cím/);
  await user.clear(address);
  await user.type(address, "Pápa, Új utca 5.");
  await user.click(screen.getByRole("button", { name: "Mentés" }));
}

describe("Profil szerkesztése", () => {
  it("mentés után az új adatok látszanak", async () => {
    let saved = profile;
    server.use(
      http.get(`${api}/User/1`, () => HttpResponse.json(saved)),
      http.put(`${api}/User/1`, async ({ request }) => {
        saved = { ...profile, ...(await request.json()) };
        return HttpResponse.json(saved);
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await changeAddress(user);

    expect(await screen.findByText("Profil sikeresen frissítve!")).toBeInTheDocument();
    expect(await screen.findByText("Pápa, Új utca 5.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Szerkesztés" })).toBeInTheDocument();
  });

  it("szerverhibánál hibát mutat, és az űrlap nyitva marad", async () => {
    server.use(
      http.get(`${api}/User/1`, () => HttpResponse.json(profile)),
      http.put(`${api}/User/1`, () =>
        HttpResponse.text("Ez az e-mail-cím már foglalt!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await changeAddress(user);

    expect(await screen.findByText("Ez az e-mail-cím már foglalt!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mentés" })).toBeInTheDocument();
  });
});
