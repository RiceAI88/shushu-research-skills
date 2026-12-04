import React from "react";
import { trackEvent } from "../analytics";
import zhi1keLogo from "../assets/zhi1ke-logo.png";

const RECHARGE_URL = "https://catfk.com/shop/1991";
const ZHI1KE_URL = "https://zhi1ke.com?pic=6PEB";

/**
 * 独立合作与自营推广区块：
 * - 从榜单结果卡流中完全抽离，以独立 2 列精致横卡陈列在「本周精选」与筛选栏之间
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
      <div className="sponsor-section-head">
        <span className="sponsor-section-label">
          {zh ? "科研工具与服务推荐" : "Research tools & partners"}
        </span>
        <span className="sponsor-section-rule" aria-hidden="true" />
      </div>
      <div className="sponsor-section-grid">
        <a
          className="sponsor-banner-card is-recharge"
          href={RECHARGE_URL}
          target="_blank"
          rel="sponsored noopener noreferrer"
          data-testid="sponsor-card"
          aria-label={zh ? "推广：专业 AI 订阅正规代充" : "Sponsored: official AI subscription top-up"}
          onClick={() => trackEvent("click_recharge", { slot: "partner_section" })}
        >
          <span className="sponsor-banner-icon is-recharge" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3c.5 4.6 3.4 7.5 8 8-4.6.5-7.5 3.4-8 8-.5-4.6-3.4-7.5-8-8 4.6-.5 7.5-3.4 8-8Z" />
            </svg>
          </span>
          <span className="sponsor-banner-body">
            <span className="sponsor-banner-top">
              <strong className="sponsor-banner-title">
                {zh ? "专业 AI 订阅正规代充" : "Official AI Subscription Top-up"}
              </strong>
              <span className="sponsor-banner-pill is-warm">
                {zh ? "本站自营" : "Self-operated"}
              </span>
              <span className="sponsor-banner-tag">{zh ? "推广" : "Sponsored"}</span>
            </span>
            <span className="sponsor-banner-desc">
              {zh
                ? "ChatGPT · Claude · Gemini · Codex 官方渠道自动发货，正规账单可查，支持科研报销开票。"
                : "ChatGPT · Claude · Gemini · Codex via official channels, with invoices for research reimbursement."}
            </span>
          </span>
          <span className="sponsor-banner-cta">
            <span>{zh ? "立即选购" : "Top up"}</span>
            <span className="sponsor-banner-arrow" aria-hidden="true">→</span>
          </span>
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
