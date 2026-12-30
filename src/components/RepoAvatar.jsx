import React, { useState } from "react";
import { LOCAL_AVATARS } from "../localAvatars";
import { studioPreview } from "../palette";

// GitHub 作者头像：热门 66 位作者优先走同域本地轻图（零 GitHub 跨域阻塞），其余回退远程头像与首字母方块
export function RepoAvatar({ owner = "", size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);
  const letter = (owner.replace(/[^A-Za-z0-9]/g, "")[0] || owner[0] || "?").toUpperCase();
  const cls = `repo-avatar repo-avatar-${size}${className ? ` ${className}` : ""}`;
  if (!owner || failed) {
    return (
      <span className={`${cls} is-fallback`} aria-hidden="true">
        {letter}
      </span>
    );
  }
  const ownerKey = owner.toLowerCase();
  const baseUrl = import.meta.env?.BASE_URL || "/";
  const src = LOCAL_AVATARS.has(ownerKey)
    ? `${baseUrl}assets/avatars/${encodeURIComponent(ownerKey)}.jpg`
    : `https://avatars.githubusercontent.com/${encodeURIComponent(owner)}?s=${size * 2}`;
  return (
    <img
      className={cls}
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      aria-hidden="true"
      onError={() => setFailed(true)}
    />
  );
}

// Project marks are keyed by repository, never by a changing rank.
const marks = {
  "firecrawl/firecrawl": [
    "fire",
    <path
      d="M14 2c1 5-4 7-4 10-1-2-2-3-4-4 1 5-3 5-2 10 1 3 4 4 6 4-3-4 2-6 3-9 1 4 5 5 1 9 9-2 8-12 0-20"
      stroke="none"
      fill="currentColor"
    />,
  ],
  "Imbad0202/academic-research-skills": [
    "book",
    <path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-4-1-7-1-10 1v14M5 9h4m6 0h4" />,
  ],
  "K-Dense-AI/scientific-agent-skills": [
    "atom",
    <>
      <ellipse cx="12" cy="12" rx="10.6" ry="4.3" />
      <ellipse cx="12" cy="12" rx="10.6" ry="4.3" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10.6" ry="4.3" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>,
  ],
  "Yuan1z0825/nature-skills": [
    "leaf",
    <path d="M5 19C1 11 7 3 21 3c1 13-7 19-16 16L2 22m3-3L16 8" />,
  ],
  "wanshuiyin/Auto-claude-code-research-in-sleep": [
    "lab",
    <path d="M9 3h6M10 3v6L3 19q-1 2 1 2h16q2 0 1-2L14 9V3m-8 12h12" />,
  ],
  "Imbad0202/academic-research-skills-codex": ["terminal", <path d="M3 6l6 6-6 6m9-1h9" />],
  "Companion-Inc/feynman": [
    "atom",
    <path d="M4 5l4.5 7L4 19M20 5l-4.5 7 4.5 7M8.5 12c1.2-2 2.3 2 3.5 0s2.3 2 3.5 0" />,
  ],
};

export function ProjectIcon({ repo }) {
  // Studio 模式下统一展示真实作者圆形头像（热门 66 位已本地化）
  if (studioPreview) {
    return <RepoAvatar owner={repo.split("/")[0]} size={40} />;
  }
  const mark = marks[repo];
  if (!mark) return <RepoAvatar owner={repo.split("/")[0]} size={40} />;
  return (
    <span className={`project-icon icon-${mark[0]}`} aria-hidden="true">
      <svg
        width="25"
        height="25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        viewBox="0 0 24 24"
      >
        {mark[1]}
      </svg>
    </span>
  );
}
