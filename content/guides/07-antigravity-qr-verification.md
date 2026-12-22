---
slug: antigravity-qr-verification
order: 8
group: 账号与验证
card_title: 反重力 Verify 扫码/扫脸通关
badge: 实测有效
card_desc: 登录 Antigravity 弹出 Verify 要求扫码或扫脸？苹果与安卓两套实测通过方法
cover: guides/cover-antigravity-qr.jpg
title: 被 Antigravity 弹 Verify 扫码/扫脸卡疯了？苹果/安卓亲测通关反重力身份验证！
summary: 登录 Google Antigravity（反重力）被弹窗 Verify 要求扫码或手机自拍扫脸，扫完卡死、点扫脸还报 400 错误？下面给出苹果和安卓两套亲测有效的认证方法，以及扫脸报 400 的解决办法。
reading_time: 5 分钟
updated: 2026-12-22
---

很多同学装好 **Google Antigravity（反重力）** 后，刚点登录就被弹窗 **`Verify`（`Verification required` / `Verify your account`）** 拦在外面：页面丢给你一个二维码，要求手机扫码验证，或者让你用手机做**自拍扫脸（Live Selfie）**，不通过根本进不去工作区。

![Antigravity 登录弹出 Verify 扫码/扫脸身份验证界面示意图：保持电脑端此窗口打开，按下方对应手机类型操作](guides/antigravity-verify-problem.png)

## 1. 为什么会弹 Verify？扫脸安全吗？

这不是软件装坏了，而是 Google 对新设备、节点 IP 跳动或账号归属地触发了**设备二次验证（Device Verification）**。

其中部分账号会弹出**手机自拍扫脸（Live Selfie）**，这只是 Google 的**活体人机校验**（防脚本批量注册），不涉及实名 KYC，正常按提示拍就行。

下面按你手头的手机类型，直接选对应方法操作：

## 2. 苹果手机（iPhone / iPad）：不用登录 YouTube，原相机直扫过验证

苹果设备完全不需要下载 Gmail，也**不需要在 YouTube 里登录账号**，按下面 4 步直接过：

1. **电脑和手机连同一个 Wi-Fi，切同地区节点**：电脑 Clash Verge 先固定在干净的**美国、日本或新加坡**节点（建议在首页开启虚拟网卡模式），手机也连同一 Wi-Fi 并挂**亚太或同地区节点**：

![Clash Verge 首页网络设置实录：开启虚拟网卡模式并固定在单一稳定地区节点](guides/clash-verge-settings-tun.png)

2. **手机提前下好 YouTube App（全程不用登录）**：在 App Store 搜索下载官方 **YouTube** App 放在手机里即可，**不用打开、也不用登录任何账号**：

![App Store 下载 YouTube 官方 App：装好放在桌面即可，全程不需要登录账号](guides/ios-youtube-appstore.png)

3. **打开 iPhone 原相机对准电脑二维码（别用微信扫）**：电脑端 Verify 二维码页面保持打开别关，用苹果自带相机对准二维码，画面下方会自动弹出黄色的 **YouTube** 快捷跳转按钮，点一下跳转过去：

![iPhone 原相机扫码实拍：对准电脑上的 Verify 二维码后，画面下方会自动弹出黄色 YouTube 快捷跳转按钮](guides/ios-camera-scan-yt.jpg)

4. **按页面提示完成确认或发短信验证**：跳转后会直接拉起 Google 官方验证流程（如果拉起国际短信界面，确认手机卡已开国际漫游且收信号码带 `+886` / `+69` 等国际区号直接发送），几秒后电脑端 Antigravity 自动放行。

## 3. 安卓手机：下载 Google Play 登录任意邮箱 + 手机自带扫码通关

用安卓手机的同学也很简单，**不需要登录跟扫码相同的 Google 账号**：

1. **电脑和手机保持稳定外网环境**：尽量切到同一地区干净节点（如美国、日本或新加坡），电脑端 Verify 二维码页面保持打开；
2. **安卓手机下载安装 Google Play 商店**：安装好后打开 **Google Play**，随便登录一个你能正常登上去的 **Google 邮箱**即可（**不需要和电脑上要登录 Antigravity 的是同一个邮箱**）：

![Google Play 商店界面实录：安卓端安装后登录任意一个可用的 Google 邮箱即可](guides/android-google-play.png)

3. **用安卓手机自带的扫码功能扫电脑二维码**：打开手机自带相机或系统扫一扫（不要用微信扫），直接扫描电脑屏幕上的 Verify 二维码，按手机屏幕弹出的提示点击确认或完成验证，电脑端同样能顺利认证通过。

## 4. 遇到「手机自拍扫脸报 400 错误」怎么办？

如果在认证环节选择了手机自拍扫脸（Live Selfie），但网页直接提示 **`400 Bad Request`（服务器无法处理请求）**，这几乎 100% 是因为**电脑 Chrome 浏览器同时登录了多个 Google 账号导致串号**（浏览器默认用了账号 A，但反重力要验证的是账号 B）。

**解决办法**：点 Chrome 右上角头像 → **「添加」→「不登录账号继续」**（或直接打开**无痕窗口**），在这个干净的窗口里**只登录你要验证的那一个 Google 账号**，再重新点 Verify 验证链接，400 报错立刻消失。

> [!TIP]
> 登录通过后，记得把代理节点固定在单一地区（美/日/新），不要频繁跨国切换，能避免反复再弹 Verify。
