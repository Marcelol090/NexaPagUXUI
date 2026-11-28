import {test,expect} from '@playwright/test';
test('V3.44 hidden weekly canvases stop and return with continuous phase',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/v2.html');
 const read=()=>page.evaluate(()=>window.NexaLiquidDebug.activity());
 await page.locator('#weekSection').scrollIntoViewIfNeeded();await expect.poll(async()=>(await read()).weekly).toBeGreaterThan(0);
 await page.locator('[data-week-view-mode="bars"]').click();await expect.poll(async()=>(await read()).weekly).toBe(0);
 await page.locator('[data-week-view-mode="liquid"]').click();await expect.poll(async()=>(await read()).weekly).toBeGreaterThan(0);
 await expect.poll(async()=>(await read()).scheduled).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(async()=>(await read()).scheduled).toBe(false);
 const phase=(await read()).phase;await page.locator('[data-week-view-mode="bars"]').click();await page.locator('[data-week-view-mode="liquid"]').click();expect((await read()).phase).toBe(phase);
 await page.locator('#dock [data-tab="expenses"]').click();expect((await read()).scheduled).toBe(false);
});
test('V3.44 category playback releases detached assets on navigation and reduced motion',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/v2.html');await page.locator('#dock [data-tab="expenses"]').click();
 const bot=page.locator('.category-morph').first();await bot.scrollIntoViewIfNeeded();await bot.click();
 const read=()=>page.evaluate(()=>window.NexaPagMicrobots.activity());await expect.poll(async()=>(await read()).active).toBeGreaterThan(0);
 await page.locator('#dock [data-tab="home"]').click();expect((await read()).active).toBe(0);
 await page.locator('#dock [data-tab="expenses"]').click();await bot.click();await bot.click();
 await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(async()=>(await read()).active).toBe(0);await expect(bot).not.toHaveClass(/is-playing/);
});
test('V3.44 stalled category media has bounded fallback',async({page})=>{
 await page.route('**/microbot-alimentacao.webp',route=>{return new Promise(resolve=>setTimeout(()=>{route.abort().catch(()=>{});resolve()},6500))});
 await page.setViewportSize({width:390,height:844});await page.goto('/v2.html');await page.locator('#dock [data-tab="expenses"]').click();
 const bot=page.locator('.category-morph').first();await bot.scrollIntoViewIfNeeded();await bot.click();
 await expect.poll(()=>bot.getAttribute('data-motion-state'),{timeout:6000}).toBe('fallback');await expect(bot).not.toHaveClass(/is-playing/);
});
