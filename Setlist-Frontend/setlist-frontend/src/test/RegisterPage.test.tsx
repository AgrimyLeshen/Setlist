import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import userEvent from "@testing-library/user-event";
import RegisterPage from "../RegisterPage";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock("../Header", () => ({
  default: () => <div>Header</div>,
}));

vi.mock("../HeaderSpacer", () => ({
  default: () => <div>Spacer</div>,
}));

vi.mock("../Footer", () => ({
  default: () => <div>Footer</div>,
}));

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all inputs", () => {
    render(<RegisterPage />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText("Register")).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Username")
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Email")
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Password")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create Account",
      })
    ).toBeInTheDocument();
  });

  it("updates input values", async () => {
    render(<RegisterPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Username"),
      "Max"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "max@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "123456"
    );

    expect(
      screen.getByPlaceholderText("Username")
    ).toHaveValue("Max");

    expect(
      screen.getByPlaceholderText("Email")
    ).toHaveValue("max@test.de");

    expect(
      screen.getByPlaceholderText("Password")
    ).toHaveValue("123456");
  });

  it("calls api and navigates on success", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    }) as any;

    render(<RegisterPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Username"),
      "Max"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "max@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "123456"
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Create Account",
      })
    );

    expect(fetch).toHaveBeenCalledTimes(1);

    expect(navigateMock).toHaveBeenCalledWith("/Login");
  });

  it("shows alert on failed registration", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        message: "Registration failed",
      }),
    }) as any;

    window.alert = vi.fn();

    render(<RegisterPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(
      screen.getByRole("button", {
        name: "Create Account",
      })
    );

    expect(window.alert).toHaveBeenCalledWith(
      "Registration failed"
    );
  });
});