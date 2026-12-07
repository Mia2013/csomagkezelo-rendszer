import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import dayjs from "dayjs";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import CreatePackage from "../../src/pages/CreatePackage";

const api = "https://localhost:7259/api";
const fees = [{ type: "M", registeredPrice: 1500, unregisteredPrice: 2000, maxSize: "40x30x20 cm" }];

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<CreatePackage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function fillForm(user) {
  await user.type(screen.getByLabelText(/Feladó neve/), "Kis Anna");
  await user.type(screen.getByLabelText(/Feladó címe/), "Veszprém, Fő utca 1.");
  await user.type(screen.getByLabelText(/Feladó telefonszáma/), "+36301234567");
  await user.type(screen.getByLabelText(/Címzett neve/), "Nagy Béla");
  await user.type(screen.getByLabelText(/Címzett címe/), "Pápa, Kossuth utca 2.");
  await user.type(screen.getByLabelText(/Címzett telefonszáma/), "+36201234567");
  await user.type(screen.getByLabelText(/Címzett e-mail-címe/), "bela@example.com");
  await user.type(screen.getByLabelText(/Tömeg/), "1200");
  await user.type(screen.getByLabelText(/Felvétel napja/), dayjs().add(3, "day").format("YYYY-MM-DD"));
}

describe("Csomagfeladás vendégként", () => {
  it("sikeres feladás után megmutatja a csomagazonosítót és a díjat", async () => {
    server.use(
      http.get(`${api}/Package/shippingFees`, () => HttpResponse.json(fees)),
      http.post(`${api}/Package`, () => HttpResponse.json({ trackingNumber: "ABC123", price: 2000 })),
    );
    const user = userEvent.setup();
    renderPage();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Csomag előjegyzése" }));

    expect(await screen.findByText("ABC123")).toBeInTheDocument();
    expect(screen.getByText(/Sikeres előjegyzés!/)).toBeInTheDocument();
  });

  it("szerverhibánál hibaüzenetet mutat, és nincs visszaigazolás", async () => {
    server.use(
      http.get(`${api}/Package/shippingFees`, () => HttpResponse.json(fees)),
      http.post(`${api}/Package`, () =>
        HttpResponse.json({ detail: "A csomag mentése nem sikerült!" }, { status: 500 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Csomag előjegyzése" }));

    expect(await screen.findByText("A csomag mentése nem sikerült!")).toBeInTheDocument();
    expect(screen.queryByText(/Sikeres előjegyzés!/)).not.toBeInTheDocument();
  });
});
