import {test,expect} from '@playwright/test';
for(const width of [320,390,430]){
 for(const theme of ['light','dark']){
  test('V3.42 analytical views keep selection and reconcile '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const week=page.locator('#weekSection');
   await expect(week).toHaveAttribute('data-week-view','liquid');
   await week.locator('[data-day="1"]').click();
   const bars=week.getByRole('button',{name:'Gastos em barras'});
   await bars.click();await expect(bars).toBeFocused();await expect(bars).toHaveAttribute('aria-pressed','true');
   await expect(week).toHaveAttribute('data-week-view','bars');
   await expect(week.locator('[data-day="1"]')).toHaveAttribute('aria-pressed','true');
   await expect(week.locator('#weekDayDetail')).toContainText('74,00');
   const a=await week.locator('.nx-week-bar-fill').evaluateAll(els=>els.map(e=>({ratio:Number(e.dataset.ratio),height:e.getBoundingClientRect().height,container:e.parentElement.getBoundingClientRect().height})));
   expect(a).toHaveLength(4);for(const x of a)expect(x.height/x.container).toBeCloseTo(x.ratio,2);
   expect(a[0].ratio).toBe(1);expect(a[1].ratio).toBeCloseTo(74/126.8,5);
   await expect(week.locator('.nx-week-bar-unknown:visible')).toHaveCount(3);
   await expect(week.locator('.week-orb-canvas:visible')).toHaveCount(0);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-weekly-bars.png'),animations:'disabled'});
   await week.getByRole('button',{name:'Composição líquida'}).click();
   await expect(week.locator('.week-orb-canvas:visible')).toHaveCount(4);
   await expect(week.locator('[data-day="1"]')).toHaveAttribute('aria-pressed','true');
   await bars.click();await page.locator('#dock [data-tab="ads"]').click();await page.locator('#dock [data-tab="home"]').click();await expect(week).toHaveAttribute('data-week-view','bars');
   await page.locator('[data-action="goal"]').click();
   await expect(page.locator('.nx-goal-radial strong')).toHaveText('22,5%');
   await expect(page.locator('.nx-goal-value')).toHaveAttribute('stroke-dasharray','22.5 100');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-goal-radial.png'),animations:'disabled'});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);expect(errors).toEqual([]);
  });
 }
}
