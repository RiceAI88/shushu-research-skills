import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

for (const [lang, colorScheme] of [
  ["zh", "light"],
  ["en", "dark"],
]) {
  test(`detail keeps compact controls and visible selection: ${lang} ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto(
      `./#lang=${lang}&repo=wanshuiyin%2FAuto-claude-code-research-in-sleep`,
    );
    const drawer = page.locator(".studio-detail");
    await expect(drawer.locator(".studio-step-title").first()).toHaveCSS(
      "font-weight",
      "600",
    );
    const tabs = drawer.locator(".install-method-tabs");
    await expect(drawer.locator(".case-choice")).toHaveCount(0);
    await expect(drawer.locator(".usage-prompt-kind")).toContainText("→");
    await expect(drawer.locator("[data-copy-prompt]")).toBeVisible();
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const controls = drawer.locator(
        ".install-method-tab, .install-client-choice, .client-install-copy-btn",
      );
      expect(await controls.count()).toBeGreaterThanOrEqual(4);
      for (const control of await controls.all()) {
        await expect(control).toHaveCSS("height", "28px");
        await expect(control).toHaveCSS("font-size", "12px");
      }
      await expect(tabs.locator("button").first()).toHaveCSS(
        "padding-left",
        "14px",
      );
      await expect(drawer.locator(".install-client-choice")).toHaveCSS(
        "width",
        "120px",
      );
      expect(
        await drawer
          .locator(".ant-drawer-body")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
    }
    const picker = drawer.locator(".install-client-choice");
    await picker.hover();
    await expect(picker).toHaveCSS("box-shadow", "none");
    await picker.click();
    await expect(picker).toHaveCSS("box-shadow", / 2px$/);
    await page.keyboard.press("Escape");
    await page.getByTestId("install-tab-cli").click();
    const terminalCopy = drawer.locator(
      ".install-command-block .ant-btn-primary",
    );
    await expect(terminalCopy).toHaveCSS("height", "28px");
    await expect(terminalCopy).toHaveCSS("font-size", "12px");
    await expect(terminalCopy).toHaveCSS("padding-left", "10px");
    await expect(page.getByTestId("install-tab-cli")).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    // 全站减少动态策略允许 0.01ms 的过渡，以保留 transitionend。
    const duration = await tabs
      .locator("i")
      .evaluate((el) =>
        Math.max(
          ...getComputedStyle(el).transitionDuration.split(",").map(parseFloat),
        ),
      );
    expect(duration).toBeLessThanOrEqual(0.00001);
    await expect
      .poll(() =>
        tabs.evaluate((el) => {
          const thumb = el.querySelector("i").getBoundingClientRect();
          const button = el
            .querySelector("[aria-selected=true]")
            .getBoundingClientRect();
          return Math.abs(
            thumb.left + thumb.width / 2 - button.left - button.width / 2,
          );
        }),
      )
      .toBeLessThan(1.5);
  });
}
