import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

test("leaderboard filters by task, aligns numeric columns, and shares favorites without opening details", async ({ page }) => {
  await page.goto("./#section=leaderboard");
  const board = page.getByTestId("leaderboard-page");
  const tabs = board.getByRole("tab");
  await expect(tabs).toHaveCount(3);

  // 检查桌面端表头与数据列右边缘垂直对齐
  const rows = board.locator(".leaderboard-row");
  await expect(rows.first()).toBeVisible();
  const aligned = await rows.evaluateAll((nodes) => {
    const starsRight = nodes.slice(0, 5).map((n) => n.querySelector('[data-col="stars"]').getBoundingClientRect().right);
    const secRight = nodes.slice(0, 5).map((n) => n.querySelector('[data-col="secondary"]').getBoundingClientRect().right);
    const maxDiff = (arr) => Math.max(...arr) - Math.min(...arr);
    return { starsDiff: maxDiff(starsRight), secDiff: maxDiff(secRight) };
  });
  expect(aligned.starsDiff).toBeLessThan(1.5);
  expect(aligned.secDiff).toBeLessThan(1.5);

  // 点击任务筛选条，过滤列表且编号仍从 01 开始
  const writeChip = board.getByRole("button", { name: "写论文", exact: true });
  await writeChip.click();
  await expect(writeChip).toHaveAttribute("aria-pressed", "true");
  await expect(rows.first().locator(".leaderboard-rank")).toHaveText("01");

  // 点击收藏按钮不打开详情抽屉，且状态持久化
  const saveBtn = rows.first().locator(".leaderboard-save");
  await expect(saveBtn).toHaveAttribute("aria-pressed", "false");
  await saveBtn.click();
  await expect(saveBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("dialog")).toBeHidden();

  // 键盘 Enter 打开详情，Esc 关闭后焦点返回该行
  await rows.first().focus();
  await rows.first().press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(rows.first()).toBeFocused();

  // 刷新后收藏保留，再取消收藏恢复干净状态
  await page.reload();
  const writeChipAfter = board.getByRole("button", { name: "写论文", exact: true });
  await writeChipAfter.click();
  await expect(board.locator(".leaderboard-save").first()).toHaveAttribute("aria-pressed", "true");
  await board.locator(".leaderboard-save").first().click();
  await expect(board.locator(".leaderboard-save").first()).toHaveAttribute("aria-pressed", "false");
});

for (const [lang, colorScheme] of [["zh", "light"], ["en", "dark"]]) {
  test.describe(`leaderboard: ${lang} ${colorScheme}`, () => {
    test.use({ hasTouch: true, colorScheme, reducedMotion: "reduce" });
    test("fits mobile, tablet and desktop without horizontal overflow", async ({ page }) => {
      await page.goto(`./#section=leaderboard&lang=${lang}`);
      const board = page.getByTestId("leaderboard-page");
      for (const width of [320, 390, 768, 1120, 1440]) {
        await page.setViewportSize({ width, height: 850 });
        for (const tab of await board.getByRole("tab").all()) {
          await tab.tap();
          await expect(tab).toHaveAttribute("aria-selected", "true");
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 1,
          );
          expect(overflow).toBe(false);
        }
      }
    });
  });
}
