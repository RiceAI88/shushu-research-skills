// 内置色板。保留 RESEARCH 作为原版校色基准；只需修改文件末尾的 PALETTE。
export const RESEARCH = {
  primary: "#215AB5", warm: "#CB451C", bg: "#FAFBFC",
  panel: "#FFFFFF", text: "#111822", muted: "#5D6879",
};

export const IRIS = {
  primary: "#5D48B2", warm: "#B63B60", bg: "#F9F9FD",
  panel: "#FFFFFF", text: "#1D1930", muted: "#655F78",
};

export const INK = {
  primary: "#334D63", warm: "#A64A22", bg: "#F8F8F6",
  panel: "#FFFEFA", text: "#1E2328", muted: "#60686F",
};

// Logo 的深绿轮廓与薄荷色书封。亮底上将薄荷色压暗，保证小字可读。
export const HAMSTER = {
  primary: "#007747", warm: "#008A50", darkWarm: "#69F8BA",
  brand: "#00B96B", marker: "#FF8A34", tag: "#F3F6FA",
  bg: "#FFFFFF", panel: "#FFFFFF", text: "#111111", muted: "#595959",
};

// 运行 npm run dev，访问 /?palette=1 试色。替换下一行即可发布选定色板。
export const STUDIO = {
  primary: "#16161F", warm: "#FF6321", darkWarm: "#FF9969",
  brand: "#FF6321", marker: "#FF6321", tag: "#F4F2F0",
  bg: "#F5F4F3", panel: "#FFFFFF", text: "#060612", muted: "#69686E",
};

export const studioPreview = (import.meta.env?.VITE_STUDIO ?? (typeof process !== "undefined" ? process.env.VITE_STUDIO : undefined)) === "true";
export const PALETTE = studioPreview ? STUDIO : HAMSTER;
