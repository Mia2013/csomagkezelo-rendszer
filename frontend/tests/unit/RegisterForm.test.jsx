import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import RegisterForm from "../../src/components/RegisterForm";
import { useAuth } from "../../src/provider/AuthProvider";

vi.mock("../../src/provider/AuthProvider", () => ({ useAuth: vi.fn() }));

async function fillForm(user, confirmPassword) {
  await user.type(screen.getByLabelText(/Felhasználónév/), "kisanna");
  await user.type(screen.getByLabelText(/Email cím/), "anna@example.com");
  await user.type(screen.getByLabelText(/^Jelszó\*$/), "Jelszo123");
  await user.type(screen.getByLabelText(/Jelszó újra/), confirmPassword);
  await user.type(screen.getByLabelText(/Vezetéknév/), "Kis");
  await user.type(screen.getByLabelText(/Keresztnév/), "Anna");
  await user.type(screen.getByLabelText(/Lakcím/), "Veszprém, Fő utca 1.");
}

describe("RegisterForm", () => {
  it("helyes adatokkal elküldi a regisztrációt", async () => {
    const register = vi.fn();
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    render(<RegisterForm />, { wrapper: MemoryRouter });

    await fillForm(user, "Jelszo123");
    await user.click(screen.getByRole("button", { name: "Fiók létrehozása" }));

    expect(register).toHaveBeenCalledWith({
      userName: "kisanna",
      email: "anna@example.com",
      password: "Jelszo123",
      lastName: "Kis",
      firstName: "Anna",
      address: "Veszprém, Fő utca 1.",
      phoneNumber: "",
    });
  });

  it("eltérő jelszavaknál hibát mutat és nem regisztrál", async () => {
    const register = vi.fn();
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    render(<RegisterForm />, { wrapper: MemoryRouter });

    await fillForm(user, "Masik123");
    await user.click(screen.getByRole("button", { name: "Fiók létrehozása" }));

    expect(screen.getByText("A jelszavak nem egyeznek!")).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });
});
