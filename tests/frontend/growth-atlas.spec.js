import { test, expect, cssRgb } from "./fixtures.js";
import { THEME_TOKENS } from "../../src/tokens.js";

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
  await page.getByRole("tab", { name: "数据洞察" }).click();
  await expect(page.getByRole("tab", { name: "数据洞察" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator(".atlas-art")).toHaveCount(0);
  await expect(page.getByTestId("ambient-particles")).toBeVisible();
});

test("the full-screen particle layer stays painted after a reduced-motion resize", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const particles = page.getByTestId("ambient-particles");
  await expect(page.getByTestId("growth-surface")).toBeVisible();
  await expect(particles).toHaveCSS("position", "fixed");
  await expect(particles).toHaveCSS("pointer-events", "none");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      particles.evaluate((canvas) => {
        const { width, height } = canvas;
        const scale = Math.min(window.devicePixelRatio, 2);
        if (
          width !== Math.round(innerWidth * scale) ||
          height !== Math.round(innerHeight * scale)
        ) {
          return false;
        }
        return canvas.getContext("2d").getImageData(0, 0, width, height).data.some(Boolean);
      }),
    )
    .toBe(true);
});

test("narrow screens show both projected peaks and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 860 });
  await page.goto("./");
  await expect(page.locator(".atlas-play")).toHaveCount(0);
  for (const index of [0, 1]) {
    const mode = page.locator(".atlas-mode").nth(index);
    await mode.click();
    await expect(page.locator(".atlas-figure")).toHaveText("FIG. 0" + (index + 1));
    await expect(mode).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".atlas-marker > div")).toBeInViewport({ ratio: 0.99 });
  }
  await page.locator(".week-entry").click();
  await page.getByRole("tab", { name: "本周上升榜" }).click();
  await expect(page.locator(".week-track")).toHaveCSS("transition-duration", "0s");
  await expect(page.getByRole("tabpanel", { name: "本周上升榜" })).toBeInViewport({ ratio: 0.98 });
  await expect(page.locator(".atlas-marker > div")).toBeInViewport({ ratio: 0.99 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("rounded panels draw a single half-pixel outline without shadows", async ({ page }) => {
  await page.goto("./");
  await page.locator(".week-entry").click();
  for (const selector of [
    ".hero-search .ant-input-affix-wrapper",
    ".week-head .project-icon",
    ".repository-card",
  ]) {
    if (selector === ".week-head .project-icon" && (await page.locator(selector).count()) === 0) {
      continue;
    }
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

test("tablet navigation keeps utilities together and aligns discovery content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const lang of ["zh", "en"]) {
    await page.goto(`./#lang=${lang}`);
    await expect(page.locator(".week-entry")).toBeVisible();
    for (const width of [768, 900, 901, 1024]) {
      await page.setViewportSize({ width, height: 940 });
      const nav = page.locator(".site-nav");
      const centers = await nav.locator(".nav-utility-group > *").evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          return box.y + box.height / 2;
        }),
      );
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(2);
      expect((await nav.boundingBox()).height).toBeLessThanOrEqual(84);
      const search = await page.locator(".hero-toolbar").boundingBox();
      for (const selector of ["h1", ".hero-live-pill"]) {
        expect((await page.locator(selector).boundingBox()).x).toBeCloseTo(search.x, 0);
      }
    }
  }
});

test("ranking and insights share the compact search outline and shortcut", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
  await page.goto("./");
  const field = page.locator(".hero-toolbar .ant-input-affix-wrapper");
  for (const section of ["ranking", "insights"]) {
    if (section === "insights") await page.locator("#tab-insights").click();
    await expect(field).toHaveCSS("height", "44px");
    await expect(field).toHaveCSS("border-radius", "10px");
    await expect(field).toHaveCSS("box-shadow", "none");
    await expect(page.locator(".hero-toolbar kbd")).toHaveCount(0);
    await page.keyboard.press("/");
    await expect(page.locator("#searchInput")).toBeFocused();
    await expect.poll(() => field.evaluate((el) => {
      const line = getComputedStyle(el, "::after");
      return [line.borderTopColor, line.transitionDuration];
    })).toEqual([cssRgb(THEME_TOKENS.light.primary), "0.18s"]);
    await page.keyboard.press("Escape");
  }
});

test("weekly tabs slide both ways and update the graph without moving sponsors", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  await page.locator(".week-entry").click();
  const tabs = page.locator(".week-tabs").getByRole("tab");
  const panel = page.locator(".week-track");
  const sponsor = page.getByTestId("sponsor-section");
  await expect(sponsor).toBeVisible();
  const y = (await sponsor.boundingBox()).y;
  const position = () =>
    panel.evaluate((el) => -new DOMMatrix(getComputedStyle(el).transform).m41 / el.clientWidth);
  await panel.evaluate((el) => {
    window.weekSlides = [];
    el.addEventListener("transitionrun", (event) => {
      if (event.target === el && event.propertyName === "transform")
        window.weekSlides.push(event.propertyName);
    });
  });
  await tabs.first().press("ArrowRight");
  await expect(tabs.last()).toBeFocused();
  await expect.poll(position).toBeCloseTo(1, 2);
  await expect(page.locator("#week-pane-0")).toHaveAttribute("inert", "");
  expect((await sponsor.boundingBox()).y).toBeCloseTo(y, 1);
  const entries = page.locator(".week-list button");
  await expect(entries).toHaveCount(6);
  await entries.nth(1).hover();
  await expect(page.locator(".atlas-marker")).toContainText(
    await entries.nth(1).locator("strong").innerText(),
  );
  await expect(page.locator(".atlas-summary")).toContainText("7 天");
  await tabs.last().press("ArrowLeft");
  await expect.poll(position).toBeCloseTo(0, 2);
  await expect(page.locator("#week-pane-1")).toHaveAttribute("inert", "");
  expect(await page.evaluate(() => window.weekSlides.length)).toBe(2);
  expect((await sponsor.boundingBox()).y).toBeCloseTo(y, 1);
});
