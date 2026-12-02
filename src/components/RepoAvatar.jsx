import React, { useState } from "react";

// GitHub 作者头像：加载失败（离线、被墙、组织无头像）时回退为首字母方块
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
  return (
    <img
      className={cls}
      src={`https://avatars.githubusercontent.com/${encodeURIComponent(owner)}?s=${size * 2}`}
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
