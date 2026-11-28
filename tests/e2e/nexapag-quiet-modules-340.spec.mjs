import {test,expect} from '@playwright/test';
for(const width of [320,390,430]){
 for(const theme of ['light','dark']){
  test('V3.40 reference-driven discovery and navigation '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const dock=page.locator('#dock');
   for(const tab of ['home','expenses','ads','cards','review']){
    await dock.locator('[data-tab="'+tab+'"]').click();
    const geom=await dock.evaluate(e=>{const ind=e.querySelector('.dock-indicator'),b=e.querySelector('button.active'),r=ind.getBoundingClientRect(),q=b.getBoundingClientRect(),p=getComputedStyle(ind,'::before');return {center:Math.abs(r.x+r.width/2-q.x-q.width/2),diameter:p.width,radius:p.borderRadius,height:q.height}});
    expect(geom.center).toBeLessThanOrEqual(2);expect(geom.diameter).toBe('34px');expect(geom.radius).toBe('50%');expect(geom.height).toBeGreaterThanOrEqual(48);
   }
   await dock.locator('[data-tab="ads"]').click();
   await expect(page.locator('[data-action="adDemo"]')).toHaveCount(1);
   await page.locator('[data-action="adStatus"]').click();await expect(page.locator('#toast')).toContainText('Conectores externos não estão ativos');
   const c=page.locator('.nx-catalog'),search=c.locator('#catalogSearch');
   await expect(c.locator('.nx-product:visible')).toHaveCount(4);
   await search.fill('luminaria');await expect(c.locator('.nx-product:visible')).toHaveCount(1);await expect(c.locator('[data-catalog-id="lamp"]')).toBeVisible();
   await c.locator('[data-catalog-category="Tecnologia"]').click();await expect(c.locator('#catalogEmpty')).toBeVisible();await expect(c.locator('.nx-product:visible')).toHaveCount(0);
   await c.locator('[data-catalog-reset-empty]').click();await expect(search).toBeFocused();await expect(c.locator('.nx-product:visible')).toHaveCount(4);
   await c.locator('[data-catalog-category="Casa"]').click();await c.getByRole('switch').click();await expect(c.locator('.nx-product:visible')).toHaveCount(2);
   await dock.locator('[data-tab="home"]').click();await dock.locator('[data-tab="ads"]').click();await expect(c.locator('.nx-product:visible')).toHaveCount(2);
   await c.locator('[data-catalog-reset]').click();await expect(c.locator('.nx-product:visible')).toHaveCount(4);
   await c.locator('img').first().scrollIntoViewIfNeeded();await expect.poll(()=>c.locator('img').first().evaluate(i=>i.complete&&i.naturalWidth===480)).toBe(true);
   if(width===390){await page.locator('#scroller').evaluate(e=>e.scrollTop=0);await phone.screenshot({path:info.outputPath(theme+'-discovery.png'),animations:'disabled'});await c.locator('.nx-product-grid').scrollIntoViewIfNeeded();await phone.screenshot({path:info.outputPath(theme+'-product-grid.png'),animations:'disabled'});}
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
   expect(errors).toEqual([]);
  });
 }
}
