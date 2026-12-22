import { test, expect, openScope, openMobileNavIfNeeded } from "./fixtures.js";

test("desktop section headings and actions share a compact aligned row", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const bar = page.locator(".filters.single-filter-bar");
  await expect(bar).toBeVisible();
  const offset = await bar.evaluate((el) => {
    const left = el.querySelector(".filter-bar-left").getBoundingClientRect();
    const right = el.querySelector(".filter-bar-right").getBoundingClientRect();
    return Math.abs(left.y + left.height / 2 - right.y - right.height / 2);
  });
  expect(offset).toBeLessThan(1);
  await page.getByRole("tab", { name: "数据洞察", exact: true }).click();
  const insights = page.getByTestId("insights");
  await expect(insights).toBeVisible();
  await expect(insights.locator(".insights-heading .scope-control")).toBeVisible();
  const geometry = await insights.locator(".insights-heading").evaluate((el) => {
    const rects = [el.querySelector("p"), el.querySelector(".scope-control")].map((node) => node.getBoundingClientRect());
    const centers = rects.map((r) => r.y + r.height / 2);
    return { spread: Math.max(...centers) - Math.min(...centers), height: el.getBoundingClientRect().height };
  });
  expect(geometry.spread).toBeLessThan(1);
  expect(geometry.height).toBeLessThan(60);
});

test("section controls fit a narrow screen and retain scope switching", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await openMobileNavIfNeeded(page);
  await page.getByRole("tab", { name: "数据洞察", exact: true }).click();
  await expect(page.getByTestId("insights")).toBeVisible();
  await openScope(page);
  const toggle = page.getByTestId("insights").getByRole("switch",{name:"含科研相关项目",exact:true});
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
