import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import EntryInfoDetails from "../../EntryInfoDetails";

const entry = {
  id: 1,
  title: "Test Album",
  type: "album",
  cover_medium: "cover.jpg",
  genre: "Rock",
  artist: "Test Artist",
  duration: 245,
  label: "Test Label",
  release_date: "2025-01-01",
};

describe("EntryInfoDetails", () => {

  it("renders all entry details", () => {
    render(
      <EntryInfoDetails entry={entry} />
    );

    expect(
      screen.getByText("Artist:")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Test Artist")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Rock")
    ).toBeInTheDocument();

    expect(
      screen.getByText("album")
    ).toBeInTheDocument();

    expect(
      screen.getByText("4:05")
    ).toBeInTheDocument();

    expect(
      screen.getByText("2025-01-01")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Test Label")
    ).toBeInTheDocument();
  });


  it("formats duration correctly", () => {
    render(
      <EntryInfoDetails
        entry={{
          ...entry,
          duration: 366,
        }}
      />
    );

    expect(
      screen.getByText("6:06")
    ).toBeInTheDocument();
  });


  it("handles zero duration", () => {
    render(
      <EntryInfoDetails
        entry={{
          ...entry,
          duration: 0,
        }}
      />
    );

    expect(
      screen.getByText("0:00")
    ).toBeInTheDocument();
  });

});