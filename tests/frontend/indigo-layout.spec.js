import { test, expect, cssRgb } from "./fixtures.js";
import { THEME_TOKENS } from "../../src/tokens.js";
import { readFileSync } from "node:fs";
const data = JSON.parse(
  readFileSync(new URL("../../data/rankings.json", import.meta.url), "utf8"),
);
async function fixtureCard(page) {
  const fixture = {
    ...data.items[0],
    repo: "example/paper-skill",
    url: "https://github.com/example/paper-skill",
    description: "Original research skill description.",
    repository_kind: "skill",
    skills_count: 17,
    skills_count_complete: true,
    agents: ["claude-code", "codex", "cursor", "gemini"],
  };
  await page.route("**/data/rankings.js*", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.ACADEMIC_SKILLS_RANKINGS=${JSON.stringify({ metadata: data.metadata, items: [fixture] })};`,
    }),
  );
}

test("neutral palette, centered search, weekly spotlight and cards follow the five-layer structure", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1160 });
  await page.goto("./#related=1");
  await expect(page.getByTestId("repo-card")).toHaveCount(
    Math.min(30, data.items.length),
  );
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    cssRgb(THEME_TOKENS.light.bgLayout),
  );
  await expect(page.locator(".top-notice-bar")).toHaveCount(0);
  await expect(page.getByTestId("hero-live-pill")).toBeVisible();
  const title = await page.locator("h1").boundingBox();
  const search = await page.locator("#searchInput").boundingBox();
  expect(search.y).toBeGreaterThan(title.y + title.height);
  await expect(page.locator(".week-entry")).toBeVisible();
  const sponsor = await page.getByTestId("sponsor-section").boundingBox();
  const disciplines = await page.getByTestId("discipline-selector").boundingBox();
  const filters = await page.locator(".filters").boundingBox();
  const first = await page.getByTestId("repo-card").first().boundingBox();
  expect(filters.y).toBeGreaterThan(search.y + search.height);
  expect(sponsor.y).toBeGreaterThan(first.y + first.height);
  await expect(page.getByTestId("discipline-selector")).toHaveCSS(
    "border-top-width",
    "0px",
  );
  await expect(page.locator(".filters")).toHaveCSS("border-top-width", "0px");
  expect(
    Math.abs(disciplines.y + disciplines.height / 2 - (filters.y + filters.height / 2)),
  ).toBeLessThan(1);
  expect(first.y).toBeGreaterThan(filters.y + filters.height);
  expect(first.y).toBeLessThan(filters.y + filters.height + 60);
  await expect(page.locator(".task-selection-indicator")).toHaveCSS(
    "background-color",
    cssRgb(THEME_TOKENS.light.variables.selected),
  );
  await expect(page.locator(".task-selection-indicator")).toHaveCSS(
    "border-radius",
    "999px",
  );
  await expect(page.locator(".task-list [aria-pressed=true]")).toHaveCSS(
    "border-top-width",
    "0px",
  );
});

test("cards separate owner and project and put compact metadata on one aligned footer", async ({
  page,
}) => {
  await fixtureCard(page);
  await page.goto("./#related=1&view=card");
  const card = page.getByTestId("repo-card").first();
  await expect(card.locator(".repository-owner")).toHaveText("example");
  await expect(card.locator(".repo-title")).toHaveText("paper-skill");
  // 头像锚点（测试中头像请求被拦截，回退为首字母）+ 底栏更新时间
  await expect(card.locator(".repo-avatar")).toHaveText("E");
  await expect(card.getByTestId("card-updated")).toContainText("更新");
  await expect(card.locator(".card-info-footer")).toHaveCount(0);
  await card.hover();
  await expect(card.locator("[data-compare]")).toBeVisible();
  await card.locator("[data-compare]").click();
  await expect(page.getByTestId("compare-tray")).toBeVisible();
  await expect(card.locator("[data-compare]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("filtered results without editorial picks do not offer an empty beginner path", async ({
  page,
}) => {
  await fixtureCard(page);
  await page.goto("./#related=1&view=card");
  await expect(page.getByTestId("repo-card")).toHaveCount(1);
  await expect(page.getByTestId("editorial-picks")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "新手路径", exact: true }),
  ).toHaveCount(0);
});

test("weekly spotlight opens quick-start drawer, copies client prompt and steps aside during search", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("./");
  const spotlight = page.getByTestId("featured-spotlight");
  await expect(spotlight).toBeHidden();
  await page.locator(".week-entry").click();
  await expect(spotlight).toBeVisible();
  await expect(spotlight).not.toContainText("nature-skills");
  await expect(page.getByTestId("ambient-particles")).toBeVisible();
  // 卡片同时展示中文一句话定位与项目自带的原版简介
  const firstCard = page.getByTestId("repo-card").first();
  await expect(firstCard.getByTestId("card-cn-summary")).toBeVisible();
  await expect(firstCard.locator(".description-clamp")).toBeVisible();
  // 切换下方任务滑块时，重新打开看点后精选内容不变
  const beforeText = await spotlight.innerText();
  await page.keyboard.press("Escape");
  await page.locator('[data-task="find"]').click();
  await page.locator(".week-entry").click();
  await expect(spotlight).toBeVisible();
  expect(await spotlight.innerText()).toBe(beforeText);
  await spotlight.getByTestId("featured-copy").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("https://github.com/");
  await spotlight.getByTestId("featured-open").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("searchbox").fill("Zotero");
  await expect(spotlight).toHaveCount(0);
});

test("phone advisor clears the content and dark copy actions are readable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("./#view=card&theme=dark");
  const dock = page.locator(".shushu-mascot-dock");
  const header = await page.locator(".site-nav").boundingBox();
  const advisor = await dock.boundingBox();
  // 手机端鼠鼠位于右下角紧凑悬浮球，不压住顶栏三横杠菜单按钮且不溢出屏幕右侧
  expect(advisor.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(advisor.x + advisor.width).toBeLessThanOrEqual(390);
  const first = page.getByTestId("repo-card").first();
  expect((await first.boundingBox()).y).toBeLessThan(900);
  await first.evaluate(el => el.scrollIntoView({block: "center", behavior: "instant"}));
  await first.locator(".repo-title").click();
  const copy = page.locator(".usage-copy-prompt-btn").first();
  await expect(copy).toHaveCSS("color", cssRgb(THEME_TOKENS.dark.primary));
});

test("narrow English toolbar keeps discipline and sort buttons separate", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 880 });
  await page.goto("./#view=card&lang=en");
  const discipline = await page.getByTestId("discipline-trigger").boundingBox();
  const sort = await page.getByTestId("sort-dropdown-trigger").boundingBox();
  expect(discipline.x + discipline.width).toBeLessThan(sort.x);
});

test("homepage heading stays visible on return with recent or saved projects", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#view=card&lang=zh");
  const heading = page.getByRole("heading", { level: 1, name: /科研\s*Skill\s*导航站/ });
  const repo = data.items.find(item => item.repository_kind === "skill").repo;
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 840 });
    for (const key of [null, "ars-recent", "ars-favorites"]) {
      await page.evaluate(({ key, repo }) => {
        localStorage.removeItem("ars-recent");
        localStorage.removeItem("ars-favorites");
        if (key) localStorage.setItem(key, JSON.stringify([repo]));
      }, { key, repo });
      await page.reload();
      await expect(heading).toBeInViewport();
      expect(await heading.evaluate(el => getComputedStyle(el).clip)).toBe("auto");
      expect((await heading.boundingBox()).height).toBeGreaterThan(24);
    }
  }
});
