import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import dayjs from "dayjs";
import { server } from "../server";
import AuthProvider from "../../src/provider/AuthProvider";
import Layout from "../../src/pages/Layout";
import CourierPage from "../../src/pages/Courier";

const api = "https://localhost:7259/api";
const token = `x.${btoa(JSON.stringify({ userId: "7", role: "Courier", firstName: "Péter" }))}.y`;
const pickupTask = {
  id: 1,
  packageId: 10,
  taskType: "Pickup",
  trackingNumber: "ABC123",
  senderAddress: "Veszprém, Fő utca 1.",
  size: "M",
  pickupDate: dayjs().format("YYYY-MM-DD"),
  pickupSlot: "09:00-12:00",
};

beforeAll(() => server.listen());
beforeEach(() => {
  localStorage.setItem("csomagkezelo_token", token);
  server.use(
    http.get(`${api}/CourierTask/pickuptasks/7`, () => HttpResponse.json([pickupTask])),
    http.get(`${api}/CourierTask/deliverytasks/7`, () => HttpResponse.json([])),
    http.get(`${api}/CourierTask/history/7`, () => HttpResponse.json({ tasks: [] })),
  );
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<AuthProvider><Layout /></AuthProvider>}>
          <Route path="/" element={<CourierPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Futár feladatai", () => {
  it("a csomag felvétele sikeres", async () => {
    server.use(http.put(`${api}/CourierTask/pickuppackage/10`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("ABC123")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Felvéve" }));

    expect(await screen.findByText("A csomagot felvetted.")).toBeInTheDocument();
  });

  it("szerverhibánál hibaüzenetet mutat", async () => {
    server.use(
      http.put(`${api}/CourierTask/pickuppackage/10`, () =>
        HttpResponse.text("A csomag már fel lett véve!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("ABC123")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Felvéve" }));

    expect(await screen.findByText("A csomag már fel lett véve!")).toBeInTheDocument();
  });
});

describe("Futár: kézbesítés", () => {
  const deliveryTask = {
    id: 2,
    packageId: 20,
    taskType: "Delivery",
    status: "InProgress",
    trackingNumber: "DEL456",
    recipientAddress: "Pápa, Kossuth utca 5.",
    size: "S",
    pickupDate: dayjs().format("YYYY-MM-DD"),
  };

  beforeEach(() => {
    server.use(http.get(`${api}/CourierTask/deliverytasks/7`, () => HttpResponse.json([deliveryTask])));
  });

  it("a csomag kézbesítése sikeres", async () => {
    server.use(http.put(`${api}/CourierTask/deliver/20`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("DEL456")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kézbesítve" }));

    expect(await screen.findByText("A csomagot kézbesítetted.")).toBeInTheDocument();
  });

  it("szerverhibánál hibaüzenetet mutat", async () => {
    server.use(
      http.put(`${api}/CourierTask/deliver/20`, () =>
        HttpResponse.text("A csomag már kézbesítve van!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("DEL456")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kézbesítve" }));

    expect(await screen.findByText("A csomag már kézbesítve van!")).toBeInTheDocument();
  });
});

describe("Futár előzményei", () => {
  it("10 soronként lapoz", async () => {
    const tasks = Array.from({ length: 11 }, (_, i) => ({
      taskId: i + 1,
      taskType: "Pickup",
      taskStatus: "Done",
      trackingNumber: `HIS${i + 1}`,
      assignmentTime: dayjs().toISOString(),
    }));
    server.use(http.get(`${api}/CourierTask/history/7`, () => HttpResponse.json({ tasks })));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: /Előzmények/ }));

    expect(await screen.findByText("HIS10")).toBeInTheDocument();
    expect(screen.queryByText("HIS11")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Go to next page" }));

    expect(screen.getByText("HIS11")).toBeInTheDocument();
    expect(screen.queryByText("HIS1")).not.toBeInTheDocument();
  });
});
