import React from "react";
import { trackEvent } from "../analytics";
import bannerTopup from "../assets/banner-topup.jpg";
import bannerThesis from "../assets/banner-thesis.jpg";

const RECHARGE_URL = "https://catfk.com/shop/1991";
const ZHI1KE_URL = "https://zhi1ke.com?pic=6PEB";

/**
 * 独立合作与自营推广区块（Nano Banana 3 极简工业画报双横幅 · 无边框柔和浮雕设计）：
 * - 以独立横幅展示，不计入项目排名和分页数量
 * - 左卡：本站自营 AI 订阅正规代充（不展示第三方域名文本）
 * - 右卡：智一刻 AI 学术论文工作台
 * - 两张卡片均保留「推广 / Sponsored」标识并附带 rel="sponsored noopener noreferrer"
 */
export function SponsorSection({ lang = "zh" }) {
  const zh = lang !== "en";
  return (
    <aside
      className="sponsor-section"
      data-testid="sponsor-section"
      aria-label={zh ? "科研服务与合作推荐" : "Research services & partners"}
    >
      <div className="sponsor-section-grid is-banana-editorial">
        <a
          className="sponsor-banner-card is-banana-card is-recharge"
          href={RECHARGE_URL}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-testid="sponsor-card"
          aria-label={
            zh
              ? "推广：鼠鼠推荐 GPT / Claude / Gemini 正规代充，稳定安全、拒绝黑充、质保30天、支持开发票"
              : "Sponsored: Recommended GPT / Claude / Gemini top-up, stable & safe, 30-day warranty, invoices available"
          }
          onClick={() => trackEvent("click_recharge", { slot: "partner_section" })}
        >
          <span className="banana-ad-art" aria-hidden="true">
            <img
              src={bannerTopup}
              alt={
                zh
                  ? "鼠鼠推荐：GPT / Claude / Gemini 正规代充，稳定安全、拒绝黑充、质保30天、支持开发票"
                  : "Recommended: GPT / Claude / Gemini top-up, stable & safe, 30-day warranty, invoices available"
              }
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="banana-ad-copy">
            <span className="banana-ad-eyebrow">
              <span className="banana-ad-badge">
                {zh ? "鼠鼠推荐" : "Recommended"}
              </span>
              <span className="banana-ad-tag">{zh ? "推广" : "Sponsored"}</span>
              <span className="banana-ad-cta-inline">
                {zh ? "立即选购 →" : "View plans →"}
              </span>
            </span>
            <strong className="banana-ad-title">
              {zh ? "GPT · Claude · Gemini 正规代充" : "GPT · Claude · Gemini Official Top-up"}
            </strong>
            <span className="banana-ad-perks">
              <span>{zh ? "✓ 稳定安全 · 拒绝黑充" : "✓ Stable & safe"}</span>
              <span>{zh ? "✓ 质保 30 天" : "✓ 30-day warranty"}</span>
              <span>{zh ? "✓ 支持开发票" : "✓ Invoices"}</span>
            </span>
          </span>
        </a>

        <a
          className="sponsor-banner-card is-banana-card is-zhi1ke"
          href={ZHI1KE_URL}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-testid="sponsor-zhi1ke"
          aria-label={zh ? "推广：智一刻 AI 学术论文工作台" : "Sponsored: Zhi1ke AI academic writing studio"}
          onClick={() => trackEvent("click_zhi1ke", { slot: "partner_section" })}
        >
          <span className="banana-ad-art" aria-hidden="true">
            <img
              src={bannerThesis}
              alt={zh ? "智一刻 AI 学术论文初稿工作台" : "Zhi1ke AI academic thesis studio"}
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="banana-ad-copy">
            <span className="banana-ad-eyebrow">
              <span className="banana-ad-badge is-jade">
                {zh ? "智一刻 AI" : "Zhi1ke AI"}
              </span>
              <span className="banana-ad-tag">{zh ? "推广" : "Sponsored"}</span>
              <span className="banana-ad-cta-inline is-jade">
                {zh ? "免费生成提纲 →" : "Free outline →"}
              </span>
            </span>
            <strong className="banana-ad-title">
              {zh ? "从一个题目，到一篇论文初稿" : "From a topic to a first draft"}
            </strong>
            <span className="banana-ad-perks">
              <span>
                {zh
                  ? "毕业设计 · 开题综述 · 免费无限改稿，不达标直接退"
                  : "Thesis & literature studio · Unlimited revisions · Refund guarantee"}
              </span>
            </span>
          </span>
        </a>
      </div>
    </aside>
  );
}
