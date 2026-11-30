import React from "react";
import { trackEvent } from "../analytics";
import zhi1keLogo from "../assets/zhi1ke-logo.png";

const RECHARGE_URL = "https://catfk.com/shop/1991";
const ZHI1KE_URL = "https://zhi1ke.com?pic=6PEB";

/**
 * 首屏搜索框下方的合作服务条：
 * - 一个细线白底面板，左右两格用 1px 分隔线区分，去掉渐变底与装饰曲线
 * - 左格：本站自营 AI 订阅正规代充（ChatGPT / Claude / Gemini / Codex，不展示 catfk 域名）
 * - 右格：智一刻 AI 论文工作台
 * - 窄屏自动改为上下两行
 */
export function HeroPosterAd({ lang = "zh", hidden = false }) {
  const zh = lang !== "en";
  if (hidden) return null;

  return (
    <aside
      className="hero-poster-wrap hero-dual-strip"
      aria-label={zh ? "赞助与自营服务推荐" : "Partner & official services"}
      data-testid="hero-poster-ad"
    >
      {/* 左格：本站自营 AI 订阅正规代充 */}
      <a
        className="hero-dual-card is-warm"
        href={RECHARGE_URL}
        target="_blank"
        rel="sponsored noopener noreferrer"
        data-testid="poster-slide-recharge"
        onClick={() => trackEvent("click_recharge", { slot: "hero_dual" })}
      >
        <span className="hero-dual-icon is-warm" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3c.5 4.6 3.4 7.5 8 8-4.6.5-7.5 3.4-8 8-.5-4.6-3.4-7.5-8-8 4.6-.5 7.5-3.4 8-8Z" />
          </svg>
        </span>
        <span className="hero-dual-body">
          <span className="hero-dual-top">
            <strong className="hero-dual-title">
              {zh ? "专业 AI 订阅正规代充" : "Official AI Subscription Top-up"}
            </strong>
            <span className="hero-dual-badge">{zh ? "本站自营" : "Self-operated"}</span>
          </span>
          <span className="hero-dual-sub">
            ChatGPT · Claude · Gemini · Codex
            {zh ? (
              <>
                {" "}· 正规账单可查 · <em>支持科研报销开票</em>
              </>
            ) : (
              <>
                {" "}· Official billing · <em>Invoices &amp; reimbursement</em>
              </>
            )}
          </span>
        </span>
        <span className="hero-dual-cta">{zh ? "立即选购 →" : "Top up →"}</span>
      </a>

      {/* 右格：智一刻 AI 学术论文工作台 */}
      <a
        className="hero-dual-card is-jade"
        href={ZHI1KE_URL}
        target="_blank"
        rel="sponsored noopener noreferrer"
        data-testid="poster-slide-zhi1ke"
        onClick={() => trackEvent("click_zhi1ke", { slot: "hero_dual" })}
      >
        <span className="hero-dual-icon is-jade" aria-hidden="true">
          <img src={zhi1keLogo} alt="" width={18} height={14} decoding="async" />
        </span>
        <span className="hero-dual-body">
          <span className="hero-dual-top">
            <strong className="hero-dual-title">
              {zh ? "从一个题目，到一篇论文初稿。" : "From a topic to a first draft."}
            </strong>
            <span className="hero-dual-badge">{zh ? "智一刻 AI" : "Zhi1ke AI"}</span>
            <span className="hero-dual-promo-tag">{zh ? "推广" : "Partner"}</span>
          </span>
          <span className="hero-dual-sub">
            {zh ? (
              <>
                毕业设计 · 开题综述 · 免费无限改稿 · <em>重复率AI率不达标直接退</em>
              </>
            ) : (
              <>
                Thesis &amp; literature studio · Free unlimited revisions · <em>Full refund guarantee</em>
              </>
            )}
          </span>
        </span>
        <span className="hero-dual-cta">
          {zh ? "免费生成提纲 →" : "Generate a free outline →"}
        </span>
      </a>
    </aside>
  );
}
