import React from "react";
import {render,screen,waitFor,} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {describe,it,expect,beforeEach,vi,} from "vitest";

import Listpage from "../../Listpage";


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
  default: ({ headlineText }: any) => (
    <h1>{headlineText}</h1>
  ),

  PageHeadlineType: {
    TitleSubtitle: "TitleSubtitle",
  },
}));



vi.mock("../../ListGalleryWidget", () => ({
  default: ({ title, items }: any) => (
    <div data-testid={title}>
      <h2>{title}</h2>
      <span>{items.length}</span>
    </div>
  ),
}));



vi.mock("../../OwnListWidget", () => ({
  default: ({ title, items }: any) => (
    <div data-testid={title}>
      <h2>{title}</h2>
      <span>{items.length}</span>
    </div>
  ),
}));



vi.mock("../../auth/auth", () => ({
  getToken: () => "test-token",
}));



const mockLists = [
  {
    id: 1,
    name: "My Playlist",
    creator: "User",
    creator_pfp: null,
    like_count: 10,
    like_status: false,
    preview_covers: [],
  },
];



describe("Listpage", () => {


  beforeEach(() => {
    vi.restoreAllMocks();
  });



  it("renders static page components", () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);


    render(<Listpage />, {
      wrapper: MemoryRouter,
    });


    expect(
      screen.getByText("Header")
    ).toBeInTheDocument();


    expect(
      screen.getByText("Footer")
    ).toBeInTheDocument();


    expect(
      screen.getByRole("heading", {
        name: "Lists",
      })
    )
    .toBeInTheDocument();

  });




  it("calls all list api endpoints", async () => {


    const fetchMock =
      vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);



    render(<Listpage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(fetchMock)
        .toHaveBeenCalledTimes(3);

    });



    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/list/popular"
      );



    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/list/newest"
      );



    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/user/me/lists",
        {
          headers: {
            Authorization:
              "Bearer test-token",
          },
        }
      );

  });




  it("renders popular lists", async () => {


    vi.spyOn(global, "fetch")

      .mockResolvedValueOnce({
        json: async () => mockLists,
      } as Response)

      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)

      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);



    render(<Listpage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId(
          "Popular lists"
        )
      )
      .toHaveTextContent("1");

    });

  });




  it("renders newest lists", async () => {


    vi.spyOn(global, "fetch")

      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)

      .mockResolvedValueOnce({
        json: async () => mockLists,
      } as Response)

      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);



    render(<Listpage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId(
          "New lists"
        )
      )
      .toHaveTextContent("1");

    });

  });




  it("renders own lists", async () => {


    vi.spyOn(global, "fetch")

      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)

      .mockResolvedValueOnce({
        json: async () => [],
      } as Response)

      .mockResolvedValueOnce({
        json: async () => mockLists,
      } as Response);



    render(<Listpage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId(
          "Own lists"
        )
      )
      .toHaveTextContent("1");

    });

  });




  it("renders empty widgets when api returns empty arrays", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);



    render(<Listpage />, {
      wrapper: MemoryRouter,
    });



    await waitFor(() => {

      expect(
        screen.getByTestId(
          "Popular lists"
        )
      )
      .toHaveTextContent("0");


      expect(
        screen.getByTestId(
          "New lists"
        )
      )
      .toHaveTextContent("0");


      expect(
        screen.getByTestId(
          "Own lists"
        )
      )
      .toHaveTextContent("0");

    });

  });

});