import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import UserPageHeadline from "../../UserPageHeadline";

describe("UserPageHeadline", () => {
  it("renders username", () => {
    render(
      <UserPageHeadline
        UserName="Max"
      />
    );

    expect(screen.getByText("Max")).toBeInTheDocument();
  });

  it("renders statistics", () => {
    render(
      <UserPageHeadline
        UserEntriesRated={25}
        UserLists={7}
        UserFriends={14}
      />
    );

    expect(screen.getByText("25")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("14")).toBeInTheDocument();

    expect(screen.getByText(/Entries rated/i)).toBeInTheDocument();
    expect(screen.getByText(/Lists/i)).toBeInTheDocument();
    expect(screen.getByText(/Friends/i)).toBeInTheDocument();
  });

  it("renders provided profile image", () => {
    render(
      <UserPageHeadline
        UserProfileImage="profile.png"
      />
    );

    expect(
      screen.getByAltText("User Profile")
    ).toHaveAttribute("src", "profile.png");
  });

  it("uses default profile image when none is provided", () => {
    render(<UserPageHeadline />);

    expect(
      screen.getByAltText("User Profile")
    ).toHaveAttribute(
      "src",
      expect.stringContaining("preview.redd.it")
    );
  });

  it("renders decorative images", () => {
    render(<UserPageHeadline />);

    const images = screen.getAllByAltText("Music Note");

    expect(images).toHaveLength(2);
  });

  it("renders profile image", () => {
    render(<UserPageHeadline />);

    expect(
      screen.getByAltText("User Profile")
    ).toBeInTheDocument();
  });

  it("renders without props", () => {
    render(<UserPageHeadline />);

    expect(
      screen.getByAltText("User Profile")
    ).toBeInTheDocument();
  });
});