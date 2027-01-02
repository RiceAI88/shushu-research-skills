import { test, expect } from "@playwright/test";
import { outputCase } from "../../src/outputCases.js";
import { outputCaseDetail } from "../../src/outputCaseDetails.js";
import { FEATURED_DISCOVER_SKILLS } from "../../src/discoverData.js";

test.skip(process.env.VITE_STUDIO !== "true", "Studio build only");
test.beforeEach(async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {value: {
      async writeText(value) {
        if (window.rejectCopy) throw Error("blocked");
        window.copied = value;
      }
    }});
    document.execCommand = () => false;
  });
});

test("clipboard rejection never advertises success, retries can succeed", async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,"webdriver",{get:()=>false});
    window.events=[];
    window.LA={track:name=>window.events.push(name)};
  });
  await page.goto("./");
  await page.locator(".discover-title-action").first().click();
  await page.evaluate(() => {window.rejectCopy = true;});
  const copy = page.getByTestId("copy-client-install");
  await copy.click();
  await expect(page.getByText(/复制失败/).first()).toBeVisible();
  await page.waitForTimeout(2200);
  await expect(page.locator(".recharge-modal")).toHaveCount(0);
  expect(await page.evaluate(()=>window.events)).toContain("install_copy_failed");
  expect(await page.evaluate(()=>window.events)).not.toContain("copy_client_auto_install");
  await page.evaluate(() => {window.rejectCopy = false;});
  await copy.click();
  await expect(copy).toContainText("已复制");
  expect(await page.evaluate(()=>window.events)).toContain("copy_client_auto_install");
  expect(await page.evaluate(() => window.copied)).toContain("academic-research-skills");
});

test("all featured cards copy their own source prompt", async ({page}) => {
  test.setTimeout(65000);
  await page.goto("./");
  for (const {repo} of FEATURED_DISCOVER_SKILLS) {
    await page.getByTestId("discover-skill-card").filter({hasText:repo}).locator("h3").click();
    const source = outputCaseDetail(repo).prompt[0];
    const prompt = await page.locator(".usage-prompt-text").textContent();
    expect(prompt.trim()).not.toBe("");
    if (outputCase(repo).hasOfficial) expect(prompt).not.toBe(source);
    else expect(prompt).toBe(source);
    await page.locator("[data-copy-prompt]").first().click();
    await expect.poll(() => page.evaluate(() => window.copied)).toBe(prompt);
    await expect(page.locator(".usage-prompt-text")).toHaveText(prompt);
    await expect(page.locator(".case-choice")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.locator(".recharge-modal")).toHaveCount(0);
  }
});

test("natural task suggestions and catalog agree", async ({page}) => {
  for (const [q, target] of [
    ["帮我做一个组会PPT","codex-ppt-skill"],["我想把几篇文献做成对比表","academic-research-skills"],
    ["用 Word 改论文格式","docx"],["我想画一张技术路线图","cn-academic"],
  ]) {
    await page.goto("./");
    const input = page.getByTestId("discover-search-input");
    await input.fill(q);
    await expect(page.locator("#search-suggestions")).toBeVisible();
    await input.press("Enter");
    await expect(page.locator(".repo-title").first()).toBeVisible();
    const titles = (await page.locator(".repo-title").allTextContents()).slice(0,3);
    console.log(q,titles);
    expect(titles.join(" ").toLowerCase()).toContain(target);
  }
});

test("mobile and tablet navigation fits and all links stay reachable",async({page})=>{
  await page.goto("./");
  await expect(page.locator(".discover-title-action").first()).toBeVisible();
  await expect(page.locator("#panel-ranking .repository-card")).toHaveCount(0);
  for (const width of [320,390,768,820,912,1024,1120,1180,1366]) {
    await page.setViewportSize({width,height:844});
    if(width<1180) await page.locator(".nav-menu-toggle").click();
    await expect(page.getByTestId("nav-ai-shop")).toBeInViewport();
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await page.keyboard.press("Escape");
  }
});

test("recent, workflow favorites and update notices persist",async({page})=>{
  await page.goto("./");
  await page.locator(".discover-save-btn").first().click();
  await page.locator(".discover-title-action").first().click();
  await expect(page.getByTestId("copy-client-install")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByTestId("tab-workflow").click();
  await page.locator(".workflow-save").first().click();
  await page.evaluate(()=>{
    const box=JSON.parse(localStorage.getItem("ars-toolbox-v1"));
    box.seen[Object.keys(box.seen)[0]]="2001-01-01";
    localStorage.setItem("ars-toolbox-v1",JSON.stringify(box));
  });
  await page.reload();
  await expect(page.locator(".workflow-save").first()).toHaveAttribute("aria-pressed","true");
  await page.goto("./");
  await expect(page.locator(".personal-tools")).toContainText("收藏有更新");
  await page.getByTestId("discover-search-input").click();
  await page.locator(".is-recent button").first().click();
  await expect(page.getByTestId("copy-client-install")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".personal-tools")).not.toContainText("收藏有更新");
  await page.getByTestId("discover-search-input").click();
  await page.getByText("清空记录",{exact:true}).click();
  await expect(page.locator(".is-recent")).toHaveCount(0);
});

test("case gallery loads facing thumbnails, mobile opens grid",async({page})=>{
  await page.goto("./#section=showcase");
  await expect(page.locator(".dome-tile img").first()).toBeAttached();
  const images = page.locator(".dome-tile img");
  expect(await images.count()).toBeLessThan(30);
  await expect.poll(()=>images.evaluateAll(nodes=>nodes.every(n=>n.naturalWidth>0 && n.naturalWidth<=480))).toBe(true);
  await page.locator(".dome-cat-tab").nth(1).click();
  await expect(page.getByTestId("showcase-grid")).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await page.reload();
  await expect(page.getByTestId("showcase-grid")).toBeVisible();
  await page.locator(".showcase-mini-copy").first().click();
  await expect(page.locator(".showcase-mini-copy").first()).toContainText("已复制");
  await page.getByText("球面",{exact:true}).click();
  await expect(page.locator(".dome-tile.is-center-focus img")).toBeVisible();
});

test("phone handoff reopens the same item and shop keeps support accessible", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("./");
  await page.locator(".discover-title-action").nth(2).click();
  const share = page.getByText("复制链接到电脑",{exact:true});
  await expect(share).toBeInViewport();
  await share.click();
  const link=await page.evaluate(()=>window.copied);
  expect(link).toContain("codex-ppt-skill");
  await page.goto("about:blank");
  await page.goto(link);
  await expect(page.locator(".drawer-repo-name")).toContainText("codex-ppt-skill");
  await page.goto("./#section=shop");
  await expect(page.locator(".shop-quick-pick-card").first()).toBeInViewport();
  await page.locator(".shop-wb-head").click();
  await expect(page.locator(".shop-wb-grid")).toBeVisible();
});
