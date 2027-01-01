// Run after updating case assets. Originals remain the fallback and lightbox source.
import { chromium } from "playwright";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { outputCase, casePreviewUrl, CDN_PREVIEW_BASE } from "../src/outputCases.js";
import { outputCaseDetail } from "../src/outputCaseDetails.js";

const sources = new Set();
for (const {repo} of JSON.parse(readFileSync("data/rankings.json")).items) {
  const sample = outputCase(repo);
  if (!sample) continue;
  if (sample.pages?.length) sources.add(casePreviewUrl(sample, sample.pages[0]));
  const image = outputCaseDetail(repo)?.official?.image;
  if (image) sources.add(image);
}
const browser = await chromium.launch({channel: process.env.CHROME_CHANNEL || "chrome"});
const pending = [...sources];
async function render() {
  const page = await browser.newPage();
  while (pending.length) {
    const src = pending.pop();
    const path = src.replace(CDN_PREVIEW_BASE + "/", "").replace(/^\/cases\//, "");
    if (!/^[\w-]+\/[\w.-]+$/.test(path)) continue;
    const target = "public/thumbs/" + path + ".webp";
    try {
      const bytes = src.startsWith("/") ? readFileSync("public" + src) :
        await (await page.request.get(src, {timeout: 12000})).body();
      const data = await page.evaluate(async data => {
        const image = new Image();
        image.src = "data:image/webp;base64," + data;
        await image.decode();
        const c = document.createElement("canvas");
        c.width = Math.min(480, image.width);
        c.height = Math.round(c.width * image.height / image.width);
        const ctx = c.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image,0,0,c.width,c.height);
        return c.toDataURL("image/webp",0.88).split(",")[1];
      },bytes.toString("base64"));
      mkdirSync(target.slice(0,target.lastIndexOf("/")), {recursive:true});
      writeFileSync(target,Buffer.from(data,"base64"));
    } catch(e) { console.warn(path, e.message.slice(0,90)); process.exitCode=1; }
  }
}
try { await Promise.all(Array.from({length:5},render)); } finally { await browser.close(); }
