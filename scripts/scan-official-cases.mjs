#!/usr/bin/env node
// 扫描 Top N 科研 Skill 的 GitHub README，筛出自带真实官方案例图/演示图的项目。
// 用法：node scripts/scan-official-cases.mjs [--limit=100] [--out=/path/to/report.json]

import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { hasVerifiedCase } from "../src/outputCases.js";

const execFileAsync = promisify(execFile);

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v = "true"] = a.replace(/^--/, "").split("=");
    return [k, v];
  }),
);
const LIMIT = Number(args.limit || 100);
const CONCURRENCY = Number(args.concurrency || 8);
const OUT_PATH = args.out || "";

const CLEAN_ENV = { ...process.env };
for (const k of [
  "http_proxy",
  "https_proxy",
  "HTTP_PROXY",
  "HTTPS_PROXY",
  "all_proxy",
  "ALL_PROXY",
]) {
  delete CLEAN_ENV[k];
}

// 明显不属于真实产出案例的徽章、统计图、收款码、Logo 规则
const NOISE_URL_RE =
  /(img\.shields\.io|badgen\.net|badge\.svg|star-history\.com|star-history\.dera\.page|sonarcloud\.io|contrib\.rocks|komarev\.com|visitor-badge|hits\.seeyoufarm|codecov\.io|coveralls\.io|travis-ci\.|circleci\.com|actions\/workflows\/|buymeacoffee|ko-fi\.com|opencollective|patreon\.com|paypal|sponsors?\/|avatars\.githubusercontent\.com|gravatar\.com|skillicons\.dev|readme-typing-svg|github-readme-stats|api\.producthunt\.com|trendshift\.io|glama\.ai\/mcp\/.*badge|smithery\.ai\/badge|pepy\.tech|static\.pepy\.tech|pypi\.org\/.*badge|npmjs\.com|discord\.com\/api\/guilds|api\.star-history|ossinsight\.io)/i;

const NOISE_NAME_RE =
  /(^|\/|_|-)(badge|shield|logo|wordmark|icon|favicon|avatar|banner|header|footer|divider|spacer|separator|line|qrcode|qr[-_]?code|wechat|weixin|feishu|qq[-_]|author[-_]?card|alipay|sponsor|donate|coffee|star[-_]?history|star[-_]?trend|contributor|license|build|coverage|npm|pypi|version|stars|forks|downloads|twitter|x-icon|discord|telegram|slack)(\.|\/|_|-|$)/i;

const POSITIVE_HINT_RE =
  /(demo|example|output|result|screenshot|screen[-_]?shot|figure|fig\d|plot|chart|sample|preview|workflow|pipeline|architecture|showcase|before|after|report|slide|ppt|paper|table|matrix|overview|interface|ui|dashboard|showcase|animation|walkthrough|case|gallery|teaser|diagram|visual)/i;

function resolveImageUrl(rawUrl, repo, branch, readmeDir) {
  let url = rawUrl.trim().replace(/^<|>$/g, "");
  if (!url || url.startsWith("data:") || url.startsWith("mailto:") || url.startsWith("#")) {
    return null;
  }
  // 去掉 markdown title 部分
  url = url.split(/\s+["']/)[0].trim();
  if (/^https?:\/\//i.test(url)) {
    // 把 github.com/owner/repo/blob/branch/path 转成 raw
    const blobMatch = url.match(
      /^https?:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/([^/]+)\/(.+?)(?:\?raw=true)?$/i,
    );
    if (blobMatch) {
      return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
    }
    return url;
  }
  const cleanRel = url.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
  const joined = readmeDir && !url.startsWith("/") ? `${readmeDir}/${cleanRel}` : cleanRel;
  return `https://raw.githubusercontent.com/${repo}/${branch}/${joined}`;
}

function extractImages(markdown, repo, branch, readmePath) {
  const readmeDir = path.posix.dirname(readmePath || "README.md");
  const baseDir = readmeDir === "." ? "" : readmeDir;
  const found = [];
  const seen = new Set();

  // 1) Markdown 图片 ![alt](url)
  const mdRe = /!\[([^\]]*)\]\(([^)\n]+)\)/g;
  for (const m of markdown.matchAll(mdRe)) {
    const alt = (m[1] || "").trim();
    const resolved = resolveImageUrl(m[2], repo, branch, baseDir);
    if (resolved && !seen.has(resolved)) {
      seen.add(resolved);
      found.push({ alt, url: resolved, raw: m[2].trim() });
    }
  }

  // 2) HTML <img ... src="...">
  const imgRe = /<img\b[^>]*>/gi;
  for (const m of markdown.matchAll(imgRe)) {
    const tag = m[0];
    const srcM = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (!srcM) continue;
    const altM = tag.match(/\balt\s*=\s*["']([^"']*)["']/i);
    const widthM = tag.match(/\bwidth\s*=\s*["']?(\d+)/i);
    // 过滤极小内联图标（width < 120）
    if (widthM && Number(widthM[1]) < 120) continue;
    const resolved = resolveImageUrl(srcM[1], repo, branch, baseDir);
    if (resolved && !seen.has(resolved)) {
      seen.add(resolved);
      found.push({ alt: (altM?.[1] || "").trim(), url: resolved, raw: srcM[1].trim() });
    }
  }

  // 3) 裸 GitHub user-attachments 链接（常用于视频或图片演示）
  const attachRe = /https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9-]+/gi;
  for (const m of markdown.matchAll(attachRe)) {
    const url = m[0];
    if (!seen.has(url)) {
      seen.add(url);
      found.push({ alt: "github-attachment", url, raw: url });
    }
  }

  return found;
}

function scoreImage(img) {
  const url = img.url;
  const alt = img.alt || "";
  if (NOISE_URL_RE.test(url)) return -100;
  if (NOISE_NAME_RE.test(url) && !POSITIVE_HINT_RE.test(alt)) return -50;
  if (NOISE_NAME_RE.test(alt) && !POSITIVE_HINT_RE.test(url)) return -40;
  // 排除纯 svg 徽章（除非路径/alt 明确指向图例/架构/示例）
  if (/\.svg(\?|$)/i.test(url) && !POSITIVE_HINT_RE.test(`${url} ${alt}`)) return -10;

  let score = 10;
  if (POSITIVE_HINT_RE.test(url)) score += 30;
  if (POSITIVE_HINT_RE.test(alt)) score += 25;
  if (/github\.com\/user-attachments\/assets\//i.test(url)) score += 20;
  if (/\.(png|webp|jpg|jpeg|gif)(\?|$)/i.test(url)) score += 15;
  if (/\/(examples?|samples?|figures?|screenshots?|demos?|outputs?|results?|docs\/images|assets\/images)\//i.test(url)) {
    score += 20;
  }
  return score;
}

async function fetchReadme(item) {
  const repo = item.repo;
  const branch = item.default_branch || "main";
  try {
    const { stdout } = await execFileAsync(
      "gh",
      ["api", `repos/${repo}/readme`],
      { env: CLEAN_ENV, maxBuffer: 15 * 1024 * 1024 },
    );
    const data = JSON.parse(stdout);
    const content = Buffer.from(data.content || "", "base64").toString("utf8");
    const images = extractImages(content, repo, branch, data.path || "README.md");
    const scored = images
      .map((img) => ({ ...img, score: scoreImage(img) }))
      .filter((img) => img.score > 0)
      .sort((a, b) => b.score - a.score);

    const hasExamplesMention =
      /\b(examples?|samples?|figures?|outputs?|demo)\b/i.test(content);

    return {
      rank: item.rank,
      repo,
      stars: item.stars,
      category: item.category?.zh || "",
      curated_use_zh: item.curated_use_zh || "",
      default_branch: branch,
      readme_path: data.path || "README.md",
      total_images: images.length,
      candidate_count: scored.length,
      tier:
        scored.length > 0 && scored[0].score >= 45
          ? "strong"
          : scored.length > 0
            ? "possible"
            : "none",
      has_examples_mention: hasExamplesMention,
      candidates: scored.slice(0, 5),
    };
  } catch (err) {
    return {
      rank: item.rank,
      repo,
      stars: item.stars,
      category: item.category?.zh || "",
      curated_use_zh: item.curated_use_zh || "",
      error: (err.stderr || err.message || String(err)).slice(0, 160),
      tier: "error",
      total_images: 0,
      candidate_count: 0,
      candidates: [],
    };
  }
}

async function runPool(items, worker, concurrency) {
  const results = new Array(items.length);
  let idx = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const current = idx++;
      if (current >= items.length) break;
      results[current] = await worker(items[current]);
    }
  });
  await Promise.all(runners);
  return results;
}

const rankings = JSON.parse(fs.readFileSync("data/rankings.json", "utf8"));
const topSkills = rankings.items
  .filter((i) => i.repository_kind === "skill")
  .slice(0, LIMIT);

const alreadyCovered = [];
const toScan = [];
for (const item of topSkills) {
  if (hasVerifiedCase(item.repo)) {
    alreadyCovered.push({ rank: item.rank, repo: item.repo, stars: item.stars });
  } else {
    toScan.push(item);
  }
}

console.error(
  `Top ${LIMIT} Skills: 已覆盖 ${alreadyCovered.length} 款，待扫描 ${toScan.length} 款（并发 ${CONCURRENCY}）...`,
);

const results = await runPool(toScan, fetchReadme, CONCURRENCY);
const strong = results.filter((r) => r.tier === "strong");
const possible = results.filter((r) => r.tier === "possible");
const none = results.filter((r) => r.tier === "none");
const errors = results.filter((r) => r.tier === "error");

const summary = {
  scanned_at: new Date().toISOString(),
  limit: LIMIT,
  already_covered_count: alreadyCovered.length,
  scanned_count: results.length,
  counts: {
    strong: strong.length,
    possible: possible.length,
    none: none.length,
    error: errors.length,
  },
  already_covered: alreadyCovered,
  strong,
  possible,
  none,
  errors,
};

if (OUT_PATH) {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(summary, null, 2), "utf8");
}

console.log(
  JSON.stringify(
    {
      counts: summary.counts,
      already_covered_count: summary.already_covered_count,
      strong: strong.map((r) => ({
        rank: r.rank,
        repo: r.repo,
        stars: r.stars,
        cat: r.category,
        n: r.candidate_count,
        top: r.candidates[0],
      })),
      possible: possible.map((r) => ({
        rank: r.rank,
        repo: r.repo,
        stars: r.stars,
        cat: r.category,
        n: r.candidate_count,
        top: r.candidates[0],
      })),
      none_top20: none.slice(0, 20).map((r) => ({
        rank: r.rank,
        repo: r.repo,
        stars: r.stars,
        cat: r.category,
        total_imgs: r.total_images,
      })),
      errors,
    },
    null,
    2,
  ),
);
