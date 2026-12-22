---
slug: network-and-account-safety
order: 0
group: 入门准备
card_title: 外网设置与防封号
badge: 新手必看
card_desc: 以 Clash Verge 为例：导入订阅、固定节点、开 TUN 模式与日常防封
cover: guides/cover-network-safety.jpg
title: 外网怎么用不封号？以 Clash Verge 为例讲透代理与防封设置
summary: 刚开通 Claude、ChatGPT 或 Gemini 账号，最容易踩的坑就是节点乱跳导致封号，或者网页能打开但桌面客户端一直超时。下面以 Clash Verge 为例，直接讲怎么配稳网络和避开封号。
reading_time: 5 分钟
updated: 2026-12-21
---

刚用上 Claude、ChatGPT、Gemini 或者各种桌面 AI 客户端时，很多人会碰到两个最头疼的问题：一是号刚充完没几天就被封了，二是浏览器明明能上谷歌和 GitHub，但 Antigravity、Claude Code、Codex 这些客户端一直转圈报错。

这两个问题基本都出在代理软件的设置上。下面直接以目前电脑端用得最多的 **Clash Verge** 为例，把从安装、选节点到开 TUN 模式的设置过一遍。

## 1. 下载安装 Clash Verge

去 Clash Verge 官方的 GitHub Releases 页面下载安装包（Windows 一般选 `x64-setup.exe`，苹果 M 系列芯片 Mac 选 `aarch64.dmg`，老款 Intel Mac 选 `x64.dmg`），双击安装即可：

![Clash Verge 官方 Releases 下载页：根据 Windows 或 macOS 系统选择对应安装包下载](guides/clash-verge-download.png)

> [!TIP]
> 如果你还没配好节点订阅，或者不确定选哪家线路稳，可以 **[点击这里扫码加入交流群](#community)**，直接问问同专业平时在用的方案。

## 2. 导入订阅链接

打开 Clash Verge 后，点左侧菜单的 **「订阅」**，把你的订阅地址粘贴到顶部输入框里，再点右侧的 **「导入」** 按钮：

![Clash Verge 导入订阅界面：在顶部输入框粘贴订阅链接后点击右侧导入](guides/clash-verge-import.png)

导入成功后下方会出现一张订阅卡片，点一下选中它（卡片亮起或带选中标记即生效）。

## 3. 给 AI 单独固定一个地区节点（防封核心）

很多号被封，不是因为问了什么敏感问题，而是**出口 IP 一天跨好几个国家**。比如上午在日本、下午自动切到美国、晚上掉回香港，平台风控会直接判定账号异常。

点 Clash Verge 左侧的 **「代理」**，看右上角的模式保持在 **「规则」**，然后在下面找到 **ChatGPT / AI平台 / 默认代理** 这几个分组：

![Clash Verge 代理分组界面：在规则模式下为 ChatGPT 和 AI 平台单独固定美国、日本或新加坡节点](guides/clash-verge-overview.png)

选节点时记住 3 条就行：

1. **优先固定在美国、日本或新加坡**：选好一个延迟低、能正常打开的节点后，就一直用它，别选「自动选择 / 负载均衡」这种会隔几分钟换一次 IP 的策略；
2. **避开香港和澳门节点**：Claude、ChatGPT、Gemini 官方都不支持港澳地区，一旦页面弹出 `Region not supported` 或 `Access denied`，先看代理组是不是落到了香港节点；
3. **尽量不用免费节点或万人共享的低价线路**：同一个 IP 下挂着几百个号高频发请求，只要有几个号触发风控，整条线路上的账号都很容易被连坐。

## 4. 网页能开但客户端一直超时？打开 Tun(虚拟网卡)模式

很多同学浏览器能正常搜谷歌、开 GitHub，但在 Antigravity、Claude Code、Codex 或 Cursor 里发一句“帮我装这个 Skill”，等半天却报：

```text
Failed to connect to github.com port 443: Connection timed out
或：fatal: unable to access 'https://github.com/...': Recv failure
```

原因是 Clash Verge 默认只开了 **「系统代理」**，它只管浏览器流量；桌面 AI 客户端和内置终端发出的请求默认不走系统代理，直接撞墙了。

解决办法很简单：回到 Clash Verge 的 **「首页」**，在 **「网络设置」** 卡片里点 **「虚拟网卡模式」** 标签，把里面的开关打开（打开后标签右上角会亮起绿点），同时保持右侧「代理模式」在 **「规则」**：

![Clash Verge 首页网络设置界面：在「网络设置」中切换到「虚拟网卡模式」打开开关（亮起绿点即生效），右侧保持「规则」模式](guides/clash-verge-settings-tun.png)

- **Windows** 首次开启会提示先安装服务模式（点提示条右侧的小扳手图标安装并允许管理员权限），装好后再打开开关；
- **macOS** 首次开启会要求输入开机密码授权网络扩展；
- **关键一步**：打开虚拟网卡模式后，**彻底退出再重新打开**你的 AI 客户端（Mac 按 `Command + Q`，Windows 在右下角托盘右键退出），客户端才会走新的虚拟网卡链路。

## 5. 日常防封习惯与常见报错排查

除了固定节点，主力科研账号（里面存着半个学期的文献笔记和对话记录）尽量固定在自己的常用电脑登录，不要和来路不明的共享号混登，也别贪便宜买盗刷黑卡充值的低价号。

遇到报错可以按下面这张表直接排查：

| 看到的提示 / 现象 | 常见原因 | 处理办法 |
| :--- | :--- | :--- |
| `Region not supported` / `Not available` | 当前节点落在了香港、澳门或不支持的地区 | 在 Clash Verge「代理」里手动切到**美国 / 日本 / 新加坡**节点 |
| `Connection timed out` / 一直转圈 | 只开了系统代理，桌面客户端没走代理 | 在「首页 → 网络设置」里打开 **虚拟网卡模式（TUN）**，并彻底重启 AI 客户端 |
| `403 Forbidden` / 频繁弹人机验证 | 当前线路 IP 用的人太多，触发了风控 | 在代理列表里换一条干净的美国/日本/新加坡节点 |
| 刚充完没几天提示账号被封 | 黑卡代充、多人共享号，或节点频繁跨国跳 | 用正规独享账号，固定单一地区节点和常用设备登录 |

如果自己没有海外银行卡续费，也可以直接使用 **[鼠鼠推荐 · AI代充（catfk.com/shop/1991）](https://catfk.com/shop/1991)**（GPT / Claude / Gemini 正规直充，拒绝黑充，质保 30 天订阅，支持开发票）。

---

网络配稳之后，点下方 **「下一篇」** 继续看 GitHub 怎么用。
