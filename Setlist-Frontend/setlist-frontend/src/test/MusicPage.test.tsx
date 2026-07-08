import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";

import MusicPage from "../MusicPage";


vi.mock("../Header", () => ({
  default: () => <div>Header</div>,
}));

vi.mock("../Footer", () => ({
  default: () => <div>Footer</div>,
}));

vi.mock("../HeaderSpacer", () => ({
  default: () => <div>HeaderSpacer</div>,
}));

vi.mock("../PageHeadline", () => ({
  default: ({ headlineText }: any) => (
    <h1>{headlineText}</h1>
  ),
  PageHeadlineType: {
    TitleOnly: "TitleOnly",
  },
}));

vi.mock("../MusicPageGalleryWidget", () => ({
  default: ({ title, items }: any) => (
    <div data-testid={title}>
      <h2>{title}</h2>
      <span>{items.length}</span>
    </div>
  ),
}));


const mockEntries = [
  {
    id: 1,
    title: "Rock Song",
    type: "track",
    cover_medium: "rock.jpg",
    genre: "Rock",
  },
  {
    id: 2,
    title: "Pop Song",
    type: "track",
    cover_medium: "pop.jpg",
    genre: "Pop",
  },
  {
    id: 3,
    title: "Metal Song",
    type: "track",
    cover_medium: "metal.jpg",
    genre: "Heavy Metal",
  },
  {
    id: 4,
    title: "Book",
    type: "track",
    cover_medium: "book.jpg",
    genre: "Hörbücher",
  },
];


describe("MusicPage", () => {

  beforeEach(() => {
    vi.restoreAllMocks();
  });


  it("renders static components", () => {

    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);


    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });


    expect(
      screen.getByText("Header")
    ).toBeInTheDocument();


    expect(
      screen.getByText("Footer")
    ).toBeTruthy();


    expect(
      screen.getByRole("heading", {
        name: "Genres",
      })
    ).toBeInTheDocument();

  });



  it("fetches entries and charts", async () => {

    const fetchMock =
      vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);


    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });


    await waitFor(() => {
      expect(fetchMock)
        .toHaveBeenCalledTimes(2);
    });


    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/base_dataset/fetch"
      );


    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/charts/get_all"
      );

  });



  it("filters Hörbücher entries", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => mockEntries,
      } as Response);


    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId(
          "Discover popular music"
        )
      )
      .toHaveTextContent("3");

    });

  });



  it("shows rock entries", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => mockEntries,
      } as Response);



    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId("Rock")
      )
      .toHaveTextContent("1");

    });

  });



  it("shows pop entries", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => mockEntries,
      } as Response);



    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId("Pop")
      )
      .toHaveTextContent("1");

    });

  });



  it("shows metal entries", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => mockEntries,
      } as Response);



    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId("Metal")
      )
      .toHaveTextContent("1");

    });

  });



  it("shows empty widgets when api returns no data", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);



    render(<MusicPage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId(
          "Discover popular music"
        )
      )
      .toHaveTextContent("0");


      expect(
        screen.getByTestId(
          "Charts"
        )
      )
      .toHaveTextContent("0");

    });

  });

});