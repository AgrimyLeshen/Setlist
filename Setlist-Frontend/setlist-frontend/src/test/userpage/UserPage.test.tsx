import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import UserPage from "../../UserPage";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );

  return {
    ...actual,
    useNavigate: () => navigateMock,
    useParams: () => ({
      id: "1",
    }),
  };
});

vi.mock("../../auth/auth", () => ({
  getToken: () => "token",
}));

vi.mock("../../auth/AuthContext", () => ({
  useAuth: () => ({
    user: {
      user_id: 1,
      username: "Max",
      profile_picture: null,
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

vi.mock("../../UserPageHeadline", () => ({
  default: ({ UserName }: any) => (
    <div>{UserName}</div>
  ),
}));

vi.mock("../../UserRatingWidget", () => ({
  default: () => <div>RatingWidget</div>,
}));

vi.mock("../../UserGalleryWidget", () => ({
  default: () => <div>GalleryWidget</div>,
}));

vi.mock("../../OwnListWidget", () => ({
  default: () => <div>OwnLists</div>,
}));

vi.mock("../../ListGalleryWidget", () => ({
  default: () => <div>LikedLists</div>,
}));

vi.mock("../../NotImplementedInfo", () => ({
  default: ({ PageTitle }: any) => (
    <div>{PageTitle}</div>
  ),
}));

vi.mock("../../UserPageTabs", () => ({
  default: () => <div>UserTabs</div>,
}));

describe("UserPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    global.fetch = vi.fn().mockResolvedValue({
      json: async () => ({}),
    }) as any;
  });

  it("renders headline with username", async () => {
    render(<UserPage />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText("Max")).toBeInTheDocument();
  });

  it("renders profile widgets", () => {
    render(<UserPage />, {
      wrapper: MemoryRouter,
    });

    expect(
      screen.getByText("RatingWidget")
    ).toBeInTheDocument();

    expect(
      screen.getByText("GalleryWidget")
    ).toBeInTheDocument();

    expect(
      screen.getByText("OwnLists")
    ).toBeInTheDocument();

    expect(
      screen.getByText("LikedLists")
    ).toBeInTheDocument();
  });

  it("loads data on mount", async () => {
    render(<UserPage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(4);
    });
  });

  it("calls correct endpoints", async () => {
    render(<UserPage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/user/me/statistics",
        expect.any(Object)
      );

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/user/me/rated",
        expect.any(Object)
      );

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/user/me/lists",
        expect.any(Object)
      );

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/user/me/lists/like",
        expect.any(Object)
      );
    });
  });
});