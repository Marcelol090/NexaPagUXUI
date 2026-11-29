import {test,expect} from '@playwright/test';
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.43 readable sheets and editorial review queue '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/v2.html');
   const phone=page.locator('.phone');if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   await expect(page.locator('.week-counter')).toContainText('4 dias registrados');
   for(const action of ['goal','refund']){
    await page.locator('[data-action="'+action+'"]').first().click();
    const sheet=page.locator('.insight-sheet');await expect(sheet).toBeVisible();
    if(action==='goal'){
     await expect(sheet.locator('.nx-goal-balance strong')).toContainText('930,00');
     await expect(sheet.locator('.nx-goal-radial strong')).toHaveText('22,5%');
     await expect(sheet.locator('.insight-meter')).toHaveCount(0);
     await expect(sheet.locator('.insight-facts>div')).toHaveCount(2);
     const g=await sheet.locator('.nx-goal-hero').evaluate(el=>{const a=el.querySelector('.nx-goal-balance').getBoundingClientRect(),b=el.querySelector('.nx-goal-radial').getBoundingClientRect();return {gap:b.left-a.right,overflow:el.scrollWidth-el.clientWidth}});
     expect(g.gap).toBeGreaterThanOrEqual(8);expect(g.overflow).toBeLessThanOrEqual(2);
    }
    const result=await sheet.evaluate(el=>{
     const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
     const lum=s=>rgb(s).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
     const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
     const css=e=>getComputedStyle(e),bg=e=>{while(e){const c=css(e).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c;e=e.parentElement}return 'rgb(255, 255, 255)'};
     return [...el.querySelectorAll('h2,p,.eyebrow,.nx-goal-balance small,.nx-goal-balance strong,.nx-goal-balance>span,.insight-facts span,.insight-facts strong,.nx-goal-radial strong,.nx-goal-radial small,.insight-primary,.insight-close')].map(x=>({text:x.textContent.trim()||x.getAttribute('aria-label'),ratio:contrast(css(x).color,bg(x)),fits:x.scrollWidth<=x.clientWidth+2||x.clientWidth===0}));
    });
    for(const x of result){expect(x.ratio,x.text).toBeGreaterThanOrEqual(4.5);expect(x.fits,x.text).toBe(true)}
    if(width===390)await phone.screenshot({path:info.outputPath(theme+'-'+action+'-sheet.png'),animations:'disabled'});
    await sheet.locator('.insight-close').click();await expect(sheet).toHaveCount(0);
   }
   await page.locator('#dock [data-tab="review"]').click();const list=page.locator('.nx-review-queue');await expect(list.getByRole('listitem')).toHaveCount(3);
   const rows=await list.getByRole('listitem').evaluateAll(els=>els.map(e=>({shadow:getComputedStyle(e).boxShadow,border:getComputedStyle(e).borderTopWidth,background:getComputedStyle(e).backgroundColor})));
   expect(rows.every(x=>x.shadow==='none'&&x.background==='rgba(0, 0, 0, 0)')).toBe(true);expect(rows[1].border).toBe('1px');
   await list.locator('[data-review="0"]').click();await expect(page.locator('#reviewRemaining')).toHaveText('2');await expect(list.locator('[data-review="0"]')).toBeDisabled();
   if(width===390){await page.locator('#scroller').evaluate(e=>e.scrollTop=0);await phone.screenshot({path:info.outputPath(theme+'-review-queue.png'),animations:'disabled'});}
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);expect(errors).toEqual([]);
  });
 }
}
