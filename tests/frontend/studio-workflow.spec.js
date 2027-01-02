import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

test("a favorite is shared for tracks sharing a Skill and survives details and reload", async ({ page }) => {
  await page.goto("./#section=workflow");
  const flow = page.getByTestId("workflow-page");
  const tabs = flow.getByRole("tab");
  const save = flow.locator(".workflow-save").nth(1);
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await expect(flow.getByRole("checkbox")).toHaveCount(0);
  await expect(flow.locator(".workflow-progress")).toHaveCount(0);
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("dialog")).toBeHidden();
  await tabs.first().press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await tabs.nth(1).press("ArrowRight");
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await tabs.nth(2).press("Home");
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const action = flow.locator(".workflow-step-cta").nth(1);
  await action.press("Enter");
  await expect(page.getByTestId("detail-position")).toHaveText("2 / 4");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(action).toBeFocused();
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "false");
});

for (const [lang, colorScheme] of [["zh", "light"], ["en", "dark"]]) {
  test.describe(`workflow: ${lang} ${colorScheme}`, () => {
    test.use({ hasTouch: true, colorScheme, reducedMotion: "reduce" });
    test("all tracks fit and taps on save do not open the drawer", async ({ page }) => {
      await page.goto(`./#section=workflow&lang=${lang}`);
      const flow = page.getByTestId("workflow-page");
      const tabs = flow.getByRole("tab");
      await expect(tabs).toHaveCount(4);
      for (const width of [320, 390, 768, 1121, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        for (const tab of await tabs.all()) {
          await tab.tap();
          await expect(tab).toHaveAttribute("aria-selected", "true");
          const cards = flow.locator(".workflow-step-card");
          await expect(cards).toHaveCount(4);
          const layout = await cards.evaluateAll(nodes => ({
            columns: new Set(nodes.map(card => card.offsetLeft)).size,
            overflow: nodes.some(card => card.scrollWidth > card.clientWidth + 1),
            actions: nodes.map(card => card.querySelector(".workflow-actions").getBoundingClientRect().bottom),
          }));
          const columns = width <= 720 ? 1 : width <= 1120 ? 2 : 4;
          expect(layout.columns).toBe(columns);
          expect(layout.overflow).toBe(false);
          for (let i = 1; i < 4; i++) {
            if (i % columns) expect(Math.abs(layout.actions[i] - layout.actions[i - 1])).toBeLessThan(1);
          }
        }
      }
      await page.setViewportSize({ width: 320, height: 800 });
      await flow.locator(".workflow-save").first().tap();
      await expect(flow.locator(".workflow-save").first()).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("dialog")).toBeHidden();
      await flow.locator(".workflow-step-cta").first().tap();
      await expect(page.getByTestId("detail-position")).toHaveText("1 / 4");
    });
  });
}
