---
slug: codex-phone-verification-and-otp
order: 9
group: 账号与验证
card_title: Codex 手机验证与开启 OTP
badge: 实用教程
card_desc: Codex 客户端登录弹出「电话号码是必填项」怎么办？以及开启 OTP（MFA）防止二次验证
cover: guides/cover-codex-otp.jpg
title: Codex 登录卡在「电话号码是必填项」怎么办？顺手开启 OTP 彻底防止二次验证！
summary: 打开 OpenAI Codex 客户端登录 ChatGPT 账号时，直接跳到 auth.openai.com/add-phone 提示「电话号码是必填项」，填国内手机号直接报错？下面讲清楚怎么处理这个手机验证拦截，以及如何开启身份验证器（OTP）防止后续反复触发二次验证。
reading_time: 6 分钟
updated: 2026-12-22
---

打开 **OpenAI Codex 客户端** 点击 **`Sign in with ChatGPT`** 登录时，很多同学会被浏览器直接重定向到 `https://auth.openai.com/add-phone`，卡在下面这个 **「电话号码是必填项」** 的页面：

![OpenAI auth.openai.com/add-phone 实拍报错界面：提示「电话号码是必填项」，要求输入海外手机号接收一次性验证码](guides/codex-add-phone-problem.jpg)

哪怕你网页版 ChatGPT 平时能正常聊天、甚至已经是 Plus 会员，在 Codex 客户端点登录授权时，也很容易被这个页面拦住：

![OpenAI Codex 客户端界面实录：首次使用客户端授权登录 ChatGPT 账号时容易触发手机号安全核验](guides/openai-codex-docs.png)

## 1. 为什么会跳出「电话号码是必填项」？

这是 OpenAI 针对 Codex 客户端授权和新设备登录设置的**独立防滥用手机核验**：

- 只要当前代理 IP 质量差（机房 IP、万人共享节点、香港节点），或者账号从未绑定过有效验证方式，首次登录 Codex 客户端就非常容易触发 `add-phone` 拦截；
- 该页面明确不支持国内 `+86` 号段和大部分 VoIP 虚拟号（如 Google Voice）。

## 2. 卡在「电话号码是必填项」怎么解决？

1. **先换一条干净节点并开启虚拟网卡模式重试**：如果在香港/澳门节点或廉价共享节点下触发的，先在 Clash Verge 代理分组里切到一条干净的**美国、日本或新加坡**节点：

![Clash Verge 代理分组实录：将 ChatGPT / AI 平台分组固定在干净的美国、日本或新加坡节点](guides/clash-verge-overview.png)

同时回到 Clash Verge 首页开启 **「虚拟网卡模式（TUN）」**，确保 Codex 客户端和浏览器走同一条干净通道，关掉报错标签页重新点一次登录：

![Clash Verge 首页网络设置实录：开启虚拟网卡模式，让 Codex 客户端与浏览器保持同一网络出口](guides/clash-verge-settings-tun.png)

2. **用海外实体 SIM 卡或国外亲友的手机号验证**：如果手头有海外实体 SIM 卡，或者有在国外的亲友，直接借用他们的海外手机号填上去收一条一次性短信验证码，填完就能立刻解锁；
3. **没有海外手机号怎么处理？（千万别碰免费公开接码网）**：网上一搜就出来的免费公开接码号早就被刷烂拉黑了，填进去要么提示「该号码已达绑定上限」，要么勉强过了过两天直接封号。如果手头没有海外手机号，可以直接 **[点击这里扫码进交流群联系我协助处理](#community)**，或者直接前往 **[鼠鼠推荐 · AI代充（catfk.com/shop/1991）](https://catfk.com/shop/1991)**（正规稳定渠道，质保 30 天订阅，支持开发票），省得反复折腾接码把号弄废。

## 3. 重点：开启 OTP（多因素身份验证），防止以后反复触发二次验证

很多同学好不容易过了一关，过两天换实验室电脑、重装 Codex 客户端或清完缓存，又频繁被弹**邮箱二次验证**甚至再次触发风控验证。

**最有效的防二次验证办法，就是趁能登录 `chatgpt.com` 网页端时，立刻给账号开启 OTP（身份验证器应用 / MFA）**。开启后，账号在 OpenAI 风控体系里的信任度会大幅提高，日常登录直接输入验证器的 6 位动态码就能放行，不再反复折腾邮箱和短信验证。

## 4. 开启 OTP（身份验证器应用）完整步骤

### 第 1 步：装一个免费的 OTP 验证器（电脑或手机二选一）

- **电脑端（推荐，不用掏手机）**：在 Chrome 应用商店安装开源的 **「身份验证器（Authenticator）」** 扩展，固定在浏览器右上角，登录时点一下就能复制 6 位码：

![Chrome 应用商店「身份验证器」扩展实录：安装后点浏览器右上角即可直接扫描网页二维码并生成 6 位 OTP 动态码](guides/chrome-authenticator-ext.png)

- **手机端方案 A（推荐 2FAS Auth）**：在手机应用商店搜索安装免费开源的 **2FA Authenticator (2FAS)**，支持离线生成 6 位动态码和云备份：

![手机端 App Store 下载 2FAS Auth 实录：免费开源的两步验证器，支持离线生成 6 位 OTP 动态码](guides/mobile-ios-2fas.png)

- **手机端方案 B（Google Authenticator）**：也可以直接在手机应用商店下载官方的 **Google Authenticator**：

![手机端 App Store 下载 Google Authenticator 实录：扫码绑定后每 30 秒刷新一次 6 位动态验证码](guides/mobile-ios-google-auth.png)

### 第 2 步：在 ChatGPT 后台打开「身份验证器应用」开关

1. 浏览器打开 `chatgpt.com` 登录你的账号，点左下角头像进入 **「设置」**；
2. 在左侧菜单点击 **「账户安全与登录」**；
3. 在右侧找到 **「多因素身份验证 (MFA)」**，把 **「身份验证器应用」**（使用身份验证器应用生成的一次性验证码）右侧的开关打开：

![ChatGPT 账户安全与登录实录：点击左侧「账户安全与登录」，在右侧「多因素身份验证 (MFA)」中打开「身份验证器应用」开关](guides/chatgpt-mfa-authenticator.jpg)

4. 页面弹出绑定二维码后：
   - 电脑端直接点 Chrome「身份验证器」右上角扫描图标框选二维码（手机端打开 2FAS 或 Google Authenticator 点 `+` 扫码）；
   - 把验证器里跳出的 **6 位动态数字**填回网页输入框完成验证；
5. **务必保存恢复码（Recovery Code）**：绑定成功后页面会显示一串恢复码，立刻复制到备忘录或截屏存好（同时也建议把二维码下方的手动密钥记下来）。万一以后换电脑或丢了手机，靠恢复码才能解绑。

> [!TIP]
> 开启 OTP 之后，以后无论登 Codex 客户端还是网页版，输完密码直接填验证器里的 6 位动态码就能稳稳进入，彻底告别反复二次验证。
