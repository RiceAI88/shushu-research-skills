import { test, expect } from "./fixtures.js";
async function paintedArea(svg) {
  return svg.evaluate((element) =>
    Array.from(element.querySelectorAll(".element")).reduce((area, mark) => {
      const box = mark.getBoundingClientRect();
      return (
        area + box.width * box.height * Number(getComputedStyle(mark).opacity)
      );
    }, 0),
  );
}
test("charts animate their entrance and stay still after filtering", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./", { waitUntil: "domcontentloaded" });
  // Capture the first frame in the page, before a busy test runner can miss the entrance.
  await page.evaluate(() => {
    document.addEventListener("animationstart", event => {
      if (event.animationName !== "insight-bar-enter") return;
      window.firstBarScale ??= new DOMMatrix(getComputedStyle(event.target).transform).a;
    });
  });
  await page.getByRole("tab", { name: "数据洞察", exact: true }).click();
  const svg = page.getByTestId("insight-growth").locator(".plot-host svg");
  await expect(svg).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.firstBarScale)).toBeLessThan(0.95);
  await expect(svg).not.toHaveClass(/is-entering/);
  await expect(svg.locator(".element").first()).toHaveCSS("transform", "none");
  const count = page.getByTestId("insight-count");
  const initialCount = await count.innerText();
  await page.getByTestId('more-charts').locator(':scope > summary').click();
  await page.locator('[data-chart-category="write"]').focus();
  await page.locator('[data-chart-category="write"]').press("Enter");
  await expect(count).not.toHaveText(initialCount);
  await expect(svg).not.toHaveClass(/is-entering/);
  const filtered = await paintedArea(svg);
  expect(filtered).toBeGreaterThan(0);
  await page.waitForTimeout(200);
  expect(await paintedArea(svg)).toBe(filtered);
});
test("reduced motion skips chart entrance animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await page.getByRole("tab", { name: "数据洞察", exact: true }).click();
  const svg = page.getByTestId("insight-growth").locator(".plot-host svg");
  await expect(svg).toHaveCount(1);
  await expect.poll(() => paintedArea(svg)).toBeGreaterThan(0);
  const initial = await paintedArea(svg);
  await page.waitForTimeout(300);
  expect(await paintedArea(svg)).toBe(initial);
});
