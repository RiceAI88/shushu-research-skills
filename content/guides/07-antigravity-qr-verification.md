---
slug: antigravity-qr-verification
order: 8
group: 账号与验证
card_title: 反重力 Verify 扫码/扫脸通关
badge: iOS / Android
card_desc: 登录 Antigravity 弹出 Verify 要求扫码或扫脸？苹果与安卓操作步骤
cover: guides/cover-antigravity-qr.jpg
title: 被 Antigravity 弹 Verify 扫码/扫脸卡疯了？苹果/安卓亲测通关反重力身份验证！
summary: 登录 Google Antigravity（反重力）时卡在 Further action is required 页面，点 Verify 后要求扫码或手机自拍扫脸，扫完卡死、点扫脸还报 400 错误？下面给出苹果和安卓各自的操作步骤。
reading_time: 5 分钟
updated: 2026-12-22
---

很多同学装好 **Google Antigravity（反重力）** 后，刚登完 Google 账号，客户端主界面直接弹出一屏黑底提示 **`Further action is required to use Antigravity`**，让你点 **`Verify`** 按钮去验证账号：

![Antigravity 客户端真实拦截画面：提示 Further action is required to use Antigravity，需点击 Verify 完成验证](guides/antigravity-further-action.jpg)

点完 **`Verify`** 跳转到浏览器后，就会出现下面这个 **`Choose a way to verify`** 验证选择页，提供 **`Scan QR code`（手机扫码验证）** 和 **`Take a selfie with your phone`（手机自拍录短视频扫脸）** 两个选项：

![点 Verify 后的真实选择页面：提供 Scan QR code（手机扫码）与 Take a selfie with your phone（手机自拍扫脸）两种方式](guides/antigravity-choose-verify.jpg)

## 1. 为什么会弹 Verify？扫脸安全吗？

这不是软件装坏了，而是 Google 对新设备、节点 IP 跳动或账号归属地触发了**设备二次验证**。

页面里的 **`Take a selfie with your phone`**（用手机录一段不同角度的自拍短视频）只是 Google 的**活体人机校验**（防脚本批量注册），不涉及实名 KYC，正常按提示拍就行。

下面按你手头的手机类型，直接选对应方法操作：

## 2. 苹果手机（iPhone / iPad）：不用登录 YouTube，原相机直扫过验证

苹果设备完全不需要下载 Gmail，也**不需要在 YouTube 里登录账号**，按下面 4 步直接过：

1. **电脑和手机连同一个 Wi-Fi，切同地区节点**：电脑 Clash Verge 先固定在干净的**美国、日本或新加坡**节点（建议在首页开启虚拟网卡模式），手机也连同一 Wi-Fi 并挂**亚太或同地区节点**：

![Clash Verge 首页网络设置实录：开启虚拟网卡模式并固定在单一稳定地区节点](guides/clash-verge-settings-tun.png)

2. **手机提前下好 YouTube App（全程不用登录）**：在 iPhone 的 App Store 搜索下载官方 **YouTube** App 放在手机里即可，**不用打开、也不用登录任何账号**：

![iPhone 手机端 App Store 下载 YouTube 官方 App：装好放在桌面即可，全程不需要登录账号](guides/mobile-ios-youtube.png)

3. **在电脑端点 `Scan QR code`，用 iPhone 原相机对准二维码（别用微信扫）**：电脑端二维码页面保持打开别关，用苹果自带相机对准二维码，画面下方会自动弹出黄色的 **YouTube** 快捷跳转按钮，点一下跳转过去；
4. **按页面提示完成确认或发短信验证**：跳转后会直接拉起 Google 官方验证流程（如果拉起国际短信界面，确认手机卡已开国际漫游且收信号码带 `+886` / `+69` 等国际区号直接发送），几秒后电脑端验证通过，回到 Antigravity 点 **`Sign in again`** 即可正常进入工作区。

## 3. 安卓手机：下载 Google Play 登录任意邮箱 + 手机自带扫码通关

用安卓手机的同学也很简单，**不需要登录跟扫码相同的 Google 账号**：

1. **电脑和手机保持稳定外网环境**：尽量切到同一地区干净节点（如美国、日本或新加坡），电脑端 Verify 二维码页面保持打开；
2. **安卓手机下载安装 Google Play 商店**：安装好后在手机上打开 **Google Play**，随便登录一个你能正常登上去的 **Google 邮箱**即可（**不需要和电脑上要登录 Antigravity 的是同一个邮箱**）：

![安卓手机端 Google Play 商店界面实录：安装后登录任意一个可用的 Google 邮箱即可](guides/mobile-android-google-play.png)

3. **用安卓手机自带的扫码功能扫电脑二维码**：打开手机自带相机或系统扫一扫（不要用微信扫），直接扫描电脑屏幕上的 Verify 二维码，按手机屏幕弹出的提示点击确认或完成验证，电脑端同样能顺利认证通过。

## 4. 遇到「手机自拍扫脸报 400 错误」怎么办？

如果在 **`Choose a way to verify`** 页面选择了 **`Take a selfie with your phone`**，但点进去直接提示 **`400 Bad Request`（服务器无法处理请求）**，这几乎 100% 是因为**电脑 Chrome 浏览器同时登录了多个 Google 账号导致串号**（浏览器默认用了账号 A，但反重力要验证的是账号 B）。

**解决办法**：点 Chrome 右上角头像 → **「添加」→「不登录账号继续」**（或直接打开**无痕窗口**），在这个干净的窗口里**只登录你要验证的那一个 Google 账号**，再重新点 Verify 验证链接，400 报错立刻消失：

![Google 登录页实录：在纯净 Chrome 配置文件或无痕窗口中仅登录目标 Google 账号，避免多账号串号触发 400 错误](guides/google-signin-page.png)

> [!TIP]
> 登录通过后，记得把代理节点固定在单一地区（美/日/新），不要频繁跨国切换，能避免反复再弹 Verify。如果依然卡住，也可以 **[点击这里扫码进交流群](#community)** 问问其他同学是怎么处理的。
