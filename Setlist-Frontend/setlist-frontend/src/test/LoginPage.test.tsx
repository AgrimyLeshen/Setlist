import React from "react";
import {render, screen, waitFor,} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {describe, expect, it, vi, beforeEach,} from "vitest";

import LoginPage from "../LoginPage";

const {
  mockNavigate,
  mockRefreshUser,
  mockSetToken,
} = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockRefreshUser: vi.fn(),
  mockSetToken: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../Header", () => ({
  default: () => <div>Header</div>,
}));

vi.mock("../Footer", () => ({
  default: () => <div>Footer</div>,
}));

vi.mock("../HeaderSpacer", () => ({
  default: () => <div>Spacer</div>,
}));


vi.mock("../auth/auth", () => ({
  setToken: mockSetToken,
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    refreshUser: mockRefreshUser,
  }),
}));

vi.mock("../api/clients", () => ({
  apiFetch: vi.fn(() =>
    Promise.resolve({
      username: "lukas",
    })
  ),
}));

describe("LoginPage", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the login page", () => {
    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getByRole("heading", {
        name: "Login",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Email")
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Password")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Login",
      })
    ).toBeInTheDocument();

  });

  it("renders the register link", () => {
    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getByRole("link", {
        name: /register here/i,
      })
    ).toHaveAttribute(
      "href",
      "/Register"
    );

  });

  it("allows typing into email and password", async () => {
    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    const email =
      screen.getByPlaceholderText("Email");

    const password =
      screen.getByPlaceholderText("Password");

    await userEvent.type(
      email,
      "test@test.de"
    );

    await userEvent.type(
      password,
      "secret123"
    );

    expect(email).toHaveValue(
      "test@test.de"
    );

    expect(password).toHaveValue(
      "secret123"
    );

  });

  it("logs the user in successfully", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        token: "jwt-token",
      }),
    } as Response);

    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "mail@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "password"
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Login",
      })
    );

        await waitFor(() => {
      expect(mockSetToken).toHaveBeenCalledWith("jwt-token");
    });

    expect(mockRefreshUser).toHaveBeenCalled();

    expect(mockNavigate).toHaveBeenCalledWith("/");

    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:5000/api/user/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "mail@test.de",
          password: "password",
        }),
      }
    );
  });

  it("shows loading state while logging in", async () => {
    let resolveFetch: any;

    vi.spyOn(global, "fetch").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "mail@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "password"
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Login",
      })
    );

    expect(
      screen.getByRole("button")
    ).toBeDisabled();

    expect(
      screen.getByRole("button")
    ).toHaveTextContent("Logging in...");

    resolveFetch({
      ok: true,
      json: async () => ({
        token: "jwt-token",
      }),
    });

    await waitFor(() => {
      expect(
        screen.getByRole("button")
      ).toHaveTextContent("Login");
    });
  });

  it("shows api error message", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      json: async () => ({
        message: "Wrong credentials",
      }),
    } as Response);

    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "wrong@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "wrong"
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Login",
      })
    );

    expect(
      await screen.findByText(
        "Wrong credentials"
      )
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();

    expect(mockSetToken).not.toHaveBeenCalled();

  });

    it("shows default error message when api returns no message", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      json: async () => ({}),
    } as Response);

    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "test@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "123456"
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Login",
      })
    );

    expect(
      await screen.findByText("Login failed")
    ).toBeInTheDocument();
  });

  it("shows server error when fetch throws", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(
      new Error("Network Error")
    );

    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    await userEvent.type(
      screen.getByPlaceholderText("Email"),
      "mail@test.de"
    );

    await userEvent.type(
      screen.getByPlaceholderText("Password"),
      "password"
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "Login",
      })
    );

    expect(
      await screen.findByText(
        "Server error. Please try again."
      )
    ).toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("renders header and footer", () => {
    render(<LoginPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getByText("Header")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Footer")
    ).toBeInTheDocument();
  });

});