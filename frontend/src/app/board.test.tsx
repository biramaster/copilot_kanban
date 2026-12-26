import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Board } from "./board";

describe("Board", () => {
  it("renders the seeded five-column board", () => {
    render(<Board />);

    expect(screen.getAllByTestId(/^column-/)).toHaveLength(5);
    expect(screen.getByText("Define launch scope")).toBeInTheDocument();
  });

  it("renames a column", async () => {
    const user = userEvent.setup();
    render(<Board />);

    await user.click(screen.getAllByRole("button", { name: "Rename" })[0]);
    const input = screen.getByRole("textbox", { name: "Rename Backlog" });
    await user.clear(input);
    await user.type(input, "Ideas");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByRole("heading", { name: "Ideas" })).toBeInTheDocument();
  });

  it("adds and deletes a card", async () => {
    const user = userEvent.setup();
    render(<Board />);

    await user.click(screen.getAllByRole("button", { name: "+ Add card" })[1]);
    await user.type(
      screen.getByRole("textbox", { name: "Card title for Planned" }),
      "Write release notes",
    );
    await user.type(
      screen.getByRole("textbox", { name: "Card details for Planned" }),
      "Summarize the launch changes.",
    );
    await user.click(screen.getByRole("button", { name: "Add card" }));

    expect(screen.getByText("Write release notes")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Delete Write release notes" }),
    );
    expect(screen.queryByText("Write release notes")).not.toBeInTheDocument();
  });

  it("requires a title and details when adding a card", async () => {
    const user = userEvent.setup();
    render(<Board />);

    await user.click(screen.getAllByRole("button", { name: "+ Add card" })[0]);

    expect(
      screen.getByRole("textbox", { name: "Card title for Backlog" }),
    ).toBeRequired();
    expect(
      screen.getByRole("textbox", { name: "Card details for Backlog" }),
    ).toBeRequired();
  });
});
