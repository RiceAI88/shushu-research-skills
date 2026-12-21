---
slug: network-and-github-basics
order: 0
group: 零基础前置课
card_title: 第 0 课：外网与 GitHub
badge: 纯新手必看
card_desc: 3 分钟搞定代理 TUN 模式、GitHub 下载与隐藏文件夹
title: 第 0 课：外网防封避坑、客户端代理设置与 3 分钟看懂 GitHub
summary: 给第一次用海外 AI 客户端和 GitHub 的大学生/研究生：不讲代码原理，只讲 4 个卡住 90% 新手的实战坑——固定节点防封、客户端拉取超时开 TUN、零代码看懂 GitHub、显示 .claude 隐藏文件夹。
reading_time: 3 分钟
updated: 2026-12-21
---

如果你刚接触海外大模型客户端（Antigravity / Claude Code / Codex / Cursor）和 GitHub，装 Skill 前先花 2 分钟看完这 4 件事，能避开 90% 的报错和踩坑。

## 1. 外网环境与防封号 3 条铁律

1. **尽量固定一个地区节点**：使用 Claude / ChatGPT / Gemini 时，选定一个稳定地区（如美国、日本、新加坡等支持地区）长期使用，**不要今天切美国、明天切欧洲、后天切香港**，频繁跨区跳 IP 是触发官方风控封号的首要原因。
2. **避开不支持的地区**：香港、澳门及部分俄罗斯/中东节点无法直连 Claude / OpenAI / Gemini，遇到 `Region not supported` 或一直转圈时，先检查节点地区。
3. **还没配好稳定网络环境？** 出于合规考虑，本站正文不放置第三方网络工具链接；如有网络配置疑问，可直接点击右侧或顶栏的 **「交流群」**，在群里向同专业师兄师姐请教。

## 2. 网页能开 GitHub，为什么客户端装 Skill 一直超时？

这是校园网和宿舍里**最常见的天坑**：你开的代理工具默认只接管了“浏览器网页”，**桌面客户端（Antigravity / Claude Code / Codex）和终端默认不走代理**，所以让 AI 自动下载 Skill 时会报 `Connection timed out` 或 `Failed to connect to github.com`。

**一步解决（开 TUN 模式）**：

- 打开你常用的代理客户端设置，找到 **TUN 模式（虚拟网卡模式 / 增强模式 / 全局接管）** 并打开开关；
- Windows 用户首次开启时如提示“安装服务模式（Service Mode）”或管理员权限，点允许即可；
- 开启后**重启一下 AI 客户端**，再去发送安装口令，拉取 GitHub 仓库就会立刻通畅。

![未开 TUN 仅浏览器翻墙 vs 开启 TUN 模式全客户端直连 GitHub 对比示意](guides/tun-proxy-flow.svg)

> [!TIP]
> 如果你用的是学校实验室电脑、不方便开 TUN 模式，也可以直接用下面第 3 节的「浏览器下载 ZIP 手动拖进去」法，完全不依赖客户端联网拉取。

## 3. 完全不懂代码，3 分钟看懂 GitHub 页面

点开本站任意一个科研 Skill 的 GitHub 链接，满屏英文和代码文件其实你只需要认准 **2 个地方**：

![GitHub 页面零代码操作标注：认准右上角绿色 Code → Download ZIP 与下方 README 说明书](guides/github-download-zip.svg)

| 你在页面上看到的区域 | 你只需要做什么 |
| :--- | :--- |
| **往下滚动看到的大段图文说明（README）** | 这就是该 Skill 的“官方说明书”，里面写着它能干嘛、支持哪些软件、有哪些子技能和案例。 |
| **右上角绿色 `<> Code` 按钮 → `Download ZIP`** | 不会命令行也没关系，点它就能像下载普通压缩包一样把整个 Skill 下到电脑里解压。 |

**常见疑问**：GitHub 上标着 `MIT`、`Apache-2.0` 的科研 Skill 都是开源免费的，可以放心下载用在自己的课题和论文中（背后的大模型账号额度由你的客户端会员承担）。

## 4. 找不到 `.claude` 或 `.agents` 文件夹？（显示隐藏文件）

把科研 Skill 装进论文目录时，系统通常会自动创建 `.claude/skills/` 或 `.agents/skills/` 文件夹。**因为名字前面带了一个英文小圆点 `.`，电脑默认会把它隐藏起来**，很多同学以为没装上。

按下面对应系统操作一次就能立刻看到：

- **macOS（苹果电脑）**：打开访达（Finder）进入你的论文文件夹，同时按下键盘快捷键 **`Command + Shift + .`（句号键）**，隐藏文件夹会立刻以半透明图标显示出来（再按一次可隐藏回去）。
- **Windows 11**：打开文件夹顶部菜单，点击 **查看（View）→ 显示（Show）→ 勾选「隐藏的项目」**。
- **Windows 10**：打开文件夹顶部菜单，点击 **查看（View）→ 勾选右上角「隐藏的项目」**。

![macOS 与 Windows 显示 .claude / .agents 隐藏文件夹操作对照图](guides/hidden-folders.svg)

---

搞定上面 4 步后，你就可以点上方卡片挑一款最顺手的客户端（**零基础首选 Antigravity，写英文论文首选 Claude Code，跑统计建模首选 Codex**），5 分钟配好你的科研工作台！
