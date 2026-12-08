import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import dayjs from "dayjs";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import MyPackages from "../../src/pages/MyPackages";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "1", role: "Customer", firstName: "Anna" }))}.y`;

beforeAll(() => server.listen());
beforeEach(() => localStorage.setItem("csomagkezelo_token", token));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<MyPackages />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Csomagjaim", () => {
  it("megmutatja a feladott csomagot", async () => {
    server.use(
      http.get(`${api}/Package/getAllByUser`, () =>
        HttpResponse.json([
          {
            id: 1,
            trackingNumber: "ABC123",
            isSender: true,
            recipientName: "Nagy Béla",
            size: "M",
            price: 1500,
            pickupDate: "2026-12-20",
            pickupSlot: "09:00-12:00",
            currentStatus: "AtWarehouse",
          },
        ]),
      ),
    );
    renderPage();

    expect(await screen.findByText("ABC123")).toBeInTheDocument();
    expect(screen.getByText("Nagy Béla")).toBeInTheDocument();
    expect(screen.getByText("Raktárban")).toBeInTheDocument();
  });

  it("betöltési hibánál hibaüzenetet mutat", async () => {
    server.use(
      http.get(`${api}/Package/getAllByUser`, () =>
        HttpResponse.text("A csomagok betöltése nem sikerült!", { status: 500 }),
      ),
    );
    renderPage();

    expect(await screen.findByText("A csomagok betöltése nem sikerült!")).toBeInTheDocument();
  });
});

describe("Csomagjaim: csomag módosítása", () => {
  const prebooked = {
    id: 5,
    trackingNumber: "PRE555",
    isSender: true,
    recipientName: "Nagy Béla",
    recipientAddress: "Pápa, Fő tér 2.",
    size: "M",
    price: 1500,
    pickupDate: dayjs().add(3, "day").format("YYYY-MM-DD"),
    pickupSlot: "09:00-12:00",
    currentStatus: "PreBooked",
  };

  beforeEach(() => {
    server.use(http.get(`${api}/Package/getAllByUser`, () => HttpResponse.json([prebooked])));
  });

  async function changeAddress(user) {
    await user.click(await screen.findByRole("button", { name: "Csomag módosítása" }));
    const address = screen.getByLabelText(/Címzett címe/);
    await user.clear(address);
    await user.type(address, "Győr, Baross út 10.");
    await user.click(screen.getByRole("button", { name: "Mentés" }));
  }

  it("a címzett címének módosítása sikeres", async () => {
    let sent;
    server.use(
      http.put(`${api}/Package/update/5`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await changeAddress(user);

    expect(await screen.findByText("A csomag adatai frissítve.")).toBeInTheDocument();
    expect(sent.recipientAddress).toBe("Győr, Baross út 10.");
  });

  it("szerverhibánál hibaüzenetet mutat", async () => {
    server.use(
      http.put(`${api}/Package/update/5`, () =>
        HttpResponse.text("A csomag már nem módosítható!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await changeAddress(user);

    expect(await screen.findByText("A csomag már nem módosítható!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mentés" })).toBeInTheDocument();
  });
});
