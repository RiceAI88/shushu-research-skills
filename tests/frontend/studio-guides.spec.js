import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

test("guides support category keyboard navigation, article TOC highlight, and fullscreen lightbox focus return", async ({ page }) => {
  await page.goto("./#section=guides");
  const mod = page.getByTestId("agent-guides-module");
  const tabs = mod.getByRole("tab");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");

  // 键盘方向键切换分类 Tab
  await tabs.first().focus();
  await tabs.first().press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await tabs.nth(1).press("Home");
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");

  // 打开 Gemini 权益拆解文章，核验干净 URL、阅读进度条、TOC 活跃高亮与全屏 Lightbox 焦点返回
  await mod.locator('[data-guide-card="gemini-pro-ultra-maximize-guide"]').click();
  await expect(page).toHaveURL(/\/guides\/gemini-pro-ultra-maximize-guide\/$/);
  await expect(mod.locator(".guides-read-progress")).toBeAttached();
  await expect(mod.locator(".agent-toc-links a.is-active")).toHaveCount(1);

  // 点击第一张配图放大，确认挂在 body 全屏居中，Esc 关闭后焦点回到触发按钮
  const zoomBtn = mod.locator(".agent-figure-zoom-btn").first();
  await zoomBtn.scrollIntoViewIfNeeded();
  await zoomBtn.click();
  const lightbox = page.getByTestId("guide-lightbox");
  await expect(lightbox).toBeVisible();
  const box = await lightbox.evaluate((el) => ({
    parent: el.parentElement?.tagName,
    width: el.getBoundingClientRect().width,
    viewportW: window.innerWidth,
  }));
  expect(box.parent).toBe("BODY");
  expect(Math.abs(box.width - box.viewportW)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await expect(lightbox).toBeHidden();
  await expect(zoomBtn).toBeFocused();
});

for (const [lang, colorScheme] of [["zh", "light"], ["en", "dark"]]) {
  test.describe(`guides: ${lang} ${colorScheme}`, () => {
    test.use({ hasTouch: true, colorScheme, reducedMotion: "reduce" });
    test("index and long article with tables and images fit 320px to 1440px without overflow", async ({ page }) => {
      await page.goto(`./#section=guides&lang=${lang}`);
      const mod = page.getByTestId("agent-guides-module");
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        await expect(mod).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow).toBe(false);
      }
      await mod.locator('[data-guide-card="gemini-pro-ultra-maximize-guide"]').tap();
      await expect(mod.locator("#agent-article-title")).toBeVisible();
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow).toBe(false);
      }
      await page.setViewportSize({ width: 390, height: 850 });
      await expect(page.getByTestId("agent-mobile-toc")).toBeVisible();
    });
  });
}
