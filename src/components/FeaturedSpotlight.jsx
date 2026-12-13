import React from "react";
import { Button } from "antd";
import { ProjectIcon, RepoAvatar } from "./RepoAvatar";
import { ProjectFacts } from "./ProjectFacts";
import { useFeedback } from "./FeedbackProvider";
import { copyText } from "../clipboard";
import { clientInstallPrompt } from "../practical";
import { trackEvent } from "../analytics";

// 本周精选与上升榜排除名单（不出现在首屏推荐区，仍保留在常规客观榜单中）
const SPOTLIGHT_EXCLUDED = new Set(["yuan1z0825/nature-skills"]);

function isSpotlightExcluded(repo = "") {
  const normalized = String(repo).trim().toLowerCase();
  return SPOTLIGHT_EXCLUDED.has(normalized) || normalized.endsWith("/nature-skills");
}

// 取近 7 日 Stars 净增最高的 Skills 仓库（排除停更、非 Skill 与精选排除项）
export function weeklyRising(items, limit = 6) {
  return items
    .filter(
      (i) =>
        i.repository_kind === "skill" &&
        !i.stale &&
        Number(i.star_delta_7d) > 0 &&
        !isSpotlightExcluded(i.repo),
    )
    .sort((a, b) => (b.star_delta_7d || 0) - (a.star_delta_7d || 0))
    .slice(0, limit);
}

/**
 * 本周精选主角区：
 * - 左侧大卡：近 7 日高增精选仓库，给首页一个明确的视觉主角
 * - 右侧上升榜：第 2–6 名，一行一个，点击直接打开详情
 */
export function FeaturedSpotlight({ items, state, update, t, fmt }) {
  const message = useFeedback();
  const zh = state.lang === "zh";
  const rising = weeklyRising(items);
  if (rising.length < 2) return null;
  const [hero, ...rest] = rising;
  const [owner, ...nameParts] = hero.repo.split("/");
  const name = nameParts.join("/");
  const use = (item) => (zh && item.curated_use_zh) || item.description || "";
  const open = (repo, from) => {
    trackEvent("open_featured", { repo, from });
    update((s) => ({ ...s, repo }));
  };

  return (
    <section
      className="featured-spotlight"
      data-testid="featured-spotlight"
      aria-label={zh ? "本周精选" : "Featured this week"}
    >
      <article className="featured-main">
        <span className="featured-eyebrow">
          {zh ? "本周精选 · 近期飙升" : "Featured · Surging this week"}
        </span>
        <div className="featured-head">
          <ProjectIcon repo={hero.repo} />
          <div className="featured-title">
            <h2>
              <button
                type="button"
                className="featured-name"
                title={hero.repo}
                onClick={() => open(hero.repo, "title")}
              >
                {name}
              </button>
            </h2>
            <span>{owner}</span>
          </div>
          <ProjectFacts
            item={hero}
            state={{ lang: state.lang, discipline: "all", major: "all", task: "all" }}
            t={t}
          />
        </div>
        <p className="featured-desc">{use(hero)}</p>
        <div className="featured-metrics">
          <span>
            ★ <b>{fmt(hero.stars)}</b>
          </span>
          <span className="is-up">
            ▲ +{fmt(hero.star_delta_7d)} {zh ? "本周" : "this week"}
          </span>
          {hero.skills_count > 0 && (
            <span>
              <b>{hero.skills_count}</b> {zh ? "个 skills" : "skills"}
            </span>
          )}
        </div>
        <div className="featured-actions">
          <Button
            className="featured-btn is-primary"
            data-testid="featured-open"
            onClick={() => open(hero.repo, "button")}
          >
            {zh ? "查看上手指南" : "Open quick start"}
          </Button>
          <Button
            className="featured-btn"
            data-testid="featured-copy"
            onClick={async () => {
              try {
                await copyText(clientInstallPrompt(hero.repo, state.lang));
                trackEvent("copy_client_auto_install", { repo: hero.repo, slot: "featured" });
                message.success(
                  zh
                    ? "已复制客户端安装口令，粘贴到 AI 客户端对话框发送即可"
                    : "Client setup prompt copied",
                );
              } catch {
                message.error(t("copyFailed"));
              }
            }}
          >
            {zh ? "复制客户端口令" : "Copy client prompt"}
          </Button>
        </div>
      </article>
      <aside className="featured-side" aria-label={zh ? "本周上升榜" : "Rising this week"}>
        <div className="featured-side-title">
          <strong>{zh ? "本周上升榜" : "Rising this week"}</strong>
          <span>{zh ? "近 7 日" : "7 days"}</span>
        </div>
        <ol className="featured-list">
          {rest.map((item, index) => {
            const [o, ...n] = item.repo.split("/");
            return (
              <li key={item.repo}>
                <button
                  type="button"
                  className="featured-row"
                  title={item.repo}
                  onClick={() => open(item.repo, "rising")}
                >
                  <span className="featured-idx">{index + 2}</span>
                  <RepoAvatar owner={o} size={32} />
                  <span className="featured-row-name">
                    <b>{n.join("/")}</b>
                    <small>{use(item)}</small>
                  </span>
                  <span className="featured-row-up">+{fmt(item.star_delta_7d)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </section>
  );
}
