import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import UserMarkerWidget from "../../UserMarkerWidget";

const stats = {
  listened: 15,
  liked: 8,
  backlog: 23,
} as any;

describe("UserMarkerWidget", () => {
  it("renders all marker images", () => {
    render(<UserMarkerWidget stats={stats} />);

    expect(screen.getByAltText("Liked")).toBeInTheDocument();
    expect(screen.getByAltText("Listened")).toBeInTheDocument();
    expect(screen.getByAltText("Backlog")).toBeInTheDocument();
  });

  it("renders marker counts", () => {
    render(<UserMarkerWidget stats={stats} />);

    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("23")).toBeInTheDocument();
  });

  it("renders without stats", () => {
    render(<UserMarkerWidget stats={null} />);

    expect(screen.getByAltText("Liked")).toBeInTheDocument();
    expect(screen.getByAltText("Listened")).toBeInTheDocument();
    expect(screen.getByAltText("Backlog")).toBeInTheDocument();
  });

  it("calls handlePress with listen", async () => {
    const handlePress = vi.fn();

    render(
      <UserMarkerWidget
        stats={stats}
        handlePress={handlePress}
      />
    );

    await userEvent.click(screen.getByAltText("Liked"));

    expect(handlePress).toHaveBeenCalledWith("listen");
  });

  it("calls handlePress with like", async () => {
    const handlePress = vi.fn();

    render(
      <UserMarkerWidget
        stats={stats}
        handlePress={handlePress}
      />
    );

    await userEvent.click(screen.getByAltText("Listened"));

    expect(handlePress).toHaveBeenCalledWith("like");
  });

  it("calls handlePress with backlogs", async () => {
    const handlePress = vi.fn();

    render(
      <UserMarkerWidget
        stats={stats}
        handlePress={handlePress}
      />
    );

    await userEvent.click(screen.getByAltText("Backlog"));

    expect(handlePress).toHaveBeenCalledWith("backlogs");
  });
});