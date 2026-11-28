import {test,expect} from '@playwright/test';
for(const width of [320,390,430]){
 for(const theme of ['light','dark']){
  test('V3.41 spatial hierarchy, day values and glyphs '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone'),dock=page.locator('#dock');
   if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   await expect(page.locator('.nx-week-amount')).toHaveText(['126,80','74,00','39,20','30,00','—','—','—']);
   const dayBounds=await page.locator('.week .day-cell').evaluateAll(els=>els.map(e=>{const b=e.getBoundingClientRect(),v=e.querySelector('.nx-week-amount').getBoundingClientRect();return {inside:v.left>=b.left-1&&v.right<=b.right+1,height:b.height};}));
   for(const b of dayBounds){expect(b.inside).toBe(true);expect(b.height).toBeGreaterThanOrEqual(44);}
   await page.locator('[data-day="0"]').click();await expect(page.locator('#weekDayDetail')).toContainText('126,80');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-week.png'),animations:'disabled'});
   await dock.locator('[data-tab="ads"]').click();
   const bounds=await phone.evaluate(el=>{const grid=el.querySelector('.nx-product-grid').getBoundingClientRect(),status=el.querySelector('.nx-catalog-status').getBoundingClientRect(),first=el.querySelector('.nx-product h3').getBoundingClientRect(),dock=el.querySelector('#dock').getBoundingClientRect();return {gridBottom:grid.bottom,statusTop:status.top,firstTitleBottom:first.bottom,dockTop:dock.top}});
   expect(bounds.statusTop).toBeGreaterThan(bounds.gridBottom);
   if(width===390)expect(bounds.firstTitleBottom).toBeLessThan(bounds.dockTop);
   await expect(page.locator('#catalogHeading')).toHaveText('Descobrir');
   const glyphAudit=await page.locator('.nx-catalog').evaluate(el=>[...el.querySelectorAll('svg use')].map(u=>{const s=document.querySelector(u.getAttribute('href'));return !!s&&s.getAttribute('viewBox')==='0 0 24 24'&&s.getAttribute('stroke-width')==='1.5'}));
   expect(glyphAudit.every(Boolean)).toBe(true);
   if(width===390){await page.locator('#scroller').evaluate(e=>e.scrollTop=0);await phone.screenshot({path:info.outputPath(theme+'-discovery.png'),animations:'disabled'});}
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
   expect(errors).toEqual([]);
  });
 }
}
for(const theme of ['light','dark']){
 test('V3.41 bounded reversible scroll depth and accessible fallback '+theme,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/v2.html');
  const phone=page.locator('.phone');
  if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
  await page.locator('#dock [data-tab="ads"]').click();
  await page.locator('#scroller').evaluate(e=>e.scrollTop=0);
  const field=await phone.evaluate(e=>getComputedStyle(e,'::before').backgroundImage);
  const depth=()=>phone.evaluate(e=>{const s=getComputedStyle(e.querySelector('.nx-depth-light'),'::before');return s.transform==='none'?0:new DOMMatrixReadOnly(s.transform).m42});
  await page.locator('#scroller').evaluate(e=>e.scrollTop=240);
  await expect.poll(depth).toBeCloseTo(-18,0);
  expect(await phone.evaluate(e=>getComputedStyle(e,'::before').backgroundImage)).toBe(field);
  expect(await phone.evaluate(e=>Number(getComputedStyle(e).getPropertyValue('--nx-scroll-progress')))).toBeGreaterThan(0);
  await phone.screenshot({path:info.outputPath(theme+'-depth.png'),animations:'disabled'});
  await page.locator('#scroller').evaluate(e=>e.scrollTop=0);await expect.poll(depth).toBeCloseTo(0,0);
  await page.locator('#scroller').evaluate(e=>e.scrollTop=240);await expect.poll(depth).toBeCloseTo(-18,0);
  await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(depth).toBe(0);
  await page.locator('#dock [data-tab="home"]').click();await expect.poll(()=>phone.evaluate(e=>Number(getComputedStyle(e).getPropertyValue('--nx-scroll-depth')))).toBe(0);
 });
}
