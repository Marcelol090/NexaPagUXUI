import {test,expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.46 composed page headers and wallet geometry '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const audit=[];
   for(const tab of ['expenses','ads','cards','review']){
    await page.locator('#dock [data-tab="'+tab+'"]').click();
    const header=await phone.evaluate(el=>{
     const h=el.querySelector('.screen-page>.page-header'),title=h.querySelector('h1'),eyebrow=h.querySelector('small'),desc=h.querySelector('p'),sc=el.querySelector('.scroller'),s=getComputedStyle(h);
     const r=e=>e.getBoundingClientRect(),hr=r(h),pr=r(el),a=r(eyebrow),b=r(title),c=r(desc);
     return {left:hr.left-pr.left,right:pr.right-hr.right,rail:parseFloat(getComputedStyle(sc).paddingLeft),top:s.paddingTop,bottom:s.paddingBottom,gap:s.rowGap,headingWeight:getComputedStyle(title).fontWeight,bodyWeight:getComputedStyle(desc).fontWeight,eyebrowToTitle:b.top-a.bottom,titleToDesc:c.top-b.bottom,overflow:h.scrollWidth-h.clientWidth};
    });
    expect(Math.abs(header.left-header.right)).toBeLessThanOrEqual(2);expect(Math.abs(header.left-header.rail)).toBeLessThanOrEqual(2);expect(header.top).toBe('8px');expect(header.bottom).toBe('16px');expect(header.gap).toBe('4px');expect(header.headingWeight).toBe('600');expect(header.bodyWeight).toBe('400');expect(header.eyebrowToTitle).toBeGreaterThanOrEqual(3);expect(header.titleToDesc).toBeGreaterThanOrEqual(3);expect(header.overflow).toBeLessThanOrEqual(2);audit.push({tab,...header});
    if(width===390)await phone.screenshot({path:info.outputPath(theme+'-'+tab+'.png'),animations:'disabled'});
   }
   await page.locator('#dock [data-tab="cards"]').click();
   const wallet=phone.locator('.wallet-live');await expect(wallet.locator('.wallet-live-count')).toHaveText('01 / 03');
   const geo=await wallet.evaluate(el=>{const r=s=>el.querySelector(s).getBoundingClientRect();const h=r('.wallet-live-heading'),scene=r('.wallet-live-scene'),sel=r('.wallet-live-selection'),copy=r('.wallet-live-selection-copy'),cta=r('.wallet-live-details'),p=r('.wallet-live-pocket-front');return {center:Math.abs(scene.left+scene.width/2-(h.left+h.width/2)),pocketCenter:Math.abs(p.left+p.width/2-(scene.left+scene.width/2)),cta:cta.height,copyGap:cta.left-copy.right,sceneToSelection:sel.top-scene.bottom,overflow:el.scrollWidth-el.clientWidth}});
   expect(geo.center).toBeLessThanOrEqual(2);expect(geo.pocketCenter).toBeLessThanOrEqual(2);expect(geo.cta).toBeGreaterThanOrEqual(44);expect(geo.copyGap).toBeGreaterThanOrEqual(7);expect(geo.sceneToSelection).toBeGreaterThanOrEqual(-1);expect(geo.overflow).toBeLessThanOrEqual(2);
   await wallet.locator('[data-wallet-live-dot="2"]').click();await expect(wallet.locator('.wallet-live-count')).toHaveText('03 / 03');await expect(wallet.locator('[data-wallet-live-selected]')).toHaveText('Inter Black');
   await page.locator('#dock [data-tab="home"]').click();await page.locator('#dock [data-tab="cards"]').click();await expect(wallet.locator('.wallet-live-count')).toHaveText('03 / 03');await expect(wallet.locator('[data-wallet-live-selected]')).toHaveText('Inter Black');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-wallet-selected.png'),animations:'disabled'});
   expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
   writeFileSync(info.outputPath('module-composition.json'),JSON.stringify({width,theme,audit,wallet:geo},null,2));
  });
 }
}
