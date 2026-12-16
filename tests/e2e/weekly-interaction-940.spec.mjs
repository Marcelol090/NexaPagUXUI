import { test, expect } from '@playwright/test';

for (const width of [320, 360, 390, 768, 1366]) {
 test('weekly controls and responsive navigation at '+width, async ({page}) => {
  await page.setViewportSize({width,height:850});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  const goal=page.locator('#weeklyGoalCard');
  await goal.scrollIntoViewIfNeeded();
  await expect(goal.locator('.week-pearls button')).toHaveCount(7);
  const pearls=goal.locator('.week-pearl:not(.pearl-idle) .week-pearl-fluid');
  await expect(pearls).toHaveCount(4);
  await expect(goal.locator('.week-pearl.pearl-idle')).toHaveCount(3);
  const day=goal.locator('[data-weekday="3"]');
  await day.click();
  await expect(day).toHaveAttribute('aria-pressed','true');
  await expect(goal.locator('#weekStatusLabel')).toHaveText('Quinta');
  const rows=await goal.locator('.week-pearls button').evaluateAll(nodes=>nodes.map(n=>({left:n.getBoundingClientRect().left,right:n.getBoundingClientRect().right,width:n.getBoundingClientRect().width})));
  const boundary=await goal.locator('.week-pearls').boundingBox();
  expect(rows.every(r=>r.width>0&&r.left>=boundary.x-1&&r.right<=boundary.x+boundary.width+1)).toBeTruthy();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  const period=page.locator('[data-period="week"]');
  await period.click();
  await expect(period).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#weekStatusLabel')).toHaveText('Quinta');
  await period.focus();await page.keyboard.press('Enter');
  await expect(period).toBeFocused();
  await page.locator('#navigation [data-tab="chart"]').click();
  for (const value of ['in','refunds','all']) {
   const filter=page.locator('[data-filter="'+value+'"]');await filter.click();
   await expect(filter).toHaveAttribute('aria-pressed','true');await expect(filter).toBeFocused();
  }
  for(const tab of ['bag','wallet','review','home']){
   await page.locator('#navigation [data-tab="'+tab+'"]').click();
   await expect(page.locator('#navigation [data-tab="'+tab+'"]')).toHaveAttribute('aria-current','page');
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
 });
}

test('daily liquid loops, reduced motion and workbench switches', async ({page})=>{
 await page.setViewportSize({width:1366,height:1000});
 await page.goto('/');
 const goal=page.locator('#weeklyGoalCard');await goal.scrollIntoViewIfNeeded();
 const pearl=goal.locator('.week-pearl:not(.pearl-idle) .week-pearl-fluid').first();
 await expect.poll(()=>pearl.evaluate(el=>getComputedStyle(el).animationPlayState)).toBe('running');
 const start=await pearl.evaluate(el=>el.getAnimations()[0]?.currentTime??0);
 await expect.poll(()=>pearl.evaluate(el=>el.getAnimations()[0]?.currentTime??0)).toBeGreaterThan(start+20);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(()=>pearl.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.locator('[data-panel="material"]').click();
 for(const key of ['shader','optics']){
  const toggle=page.locator('[data-toggle="'+key+'"]');
  await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('#device')).toHaveClass(new RegExp('no-'+key));
  await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','true');
 }
 await page.locator('[data-panel="motion"]').click();
 const toggle=page.locator('[data-toggle="motion"]');
 await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','false');
 await expect.poll(()=>pearl.evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed','true');
});

test('segmented hover does not replace selected state or shift geometry',async({page})=>{
 await page.setViewportSize({width:1366,height:1000});await page.goto('/');
 const selected=page.locator('[data-period="month"]'),other=page.locator('[data-period="week"]');
 const before=await other.boundingBox();
 await other.hover();
 await expect(selected).toHaveAttribute('aria-pressed','true');
 await expect(other).toHaveAttribute('aria-pressed','false');
 const after=await other.boundingBox();expect(after).toEqual(before);
 await other.click();await expect(other).toHaveAttribute('aria-pressed','true');
 await expect(selected).toHaveAttribute('aria-pressed','false');
});
