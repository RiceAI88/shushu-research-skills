import React from "react";
import { trackEvent } from "../analytics";
import rechargeBanner from "../assets/recharge-banner.svg?no-inline";
import zhi1keLogo from "../assets/zhi1ke-logo.png";

const RECHARGE_URL = "https://catfk.com/shop/1991";
const ZHI1KE_URL = "https://zhi1ke.com?pic=6PEB";

/**
 * 独立合作与自营推广区块：
 * - 以独立横幅展示，不计入项目排名和分页数量
 * - 左卡：本站自营 AI 订阅正规代充（不展示第三方域名文本）
 * - 右卡：智一刻 AI 学术论文工作台
 * - 两张卡片均固定右上角「推广 / Sponsored」标识并附带 rel="sponsored noopener noreferrer"
 */
export function SponsorSection({ lang = "zh" }) {
  const zh = lang !== "en";
  return (
    <aside
      className="sponsor-section"
      data-testid="sponsor-section"
      aria-label={zh ? "科研服务与合作推荐" : "Research services & partners"}
    >
      <div className="sponsor-section-grid">
        <a
          className="sponsor-banner-card is-recharge is-image-banner"
          href={RECHARGE_URL}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-testid="sponsor-card"
          aria-label={
            zh
              ? "推广：鼠鼠推荐 Gemini 3个月直充 42元，GPT / Claude / Gemini 代充，稳定安全、拒绝黑充、质保30天、支持开发票"
              : "Sponsored: Recommended Gemini 3-month top-up, GPT / Claude / Gemini top-up, 30-day warranty, invoices available"
          }
          onClick={() => trackEvent("click_recharge", { slot: "partner_section" })}
        >
          <img
            className="sponsor-banner-art"
            src={rechargeBanner}
            alt={
              zh
                ? "鼠鼠推荐：Gemini 3个月直充 42元，GPT / Claude / Gemini 代充，质保30天、拒绝黑充、支持开发票"
                : "Recommended: Gemini 3-month top-up, GPT / Claude / Gemini top-up, 30-day warranty, invoices available"
            }
            width={1024}
            height={124}
            decoding="async"
          />
          <span className="sponsor-banner-tag is-corner">{zh ? "推广" : "Sponsored"}</span>
        </a>

        <a
          className="sponsor-banner-card is-zhi1ke"
          href={ZHI1KE_URL}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-testid="sponsor-zhi1ke"
          aria-label={zh ? "推广：智一刻 AI 学术论文工作台" : "Sponsored: Zhi1ke AI academic writing studio"}
          onClick={() => trackEvent("click_zhi1ke", { slot: "partner_section" })}
        >
          <span className="sponsor-banner-icon is-zhi1ke" aria-hidden="true">
            <img src={zhi1keLogo} alt="" width={20} height={16} decoding="async" />
          </span>
          <span className="sponsor-banner-body">
            <span className="sponsor-banner-top">
              <strong className="sponsor-banner-title">
                {zh ? "从一个题目，到一篇论文初稿" : "From a topic to a first draft"}
              </strong>
              <span className="sponsor-banner-pill is-jade">
                {zh ? "智一刻 AI" : "Zhi1ke AI"}
              </span>
              <span className="sponsor-banner-tag">{zh ? "推广" : "Sponsored"}</span>
            </span>
            <span className="sponsor-banner-desc">
              {zh
                ? "毕业设计 · 开题综述 · 免费无限改稿，重复率与 AI 率不达标直接退。"
                : "Thesis & literature studio · Free unlimited revisions · Full refund guarantee."}
            </span>
          </span>
          <span className="sponsor-banner-cta">
            <span>{zh ? "免费生成提纲" : "Free outline"}</span>
            <span className="sponsor-banner-arrow" aria-hidden="true">→</span>
          </span>
        </a>
      </div>
    </aside>
  );
}
