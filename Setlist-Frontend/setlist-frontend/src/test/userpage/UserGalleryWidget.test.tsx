import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import UserGalleryWidget from "../../UserGalleryWidget";

const makeItems = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: `Entry ${i + 1}`,
    type: "album",
    cover_medium: `cover${i + 1}.jpg`,
    genre: "Pop",
  }));

describe("UserGalleryWidget", () => {
  it("renders title", () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(3)}
      />,
      { wrapper: MemoryRouter }
    );

    expect(
      screen.getByRole("heading", { name: "Rated Entries" })
    ).toBeInTheDocument();
  });

  it("renders first page", () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(5)}
      />,
      { wrapper: MemoryRouter }
    );

    expect(screen.getByAltText("Entry 1")).toBeInTheDocument();
    expect(screen.getByAltText("Entry 5")).toBeInTheDocument();
  });

  it("shows empty gallery", () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={[]}
      />,
      { wrapper: MemoryRouter }
    );

    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("disables previous button on first page", () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(8)}
      />,
      { wrapper: MemoryRouter }
    );

    expect(screen.getByText("<")).toBeDisabled();
  });

  it("enables next button when more items exist", () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(8)}
      />,
      { wrapper: MemoryRouter }
    );

    expect(screen.getByText(">")).toBeEnabled();
  });

  it("shows second page", async () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(8)}
      />,
      { wrapper: MemoryRouter }
    );

    await userEvent.click(screen.getByText(">"));

    expect(screen.getByAltText("Entry 6")).toBeInTheDocument();
    expect(screen.getByAltText("Entry 8")).toBeInTheDocument();
    expect(screen.queryByAltText("Entry 1")).not.toBeInTheDocument();
  });

  it("calls handlePress", async () => {
    const handlePress = vi.fn();

    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(2)}
        handlePress={handlePress}
      />,
      { wrapper: MemoryRouter }
    );

    await userEvent.click(
      screen.getByRole("button", { name: /show more/i })
    );

    expect(handlePress).toHaveBeenCalledWith("rated");
  });

  it("creates correct links", () => {
    render(
      <UserGalleryWidget
        title="Rated Entries"
        items={makeItems(2)}
      />,
      { wrapper: MemoryRouter }
    );

    const links = screen.getAllByRole("link");

    expect(links[0]).toHaveAttribute(
      "href",
      "/EntryPage/album/1"
    );

    expect(links[1]).toHaveAttribute(
      "href",
      "/EntryPage/album/2"
    );
  });
});