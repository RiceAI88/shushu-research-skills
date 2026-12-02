import {test,expect,openDisciplines} from './fixtures.js';
for (const width of [1280,390,320]) test(`filter panel and honest counts at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const filterRequests=[];
 page.on('request',r=>{if(/\/assets\/FilterControls-.*\.js$/.test(r.url()))filterRequests.push(r.url());});
 await page.goto('./#discipline=science');
 expect(filterRequests).toHaveLength(0);
 await expect(page.getByTestId('discipline-trigger')).toContainText('理学');
 await openDisciplines(page);
 await expect(page.locator('[data-discipline="science"]')).toHaveText(/^理学\d+$/);
 await expect(page.locator('.discipline-heading-meta')).toContainText(/当前结果 \d+：专业适用 \d+ ＋ 通用 \d+/);
 if (width > 760) {
  await page.keyboard.press('Escape');
 } else {
  await page.locator('.discipline-overlay .ant-drawer-close').click();
 }
 await expect(page.locator('#agentFilter')).not.toBeVisible();
 const trigger=page.getByRole('button',{name:/^筛选/});
 await trigger.click();
 const panel=page.getByRole('dialog',{name:'筛选条件'});
 await expect(panel).toBeVisible();
 await expect(panel.locator('#agentFilter')).toBeVisible();
 expect(filterRequests).toHaveLength(1);
 await panel.locator('#agentFilter').click();
 await page.locator('.ant-select-item-option[title="Claude Code"]').click();
 await expect(page).toHaveURL(/agent=claude-code/);
 await panel.locator('#sortSelect').click();
 await page.locator('.ant-select-item-option[title="最新收录"]').click();
 await expect(trigger).toContainText('2');
 await expect(panel.getByRole('button',{name:'完成',exact:true})).toHaveCount(0);
 await panel.getByRole('button',{name:'关闭',exact:true}).click();
 await expect(panel).not.toBeVisible();
 await trigger.click();
 await page.keyboard.press('Escape');
 await expect(trigger).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('clear visitor copy and recommendation link',async({page})=>{
 await page.goto('./');
 await expect(page.locator('h1')).toHaveText('找到适合你专业的科研 Skills');
 await expect(page.locator('.brand')).toContainText('科研鼠鼠 · Skills 导航站');
 await expect(page.getByRole('link',{name:'推荐 Skill',exact:true})).toHaveAttribute('href',/issues\/new\?template=recommend-repo.yml/);
 await expect(page.locator('.community-card')).toHaveCount(0);
 await expect(page.getByRole('button',{name:/加入各专业科研交流群/})).toBeVisible();
 await expect(page.getByTestId('gpt-recharge-ad')).toHaveCount(0);
 await expect(page.locator('.top-notice-partner')).toHaveCount(0);
 await expect(page.locator('.top-notice-bar')).toHaveCount(0);
 await expect(page.getByTestId('sponsor-card')).toHaveCount(1);
 // 分类说明位于「全部专业」浮层标题栏中
 await openDisciplines(page);
 await expect(page.getByRole('dialog',{name:'分类说明'})).not.toBeVisible();
 await page.getByRole('button',{name:'分类说明',exact:true}).click();
 await expect(page.getByRole('dialog',{name:'分类说明'})).toContainText('尚未核验专业归属');
});
