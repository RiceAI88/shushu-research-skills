---
slug: antigravity-pro-model-unavailable
order: 9
group: 账号与验证
card_title: 开了会员但 Antigravity 模型用不了
badge: 年龄认证排查
card_desc: 网页版已显示 Gemini Pro 会员，但 Antigravity 高级模型仍提示付费方案不可用？3 步排查
cover: guides/cover-antigravity-pro-plan.jpg
title: 开了 Gemini Pro / Google One 会员，但 Antigravity 高级模型还是用不了？3 步排查（大概率是年龄认证）
summary: 网页版已经显示 Gemini Pro 会员状态，打开 Antigravity 选模型却依然灰掉提示「Available on paid plans. Not included with your current plan」，底部只显示起始配额？按这 3 步顺序查一遍，十有八九卡在谷歌账号的 18+ 年龄认证。
reading_time: 4 分钟
updated: 2026-12-29
---

最近不少同学反馈一个很让人摸不着头脑的情况：自己明明已经充好了 **Gemini Pro（Google One AI 会员）**，打开浏览器进 Gemini 网页版也清清楚楚显示着 Pro 会员标志，但一打开 **Antigravity 客户端** 切换模型，所有高级模型依然是灰色的，上面写着 **`Available on paid plans. Not included with your current plan.`**，最底下还挂着 **`Antigravity 起始配额`**：

![Antigravity 故障实录：模型列表提示 Available on paid plans. Not included with your current plan，底部仅显示起始配额](guides/antigravity-plan-not-included.png)

遇到这种情况先别急着找卖家撕逼，也别反复卸载重装软件。按下面这 **3 步顺序** 从轻到重查一遍，基本 5 分钟内就能定位到原因——其中**第 3 步（谷歌账号年龄认证）是踩坑率最高的元凶**。

---

## 第 1 步：确认订阅是否真实到账（别只看网页版角标）

有时候你用的是刚兑的卡密、或者别人拉的家庭组共享，网页端缓存可能已经亮了标志，但账号底层的账单和订阅状态其实还没真正生效（或者家庭组没有勾选共享给成员）。

1. 用电脑浏览器打开 Google 账号管理页：[myaccount.google.com/payments-and-subscriptions](https://myaccount.google.com/payments-and-subscriptions)
2. 点击左侧菜单里的 **「付款和订阅（Payments & subscriptions）」**，再点进右侧的 **「订阅 → 管理订阅」**，核对下面两件事：
   - 列表里确实能看到 **Google One / Google AI Pro** 处于 **「有效（Active）」** 状态，且有明确的下次续订/到期日期；
   - 确保右上角头像对应的这个 Gmail 邮箱，和你登录 Antigravity 客户端用的是**同一个账号**（很多人浏览器同时登了 3 个谷歌号，充到了 A 号，客户端登的却是 B 号）。

![账号管理实录：在「付款和订阅 → 管理订阅」中核对 Google One / Google AI Pro 是否处于「有效」状态](guides/google-payments-subscriptions-check.jpg)

如果这里压根没看到有效订阅，说明充值未完成或充错号了；如果这里清清楚楚显示有效，继续看第 2 步。

---

## 第 2 步：彻底退出并重新授权登录 Antigravity

如果你是**先登录了 Antigravity，之后才去充的 Gemini Pro 会员**，客户端本地大概率还缓存着你“免费起始配额”时期的旧登录凭证（Token），光点模型列表右上角的刷新按钮很多时候刷不过来。

1. 在 Antigravity 客户端里点击头像/设置，选择 **退出登录（Sign out）**；
2. **完全退出客户端进程**（macOS 按 `Cmd + Q`，Windows 右键系统托盘图标彻底退出，不要只点右上角叉号最小化）；
3. 确认代理节点稳定在美区/日区，且已经打开 **TUN 虚拟网卡模式**（避免客户端走直连导致授权状态刷新失败，详细设置见 [《外网怎么用不封号》](#guide/network-and-account-safety)）：

![网络检查实录：在 Clash Verge 设置中确认已开启 TUN 模式且节点固定在美国或日本](guides/clash-verge-settings-tun.png)

4. 重新打开 Antigravity 点击登录，在弹出的浏览器登录页里核对清楚**就是刚才查到有效订阅的那个 Gmail 邮箱**，重新完成一遍 OAuth 授权确认：

![重新授权实录：在浏览器 Google 登录页核对已开通会员的同一个 Gmail 账号并完成授权](guides/google-signin-page.png)

5. 授权跳转回 Antigravity 客户端后，再点开左下角模型列表看高级模型是否已经点亮。

> 如果重新授权登录后，底部还是写着 `Antigravity 起始配额`、高级模型依然标着 `付费方案 ↗`，那就直接看第 3 步——**大概率就是它卡住了你**。

---

## 第 3 步：检查谷歌账号的「年龄认证（18+）」是不是没过

这是目前遇到最多、也最隐蔽的坑：

**Google 对 Antigravity 和部分高级 AI 开发者模型有一道单独的 18+ 年龄合规门槛。** 哪怕你已经真金白银付了 Google One / Gemini Pro 会员费，网页版 Gemini 照样让你用，但只要你的谷歌账号**还没有通过年龄认证**，Antigravity 后端就会直接把你的付费模型资格静默拦截，前端表现出来就是图里那句 `Available on paid plans. Not included with your current plan.`。

![Google 官方年龄限制说明实录：访问有年龄限制的内容和功能时，需点击「验证您的年龄」完成 18+ 认证](guides/google-age-verify-official-help.png)

### 怎么自查并完成年龄认证？

1. 用登录该会员账号的浏览器，直接打开 Google 年龄验证入口：[myaccount.google.com/age-verification](https://myaccount.google.com/age-verification)
2. 如果页面提示 **「验证您的年龄（Verify your age）」**，按页面给出的选项选一种完成即可，**强烈优先选第一种**：
   - **自拍验证（最快、通过率最高）**：直接选 **「拍摄自拍照片 / 露脸视频验证」**，按屏幕提示正对光线拍一下即可。全程自动化估算，基本几分钟内就能秒过，不需要折腾外币卡，也是目前实测通过率最高的方案；
   - **信用卡或证件验证（备选）**：如果当前账号页面没有出现自拍选项，再考虑使用支持外币的信用卡做预授权（不会真扣费）或上传证件照进行审核。

![年龄验证实录：进入 myaccount.google.com/age-verification 后，优先选择「拍摄自拍照片」最快且通过率最高](guides/google-age-verification-selfie.jpg)

![Google 官方露脸自拍验证说明实录：点按「验证 → 自拍 → 继续」，按屏幕指引完成即可](guides/google-age-verify-selfie-help.png)

3. 验证通过并收到 Google 确认提示后，**再重复一遍第 2 步（彻底退出 Antigravity 并重新授权登录）**，模型列表里的付费模型和完整额度就会同步解锁。

---

## 常见追问

- **为什么我买的成品号网页版能用，但 Antigravity 还是提示用不了？**
  - 一是成品号本身没有做过 18+ 年龄验证；二是部分低价成品号属于特殊地区或曾被风控限制过 Antigravity 资格（仅保网页版 Gemini Pro）。买号或代充前最好先确认是否支持 Antigravity，遇到拿不准的也可以直接进 [科研鼠鼠交流群](#community) 问一句再下手。
- **重新登录时跳出 Verify 扫码/扫脸卡住怎么办？**
  - 可以直接看另一篇实录排障教程：[《被 Antigravity 弹 Verify 扫码/扫脸卡疯了？苹果/安卓通关步骤》](#guide/antigravity-qr-verification)。

![若重登时弹出 Choose a way to verify 拦截页，同样优先按另一篇实录教程走手机自拍或扫码通关](guides/antigravity-choose-verify.jpg)
