import {test,expect} from './fixtures.js';
test('tab selection slides one shared background and hover stays quiet',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('./');
 const tabs=page.locator('.page-tabs');const buttons=tabs.getByRole('tab');
 await expect(tabs).toHaveAttribute('data-section','ranking');
 const before=await tabs.evaluate(el=>getComputedStyle(el,'::before').transform);
 const typography=()=>buttons.evaluateAll(nodes=>nodes.map(node=>{
   const style=getComputedStyle(node);
   return [style.fontSize,style.fontWeight,node.getBoundingClientRect().width];
 }));
 const resting=await typography();
 for(const button of await buttons.all()){
   await button.hover();
   expect(await typography()).toEqual(resting);
 }
 await expect(buttons.nth(1)).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect(buttons.nth(1)).toHaveCSS('border-top-width','0px');
 await tabs.evaluate(el => {
   window.__tabSlidePositions=[];
   const until=performance.now()+650;
   const sample=()=>{ window.__tabSlidePositions.push(new DOMMatrixReadOnly(getComputedStyle(el,'::before').transform).m41); if(performance.now()<until)requestAnimationFrame(sample); };
   requestAnimationFrame(sample);
 });
 await buttons.nth(1).click();
 await expect.poll(()=>page.evaluate(()=>new Set(window.__tabSlidePositions.map(x=>Math.round(x))).size)).toBeGreaterThan(3);
 await expect(tabs).toHaveAttribute('data-section','insights');
 await expect.poll(()=>tabs.evaluate(el=>Number.parseFloat(getComputedStyle(el,'::before').transitionDuration))).toBeGreaterThan(0);
 await expect.poll(()=>tabs.evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el,'::before').transform).m41)).toBeGreaterThan(30);
 await expect(buttons.nth(1)).toHaveAttribute('aria-selected','true');
 await buttons.nth(0).click();await buttons.nth(1).click();await buttons.nth(0).click();
 await expect.poll(()=>tabs.evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el,'::before').transform).m41)).toBe(0);
 expect(before).toBe('matrix(1, 0, 0, 1, 0, 0)');
});
test('equal-width tabs keep the indicator aligned in English and support keyboard selection',async({page})=>{
 await page.goto('./#lang=en');const tabs=page.locator('.page-tabs');const buttons=tabs.getByRole('tab');
 const first=await buttons.nth(0).boundingBox();const second=await buttons.nth(1).boundingBox();expect(first.width).toBeCloseTo(second.width,1);
 await buttons.nth(0).focus();await page.keyboard.press('ArrowRight');await expect(buttons.nth(1)).toBeFocused();await expect(buttons.nth(1)).toHaveAttribute('aria-selected','true');
 await page.keyboard.press('Home');await expect(buttons.nth(0)).toBeFocused();await expect(buttons.nth(0)).toHaveAttribute('aria-selected','true');
});
test('reduced motion switches directly without sliding',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('./');
 const tabs=page.locator('.page-tabs');await tabs.getByRole('tab').nth(1).click();
 expect(await tabs.evaluate(el=>getComputedStyle(el,'::before').transitionDuration)).toBe('0s');
});

test('mobile content slides in both directions without moving the navigation or overflowing',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('./');
 const tabs=page.locator('.page-tabs');
 const switchTo=index=>tabs.evaluate(async (el,index)=>{
   const nav=el.closest('nav');
   const main=document.querySelector('#main');
   const height=nav.offsetHeight;
   el.querySelectorAll('[role=tab]')[index].click();
   await new Promise(resolve=>requestAnimationFrame(resolve));
   const motion=main.getAnimations().find(a=>a.effect.getKeyframes()[0].translate);
   const offset=parseFloat(motion?.effect.getKeyframes()[0].translate);
   const overflow=document.documentElement.scrollWidth-innerWidth;
   await motion?.finished;
   return {direction:Math.sign(offset),shift:nav.offsetHeight-height,overflow};
 },index);
 expect(await switchTo(1)).toEqual({direction:1,shift:0,overflow:0});
 expect(await switchTo(0)).toEqual({direction:-1,shift:0,overflow:0});
});

for (const theme of ['light', 'dark']) {
  test(`selected navigation has a solid fill and readable text in ${theme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('./');
    const tabs = page.locator('.page-tabs');
    const fill = await tabs.evaluate(el => {
      const style = getComputedStyle(el, '::before');
      return [style.backgroundColor, style.backgroundImage, style.boxShadow];
    });
    expect(fill.slice(1)).toEqual(['none', 'none']);
    expect(fill[0]).not.toBe('rgba(0, 0, 0, 0)');
    const label = tabs.locator('[aria-selected="true"] span').first();
    await expect(label).not.toHaveCSS('color', fill[0]);
  });
}
