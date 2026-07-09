import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import EntryInfoReviews, { ratingToStars } from "../../EntryInfoReviews";

vi.mock("../../EntryInfoReviewLikeButton", () => ({
  default: ({ onToggle, likes }: any) => (
    <button onClick={() => onToggle(true)}>
      Like {likes}
    </button>
  ),
}));

const reviews = [
  {
    creator: "User1",
    creator_backlog: false,
    creator_liked: true,
    creator_listened: true,
    creator_pfp: "",
    creator_rating: 5,
    id: 1,
    like_count: 10,
    like_status: false,
    text: "Great album",
  },
  {
    creator: "User2",
    creator_backlog: true,
    creator_liked: false,
    creator_listened: false,
    creator_pfp: "",
    creator_rating: 3,
    id: 2,
    like_count: 2,
    like_status: true,
    text: "Good songs",
  },
];


describe("EntryInfoReviews", () => {
    
  it("converts ratings to stars", () => {
    expect(ratingToStars(5)).toBe("★★★★★");
    expect(ratingToStars(3)).toBe("★★★☆☆");
    expect(ratingToStars(0)).toBe("☆☆☆☆☆");
  });

  it("renders title", () => {
    render(
      <EntryInfoReviews
        title="Popular Reviews"
        reviews={[]}
        onToggleLike={vi.fn()}
      />
    );

    expect(
      screen.getByRole("heading", {
        name: "Popular Reviews",
      })
    ).toBeInTheDocument();
  });

  it("renders reviews", () => {
    render(
      <EntryInfoReviews
        title="Reviews"
        reviews={reviews}
        onToggleLike={vi.fn()}
      />
    );

    expect(
      screen.getByText("Review by User1")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Review by User2")
    ).toBeInTheDocument();

    expect(
      screen.getByText("“Great album”")
    ).toBeInTheDocument();
  });

  it("renders rating stars", () => {
    render(
      <EntryInfoReviews
        title="Reviews"
        reviews={reviews}
        onToggleLike={vi.fn()}
      />
    );

    expect(
      screen.getByText("★★★★★")
    ).toBeInTheDocument();

    expect(
      screen.getByText("★★★☆☆")
    ).toBeInTheDocument();
  });

  it("renders status icons", () => {
    render(
      <EntryInfoReviews
        title="Reviews"
        reviews={reviews}
        onToggleLike={vi.fn()}
      />
    );

    expect(
      screen.getAllByAltText("listened")
    ).toHaveLength(2);

    expect(
      screen.getAllByAltText("liked")
    ).toHaveLength(2);

    expect(
      screen.getAllByAltText("backlog")
    ).toHaveLength(2);
  });

  it("calls toggle like callback", async () => {
    const onToggleLike = vi.fn();

    render(
      <EntryInfoReviews
        title="Reviews"
        reviews={reviews}
        onToggleLike={onToggleLike}
      />
    );

    await userEvent.click(
      screen.getAllByText(/Like/)[0]
    );

    expect(onToggleLike).toHaveBeenCalledWith(
      1,
      true
    );
  });

  it("renders empty state without reviews", () => {
    render(
      <EntryInfoReviews
        title="Reviews"
        reviews={[]}
        onToggleLike={vi.fn()}
      />
    );

    expect(
      screen.queryByText(/Review by/)
    ).not.toBeInTheDocument();
  });
});