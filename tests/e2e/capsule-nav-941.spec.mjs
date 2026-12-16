import { test, expect } from '@playwright/test';

const tabs=['home','chart','bag','wallet','review'];
const activeColor='rgb(214, 233, 185)';
const idleColor='rgb(38, 54, 47)';

for(const width of [320,360,390,430,768,1366]){
 test('capsule dock: complete fill and equal touch targets at '+width,async({page})=>{
  await page.setViewportSize({width,height:850});
  await page.goto('/');
  const dock=page.locator('#navigation');
  const buttons=dock.locator('button[data-tab]');
  await expect(buttons).toHaveCount(5);
  const bounds=await dock.boundingBox();
  const before=await buttons.evaluateAll(nodes=>nodes.map(n=>{const b=n.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}}));
  expect(before.every(b=>b.w>=44&&b.h>=44&&b.x>=bounds.x&&b.x+b.w<=bounds.x+bounds.width+1)).toBeTruthy();
  expect(Math.max(...before.map(b=>b.w))-Math.min(...before.map(b=>b.w))).toBeLessThan(1);
  for(const tab of tabs){
   const button=dock.locator('[data-tab="'+tab+'"]');
   await button.click();
   await page.mouse.move(0,0);
   await expect(button).toHaveAttribute('aria-current','page');
   await expect(dock.locator('[aria-current="page"]')).toHaveCount(1);
   await expect.poll(()=>button.evaluate(n=>getComputedStyle(n).backgroundColor)).toBe(activeColor);
   const s=await button.evaluate(n=>{const c=getComputedStyle(n);return {bg:c.backgroundImage,radius:c.borderRadius,transform:c.transform,opacity:c.opacity,clip:c.backgroundClip,icon:getComputedStyle(n.querySelector('svg')).stroke,ink:c.color,label:n.querySelector('span').scrollWidth<=n.querySelector('span').clientWidth+1}});
   expect(s).toMatchObject({bg:'none',radius:'999px',transform:'none',opacity:'1',clip:'border-box',icon:s.ink,label:true});
   expect(await buttons.evaluateAll(nodes=>nodes.map(n=>{const b=n.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}}))).toEqual(before);
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  }
  await expect.poll(()=>dock.locator('[data-tab="home"]').evaluate(n=>getComputedStyle(n).backgroundColor)).toBe(idleColor);
 });
}

test('dock: hover, focus, rapid switches and reduced motion',async({page})=>{
 await page.setViewportSize({width:1366,height:950});
 await page.goto('/');
 const dock=page.locator('#navigation');
 const home=dock.locator('[data-tab="home"]'),chart=dock.locator('[data-tab="chart"]');
 await chart.hover();
 await expect.poll(()=>chart.evaluate(n=>getComputedStyle(n).backgroundColor)).toBe('rgb(53, 71, 60)');
 await expect(home).toHaveAttribute('aria-current','page');
 await chart.focus();await page.keyboard.press('Enter');
 await expect(chart).toBeFocused();await expect(chart).toHaveAttribute('aria-current','page');
 for(const key of ['bag','wallet','home','review','home'])await dock.locator('[data-tab="'+key+'"]').click();
 await page.mouse.move(0,0);
 await expect(dock.locator('[aria-current="page"]')).toHaveCount(1);
 await expect.poll(()=>home.evaluate(n=>getComputedStyle(n).backgroundColor)).toBe(activeColor);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(()=>home.evaluate(n=>getComputedStyle(n).transitionDuration)).toBe('0s');
});

test('all four background themes preserve opaque dock selection',async({page})=>{
 await page.setViewportSize({width:1366,height:1000});await page.goto('/');
 const home=page.locator('#navigation [data-tab="home"]');
 for(const theme of ['lumen','verdi','forest','emerald']){
  await page.locator('[data-green-bg="'+theme+'"]').click();
  await expect(page.locator('#device')).toHaveAttribute('data-bg-theme',theme);
  await expect.poll(()=>home.evaluate(n=>getComputedStyle(n).backgroundColor)).toBe(activeColor);
  await expect.poll(()=>page.locator('#navigation').evaluate(n=>getComputedStyle(n).backgroundColor)).toBe('rgb(20, 35, 31)');
 }
});

test('secondary segmented: selected fills the full button',async({page})=>{
 await page.goto('/');
 const week=page.locator('[data-period="week"]');
 await week.click();await page.mouse.move(0,0);
 await expect(week).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>week.evaluate(n=>getComputedStyle(n).backgroundColor)).toBe(activeColor);
 await page.locator('#navigation [data-tab="chart"]').click();
 for(const value of ['in','refunds','all']){
  const filter=page.locator('[data-filter="'+value+'"]');
  await filter.click();await page.mouse.move(0,0);
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>filter.evaluate(n=>getComputedStyle(n).backgroundColor)).toBe(activeColor);
 }
});
