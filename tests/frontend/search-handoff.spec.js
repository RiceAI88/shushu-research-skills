import { test, expect, cssRgb } from "./fixtures.js";
import { THEME_TOKENS } from "../../src/tokens.js";

for (const [theme, color] of [
  ["light", cssRgb(THEME_TOKENS.light.textSecondary)],
  ["dark", cssRgb(THEME_TOKENS.dark.textSecondary)],
]) {
  test(`search icon uses the softer theme color in ${theme} mode`, async ({
    page,
  }) => {
    await page.goto(`./#view=card&theme=${theme}`);
    await expect(
      page.locator(".hero .hero-search .ant-input-prefix .anticon"),
    ).toHaveCSS("color", color);
  });
}
for (const width of [1280, 390])
  test(`scroll handoff preserves toolbar height and waits for the full original field at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./#view=card");
    await page.getByTestId("repo-card").first().waitFor();
    const original = page.locator("#searchInput");
    const initial = await original.evaluate(
      (e) => e.getBoundingClientRect().top + scrollY,
    );
    const toolbar = page.locator(".filters");
    const height = await toolbar.evaluate(
      (e) => e.getBoundingClientRect().height,
    );
    await toolbar.evaluate(el => scrollTo({top:el.getBoundingClientRect().top + scrollY + 10,behavior:"instant"}));
    await expect(page.locator(".prs-page")).toHaveClass(/sticky-search-active/);
    expect(
      await toolbar.evaluate((e) => e.getBoundingClientRect().height),
    ).toBeCloseTo(height, 0);
    if (width === 1280) {
      const input = await page.locator(".sticky-search-slot .hero-search").boundingBox();
      const actions = await page.locator(".filter-bar-right").boundingBox();
      const tasks = await page.locator(".filter-bar-left").boundingBox();
      expect(input.x + input.width).toBeLessThan(actions.x);
      expect(Math.abs(input.y + input.height / 2 - actions.y - actions.height / 2)).toBeLessThan(3);
      expect(tasks.y).toBeGreaterThanOrEqual(input.y + input.height);
      expect(tasks.y + tasks.height).toBeLessThan(90);
    }
    await page.evaluate(
      (top) => scrollTo({ top: top - 2, behavior: "instant" }),
      initial,
    );
    await expect(page.locator(".prs-page")).toHaveClass(/sticky-search-active/);
    await page.evaluate(
      (top) => scrollTo({ top: top - 12, behavior: "instant" }),
      initial,
    );
    await expect(page.locator(".prs-page")).not.toHaveClass(
      /sticky-search-active/,
    );
    await expect(original).toBeVisible();
    await expect(page.getByRole("searchbox")).toHaveCount(1);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.keyboard.press("/");
    await expect(original).toBeFocused();
  });

for (const width of [390, 1440]) {
  test(`typing keeps search anchored and suggestions above filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./#view=card");
    await expect(page.locator(".week-entry")).toBeVisible();
    const input = page.locator("#searchInput");
    const before = await input.boundingBox();
    await input.fill("Zotero");
    const options = page.locator(".hero-toolbar [role=option]");
    await expect(options.nth(4)).toBeVisible();
    expect((await input.boundingBox()).y).toBeCloseTo(before.y, 0);
    for (const item of await options.all()) {
      await item.click({ trial: true, timeout: 3000 });
    }
    await options.last().click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
}
