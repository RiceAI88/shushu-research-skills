import { test, expect } from "./fixtures.js";

// 独立双推广区：自营代充 + 智一刻 AI 脱离结果卡流，成对独立陈列，均带「推广」标
for (const width of [1440, 390]) {
  test(`standalone partner section shows recharge and Zhi1ke outside repo grid at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./#view=card");
    await expect(page.getByTestId("hero-poster-ad")).toHaveCount(0);
    await expect(page.locator(".top-notice-bar")).toHaveCount(0);

    const section = page.getByTestId("sponsor-section");
    await expect(section).toBeVisible();

    const recharge = page.getByTestId("sponsor-card");
    const zhi1ke = page.getByTestId("sponsor-zhi1ke");
    await expect(recharge).toHaveCount(1);
    await expect(zhi1ke).toHaveCount(1);

    for (const card of [recharge, zhi1ke]) {
      await expect(card).toContainText("推广");
      await expect(card).not.toContainText("广告");
      await expect(card).not.toContainText("catfk.com");
      await expect(card).toHaveAttribute("target", "_blank");
      await expect(card).toHaveAttribute("rel", /sponsored.*noopener/);
    }

    await expect(recharge.locator("img")).toBeVisible();
    await expect(recharge.locator("img")).toHaveAttribute("src", /\.svg(?:\?|$)/);
    await expect(recharge.locator("img")).toHaveJSProperty("naturalWidth", 1024);
    await expect(recharge.locator("img")).toHaveJSProperty("naturalHeight", 124);
    await expect(recharge.locator("img")).toHaveAttribute("alt", /Gemini.*GPT|GPT.*Gemini/);
    await expect(recharge).toHaveAttribute("href", "https://catfk.com/shop/1991");

    await expect(zhi1ke).toContainText("智一刻 AI");
    await expect(zhi1ke).toHaveAttribute("href", "https://zhi1ke.com?pic=6PEB");

    // 确认两张推广卡均已独立抽离，榜单卡片网格内完全纯净无混排推广位
    const gridStats = await page.evaluate(() => {
      const grid = document.querySelector(".repository-grid");
      const kids = [...grid.children];
      return {
        total: kids.length,
        repoCards: kids.filter((el) => el.matches('[data-testid="repo-card"]')).length,
        sponsorInsideGrid: grid.querySelectorAll('[data-testid="sponsor-card"], [data-testid="sponsor-zhi1ke"]').length,
        sectionOutsideGrid: document.querySelector('[data-testid="sponsor-section"]')?.closest(".repository-grid") === null,
      };
    });
    expect(gridStats.sponsorInsideGrid).toBe(0);
    expect(gridStats.repoCards).toBe(gridStats.total);
    expect(gridStats.sectionOutsideGrid).toBe(true);

    await page.getByTestId("load-more").click();
    await expect(page.getByTestId("repo-card")).toHaveCount(60);
    await expect(recharge).toHaveCount(1);
    await expect(zhi1ke).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
  });
}

test("table view keeps standalone partner section outside the ranked table", async ({ page }) => {
  await page.goto("./#view=table&lang=en&theme=dark");
  await expect(page.locator(".ant-table-row")).toHaveCount(30);
  const recharge = page.getByTestId("sponsor-card");
  const zhi1ke = page.getByTestId("sponsor-zhi1ke");
  await expect(recharge).toHaveCount(1);
  await expect(zhi1ke).toHaveCount(1);
  await expect(recharge).toContainText("Sponsored");
  await expect(zhi1ke).toContainText("Sponsored");
  await expect(recharge).not.toContainText("Advertisement");
  expect(await recharge.evaluate((e) => e.closest(".ant-table") === null)).toBe(true);
  await expect(recharge).toHaveAttribute("href", "https://catfk.com/shop/1991");
  await expect(zhi1ke).toHaveAttribute("href", "https://zhi1ke.com?pic=6PEB");
});

test("standalone partner section fits a narrow dark English mobile screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("./#view=card&lang=en&theme=dark");
  const section = page.getByTestId("sponsor-section");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
});

test("standalone partner section steps aside during active search", async ({ page }) => {
  await page.goto("./#view=card");
  await page.getByRole("searchbox").first().fill("K-Dense-AI/scientific-agent-skills");
  await expect(page.getByTestId("repo-card")).toHaveCount(1);
  await expect(page.getByTestId("sponsor-section")).toHaveCount(0);
  await expect(page.getByTestId("sponsor-card")).toHaveCount(0);
});
