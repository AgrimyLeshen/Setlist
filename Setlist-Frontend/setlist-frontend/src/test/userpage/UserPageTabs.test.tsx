import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import UserPageTabs from "../../UserPageTabs";

describe("UserPageTabs", () => {
  it("renders all tabs", () => {
    render(
      <UserPageTabs
        activeTab="profile"
        setActiveTab={vi.fn()}
      />
    );

    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Activity")).toBeInTheDocument();
    expect(screen.getByText("Friends")).toBeInTheDocument();
    expect(screen.getByText("Diary")).toBeInTheDocument();
    expect(screen.getByText("Statistics")).toBeInTheDocument();
  });

  it("marks active tab", () => {
    render(
      <UserPageTabs
        activeTab="friends"
        setActiveTab={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "Friends" })
    ).toHaveAttribute("aria-pressed", "true");

    expect(
      screen.getByRole("button", { name: "Profile" })
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("calls setActiveTab when clicking another tab", async () => {
    const setActiveTab = vi.fn();

    render(
      <UserPageTabs
        activeTab="profile"
        setActiveTab={setActiveTab}
      />
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Diary" })
    );

    expect(setActiveTab).toHaveBeenCalledWith("diary");
  });

  it("calls setActiveTab for every tab", async () => {
    const setActiveTab = vi.fn();

    render(
      <UserPageTabs
        activeTab="profile"
        setActiveTab={setActiveTab}
      />
    );

    await userEvent.click(screen.getByText("Activity"));
    await userEvent.click(screen.getByText("Friends"));
    await userEvent.click(screen.getByText("Statistics"));

    expect(setActiveTab).toHaveBeenCalledWith("activity");
    expect(setActiveTab).toHaveBeenCalledWith("friends");
    expect(setActiveTab).toHaveBeenCalledWith("statistics");
  });
});