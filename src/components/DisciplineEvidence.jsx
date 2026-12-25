import React from 'react';
import { profileFor } from '../disciplines';
import sources from '../../config/discipline-sources.json' with {type:'json'};

// 清洗抓取摘要中残留的 Markdown 粗斜体星号与 HTML 数字实体（如 &#127881;）
function cleanQuote(raw) {
  return String(raw || '')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
    })
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\*{2,3}([^*]+)\*{2,3}/g, '$1')
    .replace(/\*{2,3}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function DisciplineEvidence({ item, state }) {
  const reviewed = profileFor(item), zh = state.lang === 'zh';
  const profile = reviewed && {...reviewed,...sources[item.repo.toLowerCase()]};
  if (!profile) return null;
  return <section className="discipline-evidence">
    <span className="drawer-step-kicker">{zh ? 'EVIDENCE · 专业依据' : 'EVIDENCE · FIT'}</span>
    <h3>{zh ? '专业适用依据' : 'Discipline fit evidence'}</h3>
    <p>{zh ? profile.use_zh : profile.use_en}</p>
    <blockquote>{cleanQuote(profile.source_quote)}</blockquote>
    <a href={profile.source_url} target="_blank" rel="noopener noreferrer">{zh ? '查看官方文档 ↗' : 'Official documentation ↗'}</a>
    <span className="muted"> · {zh ? `文档核对 ${profile.reviewed_at}` : `Documentation reviewed ${profile.reviewed_at}`}</span>
  </section>;
}
