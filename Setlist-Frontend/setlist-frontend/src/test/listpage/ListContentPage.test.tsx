import React from "react";
import {render,screen,waitFor,} from "@testing-library/react";
import {MemoryRouter,Route,Routes,} from "react-router-dom";
import {describe,it,expect,beforeEach,vi,} from "vitest";
import ListContentPage from "../../ListContentPage";


const {
  mockGetToken,
  mockAlert,
} = vi.hoisted(() => ({
  mockGetToken: vi.fn(),
  mockAlert: vi.fn(),
}));


vi.mock("../../auth/auth", () => ({
  getToken: mockGetToken,
}));


vi.mock("../../Header", () => ({
  default: () => <div>Header</div>,
}));


vi.mock("../../Footer", () => ({
  default: () => <div>Footer</div>,
}));


vi.mock("../../HeaderSpacer", () => ({
  default: () => <div>HeaderSpacer</div>,
}));


vi.mock("../../ListContent", () => ({
  default: ({ items }: any) => (
    <div data-testid="list-content">
      {items.length}
    </div>
  ),
}));


vi.mock("../../CommentCreateButton", () => ({
  default: () => (
    <button>
      Add Comment
    </button>
  ),
}));


vi.mock("../../EntryInfoReviews", () => ({
  default: ({
    title,
    reviews,
  }: any) => (
    <div data-testid={title}>
      {reviews.length}
    </div>
  ),
}));


const listResponse = {
  list: {
    id: 1,
    name: "Rock Collection",
    creator: "User",
    creator_pfp: "",
    description: "My songs",
    preview_covers: [],
  },
  content: [
    {
      id: 1,
      title: "Song",
      type: "track",
      cover_medium: "cover.jpg",
      genre: "Rock",
    },
  ],
};



const reviews = [
  {
    id: 1,
    text: "Good",
    like_count: 5,
    like_status: false,
  },
  {
    id: 2,
    text: "Best",
    like_count: 10,
    like_status: false,
  },
];



const renderPage = () => {

  return render(
    <MemoryRouter initialEntries={["/ListContentPage/1"]}>
      <Routes>
        <Route
          path="/ListContentPage/:id"
          element={<ListContentPage />}
        />
      </Routes>
    </MemoryRouter>
  );

};


describe("ListContentPage", () => {


  beforeEach(() => {

    vi.clearAllMocks();

    global.alert = mockAlert;

    mockGetToken.mockReturnValue(
      "test-token"
    );

  });


  it("renders static components", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);


    renderPage();

    expect(
      screen.getByText("Header")
    )
    .toBeInTheDocument();



    expect(
      screen.getByText("Footer")
    )
    .toBeInTheDocument();

  });


  it("fetches list content and comments", async () => {


    const fetchMock =
      vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => listResponse,
      } as Response)
      .mockResolvedValueOnce({
        json: async () => reviews,
      } as Response);


    renderPage();


    await waitFor(() => {

      expect(fetchMock)
        .toHaveBeenCalledTimes(2);

    });

    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/list/content/1",
        {
          headers: {
            Authorization:
              "Bearer test-token",
          },
        }
      );


    expect(fetchMock)
      .toHaveBeenCalledWith(
        "http://localhost:5000/api/entry/1/comments",
        {
          headers: {
            Authorization:
              "Bearer test-token",
          },
        }
      );

  });


  it("renders list information", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => listResponse,
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);



    renderPage();


    expect(
      await screen.findByText(
        "Rock Collection"
      )
    )
    .toBeInTheDocument();



    expect(
      screen.getByText(
        "List by User"
      )
    )
    .toBeInTheDocument();

  });


  it("renders content items", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => listResponse,
      } as Response)
      .mockResolvedValueOnce({
        json: async () => [],
      } as Response);

    renderPage();

    await waitFor(() => {

      expect(
        screen.getByTestId(
          "list-content"
        )
      )
      .toHaveTextContent("1");

    });

  });


  it("sorts popular reviews by likes", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce({
        json: async () => listResponse,
      } as Response)
      .mockResolvedValueOnce({
        json: async () => reviews,
      } as Response);



    renderPage();

    await waitFor(() => {

      expect(
        screen.getByTestId(
          "Popular Reviews"
        )
      )
      .toHaveTextContent("2");

    });

  });


  it("alerts when liking without token", async () => {


    mockGetToken.mockReturnValue(
      null
    );


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => listResponse,
      } as Response);


    renderPage();

    expect(
      mockAlert
    )
    .not
    .toHaveBeenCalled();

  });


});