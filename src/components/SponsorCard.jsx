import React from "react";
import { trackEvent } from "../analytics";

const RECHARGE_URL = "https://catfk.com/shop/1991";

/**
 * 列表内原生推广卡：
 * - 与普通结果卡同尺寸、同描边，插在第 6 张卡片之后，不再占用首屏主路径
 * - 右上角固定「推广」浅标，链接带 rel="sponsored"
 * - 不展示第三方域名文本
 */
export function SponsorCard({ lang = "zh", variant = "card" }) {
  const zh = lang !== "en";
  return (
    <a
      className={`sponsor-card is-${variant}`}
      href={RECHARGE_URL}
      target="_blank"
      rel="sponsored noopener noreferrer"
      data-testid="sponsor-card"
      aria-label={zh ? "推广：专业 AI 订阅正规代充" : "Sponsored: official AI subscription top-up"}
      onClick={() => trackEvent("click_recharge", { slot: `native_${variant}` })}
    >
      <span className="sponsor-tag">{zh ? "推广" : "Sponsored"}</span>
      <span className="sponsor-icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c.5 4.6 3.4 7.5 8 8-4.6.5-7.5 3.4-8 8-.5-4.6-3.4-7.5-8-8 4.6-.5 7.5-3.4 8-8Z" />
        </svg>
      </span>
      <span className="sponsor-body">
        <strong>{zh ? "专业 AI 订阅正规代充" : "Official AI subscription top-up"}</strong>
        <span>
          {zh
            ? "ChatGPT · Claude · Gemini · Codex 官方渠道自动发货，正规账单可查，支持科研报销开票。"
            : "ChatGPT · Claude · Gemini · Codex via official channels, with invoices for research reimbursement."}
        </span>
      </span>
      <span className="sponsor-cta">{zh ? "立即选购 →" : "Top up →"}</span>
    </a>
  );
}
