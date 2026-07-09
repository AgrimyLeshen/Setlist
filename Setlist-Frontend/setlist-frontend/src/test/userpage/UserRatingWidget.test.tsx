import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import UserRatingWidget from "../../UserRatingWidget";

vi.mock("../../UserMarkerWidget", () => ({
  default: ({ handlePress }: any) => (
    <button onClick={() => handlePress?.("listen")}>
      MarkerWidget
    </button>
  ),
}));

const stats = {
  listened: 12,
  liked: 5,
  backlog: 9,
  ratings: {
    total_rated: 25,
    distribution: {
      1: 2,
      2: 4,
      3: 6,
      4: 8,
      5: 10,
    },
  },
} as any;

describe("UserRatingWidget", () => {
  it("renders review count", () => {
    render(<UserRatingWidget stats={stats} />);

    expect(screen.getByText("30")).toBeInTheDocument();
  });

  it("renders computed average", () => {
    render(<UserRatingWidget stats={stats} />);

    expect(
      screen.getByText(/Average rating/)
    ).toBeInTheDocument();
  });

  it("uses provided averageRating", () => {
    render(
      <UserRatingWidget
        stats={stats}
        averageRating={4.8}
      />
    );

    expect(
      screen.getByText("Average rating 4.8 out of 5")
    ).toBeInTheDocument();
  });

  it("renders five stars", () => {
    render(<UserRatingWidget stats={stats} />);

    expect(screen.getAllByText("★").length).toBeGreaterThanOrEqual(5);
  });

  it("renders UserMarkerWidget", () => {
    render(<UserRatingWidget stats={stats} />);

    expect(
      screen.getByText("MarkerWidget")
    ).toBeInTheDocument();
  });

  it("passes handlePress to UserMarkerWidget", async () => {
    const handlePress = vi.fn();

    render(
      <UserRatingWidget
        stats={stats}
        handlePress={handlePress}
      />
    );

    await userEvent.click(
      screen.getByText("MarkerWidget")
    );

    expect(handlePress).toHaveBeenCalledWith(
      "listen"
    );
  });

  it("renders with null stats", () => {
    render(<UserRatingWidget stats={null} />);

    expect(
      screen.getByText(/Average rating/)
    ).toBeInTheDocument();
  });
});