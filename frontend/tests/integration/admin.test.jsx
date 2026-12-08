import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import AdminPage from "../../src/pages/Admin";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "1", role: "Admin", firstName: "Admin" }))}.y`;
const fee = { id: 2, type: "M", maxSize: "40x30x20 cm", registeredPrice: 1500, unregisteredPrice: 2000, capacityUnit: 2 };
const counts = { packages: 0, courierTasks: 3, cars: 4, shippingFees: 1, users: 12 };

beforeAll(() => server.listen());
beforeEach(() => {
  localStorage.setItem("csomagkezelo_token", token);
  server.use(
    http.get(`${api}/Admin/counts`, () => HttpResponse.json(counts)),
    http.get(`${api}/Admin/packages`, () => HttpResponse.json([])),
    http.get(`${api}/Admin/shippingfees`, () => HttpResponse.json([fee])),
    http.get(`${api}/Admin/users`, () => HttpResponse.json([])),
  );
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<AdminPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function createUser(user) {
  await user.click(screen.getByRole("button", { name: /Felhasználók/ }));
  await user.click(screen.getByRole("button", { name: "Új felhasználó" }));
  await user.type(screen.getByLabelText(/Vezetéknév/), "Nagy");
  await user.type(screen.getByLabelText(/Keresztnév/), "Béla");
  await user.type(screen.getByLabelText(/E-mail/), "bela@example.com");
  await user.type(screen.getByLabelText(/^Cím/), "Pápa, Kossuth utca 2.");
  await user.type(screen.getByLabelText(/Jelszó/), "Jelszo123");
  await user.click(screen.getByRole("button", { name: "Mentés" }));
}

async function changeFee(user) {
  await user.click(screen.getByRole("button", { name: /Szállítási díjak/ }));
  await user.click(await screen.findByRole("button", { name: "Szerkesztés" }));
  const price = screen.getByLabelText(/^Regisztrált ár/);
  await user.clear(price);
  await user.type(price, "1800");
  await user.click(screen.getByRole("button", { name: "Mentés" }));
}

describe("Admin: kártyák darabszáma", () => {
  it("a kártyákon a szerver által adott darabszámok látszanak", async () => {
    renderPage();

    const usersCard = screen.getByRole("button", { name: /Felhasználók/ });
    const carsCard = screen.getByRole("button", { name: /Autók/ });
    expect(await within(usersCard).findByText("12")).toBeInTheDocument();
    expect(within(carsCard).getByText("4")).toBeInTheDocument();
  });

  it("ha a darabszámok nem tölthetők be, hibaüzenetet mutat", async () => {
    server.use(
      http.get(`${api}/Admin/counts`, () =>
        HttpResponse.text("A darabszámok lekérése nem sikerült!", { status: 500 }),
      ),
    );
    renderPage();

    expect(await screen.findByText("A darabszámok lekérése nem sikerült!")).toBeInTheDocument();
  });
});

describe("Admin: felhasználók", () => {
  it("új felhasználó létrehozása sikeres", async () => {
    server.use(http.post(`${api}/Admin/users`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    await createUser(user);

    expect(await screen.findByText("A felhasználó létrehozva.")).toBeInTheDocument();
  });

  it("szerverhibánál hibaüzenetet mutat", async () => {
    server.use(
      http.post(`${api}/Admin/users`, () =>
        HttpResponse.text("Ez az e-mail-cím már foglalt!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await createUser(user);

    expect(await screen.findByText("Ez az e-mail-cím már foglalt!")).toBeInTheDocument();
  });
});

describe("Admin: szállítási díjak", () => {
  it("a díj módosítása sikeres", async () => {
    server.use(http.put(`${api}/Admin/shippingfees/2`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    await changeFee(user);

    expect(await screen.findByText("A(z) M méret díja frissítve.")).toBeInTheDocument();
  });

  it("szerverhibánál hibaüzenetet mutat", async () => {
    server.use(
      http.put(`${api}/Admin/shippingfees/2`, () =>
        HttpResponse.text("Az ár nem lehet negatív!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await changeFee(user);

    expect(await screen.findByText("Az ár nem lehet negatív!")).toBeInTheDocument();
  });
});
