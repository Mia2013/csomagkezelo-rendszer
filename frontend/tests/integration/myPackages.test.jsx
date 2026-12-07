import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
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
