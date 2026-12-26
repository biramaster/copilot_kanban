import { describe, expect, it } from "vitest";
import {
  addCard,
  createInitialBoard,
  deleteCard,
  moveCard,
  renameColumn,
} from "./board-model";

describe("board model", () => {
  it("creates a five-column board with seeded cards", () => {
    const board = createInitialBoard();

    expect(board.columns).toHaveLength(5);
    expect(board.columns.flatMap((column) => column.cards)).toHaveLength(6);
  });

  it("renames a column without changing its cards", () => {
    const board = createInitialBoard();
    const renamed = renameColumn(board, "backlog", "Ideas");

    expect(renamed.columns[0].title).toBe("Ideas");
    expect(renamed.columns[0].cards).toEqual(board.columns[0].cards);
  });

  it("adds a card to the selected column", () => {
    const board = createInitialBoard();
    const card = { id: "new-card", title: "New task", details: "New details" };
    const updated = addCard(board, "planned", card);

    expect(updated.columns[1].cards).toContain(card);
    expect(board.columns[1].cards).not.toContain(card);
  });

  it("deletes a card from whichever column contains it", () => {
    const board = createInitialBoard();
    const updated = deleteCard(board, "competitor-research");

    expect(
      updated.columns.flatMap((column) => column.cards),
    ).not.toContainEqual(
      expect.objectContaining({ id: "competitor-research" }),
    );
  });

  it("moves a card to another column", () => {
    const board = createInitialBoard();
    const updated = moveCard(board, "competitor-research", "in-progress");

    expect(updated.columns[0].cards).not.toContainEqual(
      expect.objectContaining({ id: "competitor-research" }),
    );
    expect(updated.columns[2].cards).toContainEqual(
      expect.objectContaining({ id: "competitor-research" }),
    );
  });

  it("returns the existing board for an invalid move", () => {
    const board = createInitialBoard();

    expect(moveCard(board, "missing", "done")).toBe(board);
    expect(moveCard(board, "define-launch", "missing")).toBe(board);
  });
});
