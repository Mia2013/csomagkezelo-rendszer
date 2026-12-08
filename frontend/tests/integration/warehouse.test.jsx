import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import WarehousePage from "../../src/pages/Warehouse";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "3", role: "WarehouseOperator", firstName: "Rita" }))}.y`;
const prebooked = { id: 1, trackingNumber: "PRE111", senderName: "Kis Anna", senderAddress: "Veszprém", size: "M", pickupDate: "2026-12-20", pickupSlot: "09:00-12:00" };
const incoming = { id: 2, trackingNumber: "IN222", currentStatus: "InTransitToWarehouse", senderAddress: "Veszprém", recipientAddress: "Pápa", size: "S" };

beforeAll(() => server.listen());
beforeEach(() => {
  localStorage.setItem("csomagkezelo_token", token);
  server.use(
    http.get(`${api}/WareHouse/counts`, () => HttpResponse.json({ incoming: 1, pickup: 5, delivery: 7 })),
    http.get(`${api}/WareHouse/unassignedPrebooked`, () => HttpResponse.json([prebooked])),
    http.get(`${api}/WareHouse/packages`, ({ request }) => {
      const status = new URL(request.url).searchParams.get("status");
      return HttpResponse.json(status === "InTransitToWarehouse" ? [incoming] : []);
    }),
    http.get(`${api}/WareHouse/couriers`, () => HttpResponse.json([{ id: 7, fullName: "Futár Péter" }])),
  );
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<WarehousePage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function openAssignDialog(user) {
  await user.click(screen.getByRole("button", { name: /Felvételre váró csomagok/ }));
  await user.click(await screen.findByRole("button", { name: "Futárnak kiosztás" }));
}

describe("Raktár: kártyák darabszáma", () => {
  it("a kártyákon a szerver által adott darabszámok látszanak", async () => {
    renderPage();

    const pickupCard = screen.getByRole("button", { name: /Felvételre váró csomagok/ });
    const deliveryCard = screen.getByRole("button", { name: /Kiszállításra váró csomagok/ });
    expect(await within(pickupCard).findByText("5")).toBeInTheDocument();
    expect(within(deliveryCard).getByText("7")).toBeInTheDocument();
  });

  it("kiosztás után frissül a kártya darabszáma", async () => {
    let pickup = 5;
    server.use(
      http.get(`${api}/WareHouse/counts`, () => HttpResponse.json({ incoming: 1, pickup, delivery: 7 })),
      http.put(`${api}/WareHouse/assignforpickup/1`, () => {
        pickup = 4;
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();
    renderPage();

    const pickupCard = screen.getByRole("button", { name: /Felvételre váró csomagok/ });
    expect(await within(pickupCard).findByText("5")).toBeInTheDocument();

    await openAssignDialog(user);
    await user.click(await screen.findByRole("combobox", { name: /Futár kiválasztása/ }));
    await user.click(screen.getByRole("option", { name: "Futár Péter" }));
    await user.click(screen.getByRole("button", { name: "Mentés" }));

    expect(await within(pickupCard).findByText("4")).toBeInTheDocument();
  });

  it("ha a darabszámok nem tölthetők be, hibaüzenetet mutat", async () => {
    server.use(
      http.get(`${api}/WareHouse/counts`, () =>
        HttpResponse.text("A darabszámok lekérése nem sikerült!", { status: 500 }),
      ),
    );
    renderPage();

    expect(await screen.findByText("A darabszámok lekérése nem sikerült!")).toBeInTheDocument();
  });
});

describe("Raktár: futár kiosztása", () => {
  it("kiválasztott futárral a kiosztás sikeres", async () => {
    server.use(http.put(`${api}/WareHouse/assignforpickup/1`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    await openAssignDialog(user);
    await user.click(await screen.findByRole("combobox", { name: /Futár kiválasztása/ }));
    await user.click(screen.getByRole("option", { name: "Futár Péter" }));
    await user.click(screen.getByRole("button", { name: "Mentés" }));

    expect(await screen.findByText("A futár hozzá lett rendelve a csomaghoz.")).toBeInTheDocument();
  });

  it("futár nélkül nem enged menteni", async () => {
    const user = userEvent.setup();
    renderPage();

    await openAssignDialog(user);
    await screen.findByRole("combobox", { name: /Futár kiválasztása/ });
    await user.click(screen.getByRole("button", { name: "Mentés" }));

    expect(screen.getByText("Futár kiválasztása kötelező!")).toBeInTheDocument();
  });
});

describe("Raktár: bevételezés", () => {
  it("a beérkező csomag bevételezése sikeres", async () => {
    server.use(http.put(`${api}/WareHouse/receivetowarehouse/2`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Bevételezés" }));

    expect(await screen.findByText("A(z) IN222 csomag bevételezve.")).toBeInTheDocument();
  });

  it("szerverhibánál hibaüzenetet mutat", async () => {
    server.use(
      http.put(`${api}/WareHouse/receivetowarehouse/2`, () =>
        HttpResponse.text("A csomag már a raktárban van!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Bevételezés" }));

    expect(await screen.findByText("A csomag már a raktárban van!")).toBeInTheDocument();
  });
});

describe("Raktár: lapozás", () => {
  const incomingList = (count) =>
    Array.from({ length: count }, (_, i) => ({ ...incoming, id: i + 1, trackingNumber: `IN${i + 1}` }));

  it("10 soronként lapoz", async () => {
    server.use(http.get(`${api}/WareHouse/packages`, () => HttpResponse.json(incomingList(11))));
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("IN10")).toBeInTheDocument();
    expect(screen.queryByText("IN11")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Go to next page" }));

    expect(screen.getByText("IN11")).toBeInTheDocument();
  });

  it("ha az utolsó oldal kiürül, az előző oldalra lép vissza", async () => {
    let list = incomingList(11);
    server.use(
      http.get(`${api}/WareHouse/packages`, () => HttpResponse.json(list)),
      http.put(`${api}/WareHouse/receivetowarehouse/11`, () => {
        list = incomingList(10);
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("IN10");
    await user.click(screen.getByRole("button", { name: "Go to next page" }));
    await user.click(screen.getByRole("button", { name: "Bevételezés" }));

    expect(await screen.findByText("IN10")).toBeInTheDocument();
    expect(screen.queryByText("IN11")).not.toBeInTheDocument();
  });
});
