import {test,expect} from '@playwright/test';
const tabs=['home','expenses','ads','cards','review'];
for(const width of [320,390,430,1440]){
 for(const theme of ['light','dark']){
  test('V3.37 optical craft '+width+' '+theme,async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setViewportSize({width,height:844});
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto('/v2.html');
   const phone=page.locator('.phone');
   if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
   await expect(phone).toHaveAttribute('data-ui-theme',theme);
   for(const tab of tabs){
    const button=page.locator('#dock [data-tab="'+tab+'"]');
    await button.click();
    await expect(button).toHaveAttribute('aria-current','page');
    const audit=await page.locator('#dock').evaluate(el=>{
     const d=el.getBoundingClientRect(),ind=el.querySelector('.dock-indicator').getBoundingClientRect();
     return {overflow:el.scrollWidth-el.clientWidth,items:[...el.querySelectorAll('button')].map(b=>{
      const r=b.getBoundingClientRect(),svg=b.querySelector('svg'),g=svg.getBoundingClientRect(),l=b.querySelector('span').getBoundingClientRect(),ref=svg.querySelector('use').getAttribute('href'),symbol=document.querySelector(ref),box=svg.getBBox();
      return {width:r.width,height:r.height,center:Math.abs(g.x+g.width/2-r.x-r.width/2),labelFit:l.left>=r.left-1&&l.right<=r.right+1,viewBox:svg.getAttribute('viewBox'),stroke:symbol.getAttribute('stroke-width'),geometry:box.x>=1&&box.y>=1&&box.x+box.width<=23&&box.y+box.height<=23,active:b.classList.contains('active'),indicator:Math.abs(ind.x+ind.width/2-r.x-r.width/2),inside:r.left>=d.left&&r.right<=d.right};
     })};
    });
    expect(audit.overflow).toBeLessThanOrEqual(2);
    for(const item of audit.items){
     expect(item.width).toBeGreaterThanOrEqual(48);expect(item.height).toBeGreaterThanOrEqual(48);
     expect(item.center).toBeLessThanOrEqual(1);expect(item.labelFit).toBe(true);
     expect(item.viewBox).toBe('0 0 24 24');expect(item.stroke).toBe('1.65');
     expect(item.geometry).toBe(true);expect(item.inside).toBe(true);
     if(item.active)expect(item.indicator).toBeLessThanOrEqual(2);
    }
    if(width===390)await phone.screenshot({path:info.outputPath(theme+'-'+tab+'.png'),animations:'disabled'});
   }
   await page.locator('#dock [data-tab="home"]').click();
   const material=await page.locator('.week').evaluate(el=>{const s=getComputedStyle(el);return {bg:s.backgroundColor,blur:s.backdropFilter,shadow:s.boxShadow}});
   expect(material.bg).toMatch(/^rgba\(/);expect(material.blur).toBe('blur(14px)');expect(material.shadow).not.toBe('none');
   expect(errors).toEqual([]);
  });
 }
}
test('V3.37 interrupted navigation and reduced motion settle',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/v2.html');
 await page.locator('#dock [data-tab="expenses"]').click();
 await page.locator('#dock [data-tab="cards"]').click();
 await page.locator('#dock [data-tab="review"]').click();
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.locator('#dock [data-tab="review"]')).toHaveAttribute('aria-current','page');
 await expect.poll(()=>page.locator('#dock').evaluate(el=>{const a=el.querySelector('.dock-indicator').getBoundingClientRect(),b=el.querySelector('button.active').getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2)})).toBeLessThanOrEqual(2);
 await expect(page.locator('.review-item').first()).toBeVisible();
});

test('V3.37 keeps readable opaque surfaces when transparency is reduced',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const session=await page.context().newCDPSession(page);
 await session.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});
 await page.goto('/v2.html');
 await expect(page).toHaveTitle('NexaPag V3.37 · Optical Craft / Motion');
 expect(await page.evaluate(()=>matchMedia('(prefers-reduced-transparency: reduce)').matches)).toBe(true);
 const film=page.locator('.week'),dock=page.locator('#dock'),phone=page.locator('.phone');
 for(const [theme,filmColor,dockColor] of [['light','rgb(248, 250, 246)','rgb(30, 48, 37)'],['dark','rgb(22, 38, 28)','rgb(29, 47, 36)']]){
  if(await phone.getAttribute('data-ui-theme')!==theme)await page.locator('#themeToggle').click();
  await expect(film).toHaveCSS('background-color',filmColor);
  await expect(film).toHaveCSS('backdrop-filter','none');
  await expect(dock).toHaveCSS('background-color',dockColor);
  await expect(dock).toHaveCSS('backdrop-filter','none');
 }
});
