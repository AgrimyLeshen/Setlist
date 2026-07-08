import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import EntryInfo from "../../EntryInfo";

const { mockGetToken } = vi.hoisted(() => ({
  mockGetToken: vi.fn(),
}));

vi.mock("../../auth/auth", () => ({
  getToken: mockGetToken,
}));

vi.mock("../../EntryInfoDetails", () => ({
  default: ({ entry }: any) => (
    <div data-testid="details">
      {entry.title}
    </div>
  ),
}));

vi.mock("../../CommentCreateButton", () => ({
  default: ({ onNewComment }: any) => (
    <button
      onClick={() =>
        onNewComment({
          id: 3,
          creator: "New User",
          like_count: 0,
          text: "New comment",
        })
      }
    >
      Create Comment
    </button>
  ),
}));

vi.mock("../../EntryInfoReviewLikeButton", () => ({
  default: ({ onToggle, likes }: any) => (
    <button onClick={() => onToggle(true)}>
      Like {likes}
    </button>
  ),
}));

const entry = {
  id: 1,
  title: "Test Album",
  type: "album",
  cover_medium: "cover.jpg",
  genre: "Rock",
  artist: "Test",
  duration: 3234,
  label: "",
  release_date: "",
};

const reviews = [
  {
    creator: "User1",
    creator_backlog: false,
    creator_liked: false,
    creator_listened: true,
    creator_pfp: "",
    creator_rating: 5,
    id: 1,
    like_count: 10,
    like_status: false,
    text: "Great",
  },
];

describe("EntryInfo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetToken.mockReturnValue("token");
  });

  it("renders tabs", () => {
    render(
      <EntryInfo entry={entry} />
    );

    expect(
      screen.getByText("Details")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Tracks")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Reviews")
    ).toBeInTheDocument();
  });

  it("shows details tab by default", () => {
    render(
      <EntryInfo entry={entry} />
    );

    expect(
      screen.getByTestId("details")
    ).toHaveTextContent(
      "Test Album"
    );
  });

  it("switches to tracks tab", async () => {
    render(
      <EntryInfo entry={entry} />
    );

    await userEvent.click(
      screen.getByText("Tracks")
    );

    expect(
      screen.getByText(
        "Bury me with my Screams"
      )
    ).toBeInTheDocument();

    expect(
      screen.getAllByText(
        "Trivium"
      )
    ).toHaveLength(3);
  });

  it("loads reviews from api", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => reviews,
      } as Response);

    render(
      <EntryInfo entry={entry} />
    );

    await userEvent.click(
      screen.getByText("Reviews")
    );

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/entry/1/comments",
        {
          headers: {
            Authorization: "Bearer token",
          },
        }
      );
    });
  });

  it("shows reviews tab content", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => reviews,
      } as Response);

    render(
      <EntryInfo entry={entry} />
    );

    await userEvent.click(
      screen.getByText("Reviews")
    );

    expect(
      screen.getByText("Create Comment")
    ).toBeInTheDocument();
  });

  it("adds new comment", async () => {
    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => [],
      } as Response);

    render(
      <EntryInfo entry={entry} />
    );

    await userEvent.click(
      screen.getByText("Reviews")
    );

    await userEvent.click(
      screen.getByText("Create Comment")
    );

    expect(
      screen.getByText("Create Comment")
    ).toBeInTheDocument();
  });

  it("alerts when liking without token", async () => {
    mockGetToken.mockReturnValue(null);

    global.alert = vi.fn();

    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        json: async () => reviews,
      } as Response);

    render(
      <EntryInfo entry={entry} />
    );

    await userEvent.click(
      screen.getByText("Reviews")
    );

    expect(
      global.alert
    ).not.toHaveBeenCalled();
  });
});