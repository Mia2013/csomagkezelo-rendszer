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

describe("Csomagkövetés", () => {
  it("létező azonosítónál megmutatja a csomag állapotát", async () => {
    server.use(
      http.get(`${api}/Package/track`, () =>
        HttpResponse.json({
          status: "PreBooked",
          history: [{ status: "PreBooked", changedAt: "2026-12-10T10:00:00Z" }],
        }),
      ),
    );
    const user = userEvent.setup();
    renderHome();

    await user.type(screen.getByLabelText("Csomagazonosító"), "ABC123");
    await user.click(screen.getByRole("button", { name: "Keresés" }));

    expect(await screen.findByText("12. 10. 11:00")).toBeInTheDocument();
  });

  it("nem létező azonosítónál hibaüzenetet mutat", async () => {
    server.use(
      http.get(`${api}/Package/track`, () =>
        HttpResponse.text("Nincs ilyen csomag!", { status: 404 }),
      ),
    );
    const user = userEvent.setup();
    renderHome();

    await user.type(screen.getByLabelText("Csomagazonosító"), "NINCS");
    await user.click(screen.getByRole("button", { name: "Keresés" }));

    expect(await screen.findByText("Nincs ilyen csomag!")).toBeInTheDocument();
  });
});
