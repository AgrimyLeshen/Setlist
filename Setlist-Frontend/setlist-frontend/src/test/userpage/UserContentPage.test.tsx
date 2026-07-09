import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import UserContentPage from "../../UserContentPage";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );

  return {
    ...actual,
    useParams: () => ({
      interaction: "rated",
    }),
  };
});

vi.mock("../../auth/auth", () => ({
  getToken: () => "token",
}));

vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => ({
    user: {
      profile_picture: "profile.png",
    },
  }),
}));

vi.mock("../../Header", () => ({
  default: () => <div>Header</div>,
}));

vi.mock("../../HeaderSpacer", () => ({
  default: () => <div>Spacer</div>,
}));

vi.mock("../../Footer", () => ({
  default: () => <div>Footer</div>,
}));

vi.mock("../../ListContent", () => ({
  default: ({ items }: any) => (
    <div>Entries: {items.length}</div>
  ),
}));

describe("UserContentPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    global.fetch = vi.fn().mockResolvedValue({
      json: async () => [],
    }) as any;
  });

  it("renders title", async () => {
    render(<UserContentPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      await screen.findByRole("heading", {
        name: "Rated Entries",
      })
    ).toBeInTheDocument();
  });

  it("renders profile image", () => {
    render(<UserContentPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getByRole("img", {
        name: "",
      })
    ).toHaveAttribute("src", "profile.png");
  });

  it("renders ListContent", () => {
    render(<UserContentPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getByText("Entries: 0")
    ).toBeInTheDocument();
  });

  it("loads entries", async () => {
    render(<UserContentPage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });

  it("calls correct endpoint", async () => {
    render(<UserContentPage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/user/me/rated",
        expect.any(Object)
      );
    });
  });

  it("renders decorative images", () => {
    render(<UserContentPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getAllByAltText("Music Note")
    ).toHaveLength(2);
  });
});