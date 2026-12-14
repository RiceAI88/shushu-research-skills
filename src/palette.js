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
  primary: "#064D3B", warm: "#00815D", darkWarm: "#69F8BA",
  bg: "#FAFBFB", panel: "#FFFFFF", text: "#141D1C", muted: "#596966",
};

// 运行 npm run dev，访问 /?palette=1 试色。替换下一行即可发布选定色板。
export const PALETTE = HAMSTER;
