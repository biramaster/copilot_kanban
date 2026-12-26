import { expect, test } from "@playwright/test";

test("supports the complete board workflow", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId(/^column-/)).toHaveCount(5);
  await expect(page.getByText("Define launch scope")).toBeVisible();

  await page.getByTestId("column-backlog").getByRole("button", {
    name: "Rename",
  }).click();
  const renameInput = page.getByRole("textbox", { name: "Rename Backlog" });
  await renameInput.fill("Ideas");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: "Ideas" })).toBeVisible();

  await page.getByTestId("column-planned").getByRole("button", {
    name: "+ Add card",
  }).click();
  await page.getByRole("textbox", { name: "Card title for Planned" }).fill(
    "Write release notes",
  );
  await page.getByRole("textbox", { name: "Card details for Planned" }).fill(
    "Summarize the launch changes.",
  );
  await page
    .getByTestId("column-planned")
    .getByRole("button", { name: "Add card", exact: true })
    .click();
  await expect(page.getByText("Write release notes")).toBeVisible();

  await page.getByRole("button", {
    name: "Delete Write release notes",
  }).click();
  await expect(page.getByText("Write release notes")).toHaveCount(0);

  const dragHandle = page.getByTestId("drag-competitor-research");
  const targetColumn = page.getByTestId("column-in-progress");
  const sourceBox = await dragHandle.boundingBox();
  const targetBox = await targetColumn.boundingBox();
  if (!sourceBox || !targetBox) {
    throw new Error("Drag source or target was not visible");
  }

  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2 + 10,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
    { steps: 20 },
  );
  await page.mouse.up();
  await expect(
    page.getByTestId("column-in-progress").getByText(
      "Research competitor workflows",
    ),
  ).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Backlog" })).toBeVisible();
  await expect(page.getByText("Research competitor workflows")).toBeVisible();
});

test("keeps all five columns usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByTestId(/^column-/)).toHaveCount(5);
  const board = page.locator(".board");
  await expect(board).toBeVisible();
  expect(
    await board.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    ),
  ).toBe(true);
});
