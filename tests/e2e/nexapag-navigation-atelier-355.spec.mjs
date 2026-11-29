import {test,expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';
const tabs=['home','expenses','ads','cards','review'];
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.55 navigation geometry and labels '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone'),dock=page.locator('#dock');
   if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const measurements=[];
   for(const tab of tabs){
    const button=dock.locator('[data-tab="'+tab+'"]');await button.click();await expect(button).toHaveAttribute('aria-current','page');
    const audit=await dock.evaluate(el=>{
      const r=e=>e.getBoundingClientRect(),d=r(el),ind=el.querySelector('.dock-indicator'),ir=r(ind),before=getComputedStyle(ind,'::before');
      const sc=el.closest('.phone').querySelector('.scroller'),pr=r(el.closest('.phone'));
      const items=[...el.querySelectorAll('button')].map(b=>{const br=r(b),g=r(b.querySelector('svg')),label=b.querySelector('span'),l=r(label);return {width:br.width,height:br.height,glyphCenter:g.top+g.height/2,labelCenter:l.top+l.height/2,labelWidth:l.width,fit:l.left>=br.left-1&&l.right<=br.right+1,weight:getComputedStyle(label).fontWeight,active:b.classList.contains('active'),indicatorY:Math.abs(ir.top+parseFloat(before.top)+parseFloat(before.height)/2-(g.top+g.height/2)),indicatorX:Math.abs(ir.left+ir.width/2-(br.left+br.width/2))}});
      return {items,width:d.width,height:d.height,railLeft:d.left-pr.left,railRight:pr.right-d.right,scrollerRail:parseFloat(getComputedStyle(sc).paddingLeft),dot:getComputedStyle(ind,'::after').content,inactive:getComputedStyle(el.querySelector('button:not(.active)'),'::before').content};
    });
    expect(audit.height).toBe(62);expect(audit.dot).toBe('none');expect(audit.inactive).toBe('none');expect(Math.abs(audit.railLeft-audit.railRight)).toBeLessThanOrEqual(2);
    for(const x of audit.items){expect(x.width).toBeGreaterThanOrEqual(48);expect(x.height).toBeGreaterThanOrEqual(48);expect(x.fit).toBe(true);expect(x.weight).toBe(x.active?'650':'500');if(x.active){expect(x.indicatorY).toBeLessThanOrEqual(1.5);expect(x.indicatorX).toBeLessThanOrEqual(2);}}
    expect(Math.max(...audit.items.map(x=>x.glyphCenter))-Math.min(...audit.items.map(x=>x.glyphCenter))).toBeLessThanOrEqual(1);
    expect(Math.max(...audit.items.map(x=>x.labelCenter))-Math.min(...audit.items.map(x=>x.labelCenter))).toBeLessThanOrEqual(1);
    measurements.push({tab,...audit});
    if(width===390)await dock.screenshot({path:info.outputPath(theme+'-'+tab+'-dock.png'),animations:'disabled'});
   }
   await dock.locator('[data-tab="home"]').focus();await page.keyboard.press('ArrowRight');await expect(dock.locator('[data-tab="expenses"]')).toBeFocused();await page.keyboard.press('End');await expect(dock.locator('[data-tab="review"]')).toBeFocused();await page.keyboard.press('Home');await expect(dock.locator('[data-tab="home"]')).toBeFocused();await page.keyboard.press('Enter');await expect(dock.locator('[data-tab="home"]')).toHaveAttribute('aria-current','page');
   expect(errors).toEqual([]);writeFileSync(info.outputPath('navigation-metrics.json'),JSON.stringify(measurements,null,2));
  });
 }
}

test('V3.55 forced colors and rapid focus navigation remain usable',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/v2.html');
 const dock=page.locator('#dock');
 for(const tab of ['expenses','ads','cards','review'])await dock.locator('[data-tab="'+tab+'"]').click();
 await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'});
 await expect(dock.locator('[data-tab="review"]')).toHaveAttribute('aria-current','page');
 await expect(dock.locator('[data-tab="review"] span')).toHaveCSS('text-decoration-line','underline');
 await dock.locator('[data-tab="review"]').focus();await page.keyboard.press('ArrowRight');await expect(dock.locator('[data-tab="home"]')).toBeFocused();
 await page.keyboard.press('Enter');await expect(dock.locator('[data-tab="home"]')).toHaveAttribute('aria-current','page');
 await expect.poll(()=>dock.evaluate(el=>{const a=el.querySelector('.dock-indicator').getBoundingClientRect(),b=el.querySelector('button.active').getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2)})).toBeLessThanOrEqual(2);
});
