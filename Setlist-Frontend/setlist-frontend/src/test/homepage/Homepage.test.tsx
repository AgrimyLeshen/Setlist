import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";

import Homepage from "../../Homepage";

vi.mock("../../Header", () => ({
  default: () => <div>Header</div>,
}));

vi.mock("../../Footer", () => ({
  default: () => <div>Footer</div>,
}));

vi.mock("../../HeaderSpacer", () => ({
  default: () => <div>HeaderSpacer</div>,
}));

vi.mock("../../PageHeadline", () => ({
  __esModule: true,
  default: ({ headlineText }: any) => <h1>{headlineText}</h1>,
  PageHeadlineType: {
    TitleSubtitle: "TitleSubtitle",
  },
}));

vi.mock("../../HomepageGalleryWidget", () => ({
  default: ({ title, items }: any) => (
    <div data-testid={title}>
      <h2>{title}</h2>
      <span>{items.length}</span>
    </div>
  ),
}));

vi.mock("../../ListGalleryWidget", () => ({
  default: ({ title, items }: any) => (
    <div data-testid={title}>
      <h2>{title}</h2>
      <span>{items.length}</span>
    </div>
  ),
}));

vi.mock("../../auth/auth", () => ({
  getToken: () => "fake-token",
}));


describe("Homepage", () => {

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders header, footer and page headline", () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText("Header")).toBeInTheDocument();
    expect(screen.getByText("Footer")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Welcome to Setlist!",
      })
    ).toBeInTheDocument();

  });

  it("calls all four api endpoints", async () => {
    const fetchMock = vi
      .spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(4);
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/base_dataset/fetch"
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/charts/get_all"
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/list/popular",
      {
        headers: {
          Authorization: "Bearer fake-token",
        },
      }
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/list/newest",
      {
        headers: {
          Authorization: "Bearer fake-token",
        },
      }
    );

  });

  it("filters entries with genre Hörbücher", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => [
          {
            id: 1,
            title: "Song",
            genre: "Rock",
            type: "track",
            cover_medium: "",
          },
          {
            id: 2,
            title: "Book",
            genre: "Hörbücher",
            type: "track",
            cover_medium: "",
          },
        ],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("Discover popular music")
      ).toHaveTextContent("1");
    });

  });

  it("filters charts with genre Hörbücher", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [
          {
            id: 1,
            title: "Song",
            genre: "Pop",
            type: "track",
            cover_medium: "",
          },
          {
            id: 2,
            title: "Book",
            genre: "Hörbücher",
            type: "track",
            cover_medium: "",
          },
        ],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(screen.getByTestId("Charts")).toHaveTextContent("1");
    });
  });

  it("renders popular lists", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [
          {
            id: 1,
            name: "List",
          },
        ],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(screen.getByTestId("Popular lists")).toHaveTextContent("1");
    });
  });

  it("renders newest lists", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [
          {
            id: 1,
            name: "Newest",
          },
        ],
      } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(screen.getByTestId("New lists")).toHaveTextContent("1");
    });

  });

  it("renders empty widgets when apis return empty arrays", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    render(<Homepage />, {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("Discover popular music")
      ).toHaveTextContent("0");

      expect(screen.getByTestId("Charts")).toHaveTextContent("0");

      expect(screen.getByTestId("Popular lists")).toHaveTextContent("0");

      expect(screen.getByTestId("New lists")).toHaveTextContent("0");
    });
  });

});