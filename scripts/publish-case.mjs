#!/usr/bin/env node
/**
 * 科研鼠鼠 · 实测案例资产一键发布脚本（独立资产仓 + GitHub Releases）
 *
 * 用法：
 *   node scripts/publish-case.mjs <local_cases_dir> [--repo RiceAI88/shushu-cases-assets] [--tag v1-cases]
 *
 * 目录约定：
 *   <local_cases_dir>/<caseId>/
 *     preview.webp (或 page-1.webp 等预览图 -> 推送到资产仓 previews/<caseId>/ 供 jsDelivr 加速)
 *     其他下载文件 (.pdf / .pptx / .docx / .csv / .md / .py / .svg / .bib / .txt)
 *                  -> 上传到资产仓 GitHub Release <tag>，命名为 <caseId>__<filename>
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const srcDir = args[0];
if (!srcDir || !fs.existsSync(srcDir)) {
  console.error("Usage: node scripts/publish-case.mjs <local_cases_dir> [--repo owner/name] [--tag v1-cases]");
  process.exit(1);
}
const getFlag = (name, fallback) => {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};
const assetRepo = getFlag("--repo", "RiceAI88/shushu-cases-assets");
const releaseTag = getFlag("--tag", "v1-cases");

const cleanEnv = { ...process.env };
for (const k of ["http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "all_proxy", "ALL_PROXY"]) {
  delete cleanEnv[k];
}

function run(cmd, cmdArgs, opts = {}) {
  return execFileSync(cmd, cmdArgs, {
    stdio: "inherit",
    env: cleanEnv,
    ...opts,
  });
}

const caseIds = fs
  .readdirSync(srcDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("."))
  .map((d) => d.name)
  .sort();

if (!caseIds.length) {
  console.error("No case subdirectories found in:", srcDir);
  process.exit(1);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "shushu-assets-"));
const repoDir = path.join(tmpDir, "repo");
const uploadDir = path.join(tmpDir, "release-assets");
fs.mkdirSync(uploadDir, { recursive: true });

try {
  // 1. 克隆或初始化资产仓库
  try {
    run("git", ["-c", "http.proxy=", "-c", "https.proxy=", "clone", "--depth", "1", `https://github.com/${assetRepo}.git`, repoDir]);
  } catch {
    fs.mkdirSync(repoDir, { recursive: true });
    run("git", ["init", "-b", "main"], { cwd: repoDir });
    run("git", ["remote", "add", "origin", `https://github.com/${assetRepo}.git`], { cwd: repoDir });
  }

  // 2. 分拣预览图（进 Git previews/ 走 jsDelivr）与重型下载文件（进 Release 附件）
  const releaseFiles = [];
  for (const id of caseIds) {
    const casePath = path.join(srcDir, id);
    const previewTarget = path.join(repoDir, "previews", id);
    fs.mkdirSync(previewTarget, { recursive: true });
    for (const file of fs.readdirSync(casePath)) {
      if (file.startsWith(".")) continue;
      const full = path.join(casePath, file);
      if (!fs.statSync(full).isFile()) continue;
      if (/^(?:preview|page-\d+|official)\.(?:webp|png)$/i.test(file)) {
        fs.copyFileSync(full, path.join(previewTarget, file));
      } else {
        const flatName = `${id}__${file}`;
        const dest = path.join(uploadDir, flatName);
        fs.copyFileSync(full, dest);
        releaseFiles.push(dest);
      }
    }
  }

  // 写入资产仓说明 README
  const readmePath = path.join(repoDir, "README.md");
  if (!fs.existsSync(readmePath)) {
    fs.writeFileSync(
      readmePath,
      "# shushu-cases-assets\n\nVerified research Skill case previews (`previews/`) and reproducible download artifacts (GitHub Releases) for [shushu-research-skills](https://github.com/RiceAI88/shushu-research-skills).\n",
    );
  }

  // 3. 提交并推送 WebP 预览图到 main
  run("git", ["add", "."], { cwd: repoDir });
  try {
    run("git", ["diff", "--cached", "--quiet"], { cwd: repoDir });
    console.log("No preview changes to push.");
  } catch {
    run("git", ["commit", "-m", `chore: sync ${caseIds.length} case WebP previews`], { cwd: repoDir });
    run("git", ["-c", "http.proxy=", "-c", "https.proxy=", "push", "-u", "origin", "main"], { cwd: repoDir });
  }

  // 4. 确保 Release 存在并批量上传下载文件（--clobber 支持重复更新）
  if (releaseFiles.length) {
    let exists = true;
    try {
      execFileSync("gh", ["release", "view", releaseTag, "--repo", assetRepo], {
        stdio: "ignore",
        env: cleanEnv,
      });
    } catch {
      exists = false;
    }
    if (!exists) {
      run("gh", [
        "release",
        "create",
        releaseTag,
        "--repo",
        assetRepo,
        "--title",
        "Verified Case Artifacts (v1)",
        "--notes",
        "Reproducible input/output/script downloads for verified research Skill cases.",
      ]);
    }
    run("gh", ["release", "upload", releaseTag, ...releaseFiles, "--repo", assetRepo, "--clobber"]);
  }

  console.log(`\n✓ Published ${caseIds.length} cases to ${assetRepo} (previews -> jsDelivr, ${releaseFiles.length} downloads -> release ${releaseTag})`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
