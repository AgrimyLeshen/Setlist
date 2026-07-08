import React from "react";
import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from "vitest";

import OwnListWidget from "../../OwnListWidget";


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



vi.mock("../../EntryInfoReviewLikeButton", () => ({
  default: ({
    onToggle,
    likes,
  }: any) => (
    <button
      onClick={() => onToggle(true)}
    >
      Like {likes}
    </button>
  ),
}));



const makeLists = (count: number) =>
  Array.from(
    { length: count },
    (_, i) => ({
      id: i + 1,
      name: `List ${i + 1}`,
      creator: `User ${i + 1}`,
      creator_pfp: null,
      like_count: 5,
      like_status: false,
      preview_covers: [],
    })
  );



describe("OwnListWidget", () => {


  beforeEach(() => {
    vi.clearAllMocks();

    global.alert = mockAlert;

    mockGetToken.mockReturnValue(
      "test-token"
    );
  });


  it("renders title", () => {


    render(
      <OwnListWidget
        title="Own lists"
        items={[]}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    expect(
      screen.getByRole(
        "heading",
        {
          name: "Own lists",
        }
      )
    )
    .toBeInTheDocument();

  });


  it("renders create new list button", () => {


    render(
      <OwnListWidget
        title="Own lists"
        items={[]}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    expect(
      screen.getByText(
        "Create new list"
      )
    )
    .toBeInTheDocument();

  });




  it("opens create modal", async () => {


    render(
      <OwnListWidget
        title="Own lists"
        items={[]}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    await userEvent.click(
      screen.getByText(
        "Create new list"
      )
    );

    expect(
      screen.getByPlaceholderText(
        "List name"
      )
    )
    .toBeInTheDocument();

  });


  it("closes modal with cancel button", async () => {


    render(
      <OwnListWidget
        title="Own lists"
        items={[]}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    await userEvent.click(
      screen.getByText(
        "Create new list"
      )
    );


    await userEvent.click(
      screen.getByText(
        "Cancel"
      )
    );


    expect(
      screen.queryByPlaceholderText(
        "List name"
      )
    )
    .not
    .toBeInTheDocument();

  });


  it("creates a new list", async () => {


    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          list: {
            id: 99,
            name: "New List",
            creator: "Me",
            creator_pfp: null,
            like_count: 0,
            like_status: false,
            preview_covers: [],
          },
        }),
      } as Response);



    render(
      <OwnListWidget
        title="Own lists"
        items={[]}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    await userEvent.click(
      screen.getByText(
        "Create new list"
      )
    );



    await userEvent.type(
      screen.getByPlaceholderText(
        "List name"
      ),
      "New List"
    );


    await userEvent.type(
      screen.getByPlaceholderText(
        "Description"
      ),
      "Description"
    );



    await userEvent.click(
      screen.getByText(
        "Create"
      )
    );


    await waitFor(() => {

      expect(fetch)
        .toHaveBeenCalledWith(
          "http://localhost:5000/api/list/create",
          expect.objectContaining({
            method: "POST",
          })
        );

    });

  });


  it("shows alert when creating without token", async () => {


    mockGetToken.mockReturnValue(
      null
    );


    render(
      <OwnListWidget
        title="Own lists"
        items={[]}
      />,
      {
        wrapper: MemoryRouter,
      }
    );



    await userEvent.click(
      screen.getByText(
        "Create new list"
      )
    );



    await userEvent.click(
      screen.getByText(
        "Create"
      )
    );



    expect(
      mockAlert
    )
    .toHaveBeenCalledWith(
      "You must be logged in."
    );

  });


  it("renders list links", () => {


    render(
      <OwnListWidget
        title="Own lists"
        items={makeLists(2)}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    expect(
      screen.getByText(
        "List 1"
      )
    )
    .toBeInTheDocument();


    expect(
      screen.getByText(
        "List 2"
      )
    )
    .toBeInTheDocument();


    const links =
      screen.getAllByRole(
        "link"
      );


    expect(
      links[0]
    )
    .toHaveAttribute(
      "href",
      "/ListContentPage/1"
    );

  });


  it("shows next page", async () => {


    render(
      <OwnListWidget
        title="Own lists"
        items={makeLists(5)}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    await userEvent.click(
      screen.getByText(">")
    );


    expect(
      screen.getByText(
        "List 3"
      )
    )
    .toBeInTheDocument();


    expect(
      screen.queryByText(
        "List 1"
      )
    )
    .not
    .toBeInTheDocument();

  });


  it("does not allow like without login", async () => {


    mockGetToken.mockReturnValue(
      null
    );


    render(
      <OwnListWidget
        title="Own lists"
        items={makeLists(1)}
      />,
      {
        wrapper: MemoryRouter,
      }
    );


    await userEvent.click(
      screen.getByText(
        /Like/
      )
    );


    expect(
      mockAlert
    )
    .toHaveBeenCalledWith(
      "You must be logged in."
    );

  });

});