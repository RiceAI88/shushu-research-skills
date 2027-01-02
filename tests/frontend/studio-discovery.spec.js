import { test, expect } from "./fixtures.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");

test("mobile discovery keeps search clear, uses two task rows and defers guide covers", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await expect(page.getByTestId("discover-search-submit")).toBeInViewport();
  await expect(page.locator(".studio-orbits")).toBeHidden();
  const cards = page.locator(".discover-task-tile");
  await expect(cards).toHaveCount(8);
  const rows = await cards.evaluateAll(nodes => new Set(nodes.map(el => el.offsetTop)).size);
  expect(rows).toBe(2);
  await expect(page.getByTestId("discover-skill-card").first()).toBeInViewport();
  const bytes = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(entry => /\/assets\/.*\.js$/.test(entry.name))
    .reduce((sum, entry) => sum + entry.encodedBodySize, 0));
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(295000);
  await expect(page.locator(".discover-guide-thumb img")).toHaveCount(0);
  await page.locator(".discover-guides-grid").scrollIntoViewIfNeeded();
  await expect(page.locator(".discover-guide-thumb img").first()).toBeVisible();
});

for (const lang of ["zh", "en"]) {
  test(`task labels and suggestions fit narrow screens: ${lang}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: lang === "zh" ? "light" : "dark", reducedMotion: "reduce" });
    await page.goto(`./#lang=${lang}`);
    const tiles = page.locator(".discover-task-tile");
    await expect(tiles).toHaveCount(8);
    const input = page.getByTestId("discover-search-input");
    await input.fill("paper");
    await expect(page.getByRole("option").first().locator(".suggest-source")).toBeVisible();
    for (const width of [320, 390, 768, 1025, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      const clipped = await tiles.evaluateAll(nodes => nodes.filter(tile => {
        const label = tile.querySelector(".discover-task-label");
        const rect = label.getBoundingClientRect();
        const box = tile.getBoundingClientRect();
        return rect.left < box.left || rect.right > box.right || label.scrollWidth > label.clientWidth + 1;
      }).map(tile => tile.innerText));
      expect(clipped, String(width)).toEqual([]);
      await expect(page.locator(".discover-search-box")).toHaveCSS("height", "48px");
      expect(await page.getByRole("listbox").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
  });
}

test("search, return to discovery and compare setup requirements", async ({ page }) => {
  await page.goto("./");
  const input = page.getByTestId("discover-search-input");
  await input.fill("把多篇 PDF 整理成文献对比表");
  await input.press("Enter");
  await expect(page.locator(".repo-title").first()).toHaveText("academic-research-skills");
  await page.goBack();
  const card = page.getByTestId("discover-skill-card").first();
  await expect(card).toContainText("academic-research-skills");
  await card.locator(".discover-title-action").click();
  await expect(page.getByTestId("setup-thresholds")).toContainText("需本地 Python 环境");
});

test("remember an explicitly chosen supported client without filtering the catalog", async ({ page }) => {
  await page.goto("./");
  const figures = page.getByTestId("discover-skill-card").filter({ hasText: "figures4papers" });
  await figures.click();
  const client = page.getByRole("combobox", { name: "常用客户端" });
  await client.click();
  await page.getByRole("option", { name: "Codex", exact: true }).click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(page.getByTestId("client-auto-install")).toContainText("Codex");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await figures.click();
  await client.click();
  await expect(page.getByRole("option", { name: "Codex", exact: true })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByTestId("install-tab-cli").click();
  await expect(client).toBeHidden();
  expect(page.url()).not.toContain("agent=");
});

test("discovery hover keeps card title, footer and metrics completely steady", async ({ page }) => {
  await page.goto("./");
  const card = page.getByTestId("discover-skill-card").first();
  await card.scrollIntoViewIfNeeded();
  await card.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  const title = card.locator("h3");
  const footer = card.locator(".discover-card-foot");
  const metrics = card.locator(".discover-card-metrics");
  const before = [await title.boundingBox(), await footer.boundingBox(), await metrics.boundingBox()];
  await card.hover();
  await card.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  expect([await title.boundingBox(), await footer.boundingBox(), await metrics.boundingBox()]).toEqual(before);
});

for (const theme of ["light", "dark"]) {
  test(`installation controls fit mobile and omit inline recharge ad (${theme})`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("ars-theme", value), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");
    await page.getByTestId("discover-skill-card").filter({ hasText: "figures4papers" }).click();
    const toolbar = page.locator(".install-method-toolbar");
    await expect(toolbar).toBeVisible();
    expect(await toolbar.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(page.getByTestId("drawer-recharge-tip")).toHaveCount(0);
    const btn = page.getByTestId("copy-client-install");
    await btn.hover();
    await btn.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const contrast = await btn.evaluate(el => {
      const style = getComputedStyle(el);
      const canvas = document.createElement("canvas").getContext("2d");
      function luminance(color) {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(canvas.getImageData(0, 0, 1, 1).data, c => {
          const v = c / 255;
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      const ink = luminance(style.color), bg = luminance(style.backgroundColor);
      return (Math.max(ink, bg) + 0.05) / (Math.min(ink, bg) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(3.5);
  });
}

test("discovery shows live suggestions, handles IME, Escape and keyboard selection", async ({ page }) => {
  await page.goto("./");
  const input = page.getByTestId("discover-search-input");
  await input.focus();
  const list = page.getByRole("listbox", { name: "搜索建议" });
  await input.dispatchEvent("compositionstart");
  await input.fill("文献综诉");
  await expect(list).toBeHidden();
  await input.dispatchEvent("compositionend");
  await expect(list).toBeVisible();
  await expect(list.getByRole("option").first()).toContainText("academic-research-skills");
  await input.press("Escape");
  await expect(list).toBeHidden();
  await expect(input).toHaveValue("文献综诉");
  await input.fill("xyznomatch987654321");
  await expect(page.locator(".search-empty")).toBeVisible();
  await input.fill("figurs4papers");
  await expect(list.getByRole("option").first()).toContainText("figures4papers");
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", "search-option-0");
  await input.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("figures4papers");
  await expect(list).toBeHidden();
});

test("discovery and full results agree without a heavy focus ring", async ({ page }) => {
  await page.goto("./");
  const box = page.locator(".discover-search-box");
  const input = page.getByTestId("discover-search-input");
  await box.hover();
  await expect(input).not.toBeFocused();
  await expect(box).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  const checkRing = async el => {
    await expect.poll(() => el.evaluate(node => {
      const shadow = getComputedStyle(node).boxShadow;
      return shadow.includes("6px 1px") && [null, "::after"].every(pseudo => {
        const style = getComputedStyle(node, pseudo);
        return style.borderTopWidth === "0px" || style.borderTopColor === "rgba(0, 0, 0, 0)";
      });
    })).toBe(true);
  };
  await checkRing(box);
  await input.fill("zotreo");
  const first = page.getByRole("option").first();
  await expect(first).toContainText(/zotero/i);
  await checkRing(box);
  const repo = await first.getAttribute("data-suggestion-repo");
  const all = page.getByRole("button", { name: /查看全部 .*条结果/ });
  const count = (await all.innerText()).match(/\d+/)[0];
  await all.click();
  await expect(page.locator(".repo-title").first()).toHaveText(repo.split("/")[1]);
  await expect(page.locator(".catalog-compact-stats")).toContainText(count);
  const catalog = page.locator(".catalog-compact-search .search-field");
  await catalog.hover();
  await checkRing(catalog);
  await catalog.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await checkRing(catalog);
  await catalog.locator("input").blur();
  await page.evaluate(() => window.scrollTo(0, 620));
  const sticky = page.locator(".sticky-search-slot .search-field");
  await sticky.hover();
  await checkRing(sticky);
  await sticky.click();
  await checkRing(sticky);

});

test.describe("touch search", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("the discovery list floats above tasks and opens details by tap", async ({ page }) => {
    await page.goto("./");
    const input = page.getByTestId("discover-search-input");
    await input.fill("figures4");
    const first = page.getByRole("option").first();
    await expect(first).toBeInViewport();
    await first.tap();
    await expect(page.getByRole("dialog")).toContainText("figures4papers");
  });
});

test("single suggestion stays scoped; back restores draft; the full catalog clears restrictions", async ({page}) => {
  // 该用例包含多次整页跳转、抽屉开关与 687 条全量目录渲染，放宽 CI 双核 Runner 默认 30s 超时
  test.setTimeout(60000);
  await page.goto("./");
  const input = page.getByTestId("discover-search-input");
  await input.fill("figures4papers");
  await expect(page.locator(".search-suggestion-hint")).toContainText("1 条结果");
  await page.getByRole("option").first().click();
  await expect(page.getByTestId("detail-position")).toHaveText("1 / 1");
  await expect(page.getByTestId("detail-next")).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await input.fill("帮我写文献综述");
  await input.press("Enter");
  await expect(page.locator(".repo-title").first()).toBeVisible();
  await page.evaluate(() => window.history.back());
  await expect(input).toHaveValue("帮我写文献综述");
  await expect(page).not.toHaveURL(/section=ranking/);
  await page.goto("./#section=ranking&active=1&recent=1&web=1");
  await page.locator(".catalog-back-pill").click();
  await page.getByTestId("discover-view-all").click();
  await expect(page.locator(".catalog-compact-stats")).toContainText("共");
  await expect(page).not.toHaveURL(/(active|recent|web)=1/);
});

test("workflow and leaderboard persist, keyboard navigation follows each source", async ({page}) => {
  await page.goto("./");
  await page.getByTestId("discover-search-input").fill("医学文献");
  await page.getByRole("button", {name:/工作流 · 医学/}).click();
  await page.reload();
  await expect(page.locator(".workflow-tab-strip [aria-selected=true]")).toContainText("医学");
  await page.locator(".workflow-step-cta").first().click();
  await expect(page.getByTestId("detail-position")).toHaveText("1 / 4");
  await page.getByTestId("detail-next").click();
  await expect(page.getByTestId("detail-position")).toHaveText("2 / 4");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByTestId("tab-leaderboard").click();
  await page.locator(".workflow-tab-strip [role=tab]").first().press("End");
  await expect(page).toHaveURL(/board=newest/);
  await page.reload();
  await expect(page.locator(".workflow-tab-strip [aria-selected=true]")).toContainText("最新收录");
  await page.locator(".leaderboard-row").first().press("Enter");
  await expect(page.getByTestId("detail-position")).toHaveText("1 / 15");
  await page.keyboard.press("Escape");
  await expect(page.locator(".leaderboard-row").first()).toBeFocused();
});

test("guides rank the requested setup tutorial above casual mentions", async ({page}) => {
  await page.goto("./#section=guides");
  for (const q of ["怎么安装 Codex", "Codex 安装", "安装 Codex"]) {
    await page.getByTestId("guides-search-input").fill(q);
    await expect(page.locator(".guides-blog-card").first()).toContainText(/Codex.*安装/);
  }
});

test("a short visual viewport keeps correction and submit visible", async ({page}) => {
  await page.setViewportSize({width:390,height:490});
  await page.goto("./");
  const input = page.getByTestId("discover-search-input");
  await input.fill("zotreo");
  await expect(page.locator(".corrected")).toContainText(/zotero/i);
  await expect(page.locator(".search-suggestion-hint [type=submit]")).toBeInViewport({ratio:1});
  await input.fill("unmatched-keyword-984767");
  await expect(page.locator(".search-empty")).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded","false");
});

test("English tablet header and client preference leave the full grid accessible",async ({page})=>{
  await page.setViewportSize({width:768,height:900});
  await page.addInitScript(()=>localStorage.setItem("prs-install-client","codex"));
  await page.goto("./#lang=en");
  const button=page.getByRole("button",{name:/Codex first/});
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed","true");
  await expect(page.getByTestId("discover-skill-card")).toHaveCount(12);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(768);
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed","false");
});

test("manual copy and optional feedback work without running installation",async ({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"clipboard",{value:{writeText:async()=>{throw Error("Denied")}}});
    document.execCommand=()=>false;
  });
  await page.goto("./");
  await page.getByTestId("discover-skill-card").filter({hasText:"figures4papers"}).click();
  await page.getByTestId("copy-client-install").click();
  await expect(page.getByLabel("手动复制",{exact:true})).toHaveValue(/figures4papers/);
  await page.getByText("复制后如何验证安装？").click();
  await expect(page.getByText(/预期检查点/)).toBeVisible();
  await page.getByRole("button",{name:"安装失败",exact:true}).click();
  await expect(page.getByText("谢谢反馈",{exact:true})).toBeVisible();
});

test("failed subskill chunk leaves the catalog usable and offers recovery",async ({page})=>{
  await page.route("**/assets/subskills-catalog-*.js",r=>r.abort());
  await page.goto("./");
  const input=page.getByTestId("discover-search-input");
  await input.fill("figures4papers");
  await expect(page.getByText(/重试加载子技能/)).toBeVisible();
  await expect(page.getByRole("option").first()).toContainText("figures4papers");
});

for (const [repo, file, label] of [
  ["academic-research-skills", "matrix.md", "文献对照表"],
  ["codex-ppt-skill", "report.pptx", "组会 PPT"],
]) {
  test(`real output and inputs: ${repo}`, async ({ page }) => {
    if (file === "report.pptx") await page.setViewportSize({width: 390, height: 844});
    await page.goto("./");
    await expect(page.locator(".case-thumb")).toHaveCount(12);
    const card = page.getByTestId("discover-skill-card").filter({hasText: repo}).first();
    await card.locator(".discover-title-action").click();
    const preview = page.getByTestId("drawer-visual-preview");
    await expect(preview.getByTestId("case-source-switch")).toHaveCount(0);
    await expect(preview.getByTestId("case-trust-badge")).toContainText("鼠鼠实测");
    await expect(preview.locator(".usage-scenario-tag")).toHaveText(label);
    await preview.getByRole("button", {name: "放大预览"}).click();
    const dialog = preview.locator("dialog");
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.locator("img").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    if (file === "report.pptx") {
      await dialog.getByText("下一页").click();
      await expect(dialog.locator("img")).toHaveAttribute("src", /page-2.png/);
      await page.keyboard.press("ArrowRight");
      await expect(dialog.getByText("3 / 3")).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(preview).toBeVisible();
    await preview.locator("summary").click();
    await expect(preview.locator('details a[href^="https://github.com/"]')).toHaveAttribute("href", /github.com\/.*\/blob\/[a-f0-9]{40}\//);
    await expect(preview.locator('details a[href*="arxiv.org/pdf/"]')).toHaveCount(file === "figure.pdf" ? 1 : 3);
    await expect(preview.locator("details a[download]")).toHaveAttribute("href", "/cases/imagenet.zip");
    const download = page.waitForEvent("download");
    await preview.locator("a[download]").first().click();
    expect((await download).suggestedFilename()).toBe(file);
    await expect(preview.locator("a[download]").nth(1)).toContainText("原始输入");
  });
}

for (const [repo, id] of [
  ["figures4papers", "figure"],
  ["easyread", "easyread"],
  ["PaperBanana", "paperbanana"],
  ["docx-skill-4-cn-paper", "docx"],
]) {
  test(`official case takes precedence on card and in drawer: ${repo}`, async ({page}) => {
    await page.goto("./");
    const card = page.getByTestId("discover-skill-card").filter({hasText: repo}).first();
    await expect(card.locator(".case-trust-inline")).toContainText("官方案例");
    await expect(card.locator(".case-thumb img")).toHaveAttribute("src", new RegExp(`/${id}/official\\.webp`));
    await card.locator(".discover-title-action").click();
    const drawer = page.locator(".studio-detail");
    if (repo === "PaperBanana")
      await expect(drawer.getByTestId("card-cn-summary").first()).toHaveText("根据论文内容自动生成科研配图");
    const preview = drawer.getByTestId("drawer-visual-preview");
    const badge = preview.getByTestId("case-trust-badge");
    await expect(badge).toContainText("官方案例");
    await expect(badge).toHaveCSS("color", "rgb(37, 99, 235)");
    await expect(drawer).not.toContainText("鼠鼠实测");
    await expect(preview.getByTestId("case-source-switch")).toHaveCount(0);
    await expect(preview.locator("a[download]")).toHaveCount(0);
    await expect(preview.locator("dialog img")).toHaveAttribute("src", new RegExp(`/${id}/official\\.webp`));
  });
}

test("Showcase gallery displays 100+ real outputs on 3D dome, filters by output type and opens optical lightbox", async ({ page }) => {
  await page.goto("./");
  await page.getByTestId("tab-showcase").click();
  await expect(page).toHaveURL(/section=showcase/);
  await expect(page.getByTestId("showcase-page")).toBeVisible();
  await expect(page.getByTestId("showcase-card")).toHaveCount(30);
  await page.getByRole("button", { name: /暂停自转/ }).click();
  await page.getByRole("tab", { name: /科研配图/ }).click();
  const countAfterFilter = await page.getByTestId("showcase-card").count();
  expect(countAfterFilter).toBeGreaterThan(5);
  await page.getByTestId("showcase-card").first().locator(".showcase-card-btn").click();
  await expect(page.getByTestId("cinema-lightbox")).toBeVisible();
  await expect(page.getByTestId("drawer-visual-preview")).toBeVisible();
  await page.getByTestId("cinema-open-full-guide").click();
  await expect(page.getByTestId("cinema-lightbox")).toBeHidden();
  await expect(page.getByRole("dialog")).toBeVisible();
});
