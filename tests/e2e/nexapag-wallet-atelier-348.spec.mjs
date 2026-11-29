import {test,expect} from '@playwright/test';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.48 shared card face, physical proportions and detail hierarchy '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   await page.locator('#dock [data-tab="cards"]').click();
   const stack=phone.locator('.wallet-live-card');
   const faces=await stack.evaluateAll(els=>els.map(e=>({html:e.innerHTML,ratio:e.offsetWidth/e.offsetHeight,paint:getComputedStyle(e).backgroundImage})));
   expect(faces).toHaveLength(3);for(const f of faces)expect(f.ratio).toBeCloseTo(1.586,1);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-atelier-stack.png'),animations:'disabled'});
   await phone.locator('[data-wallet-live-details]').click();
   const layer=phone.locator('#walletDetail324');await expect(layer).toBeVisible();await expect(phone.locator('.wd-flight')).toHaveCount(0);
   const detail=await layer.locator('.wd-card').evaluateAll(els=>els.map(e=>({html:e.innerHTML,ratio:e.offsetWidth/e.offsetHeight,paint:getComputedStyle(e).backgroundImage})));
   for(let i=0;i<3;i++){expect(detail[i].html).toBe(faces[i].html);expect(detail[i].paint).toBe(faces[i].paint);expect(detail[i].ratio).toBeCloseTo(1.586,1)}
   for(const card of await layer.locator('.wd-card').all())await expect(card).not.toContainText('Saldo do cartão');
   await expect(layer.locator('.nx348-detail-ending')).toHaveText(['4821','7310','2044']);
   const metrics=await layer.locator('.wd-metrics').evaluate(e=>{const [a,b]=e.children,r=x=>x.getBoundingClientRect(),s=x=>getComputedStyle(x);return {width:Math.abs(r(a).width-r(b).width),top:Math.abs(r(a).top-r(b).top),line:s(b).borderLeftWidth,childBg:s(a).backgroundColor,overflow:e.scrollWidth-e.clientWidth}});
   expect(metrics.width).toBeLessThanOrEqual(1);expect(metrics.top).toBeLessThanOrEqual(1);expect(metrics.line).toBe('1px');expect(metrics.childBg).toBe('rgba(0, 0, 0, 0)');expect(metrics.overflow).toBeLessThanOrEqual(2);
   for(const id of [1,2,0]){await layer.locator('[data-wd-select="'+id+'"]').click();await expect(layer.locator('[data-wd-card="'+id+'"]')).toHaveAttribute('aria-current','true');await expect(layer.locator('[data-wd-count]')).toHaveText('0'+(id+1)+' / 03');}
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-atelier-detail.png'),animations:'disabled'});
   await layer.locator('[data-wd-back]').click();await expect(layer).toHaveCount(0);expect(errors).toEqual([]);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
  });
 }
}
