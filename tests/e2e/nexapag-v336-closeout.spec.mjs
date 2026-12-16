import {test,expect} from '@playwright/test';

test('V3.36 carousel is opt-in, plays all backgrounds and pauses on navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/v2.html');
  await expect(page.locator('#expandedHero')).toHaveAttribute('inert','');
  await page.locator('[data-open="1"]').click();
  const all=page.locator('.slide-motion-video');
  const current=page.locator('.carousel-slide.current');
  for(let i=0;i<3;i++){
    await expect(current).toHaveAttribute('data-slide',String(i));
    await expect.poll(()=>all.evaluateAll(v=>v.every(x=>x.paused))).toBe(true);
    await current.getByRole('button',{name:/Reproduzir fundo/}).click();
    await expect(current.getByRole('button',{name:/Pausar fundo/})).toBeVisible();
    const video=current.locator('video');
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(.08);
    expect(await all.evaluateAll(v=>v.filter(x=>!x.paused).length)).toBe(1);
    if(i<2)await page.locator('[data-action=next]').click();
    else {
      await current.getByRole('button',{name:/Pausar fundo/}).click();
      await expect.poll(()=>all.evaluateAll(v=>v.every(x=>x.paused))).toBe(true);
    }
  }
  await page.getByRole('button',{name:'Recolher os cartões'}).click();
  await expect(page.locator('#expandedHero')).toHaveAttribute('inert','');
});

test('V3.36 reduced motion keeps posters, no video playback',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/v2.html');
  await page.locator('[data-open="1"]').click();
  const current=page.locator('.carousel-slide.current');
  await expect(current.locator('.slide-motion-poster')).toBeVisible();
  await expect(current.locator('[data-action=slideMotion]')).toBeHidden();
  expect(await current.locator('video').evaluate(v=>v.currentTime===0&&v.paused)).toBe(true);
});

test('V3.36 focus follows inline details and the pending review queue',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/v2.html');
  const orb=page.locator('[data-orb-story=income]');
  await orb.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#orbStoryLayer')).toHaveAttribute('role','region');
  await expect(page.locator('#compactHero')).toHaveAttribute('inert','');
  await expect(page.locator('.orb-story-close')).toBeFocused();
  await page.keyboard.press('Escape');await expect(orb).toBeFocused();
  await page.locator('[data-tab=review]').click();
  for(let i=0;i<3;i++){
    const btn=page.locator(`[data-review="${i}"]`);
    if(i===0)await btn.focus();
    await expect(btn).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#reviewRemaining')).toHaveText(String(2-i));
  }
  await expect(page.locator('.empty-state')).toBeFocused();
});
