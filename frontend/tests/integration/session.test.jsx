import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import Home from "../../src/pages/Home";
import MyPackages from "../../src/pages/MyPackages";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "1", role: "Customer", firstName: "Anna" }))}.y`;

beforeAll(() => server.listen());
beforeEach(() => localStorage.setItem("csomagkezelo_token", token));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderMyPackages() {
  render(
    <MemoryRouter initialEntries={["/csomagjaim"]}>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<Home />} />
          <Route path="/csomagjaim" element={<MyPackages />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Lejárt munkamenet", () => {
  it("lejárt tokennél kiléptet és a belépéshez visz", async () => {
    server.use(http.get(`${api}/Package/getAllByUser`, () => new HttpResponse(null, { status: 440 })));
    renderMyPackages();

    expect(await screen.findByText("A munkamenet lejárt, jelentkezz be újra!")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Belépés" })).toBeInTheDocument();
    expect(localStorage.getItem("csomagkezelo_token")).toBeNull();
  });

  it("más szerverhibánál nem léptet ki", async () => {
    server.use(
      http.get(`${api}/Package/getAllByUser`, () =>
        HttpResponse.text("A csomagok betöltése nem sikerült!", { status: 500 }),
      ),
    );
    renderMyPackages();

    expect(await screen.findByText("A csomagok betöltése nem sikerült!")).toBeInTheDocument();
    expect(localStorage.getItem("csomagkezelo_token")).toBe(token);
  });
});
