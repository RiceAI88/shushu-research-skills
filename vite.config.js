import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { THEME_TOKENS, themeCss, staticThemeCss } from "./src/tokens.js";
import { resolve } from "node:path";

import { readFileSync } from "node:fs";
import { FEATURED_DISCOVER_SKILLS } from "./src/discoverData.js";
import { installationFor } from "./src/practical.js";
import { deriveSetupThresholds } from "./src/usageGuide.js";
import { growthData } from "./scripts/growth-data.mjs";

function siteTheme() {
  return {
    name: "site-theme",
    transformIndexHtml(_, ctx) {
      const css = ctx.path.startsWith("/reports/") ? staticThemeCss() : themeCss(THEME_TOKENS);
      return [
        { tag: "style", attrs: { id: "site-colors" }, children: css, injectTo: "head" },
        { tag: "meta", attrs: { name: "theme-color", content: THEME_TOKENS.light.primary }, injectTo: "head" },
      ];
    },
  };
}

function homepageGrowth() {
  return {
    name: "homepage-growth",
    transformIndexHtml() {
      const { items, metadata } = JSON.parse(readFileSync("data/rankings.json", "utf8"));
      const history = readFileSync("data/history.js", "utf8");
      const { series } = JSON.parse(history.slice(history.indexOf("{"), history.lastIndexOf("}") + 1));
      const { atlas, trends, intervals } = growthData(series, items, metadata.generated_at);
      // The versioned rankings already carry the repo names in this order.
      const weeks = items.map(item => trends[item.repo] || intervals[item.repo] || null);
      // 与详情使用同一套环境判断；只下发精选项目的标签，不将完整安装文档带入首屏。
      const details = JSON.parse(readFileSync("config/installation-details.json", "utf8"));
      const setup = {};
      for (const { repo } of FEATURED_DISCOVER_SKILLS) {
        const item = items.find(row => row.repo.toLowerCase() === repo.toLowerCase());
        if (!item) continue;
        setup[repo] = {};
        for (const lang of ["zh", "en"]) {
          const badges = deriveSetupThresholds(item, installationFor(item), details[item.repo], lang);
          setup[repo][lang] = badges.filter(b => b.id !== "zh-paper").map(b => b.label);
        }
      }
      const data = JSON.stringify({ atlas, weeks, setup, generatedAt: metadata.generated_at });
      return [{
        tag: "script",
        attrs: { id: "growth-data", type: "application/json" },
        children: data.replaceAll("<", "\\u003c"),
        injectTo: "body",
      }];
    },
  };
}

function stripAuditHashesForClient() {
  return {
    name: "strip-editorial-audit-hashes",
    load(id) {
      const cleanId = id.split("?")[0];
      if (
        cleanId.endsWith("/config/disciplines.json") ||
        cleanId.endsWith("\\config\\disciplines.json")
      ) {
        const parsed = JSON.parse(readFileSync(cleanId, "utf8"));
        const compactProfiles = {};
        for (const [repo, entry] of Object.entries(parsed.profiles || {})) {
          if (entry?.reviewed_at && entry.evidence === true) {
            compactProfiles[repo] = [
              entry.disciplines || [],
              entry.majors || [],
              entry.common ? 1 : 0,
            ];
          }
        }
        // Use the versioned catalog order instead of shipping repository names twice.
        const { items, metadata } = JSON.parse(readFileSync("data/rankings.json", "utf8"));
        return JSON.stringify({
          disciplines: parsed.disciplines,
          generatedAt: metadata.generated_at,
          rows: items.map(({ repo }) => compactProfiles[repo.toLowerCase()] || null),
        });
      }
      if (id.endsWith("config/editorial.json?contexts")) {
        const cleanPath = id.split("?")[0];
        const parsed = JSON.parse(readFileSync(cleanPath, "utf8"));
        const contexts = {};
        for (const [repo, entry] of Object.entries(parsed.installations || {})) {
          if (entry && (entry.context_zh || entry.context_en)) {
            contexts[repo] = [entry.context_zh || "", entry.context_en || ""];
          }
        }
        return `export default ${JSON.stringify(contexts)};`;
      }
      if (
        !cleanId.endsWith("/config/editorial.json") &&
        !cleanId.endsWith("\\config\\editorial.json")
      ) {
        return null;
      }
      const parsed = JSON.parse(readFileSync(cleanId, "utf8"));
      delete parsed.installation_audit;
      delete parsed.provenance;
      for (const [repo, entry] of Object.entries(parsed.installations || {})) {
        if (entry && typeof entry === "object") {
          delete entry.source_blob_sha;
          delete entry.context_zh;
          delete entry.context_en;
          const prefix = `https://github.com/${repo}`;
          if (typeof entry.source_url === "string" && entry.source_url.startsWith(prefix)) {
            entry.source_url = "~" + entry.source_url.slice(prefix.length);
          }
        }
      }
      return JSON.stringify(parsed);
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [siteTheme(), homepageGrowth(), stripAuditHashesForClient(), react()],
  build: {
    rolldownOptions: {
      input: { main: resolve("index.html"), en: resolve("en/index.html") },
      output: {
        // Split startup vendors for long-term caching while keeping all lazy features out of initial load.
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              tags: ["$initial"],
              priority: 40,
            },
            {
              name: "vendor-motion",
              test: /node_modules[\\/](motion|motion-dom|motion-utils)[\\/]/,
              tags: ["$initial"],
              priority: 30,
            },
            {
              name: "vendor-antd",
              test: /node_modules[\\/](antd|@ant-design|@rc-component|rc-)[\\/]/,
              tags: ["$initial"],
              priority: 20,
            },
            {
              name: "initial",
              tags: ["$initial"],
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
