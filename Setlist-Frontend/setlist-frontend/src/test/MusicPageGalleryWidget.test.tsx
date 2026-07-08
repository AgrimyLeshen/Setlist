import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import userEvent from "@testing-library/user-event";
import MusicPageGalleryWidget from "../MusicPageGalleryWidget";


const makeItems = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: `Song ${i + 1}`,
    type: "track",
    cover_medium: `https://example.com/${i + 1}.jpg`,
    genre: "Pop",
  }));


describe("MusicPageGalleryWidget", () => {

  it("renders the title", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(3)} />,
      { wrapper: MemoryRouter }
    );

    expect(
      screen.getByRole("heading", { name: "Charts" })
    ).toBeInTheDocument();
  });

  it("renders items on first page", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(10)} />,
      { wrapper: MemoryRouter }
    );

    expect(screen.getByAltText("Song 1")).toBeInTheDocument();
    expect(screen.getByAltText("Song 10")).toBeInTheDocument();
  });

  it("renders empty widget without images", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={[]} />,
      { wrapper: MemoryRouter }
    );

    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("shows next button when more than 10 items exist", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(15)} />,
      { wrapper: MemoryRouter }
    );

    expect(
      screen.getByText(">")
    ).toBeEnabled();
  });

  it("disables next button when all items fit", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(10)} />,
      { wrapper: MemoryRouter }
    );

    expect(
      screen.getByText(">")
    ).toBeDisabled();
  });

  it("disables previous button on first page", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(15)} />,
      { wrapper: MemoryRouter }
    );

    expect(
      screen.getByText("<")
    ).toBeDisabled();
  });

  it("shows next page after clicking next", async () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(15)} />,
      { wrapper: MemoryRouter }
    );

    await userEvent.click(
      screen.getByText(">")
    );

    expect(
      screen.getByAltText("Song 11")
    ).toBeInTheDocument();

    expect(
      screen.getByAltText("Song 15")
    ).toBeInTheDocument();

    expect(
      screen.queryByAltText("Song 1")
    ).not.toBeInTheDocument();
  });

  it("shows no previous button when the second page has less than 6 items", async () => {
    render(
        <MusicPageGalleryWidget title="Charts" items={makeItems(15)} />,
        { wrapper: MemoryRouter }
    );

    await userEvent.click(
        screen.getByText(">")
    );

    expect(
        screen.getByAltText("Song 11")
    ).toBeInTheDocument();

    expect(
        screen.queryByText("<")
    ).not.toBeInTheDocument();
    });

  it("creates correct links", () => {
    render(
      <MusicPageGalleryWidget title="Charts" items={makeItems(2)} />,
      { wrapper: MemoryRouter }
    );

    const links = screen.getAllByRole("link");

    expect(links[0]).toHaveAttribute(
      "href",
      "/EntryPage/track/1"
    );

    expect(links[1]).toHaveAttribute(
      "href",
      "/EntryPage/track/2"
    );
  });

});