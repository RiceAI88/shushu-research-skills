import { test as base, expect } from "@playwright/test";

// Exercise the entry promotion in its own spec. Other UI tests start unobstructed.
export const test = base.extend({
  showEntryNotice: [false, { option: true }],
  page: async ({ page, showEntryNotice }, use) => {
    if (showEntryNotice) {
      await page.addInitScript(() => {
        window.__ARS_NOTICE_DELAY_MS = 0;
      });
    } else {
      await page.addInitScript(() => {
        // Use the current test clock with a small margin: getItem runs after claimNoticeSlot captures now.
        const getItem = Storage.prototype.getItem;
        Storage.prototype.getItem = function(key) {
          return key === "prs-recharge-notice-shown-v2" ? String(Date.now() - 1000) : getItem.call(this,key);
        };
      });
    }
    // Never send automated test events to the real analytics accounts.
    await page.route("https://*.clarity.ms/**", route => route.abort());
    await page.route("https://*.51.la/**", route => route.abort());
    // GitHub 头像走外网，测试中统一拦截，验证首字母回退且避免网络抖动
    await page.route("https://avatars.githubusercontent.com/**", route => route.abort());
    // 独立资产仓预览图走 jsDelivr 外网 CDN，E2E 中返回 1x1 占位 PNG 避免 CI 外网抖动阻塞 load
    const pixelPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
      "base64",
    );
    await page.route("https://cdn.jsdelivr.net/**", route =>
      route.fulfill({ status: 200, contentType: "image/png", body: pixelPng }),
    );
    await use(page);
  },
});
export { expect };

export function cssRgb(hex) {
  return "rgb(" + hex.slice(1).match(/../g).map(pair => parseInt(pair, 16)).join(", ") + ")";
}

// 榜单页的收录范围已并入「筛选」面板；数据洞察页仍为独立「收录范围」弹层
export async function openScope(page) {
 const scope=page.getByRole('button',{name:/^(收录范围|Scope)/}).first();
 const trigger=await scope.isVisible().catch(()=>false)?scope:page.getByRole('button',{name:/^(筛选|Filters)/}).first();
 if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.click();
 await expect(trigger).toHaveAttribute('aria-expanded','true');
}

// 打开单行筛选栏左侧的「全部专业」双栏浮层（桌面 Popover / 手机 Drawer）
export async function openDisciplines(page) {
 const trigger=page.getByTestId('discipline-trigger');
 if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.click();
 await expect(trigger).toHaveAttribute('aria-expanded','true');
}

// 通过单行筛选栏右侧的排序下拉切换排序方式
export async function chooseSort(page, label) {
 const trigger=page.getByTestId('sort-dropdown-trigger');
 if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.click();
 await page.locator('.sort-dropdown-menu').getByRole('button',{name:label,exact:true}).click();
}

// 手机端顶栏导航收纳在三横杠菜单内，窄屏测试点击顶栏 tab 或入口前先按需展开
export async function openMobileNavIfNeeded(page) {
 const toggle=page.getByTestId('mobile-nav-toggle');
 if(await toggle.isVisible().catch(()=>false)){
  if(await toggle.getAttribute('aria-expanded')!=='true'){
   await toggle.click();
   await expect(toggle).toHaveAttribute('aria-expanded','true');
  }
 }
}
