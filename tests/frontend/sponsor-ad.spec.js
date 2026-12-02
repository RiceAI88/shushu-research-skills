import { test, expect } from "./fixtures.js";

// 原生推广卡：只保留一个自营推广位，插在第 6 张结果卡之后，带「推广」标
for (const width of [1440, 390]) {
  test(`native sponsor card sits at list position 7 with compliant labeling at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./#view=card");
    await expect(page.getByTestId("hero-poster-ad")).toHaveCount(0);
    await expect(page.locator(".top-notice-bar")).toHaveCount(0);
    const ad = page.getByTestId("sponsor-card");
    await expect(ad).toHaveCount(1);
    await expect(ad).toContainText("推广");
    await expect(ad).not.toContainText("广告");
    await expect(ad).not.toContainText("catfk.com");
    await expect(ad).toContainText("专业 AI 订阅正规代充");
    for (const name of ["ChatGPT", "Claude", "Gemini", "Codex"]) {
      await expect(ad).toContainText(name);
    }
    await expect(ad).toHaveAttribute("href", "https://catfk.com/shop/1991");
    await expect(ad).toHaveAttribute("target", "_blank");
    await expect(ad).toHaveAttribute("rel", /sponsored.*noopener/);

    // 位于第 6 张与第 7 张结果卡之间，不在首屏主路径上
    const order = await page.evaluate(() => {
      const grid = document.querySelector(".repository-grid");
      const kids = [...grid.children];
      const adIndex = kids.findIndex((el) => el.matches('[data-testid="sponsor-card"]'));
      return {
        adIndex,
        before: kids.slice(0, adIndex).filter((el) => el.matches('[data-testid="repo-card"]')).length,
      };
    });
    expect(order.before).toBe(6);
    expect(order.adIndex).toBe(6);

    await page.getByTestId("load-more").click();
    await expect(page.getByTestId("repo-card")).toHaveCount(60);
    await expect(ad).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
  });
}

test("table view keeps a single sponsor row outside the ranked table", async ({ page }) => {
  await page.goto("./#view=table&lang=en&theme=dark");
  await expect(page.locator(".ant-table-row")).toHaveCount(30);
  const ad = page.getByTestId("sponsor-card");
  await expect(ad).toHaveCount(1);
  await expect(ad).toContainText("Sponsored");
  await expect(ad).not.toContainText("Advertisement");
  expect(await ad.evaluate((e) => e.closest(".ant-table") === null)).toBe(true);
  await expect(ad).toHaveAttribute("href", "https://catfk.com/shop/1991");
});

test("sponsor card fits a narrow dark English mobile screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("./#view=card&lang=en&theme=dark");
  const ad = page.getByTestId("sponsor-card");
  await ad.scrollIntoViewIfNeeded();
  await expect(ad).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
});

test("sponsor card is hidden when there are fewer than seven results", async ({ page }) => {
  await page.goto("./#view=card");
  await page.getByRole("searchbox").first().fill("K-Dense-AI/scientific-agent-skills");
  await expect(page.getByTestId("repo-card")).toHaveCount(1);
  await expect(page.getByTestId("sponsor-card")).toHaveCount(0);
});
