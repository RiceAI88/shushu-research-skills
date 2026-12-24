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
  const client = page.getByRole("combobox", { name: "常用客户端" });
  await client.click();
  await page.getByRole("option", { name: "Codex", exact: true }).click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(page.getByTestId("client-auto-install")).toContainText("Codex");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await figures.click();
  await client.click();
  await expect(page.getByRole("option", { name: "Codex", exact: true })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByTestId("install-tab-cli").click();
  await expect(client).toBeHidden();
  expect(page.url()).not.toContain("agent=");
});

test("discovery hover swaps the action without moving the footer or metrics", async ({ page }) => {
  await page.goto("./");
  const card = page.getByTestId("discover-skill-card").filter({ has: page.locator(".discover-growth-delta") }).first();
  await card.scrollIntoViewIfNeeded();
  await card.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  const footer = card.locator(".discover-card-foot");
  const metrics = card.locator(".discover-card-metrics");
  const action = card.locator(".discover-card-cta");
  await expect(action).toHaveCSS("opacity", "0");
  const before = [await footer.boundingBox(), await metrics.boundingBox()];
  await card.hover();
  await expect(action).toHaveCSS("opacity", "1");
  expect([await footer.boundingBox(), await metrics.boundingBox()]).toEqual(before);
});

for (const theme of ["light", "dark"]) {
  test(`installation controls fit mobile and the service link stays legible on hover (${theme})`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("ars-theme", value), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");
    await page.getByTestId("discover-skill-card").filter({ hasText: "figures4papers" }).click();
    const toolbar = page.locator(".install-method-toolbar");
    await expect(toolbar).toBeVisible();
    expect(await toolbar.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const link = page.getByTestId("drawer-recharge-tip").getByRole("link");
    await link.hover();
    await link.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const contrast = await link.evaluate(el => {
      const style = getComputedStyle(el);
      const canvas = document.createElement("canvas").getContext("2d");
      function luminance(color) {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(canvas.getImageData(0, 0, 1, 1).data, c => {
          const v = c / 255;
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      const ink = luminance(style.color), bg = luminance(style.backgroundColor);
      return (Math.max(ink, bg) + 0.05) / (Math.min(ink, bg) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
  });
}
