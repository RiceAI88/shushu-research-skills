import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

for (const [lang, colorScheme] of [
  ["zh", "light"],
  ["en", "dark"],
]) {
  test(`featured previews fit their cards and keep actions separate: ${lang} ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto(`./#lang=${lang}`);
    const cards = page.getByTestId("discover-skill-card");
    await expect(cards).toHaveCount(12);
    const hints = cards.locator(".discover-prompt-peek-text");
    await expect(hints).toHaveCount(12);
    expect(new Set(await hints.allTextContents()).size).toBe(12);
    await expect(hints.locator("b")).toHaveCount(0);
    const cta = cards.first().locator(".discover-prompt-peek-cta");
    await expect(cta).toHaveText(lang === "zh" ? "查看详情 ↗" : "View details ↗");
    await expect(cta).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(cta).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    for (const width of [1440, 1080, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 920 });
      const errors = await cards.evaluateAll((nodes) => {
        const rows = new Map();
        const problems = [];
        nodes.forEach((card, index) => {
          const footer = card.querySelector(".discover-card-foot");
          const preview = card.querySelector(".discover-spec-wrap");
          const bar = preview.querySelector(".discover-prompt-peek");
          if (bar.scrollWidth > bar.clientWidth + 1 || bar.offsetHeight > preview.offsetHeight - 10)
            problems.push([index, "hover overflow"]);
          const offsets = [preview.offsetTop, footer.offsetTop];
          const row = rows.get(card.offsetTop);
          if (row && offsets.some((n, i) => Math.abs(n - row[i]) > 1))
            problems.push([index, "row alignment"]);
          rows.set(card.offsetTop, offsets);
          if (
            footer.getBoundingClientRect().bottom >
            preview.getBoundingClientRect().top
          )
            problems.push([index, "overlap"]);
          if (getComputedStyle(card).borderWidth !== "0px")
            problems.push([index, "unexpected border"]);
          if (card.scrollWidth > card.clientWidth + 1)
            problems.push([index, "horizontal overflow"]);
        });
        return problems;
      });
      expect(errors, String(width)).toEqual([]);
    }
    const first = cards.first();
    const save = first.locator(".discover-save-btn");
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".studio-detail")).toBeHidden();
    await first.hover();
    await expect(first.locator(".discover-prompt-peek")).toHaveCSS("opacity", "1");
    const box = await cta.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator(".drawer-repo-name")).toContainText(
      "academic-research-skills",
    );
  });
}
