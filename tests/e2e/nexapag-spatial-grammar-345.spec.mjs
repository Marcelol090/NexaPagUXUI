import {test,expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.45 spatial grammar and stable commercial tracks '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   const audit=await phone.evaluate(el=>{
    const q=s=>s==='.phone'?el:el.querySelector(s),r=s=>q(s).getBoundingClientRect(),st=s=>getComputedStyle(q(s));
    const p=r('.phone'),w=r('.week'),g=r('.money-insights'),a=r('.money-insight--goal'),b=r('.money-insight--refund');
    return {phone:p.width,left:w.left-p.left,right:p.right-w.right,rail:parseFloat(st('.scroller').paddingLeft),gap:b.left-a.right,gridGap:parseFloat(st('.money-insights').columnGap),tracks:st('.money-insights').gridTemplateColumns.split(' ').length,span:[st('.money-insight--goal').gridColumnStart,st('.money-insight--goal').gridColumnEnd],peers:Math.abs(a.width-b.width),leftAlign:Math.abs(a.left-g.left),rightAlign:Math.abs(g.right-b.right),amountWeight:st('.insight-amount').fontWeight,amountY:Math.abs(r('.money-insight--goal .insight-amount').top-r('.money-insight--refund .insight-amount').top),weekPad:st('.week').paddingInlineStart};
   });
   expect(audit.tracks).toBe(4);expect(audit.span).toContain('span 2');expect(audit.peers).toBeLessThanOrEqual(1);
   expect(audit.leftAlign).toBeLessThanOrEqual(1);expect(audit.rightAlign).toBeLessThanOrEqual(1);expect(Math.abs(audit.left-audit.right)).toBeLessThanOrEqual(2);expect(Math.abs(audit.left-audit.rail)).toBeLessThanOrEqual(2);
   expect(Math.abs(audit.gap-audit.gridGap)).toBeLessThanOrEqual(1);expect(audit.amountY).toBeLessThanOrEqual(1);expect(audit.amountWeight).toBe('650');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-home.png'),animations:'disabled'});
   await page.locator('#dock [data-tab="ads"]').click();
   const grid=page.locator('.nx-product-grid'),lamp=grid.locator('[data-catalog-id="lamp"]');
   const before=await lamp.boundingBox();
   const catalog=await grid.evaluate(el=>{
    const s=getComputedStyle(el),cards=[...el.querySelectorAll('.nx-product:not([hidden])')];
    const r=(e,sel)=>e.querySelector(sel).getBoundingClientRect();
    return {tracks:s.gridTemplateColumns,columns:s.gridTemplateColumns.split(' ').length,gap:s.columnGap,titleY:Math.abs(r(cards[0],'h3').top-r(cards[1],'h3').top),buttonY:Math.abs(r(cards[0],'button').top-r(cards[1],'button').top),mediaRatio:r(cards[0],'.nx-product-media').width/r(cards[0],'.nx-product-media').height};
   });
   expect(catalog.columns).toBe(2);expect(catalog.titleY).toBeLessThanOrEqual(1);expect(catalog.buttonY).toBeLessThanOrEqual(1);expect(catalog.mediaRatio).toBeCloseTo(1,2);
   await page.locator('#catalogSearch').fill('luminaria');await expect(grid.locator('.nx-product:visible')).toHaveCount(1);
   const after=await lamp.boundingBox();expect(Math.abs(before.width-after.width)).toBeLessThanOrEqual(1);
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-single-product.png'),animations:'disabled'});
   await page.locator('#catalogSearch').fill('');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-catalog.png'),animations:'disabled'});
   await page.locator('#dock [data-tab="review"]').click();
   const review=await phone.evaluate(el=>{const q=el.querySelector('.nx-review-queue'),row=q.querySelector('.review-item'),s=getComputedStyle(q),g=row.querySelector('.review-glyph').getBoundingClientRect(),copy=row.querySelector('.review-copy').getBoundingClientRect();return {pad:parseFloat(s.paddingInlineStart),gap:copy.left-g.right,heading:getComputedStyle(row.querySelector('b')).fontWeight}});
   expect(review.pad).toBeGreaterThanOrEqual(12);expect(review.gap).toBeCloseTo(12,0);expect(review.heading).toBe('600');
   if(width===390)await phone.screenshot({path:info.outputPath(theme+'-review.png'),animations:'disabled'});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);expect(errors).toEqual([]);
   writeFileSync(info.outputPath('spatial-metrics.json'),JSON.stringify({width,theme,audit,catalog,review},null,2));
  });
 }
}
