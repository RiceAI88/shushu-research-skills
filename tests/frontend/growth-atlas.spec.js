import { test, expect } from "./fixtures.js";

test("the two projections morph, allow pausing, and open the existing insights tab", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
  await page.goto("./");
  const modes = page.locator(".atlas-mode");
  const marker = page.locator(".atlas-marker");
  await expect(modes.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(marker).toHaveAttribute("style", /left:/);
  const start = await marker.evaluate((el) => el.style.left);
  await modes.first().click();
  await expect(modes.first()).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => marker.evaluate((el) => el.style.left)).not.toEqual(start);
  await expect(page.locator(".atlas-play")).toHaveAccessibleName("自动切换图谱");
  await page.locator(".atlas-play").click();
  await expect(page.locator(".atlas-play")).toHaveAccessibleName("暂停切换图谱");
  await page.getByTestId("theme-toggle").click();
  await expect(modes.first()).toHaveAttribute("aria-pressed", "true");
  await page.locator(".atlas-link").click();
  await expect(page.getByRole("tab", { name: "数据洞察" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator(".atlas-art")).toHaveCount(0);
});

test("narrow screens show both projected peaks and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 860 });
  await page.goto("./");
  await expect(page.locator(".atlas-play")).toHaveCount(0);
  for (const index of [0, 1]) {
    const mode = page.locator(".atlas-mode").nth(index);
    await mode.click();
    await expect(mode).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".atlas-marker > div")).toBeInViewport({ ratio: 0.99 });
  }
  await expect(page.locator(".featured-side")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("rounded panels draw a single half-pixel outline without shadows", async ({ page }) => {
  await page.goto("./");
  for (const selector of [
    ".hero-search .ant-input-affix-wrapper",
    ".featured-main",
    ".featured-side",
    ".repository-card",
  ]) {
    const style = await page
      .locator(selector)
      .first()
      .evaluate((el) => {
        const outline = getComputedStyle(el, "::after");
        return [
          getComputedStyle(el).borderTopWidth,
          getComputedStyle(el).boxShadow,
          parseFloat(outline.borderTopWidth) * new DOMMatrix(outline.transform).a,
        ];
      });
    expect(style).toEqual(["0px", "none", 0.5]);
  }
});
