import {test,expect} from '@playwright/test';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.38 composition and catalog '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');
   if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const insight=await page.locator('.money-insights').evaluate(el=>{
    const rect=s=>Array.from(el.querySelectorAll(s),e=>e.getBoundingClientRect());
    const cards=rect('.money-insight'),amounts=rect('.insight-amount');
    return {align:Math.abs(amounts[0].y-amounts[1].y),height:Math.abs(cards[0].height-cards[1].height),overflow:el.scrollWidth-el.clientWidth,subgrid:getComputedStyle(el.querySelector('.money-insight')).gridTemplateRows};
   });
   expect(insight.align).toBeLessThanOrEqual(1);expect(insight.height).toBeLessThanOrEqual(1);expect(insight.overflow).toBeLessThanOrEqual(2);
   if(await page.evaluate(()=>CSS.supports('grid-template-rows','subgrid')))expect(insight.subgrid).toContain('subgrid');
   await page.locator('#dock [data-tab="ads"]').click();
   const catalog=page.locator('.nx-catalog'),toggle=catalog.getByRole('switch'),cards=catalog.locator('.nx-product');
   await expect(cards).toHaveCount(4);await expect(toggle).toHaveAttribute('aria-checked','false');
   const audit=await catalog.evaluate(el=>{
    const grid=el.querySelector('.nx-product-grid'),g=grid.getBoundingClientRect();
    return {overflow:grid.scrollWidth-grid.clientWidth,columns:getComputedStyle(grid).gridTemplateColumns,items:Array.from(grid.children,c=>{const b=c.getBoundingClientRect(),m=c.querySelector('.nx-product-media').getBoundingClientRect();return {inside:b.left>=g.left-1&&b.right<=g.right+1,media:Math.abs(m.width-m.height),button:c.querySelector('button').getBoundingClientRect().height}})};
   });
   expect(audit.overflow).toBeLessThanOrEqual(2);
   for(const item of audit.items){expect(item.inside).toBe(true);expect(item.media).toBeLessThanOrEqual(1);expect(item.button).toBeGreaterThanOrEqual(44)}
   const img=catalog.locator('img').first();await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(e=>e.complete&&e.naturalWidth===480)).toBe(true);
   await expect(catalog.locator('[data-catalog-id="unknown"] [data-image-fallback]')).toBeVisible();
   await catalog.locator('[data-catalog-compare="chair"]').click();
   await expect(catalog.locator('#catalogComparison')).toContainText('acima da meta');
   await toggle.click();await expect(toggle).toHaveAttribute('aria-checked','true');await expect(toggle).toBeFocused();
   await expect(catalog.locator('[data-catalog-id="chair"]')).toBeHidden();
   await expect(catalog.locator('#catalogCount')).toContainText('3 exemplos');
   await catalog.locator('[data-catalog-compare="lamp"]').click();await expect(catalog.locator('#catalogComparison')).toContainText('permaneceriam');
   await img.evaluate(el=>el.dispatchEvent(new Event('error')));
   await expect(catalog.locator('[data-catalog-id="lamp"] [data-image-fallback]')).toBeVisible();await expect(img).toBeHidden();
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
   if(width===390){await page.locator('#scroller').evaluate(el=>el.scrollTop=0);await phone.screenshot({path:info.outputPath(theme+'-catalog.png'),animations:'disabled'});}
   await page.locator('#dock [data-tab="home"]').click();await page.locator('#dock [data-tab="ads"]').click();await expect(toggle).toHaveAttribute('aria-checked','true');
   expect(errors).toEqual([]);
  });
 }
}
