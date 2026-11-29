import {test,expect} from '@playwright/test';
const slugs=['alimentacao','compras','transporte','casa'];
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.56 original category artwork and control composition '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone'),dock=page.locator('#dock');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const checkGroup=async(group)=>{
    const buttons=group.locator(':scope > button');
    for(let i=0;i<await buttons.count();i++){
     await buttons.nth(i).click();await expect(group.locator(':scope > button[aria-pressed="true"]')).toHaveCount(1);
     const g=await group.evaluate(el=>{const r=e=>e.getBoundingClientRect(),a=[...el.querySelectorAll(':scope > button')],b=a.find(x=>x.getAttribute('aria-pressed')==='true'),p=getComputedStyle(el,'::before'),rect=r(el),br=r(b),matrix=new DOMMatrix(p.transform==='none'?undefined:p.transform);return {h:Math.min(...a.map(x=>r(x).height)),spread:Math.max(...a.map(x=>r(x).width))-Math.min(...a.map(x=>r(x).width)),fit:a.every(x=>x.scrollWidth<=x.clientWidth+1),center:Math.abs(rect.left+el.clientLeft+parseFloat(p.left)+matrix.m41+parseFloat(p.width)/2-(br.left+br.width/2)),transition:p.transitionDuration}});
     expect(g.h).toBeGreaterThanOrEqual(44);expect(g.spread).toBeLessThanOrEqual(1);expect(g.fit).toBe(true);expect(g.center).toBeLessThanOrEqual(2);expect(g.transition).toBe('0s');
    }
   };
   await checkGroup(phone.locator('.nx-week-switch'));
   if(width===390)await phone.locator('.nx-week-switch').screenshot({path:info.outputPath(theme+'-week-switch.png')});
   await dock.locator('[data-tab="expenses"]').click();
   const bots=phone.locator('.category-morph');
   await expect(bots).toHaveCount(4);
   expect(await bots.locator('.category-morph-final').evaluateAll(els=>els.map(x=>x.getAttribute('src')))).toEqual(slugs.map(s=>'./assets/microbot-'+s+'-last.png'));
   expect(await bots.locator('.category-morph-film').evaluateAll(els=>els.map(x=>x.dataset.motionSrc))).toEqual(slugs.map(s=>'./assets/microbot-'+s+'.webp'));
   await expect.poll(()=>bots.locator('.category-morph-final').evaluateAll(els=>els.every(x=>x.complete&&x.naturalWidth===144))).toBe(true);
   if(width===390)await phone.locator('.category-stack-list').screenshot({path:info.outputPath(theme+'-original-categories.png'),animations:'disabled'});
   await checkGroup(phone.locator('.nx349-modes'));await checkGroup(phone.locator('.expense-periods'));
   if(width===390){await phone.locator('.nx349-modes').screenshot({path:info.outputPath(theme+'-analysis-switch.png')});await phone.locator('.expense-periods').screenshot({path:info.outputPath(theme+'-period-switch.png')});}
   await dock.locator('[data-tab="ads"]').click();const rail=phone.locator('.nx-category-rail');await rail.locator('button').last().click();await expect(rail.locator('[aria-pressed="true"]')).toHaveCount(1);
   await phone.locator('.nx-budget-switch').click();await expect(phone.locator('.nx-budget-switch')).toHaveAttribute('aria-checked','true');
   if(width===390)await rail.screenshot({path:info.outputPath(theme+'-catalog-tabs.png')});
   await dock.locator('[data-tab="cards"]').click();await phone.locator('.wallet-live-dot').nth(1).click();await expect(phone.locator('.wallet-live-dot').nth(1)).toHaveAttribute('aria-pressed','true');
   if(width===390)await dock.screenshot({path:info.outputPath(theme+'-dock.png')});
   expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
  });
 }
}
