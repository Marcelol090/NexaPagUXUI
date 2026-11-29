import {test,expect} from '@playwright/test';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.49–54 integrated analytics, character, commerce and scroll '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone'),dock=page.locator('#dock');
   if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const area=await page.evaluate(()=>[.03,.1,.25,.5,.75,.9,.97].flatMap(q=>[0,1.7,4.8].map(p=>Math.abs(window.NexaLiquidDebug.liquidSurface350(q,p,0,1).area-q))));
   expect(Math.max(...area)).toBeLessThan(.002);
   await dock.locator('[data-tab="expenses"]').click();
   const summary=phone.locator('.nx-category-summary');
   await summary.locator('[data-nx-category-view="radial"]').click();
   await expect(summary.locator('.nx349-radial')).toBeVisible();await expect(summary.locator('.nx-category-distribution')).toBeHidden();
   const shares=await summary.locator('[data-nx-ring-share]').evaluateAll(els=>els.map(x=>+x.dataset.nxRingShare));
   expect(shares.reduce((a,b)=>a+b,0)).toBeCloseTo(100,6);
   if(width===390){await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await phone.screenshot({path:info.outputPath(theme+'-radial.png'),animations:'disabled'});await summary.screenshot({path:info.outputPath(theme+'-radial-module.png'),animations:'disabled'});}
   await summary.locator('[data-nx-category-view="compare"]').click();
   const bars=await summary.locator('.nx349-compare em').evaluateAll(els=>els.map(x=>x.getBoundingClientRect().width/x.parentElement.getBoundingClientRect().width));
   expect(bars[0]).toBeCloseTo(1,2);expect(bars[1]).toBeCloseTo(965/1240,2);
   await summary.locator('[data-nx-compare-jump="Compras"]').click();await expect(phone.locator('[data-category-toggle="Compras"]')).toHaveAttribute('aria-expanded','true');
   if(width===390){await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await phone.screenshot({path:info.outputPath(theme+'-compare.png'),animations:'disabled'});await summary.screenshot({path:info.outputPath(theme+'-compare-module.png'),animations:'disabled'});}
   const bot=phone.locator('.category-morph-final').first();await bot.scrollIntoViewIfNeeded();await expect.poll(()=>bot.evaluate(x=>x.complete&&x.naturalWidth===144)).toBe(true);expect(await bot.getAttribute('src')).toBe('./assets/microbot-alimentacao-last.png');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-characters.png'),animations:'disabled'});
   await dock.locator('[data-tab="ads"]').click();const catalog=phone.locator('.nx-catalog');
   await expect(catalog.locator('.nx352-media-label')).toHaveCount(3);
   await expect(catalog.locator('[data-media-kind="missing"]')).toHaveCount(1);
   const meter=await catalog.locator('[data-catalog-id="lamp"] .nx352-budget-track i').evaluate(x=>x.getBoundingClientRect().width/x.parentElement.getBoundingClientRect().width);
   expect(meter).toBeCloseTo(89.9/930,2);
   const alignment=await catalog.evaluate(root=>{const a=root.querySelector('[data-catalog-id="lamp"] .nx352-budget-track').getBoundingClientRect(),b=root.querySelector('[data-catalog-id="headphones"] .nx352-budget-track').getBoundingClientRect();return Math.abs(a.top-b.top)});expect(alignment).toBeLessThanOrEqual(1);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-commerce.png'),animations:'disabled'});
   await page.locator('#scroller').evaluate(x=>x.scrollTop=350);
   await expect.poll(()=>phone.evaluate(x=>+x.style.getPropertyValue('--nx353-parallax'))).toBeGreaterThan(0);
   await expect(phone.locator('.nx-depth-light')).toHaveCSS('transform','none');
   await page.locator('#scroller').evaluate(x=>x.scrollTop=0);
   await expect.poll(()=>phone.evaluate(x=>+x.style.getPropertyValue('--nx353-parallax'))).toBe(0);
   await dock.locator('[data-tab="expenses"]').click();await expect(summary.locator('[data-nx-category-view="compare"]')).toHaveAttribute('aria-pressed','true');
   await summary.locator('[data-nx-category-view="mix"]').click();await expect(summary.locator('.nx-category-distribution')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);expect(errors).toEqual([]);
  });
 }
}
