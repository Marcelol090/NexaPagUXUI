import {test,expect} from '@playwright/test';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.47 connected categories, catalog ordering and wallet identity '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone'),dock=page.locator('#dock');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   await dock.locator('[data-tab="expenses"]').click();
   const summary=phone.locator('.nx-category-summary');await expect(summary).toContainText('3.468,20');
   const ratios=await summary.locator('[data-category-share]').evaluateAll(els=>els.map(x=>x.getBoundingClientRect().width/x.parentElement.getBoundingClientRect().width));
   expect(ratios).toHaveLength(4);for(let i=0;i<4;i++)expect(ratios[i]).toBeCloseTo([1240,965,714,549.2][i]/3468.2,2);
   if(width===390){await summary.scrollIntoViewIfNeeded();await phone.screenshot({path:info.outputPath(theme+'-category-summary.png'),animations:'disabled'});}
   await summary.locator('[data-category-jump="Compras"]').click();
   await expect(phone.locator('[data-category-toggle="Compras"]')).toBeFocused();
   await expect(phone.locator('[data-category-toggle="Compras"]')).toHaveAttribute('aria-expanded','true');
   await expect(phone.locator('#sub-compras .nx-sub-percent')).toHaveText(['51,3%','31,1%','17,6%']);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-subcategory.png'),animations:'disabled'});
   await dock.locator('[data-tab="ads"]').click();const sort=phone.locator('#catalogSort'),grid=phone.locator('#catalogGrid');
   const prices=()=>grid.locator('.nx-product:visible').evaluateAll(els=>els.map(x=>Number(x.dataset.price)));
   await sort.selectOption('price-asc');expect(await prices()).toEqual([49.9,89.9,299.9,1299]);
   await phone.locator('.nx-budget-switch').click();expect(await prices()).toEqual([49.9,89.9,299.9]);
   await sort.selectOption('price-desc');expect(await prices()).toEqual([299.9,89.9,49.9]);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-sorted-catalog.png'),animations:'disabled'});
   await dock.locator('[data-tab="home"]').click();await dock.locator('[data-tab="ads"]').click();await expect(sort).toHaveValue('price-desc');expect(await prices()).toEqual([299.9,89.9,49.9]);
   await phone.locator('[data-catalog-reset]').click();await expect(sort).toHaveValue('default');expect(await prices()).toEqual([89.9,299.9,1299,49.9]);
   await dock.locator('[data-tab="cards"]').click();const dots=phone.locator('.wallet-live-dot');
   await expect(dots.locator('.nx-wallet-dot-ending')).toHaveText(['4821','7310','2044']);for(const d of await dots.all()){const r=await d.boundingBox();expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44)}
   await dots.nth(1).click();await expect(dots.nth(1)).toHaveAttribute('aria-pressed','true');await expect(phone.locator('[data-wallet-live-selected]')).toHaveText('Itaú Personnalité');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-wallet-selector.png'),animations:'disabled'});
   expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
  });
 }
}
