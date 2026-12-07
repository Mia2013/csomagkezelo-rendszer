import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import LoginForm from "../../src/components/LoginForm";
import { useAuth } from "../../src/provider/AuthContext";

vi.mock("../../src/provider/AuthContext", () => ({ useAuth: vi.fn() }));

describe("LoginForm", () => {
  it("kitöltött mezőkkel meghívja a bejelentkezést", async () => {
    const logIn = vi.fn();
    useAuth.mockReturnValue({ logIn });
    const user = userEvent.setup();
    render(<LoginForm />, { wrapper: MemoryRouter });

    await user.type(screen.getByLabelText(/Felhasználónév/), "teszt");
    await user.type(screen.getByLabelText(/Jelszó/), "Jelszo123");
    await user.click(screen.getByRole("button", { name: "Belépés" }));

    expect(logIn).toHaveBeenCalledWith("teszt", "Jelszo123");
  });

  it("üres mezőknél hibát mutat és nem jelentkeztet be", async () => {
    const logIn = vi.fn();
    useAuth.mockReturnValue({ logIn });
    const user = userEvent.setup();
    render(<LoginForm />, { wrapper: MemoryRouter });

    await user.click(screen.getByRole("button", { name: "Belépés" }));

    expect(screen.getByText("Felhasználónév megadása kötelező!")).toBeInTheDocument();
    expect(logIn).not.toHaveBeenCalled();
  });
});
