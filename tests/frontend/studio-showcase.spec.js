import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

test("source, category counts and search agree across both gallery views", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("./#section=showcase");
  await expect(page.getByRole("button", {name:"开启自转"})).toBeVisible();
  const source = page.getByRole("group", {name:"案例来源"});
  await source.getByText("实测").click();
  await page.locator(".dome-switch-btn").last().click();
  const cards = page.getByTestId("showcase-card");
  const count = Number(await page.locator(".dome-cat-tab em").first().innerText());
  expect(count).toBeGreaterThan(0);
  await expect(cards).toHaveCount(count);
  await expect(cards.locator(".is-verified")).toHaveCount(count);
  const search = page.getByRole("searchbox", {name:"筛选成果墙"});
  const width = (await search.boundingBox()).width;
  await search.fill("figures4papers");
  await expect(page.locator(".showcase-empty")).toBeVisible();
  await source.getByText("官方").click();
  await expect(cards).toHaveCount(1);
  await expect(cards.locator(".is-official")).toBeVisible();
  await expect(page.locator(".dome-cat-tab em").first()).toHaveText("1");
  expect((await search.boundingBox()).width).toBe(width);
});

for (const [lang, width, colorScheme] of [["zh",390,"light"], ["en",320,"dark"]]) {
  test.describe(`showcase ${lang} ${width}`, () => {
    test.use({hasTouch:true, viewport:{width,height:800}, colorScheme});
    test("grid, zoom, last image and keyboard return", async ({page}) => {
      await page.goto(`./#section=showcase&lang=${lang}`);
      const media = page.locator(".showcase-bento-media-btn").first();
      await expect(media.locator("img")).toHaveCSS("object-fit","contain");
      expect(await page.locator(".showcase-v1-card").evaluateAll(cards =>
        cards.every(c => c.scrollWidth <= c.clientWidth + 1))).toBe(true);
      await media.tap();
      const box = page.getByTestId("cinema-lightbox");
      await expect(box).toBeVisible();
      await expect(box.locator(".gm-btn-primary")).toBeInViewport();
      expect(await box.locator(".gm-topbar").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await box.getByText("220%", {exact:true}).tap();
      expect(await box.locator(".gm-img-wrap").evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      await page.keyboard.press("ArrowLeft");
      const last = box.locator(".gm-film-item").last();
      await expect(last).toHaveAttribute("aria-current","true");
      await expect(last).toBeInViewport();
      await expect(box.getByText("100%",{exact:true})).toHaveAttribute("aria-pressed","true");
      await page.keyboard.press("ArrowRight");
      await expect(box.locator(".gm-film-item").first()).toHaveAttribute("aria-current","true");
      await page.keyboard.press("Escape");
      await expect(box).toBeHidden();
      await expect(media).toBeFocused();
    });
  });
}
