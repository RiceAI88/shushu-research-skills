import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

test("mobile discovery keeps search clear, uses two task rows and defers guide covers", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await expect(page.getByTestId("discover-search-submit")).toBeInViewport();
  await expect(page.locator(".studio-orbits")).toBeHidden();
  const cards = page.locator(".discover-task-tile");
  await expect(cards).toHaveCount(8);
  const rows = await cards.evaluateAll(nodes => new Set(nodes.map(el => el.offsetTop)).size);
  expect(rows).toBe(2);
  await expect(page.getByTestId("discover-skill-card").first()).toBeInViewport();
  const bytes = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(entry => /\/assets\/.*\.js$/.test(entry.name))
    .reduce((sum, entry) => sum + entry.encodedBodySize, 0));
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(285000);
  await expect(page.locator(".discover-guide-thumb img")).toHaveCount(0);
  await page.locator(".discover-guides-grid").scrollIntoViewIfNeeded();
  await expect(page.locator(".discover-guide-thumb img").first()).toBeVisible();
});

test("search, return to discovery and compare setup requirements", async ({ page }) => {
  await page.goto("./");
  const input = page.getByTestId("discover-search-input");
  await input.fill("把多篇 PDF 整理成文献对比表");
  await input.press("Enter");
  await expect(page.locator(".repo-title").first()).toHaveText("academic-research-skills");
  await page.goBack();
  const card = page.getByTestId("discover-skill-card").first();
  await expect(card).toContainText("需本地 Python 环境");
  await card.locator(".discover-title-action").click();
  await expect(page.getByTestId("setup-thresholds")).toContainText("需本地 Python 环境");
});

test("remember an explicitly chosen supported client without filtering the catalog", async ({ page }) => {
  await page.goto("./");
  const figures = page.getByTestId("discover-skill-card").filter({ hasText: "figures4papers" });
  await figures.click();
  const client = page.getByLabel("常用客户端");
  await client.selectOption("codex");
  await expect(page.getByTestId("client-auto-install")).toContainText("Codex");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await figures.click();
  await expect(client).toHaveValue("codex");
  expect(page.url()).not.toContain("agent=");
});
