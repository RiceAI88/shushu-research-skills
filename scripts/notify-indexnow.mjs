#!/usr/bin/env node
// 部署完成后向 IndexNow（必应 / Yandex / Seznam 等）主动推送全站 URL，加速收录与更新
const HOST = "riceai985.cc";
const KEY = "f4a8c92e7b1d4e6093a5c8f12d6b47e9";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;

async function main() {
  const smRes = await fetch(SITEMAP_URL);
  if (!smRes.ok) {
    throw new Error(`Failed to fetch sitemap (${smRes.status})`);
  }
  const xml = await smRes.text();
  const urls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()))]
    .filter((u) => u.startsWith(`https://${HOST}/`))
    .slice(0, 10000);

  if (urls.length === 0) {
    throw new Error("No valid URLs extracted from sitemap.xml");
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });
  const text = await res.text().catch(() => "");
  console.log(`IndexNow response: HTTP ${res.status} (${urls.length} URLs submitted) ${text.slice(0, 200)}`);
  if (res.status !== 200 && res.status !== 202) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("IndexNow error:", err.message || err);
  process.exitCode = 1;
});
