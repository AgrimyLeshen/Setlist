import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import EntryHeadline from "../../EntryHeadline";

const entry = {
  id: 1,
  title: "Test Album",
  type: "album",
  cover_medium: "https://example.com/cover.jpg",
  genre: "Rock",
  artist: "Test Artist",
  duration: 245,
  label: "Test Label",
  release_date: "2025-01-01",
};

describe("EntryHeadline", () => {

  it("renders entry title", () => {
    render(
      <EntryHeadline entry={entry} />
    );

    expect(
      screen.getByText("Test Album")
    ).toBeInTheDocument();
  });

  it("renders album cover image", () => {
    render(
      <EntryHeadline entry={entry} />
    );

    const image = screen.getByAltText(
      "Test Album"
    );

    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute(
      "src",
      "https://example.com/cover.jpg"
    );
  });

  it("renders left and right decoration images", () => {
    render(
      <EntryHeadline entry={entry} />
    );

    expect(
      screen.getAllByAltText("Music Note")
    ).toHaveLength(2);
  });

  it("uses default cover when cover_medium is empty", () => {
    render(
      <EntryHeadline
        entry={{
          ...entry,
          cover_medium: "",
        }}
      />
    );

    expect(
      screen.getByAltText("Test Album")
    ).toHaveAttribute(
      "src",
      "/default-album-cover.svg"
    );
  });

});