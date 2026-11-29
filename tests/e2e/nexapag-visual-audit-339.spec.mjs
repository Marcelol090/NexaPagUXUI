import {test,expect} from '@playwright/test';

for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.39 compact composition and visual states '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const home=await phone.evaluate(el=>{
    const dock=el.querySelector('#dock').getBoundingClientRect(),week=el.querySelector('.week').getBoundingClientRect();
    const amounts=[...el.querySelectorAll('.insight-amount')].map(e=>e.getBoundingClientRect());
    return {week:week.height,amounts:amounts.map(r=>({top:r.top,bottom:r.bottom})),dock:dock.top,dayTargets:[...el.querySelectorAll('.week .day-cell')].map(e=>e.getBoundingClientRect().height)};
   });
   for(const day of home.dayTargets)expect(day).toBeGreaterThanOrEqual(44);
   expect(Math.abs(home.amounts[0].top-home.amounts[1].top)).toBeLessThanOrEqual(1);
   if(width===390)expect(Math.max(...home.amounts.map(x=>x.bottom))).toBeLessThan(home.dock);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-home.png'),animations:'disabled'});
   await page.locator('#dock [data-tab="ads"]').click();
   const status=page.locator('.nx-catalog-status');await expect(status).toContainText('Nenhum catálogo comercial conectado.');
   expect(await status.evaluate(e=>e.getBoundingClientRect().height)).toBeLessThanOrEqual(112);
   const catalog=page.locator('.nx-catalog');
   await expect(catalog.locator('img').first()).toBeVisible();
   await expect.poll(()=>catalog.locator('img').first().evaluate(e=>e.complete&&e.naturalWidth===480)).toBe(true);
   expect(await catalog.locator('img').first().evaluate(e=>getComputedStyle(e).objectFit)).toBe('contain');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-catalog-ready.png'),animations:'disabled'});
   await catalog.getByRole('switch').click();
   await expect(catalog.locator('[data-catalog-id="chair"]')).toBeHidden();
   await catalog.locator('[data-catalog-compare="lamp"]').click();
   await expect(catalog.locator('[data-catalog-result]:visible')).toContainText('restantes');
   if(width===390){await page.locator('#scroller').evaluate(el=>el.scrollTop=0);await phone.screenshot({path:info.outputPath(theme+'-catalog-filtered.png'),animations:'disabled'});}
   await page.locator('#dock [data-tab="review"]').click();
   const review=page.locator('.nx-review-status');expect(await review.evaluate(e=>e.getBoundingClientRect().height)).toBeLessThanOrEqual(104);
   const action=page.locator('.review-copy button').first();expect(await action.evaluate(e=>e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
   await action.click();await expect(page.locator('#reviewRemaining')).toHaveText('2');
   if(width===390){await page.locator('#scroller').evaluate(el=>el.scrollTop=0);await phone.screenshot({path:info.outputPath(theme+'-review.png'),animations:'disabled'});}
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
   expect(errors).toEqual([]);
  });
 }
}

for(const reduced of ['no-preference','reduce']){
 test('V3.39 wallet visual center and semantic selection agree '+reduced,async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:reduced});await page.goto('/v2.html');
  await page.locator('#dock [data-tab="cards"]').click();
  await page.locator('[data-wallet-live-details]').click();
  const layer=page.locator('#walletDetail324'),track=layer.locator('.wd-carousel');
  await expect(page.locator('.wd-flight')).toHaveCount(0);
  await track.evaluate(el=>{
   const inspect=()=>{
    const center=el.getBoundingClientRect().left+el.clientWidth/2;
    const cards=[...el.querySelectorAll('[data-wd-card]')].map(card=>{const r=card.getBoundingClientRect();return {id:Number(card.dataset.wdCard),distance:Math.abs(r.left+r.width/2-center)};}).sort((a,b)=>a.distance-b.distance);
    const current=el.querySelector('[aria-current="true"]');
    if(current&&cards[1].distance-cards[0].distance>2&&Number(current.dataset.wdCard)!==cards[0].id)window.__nx339Mismatch.push({center:cards[0].id,selected:Number(current.dataset.wdCard)});
   };
   window.__nx339Mismatch=[];el.addEventListener('scroll',inspect,{passive:true});
  });
  const centered=id=>track.evaluate((el,i)=>{const r=el.getBoundingClientRect(),c=el.querySelector('[data-wd-card="'+i+'"]').getBoundingClientRect();return Math.abs(r.left+el.clientWidth/2-c.left-c.width/2)},id);
  for(const id of [2,1,0,2]){
   await layer.locator('[data-wd-select="'+id+'"]').click();
   await expect.poll(()=>centered(id)).toBeLessThan(3);
   await expect(layer.locator('[data-wd-count]')).toHaveText('0'+(id+1)+' / 03');
   await expect(layer.locator('[data-wd-card="'+id+'"]')).toHaveAttribute('aria-current','true');
  }
  expect(await page.evaluate(()=>window.__nx339Mismatch)).toEqual([]);
  await page.locator('.phone').screenshot({path:info.outputPath('wallet-center.png'),animations:'disabled'});
  await layer.locator('[data-wd-back]').click();await expect(layer).toHaveCount(0);
  await expect(page.locator('.wallet-live-selection')).toContainText('Inter Black');
  expect(errors).toEqual([]);
 });
}
