import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import CommentCreateButton from "../../CommentCreateButton";

const { mockGetToken, mockAlert } = vi.hoisted(() => ({
  mockGetToken: vi.fn(),
  mockAlert: vi.fn(),
}));

vi.mock("../../auth/auth", () => ({
  getToken: mockGetToken,
}));


describe("CommentCreateButton", () => {

  beforeEach(() => {
    vi.clearAllMocks();
    global.alert = mockAlert;
  });

  it("renders textarea and button", () => {
    render(
      <CommentCreateButton
        entry_id={1}
        onNewComment={vi.fn()}
      />
    );

    expect(
      screen.getByPlaceholderText("Write your comment...")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Create Comment")
    ).toBeInTheDocument();
  });

  it("shows error when comment is empty", async () => {
    mockGetToken.mockReturnValue("token");

    render(
      <CommentCreateButton
        entry_id={1}
        onNewComment={vi.fn()}
      />
    );

    await userEvent.click(
      screen.getByText("Create Comment")
    );

    expect(mockAlert).toHaveBeenCalledWith(
      "Comment cannot be empty."
    );
  });

  it("shows login error without token", async () => {
    mockGetToken.mockReturnValue(null);

    render(
      <CommentCreateButton
        entry_id={1}
        onNewComment={vi.fn()}
      />
    );

    await userEvent.type(
      screen.getByPlaceholderText("Write your comment..."),
      "Nice song"
    );

    await userEvent.click(
      screen.getByText("Create Comment")
    );

    expect(mockAlert).toHaveBeenCalledWith(
      "You must be logged in."
    );
  });

  it("creates a comment successfully", async () => {
    mockGetToken.mockReturnValue("token");

    const onNewComment = vi.fn();

    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          comment: {
            id: 1,
            text: "Nice song",
          },
        }),
      } as Response);

    render(
      <CommentCreateButton
        entry_id={5}
        onNewComment={onNewComment}
      />
    );

    await userEvent.type(
      screen.getByPlaceholderText("Write your comment..."),
      "Nice song"
    );

    await userEvent.click(
      screen.getByText("Create Comment")
    );

    await vi.waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:5000/api/entry/5/comments",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer token",
          },
        })
      );
    });

    expect(onNewComment).toHaveBeenCalledWith({
      id: 1,
      text: "Nice song",
    });
  });

  it("shows error when request fails", async () => {
    mockGetToken.mockReturnValue("token");

    vi.spyOn(global, "fetch")
      .mockResolvedValue({
        ok: false,
      } as Response);

    render(
      <CommentCreateButton
        entry_id={1}
        onNewComment={vi.fn()}
      />
    );

    await userEvent.type(
      screen.getByPlaceholderText("Write your comment..."),
      "Test"
    );

    await userEvent.click(
      screen.getByText("Create Comment")
    );

    await vi.waitFor(() => {
      expect(mockAlert).toHaveBeenCalledWith(
        "Something went wrong while creating the comment."
      );
    });
  });
});