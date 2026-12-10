import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { http, HttpResponse } from "msw";
import dayjs from "dayjs";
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

describe("Admin: csomagok", () => {
  const pkg = {
    id: 7,
    trackingNumber: "PKG777",
    senderName: "Kis Anna",
    senderAddress: "Veszprém, Fő utca 1.",
    recipientName: "Nagy Béla",
    recipientAddress: "Pápa, Fő tér 2.",
    size: "M",
    weight: 1200,
    value: 0,
    price: 1500,
    pickupDate: "2026-12-10",
    pickupSlot: "09:00-12:00",
    currentStatus: "AssignedForPickup",
    courierName: "Futár Péter",
  };

  beforeEach(() => {
    server.use(
      http.get(`${api}/Admin/packages`, () => HttpResponse.json([pkg])),
      http.get(`${api}/WareHouse/couriers`, () =>
        HttpResponse.json([
          { id: 8, fullName: "Futár Pál" },
          { id: 9, fullName: "Futár Péter" },
        ]),
      ),
    );
  });
  afterEach(() => vi.restoreAllMocks());

  async function editRecipient(user) {
    await user.click(await screen.findByRole("button", { name: "Csomag szerkesztése" }));
    const name = screen.getByLabelText(/Címzett neve/);
    await user.clear(name);
    await user.type(name, "Nagy Bálint");
    await user.click(screen.getByRole("button", { name: "Mentés" }));
  }

  async function reassign(user) {
    await user.click(await screen.findByRole("button", { name: "Csomag átrendelése" }));
    await user.click(await screen.findByRole("combobox", { name: /Új futár/ }));
    await user.click(screen.getByRole("option", { name: "Futár Pál" }));
    await user.click(screen.getByRole("button", { name: "Mentés" }));
  }

  it("a csomag szerkesztése sikeres", async () => {
    let sent;
    server.use(
      http.put(`${api}/Admin/packages/7`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await editRecipient(user);

    expect(await screen.findByText("A(z) PKG777 csomag adatai frissítve.")).toBeInTheDocument();
    expect(sent.recipientName).toBe("Nagy Bálint");
  });

  it("szerkesztésnél szerverhibát mutat", async () => {
    server.use(
      http.put(`${api}/Admin/packages/7`, () =>
        HttpResponse.text("Kézbesített csomag nem módosítható!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await editRecipient(user);

    expect(await screen.findByText("Kézbesített csomag nem módosítható!")).toBeInTheDocument();
  });

  it("a csomag törlése sikeres", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    server.use(http.delete(`${api}/Admin/packages/7`, () => HttpResponse.json({})));
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Csomag törlése" }));

    expect(await screen.findByText("A(z) PKG777 csomag törölve.")).toBeInTheDocument();
  });

  it("ha a törlést nem erősíti meg, nem töröl", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    let deleted = false;
    server.use(
      http.delete(`${api}/Admin/packages/7`, () => {
        deleted = true;
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Csomag törlése" }));

    expect(deleted).toBe(false);
    expect(screen.getByText("PKG777")).toBeInTheDocument();
  });

  it("a csomag átrendelése sikeres", async () => {
    let sent;
    server.use(
      http.put(`${api}/Admin/packages/reassign/7`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await reassign(user);

    expect(await screen.findByText("A(z) PKG777 csomag átrendelve.")).toBeInTheDocument();
    expect(sent).toEqual({ courierId: 8 });
  });

  it("átrendelésnél a jelenlegi futár nem választható", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Csomag átrendelése" }));
    await user.click(await screen.findByRole("combobox", { name: /Új futár/ }));

    expect(screen.getByRole("option", { name: "Futár Péter" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "Futár Pál" })).not.toHaveAttribute("aria-disabled");
  });

  it("átrendelésnél szerverhibát mutat", async () => {
    server.use(
      http.put(`${api}/Admin/packages/reassign/7`, () =>
        HttpResponse.text("A csomag már nem rendelhető át!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await reassign(user);

    expect(await screen.findByText("A csomag már nem rendelhető át!")).toBeInTheDocument();
  });

  async function assignPickup(user) {
    server.use(http.get(`${api}/Admin/packages`, () => HttpResponse.json([{ ...pkg, currentStatus: "PreBooked", courierName: null }])));
    renderPage();
    await user.click(await screen.findByRole("button", { name: "Felvétel kiosztása" }));
    await user.click(await screen.findByRole("combobox", { name: /Futár kiválasztása/ }));
    await user.click(screen.getByRole("option", { name: "Futár Pál" }));
    await user.click(screen.getByRole("button", { name: "Mentés" }));
  }

  it("előjegyzett csomagnál kiosztás van átrendelés helyett", async () => {
    let sent;
    server.use(
      http.put(`${api}/WareHouse/assignforpickup/7`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({});
      }),
    );
    const user = userEvent.setup();

    await assignPickup(user);

    expect(await screen.findByText("A futár hozzá lett rendelve a csomaghoz.")).toBeInTheDocument();
    expect(sent.courierId).toBe(8);
    expect(screen.queryByRole("button", { name: "Csomag átrendelése" })).not.toBeInTheDocument();
  });

  it("kiosztásnál szerverhibát mutat", async () => {
    server.use(
      http.put(`${api}/WareHouse/assignforpickup/7`, () =>
        HttpResponse.text("Az autó elérte maximum kapacitását!", { status: 400 }),
      ),
    );
    const user = userEvent.setup();

    await assignPickup(user);

    expect(await screen.findByText("Az autó elérte maximum kapacitását!")).toBeInTheDocument();
  });
});

describe("Admin: statisztikák", () => {
  const yesterday = dayjs().subtract(1, "day").format("YYYY-MM-DD");

  beforeEach(() => {
    server.use(
      http.get(`${api}/Admin/avgdeliverytime`, () => HttpResponse.json({ averageHours: 0 })),
      http.get(`${api}/Admin/courierstats`, () => HttpResponse.json([])),
      http.get(`${api}/Admin/carsstat`, () => HttpResponse.json({})),
    );
  });

  it("a raktár-kihasználtság az előző napra léptet", async () => {
    server.use(
      http.get(`${api}/Admin/warehousehourlystat`, ({ request }) => {
        const from = new URL(request.url).searchParams.get("from");
        const stats = [{ hour: "10:00", packageCount: 50, capacity: 500, percentage: 10 }];
        return HttpResponse.json(from === yesterday ? stats : []);
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: /Statisztikák/ }));
    await user.click(await screen.findByRole("tab", { name: "Napi" }));
    expect(await screen.findByText("Ebben az időszakban nincs raktári adat.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Előző" }));

    expect(await screen.findByRole("cell", { name: "10:00" })).toBeInTheDocument();
  });

  it("ha a raktári adat nem tölthető be, hibaüzenetet mutat", async () => {
    server.use(
      http.get(`${api}/Admin/warehousehourlystat`, () =>
        HttpResponse.text("A raktári adatok lekérése nem sikerült!", { status: 500 }),
      ),
    );
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: /Statisztikák/ }));

    expect(await screen.findByText("A raktári adatok lekérése nem sikerült!")).toBeInTheDocument();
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
