---
slug: codex-phone-verification-and-otp
order: 9
group: 账号与验证
card_title: Codex 手机验证与开启 OTP
badge: 实用教程
card_desc: 遇到手机验证怎么处理，以及给 OpenAI 账号开启 OTP（2FA）动态验证码
cover: guides/cover-codex-otp.jpg
title: Codex 登录要手机验证怎么办？开启 OTP（2FA）验证器教程
summary: 用 VS Code 插件或桌面端登录 OpenAI Codex 时，有时会遇到手机短信验证或频繁要求邮箱验证。下面讲清楚手机验证怎么避坑，以及如何给账号开启 OTP（两步验证器），以后登录输 6 位动态码就能秒过。
reading_time: 6 分钟
updated: 2026-12-22
---

装好 **OpenAI Codex** 的 VS Code 插件或桌面端后，点击 **`Sign in with ChatGPT`** 登录时，部分同学会碰到两个问题：一是新号或刚切换节点的账号弹出**手机号码验证（Phone verification）**，国内 `+86` 手机号填进去直接报错；二是每次换设备或重启客户端都要反复收邮箱验证码，非常麻烦。

![VS Code Codex 扩展实录：认准 OpenAI 官方蓝标插件，安装后直接点击 Sign in with ChatGPT 登录](guides/vscode-codex-extension.png)

## 1. 遇到「需要手机验证」怎么办？

OpenAI 目前对国内 `+86` 手机号以及部分虚拟号段不支持验证，遇到要求验证手机号时，按优先级用下面 3 种方式处理：

1. **直接登录你已有的 ChatGPT 账号，不要点新建**：如果平时网页版已经在用 ChatGPT Plus / Pro 账号，Codex 插件里直接点 **`Sign in with ChatGPT`** 复用已有账号即可，一般不会再次索要手机号。

![OpenAI Codex 官方界面实录：直接使用已有的 ChatGPT Plus / Pro 账号授权即可，无需单独申请 API Key](guides/openai-codex-docs.png)

2. **检查代理节点是不是落在了香港或高风险 IP**：节点落在港澳或万人共享的廉价线路，登录时非常容易触发额外的手机/风控验证。先在 Clash Verge 把节点固定到**美国、日本或新加坡**干净线路，再重新发起登录。
3. **千万不要用免费的公开接码网站**：网上一搜就出来的免费公开接码号码，早就被成百上千人注册过 OpenAI，填上去大概率直接报错，就算勉强过了也会在几天内触发风控封号。如果手头没有稳定的海外号或海外卡，可以直接用右侧栏的 **鼠鼠推荐 · AI代充**（正规稳定渠道，质保 30 天订阅，支持开发票）。

## 2. 什么是 OTP？为什么要给 OpenAI 账号开启？

**OTP（One-Time Password，也叫 2FA / TOTP 两步验证）** 就是每 30 秒自动刷新一次的 **6 位动态数字验证码**。给你的 ChatGPT / Codex 账号开启 OTP 后有两大好处：

- **换电脑、登 Codex 客户端直接秒过**：不再等延迟极高的邮箱验证码，也不再担心收不到短信；
- **大幅降低异常风控与被盗风险**：开启 2FA 的账号在 OpenAI 风控系统里可信度更高，平时写论文跑实验更稳。

## 3. 第一步：准备一个免费的 OTP 验证器（手机或电脑二选一）

选下面任意一款免费工具装好就行，不需要花钱：

- **电脑端（最顺手，不用掏手机）**：在 Chrome 应用商店安装开源的 **「身份验证器（Authenticator）」** 扩展，点一下浏览器右上角就能直接复制 6 位验证码：

![Chrome 应用商店「身份验证器」扩展实录：安装后点浏览器右上角即可直接扫描网页二维码并生成 6 位 OTP 动态码](guides/chrome-authenticator-ext.png)

- **手机端（推荐 2FAS 或 Google Authenticator）**：iPhone 在 App Store、安卓在应用商店搜索 **`2FAS Auth`**（免费开源、支持云备份）或 **`Google Authenticator`** 安装：

![2FAS Auth 官网实录：免费开源的手机端 2FA 验证器，支持离线生成 6 位 OTP 动态口令](guides/authenticator-2fas.png)

## 4. 第二步：在 ChatGPT 账号里开启 OTP（多重身份验证）

1. 打开 `chatgpt.com` 并登录你的账号；
2. 点击页面左下角你的头像 → 选择 **`Settings（设置）`**；
3. 在左侧菜单点击 **`Security（安全）`**，找到 **`Multi-factor authentication（多重身份验证）`**，点击右侧的 **`Enable（开启）`**；
4. 页面会弹出一个**绑定二维码**（二维码下方有一串字母数字组成的 **Secret Key / 手动密钥**）：
   - 用手机打开 **2FAS / Google Authenticator** 点 `+` 号扫描这个二维码；
   - 如果用电脑 Chrome「身份验证器」插件，直接点插件右上角的扫描图标框选网页上的二维码即可；
5. 验证器里会立刻跳出一组 **6 位数字**（每 30 秒刷新一次），把它填回 OpenAI 网页的输入框点 **`Continue（继续）`**；
6. **最关键一步：保存恢复码（Recovery Code）**！绑定成功后页面会显示一串恢复码，**立刻复制存进备忘录或截屏保存到安全位置**。万一以后换手机丢了验证器，靠这串恢复码才能解绑找回账号。

> [!TIP]
> **小技巧**：绑定二维码弹出时，顺手把二维码下方的那串 **32 位手动密钥**也一起备份下来。以后哪怕换新电脑或同时想在手机和电脑两个验证器里同步看 6 位码，直接把这串密钥填进去就能生成完全一模一样的动态验证码。

## 5. 开启后怎么登录 Codex？

以后在 VS Code Codex 插件、Codex 桌面端或换一台新电脑登录时：

1. 输入邮箱和密码后，页面会直接让你输入 **6 位 Authenticator 验证码**；
2. 点开手机验证器或浏览器右上角的「身份验证器」插件，复制那 6 位数字粘贴进去回车，立刻完成登录。
