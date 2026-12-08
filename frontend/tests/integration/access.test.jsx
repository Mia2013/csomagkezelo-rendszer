import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import ProtectedRoute from "../../src/pages/ProtectedRoute";
import { allPages } from "../../src/pages/pages";

const api = "https://localhost:7259/api";
const tokenFor = (role) => `x.${btoa(JSON.stringify({ userId: "1", role, firstName: "Teszt" }))}.y`;

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          {allPages.map((page) => (
            <Route
              key={page.id}
              path={page.path}
              element={
                <ProtectedRoute roles={page.roles}>
                  <page.component />
                </ProtectedRoute>
              }
            />
          ))}
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Hozzáférés szerepkör szerint", () => {
  it("admin megnyithatja az admin oldalt", async () => {
    localStorage.setItem("csomagkezelo_token", tokenFor("Admin"));
    server.use(
      http.get(`${api}/Admin/counts`, () => HttpResponse.json({})),
      http.get(`${api}/Admin/packages`, () => HttpResponse.json([])),
    );
    renderAt("/admin");

    expect(await screen.findByRole("button", { name: /Felhasználók/ })).toBeInTheDocument();
  });

  it("futár nem nyithatja meg az admin oldalt", async () => {
    localStorage.setItem("csomagkezelo_token", tokenFor("Courier"));
    renderAt("/admin");

    expect(await screen.findByText("Nincs jogosultságod az oldal megtekintéséhez!")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Felhasználók/ })).not.toBeInTheDocument();
  });
});
