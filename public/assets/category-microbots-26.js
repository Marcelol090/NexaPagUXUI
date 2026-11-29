/* V2.6 · Original image-generated liquid morphs in lightweight animated WebP.
   Each morph plays only when visible, settles into a static last frame,
   and replays on tap. Does not restart motion on unrelated UI interactions. */
(()=>{
  'use strict';
  const catalogue={
    'Alimentação':{slug:'alimentacao',shape:'droplet'},
    'Compras':{slug:'compras',shape:'rectangle'},
    'Transporte':{slug:'transporte',shape:'triangle'},
    'Casa':{slug:'casa',shape:'pentagon'}
  };
  const duration=1440; // generated asset: 9 frames × 160ms
  const settleDelay=1350;
  const timers=new WeakMap();
  const generations=new WeakMap();
  let serial=0;
  const active=new Set();
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const url=(slug,final=false)=>`./assets/microbot-${slug}${final?'-last.png':'.webp'}`;

  // Keep the original 24px outline glyph as an error fallback.
  function markup(item,fallback){
    const spec=catalogue[item.n];
    if(!spec)return `<span class="category-morph-glyph">${item.n}</span>`;
    fallback=fallback||'';
    return `<button type="button" class="category-morph category-morph--${item.c} is-complete" data-shape="${spec.shape}" data-category-motion="${item.n}" data-microbot="${spec.slug}" aria-label="Reproduzir expressão da categoria ${item.n}" title="Reproduzir transformação de ${item.n}">
      <span class="category-morph-orb" aria-hidden="true"></span>
      <span class="category-morph-eyes" aria-hidden="true"><i></i><i></i></span>
      <img class="category-morph-final" alt="" aria-hidden="true" decoding="async" src="${url(spec.slug,true)}">
      <img class="category-morph-film" alt="" aria-hidden="true" decoding="async" data-motion-src="${url(spec.slug)}">
      <span class="category-morph-glyph" aria-hidden="true"><svg viewBox="0 0 24 24">${fallback}</svg></span>
    </button>`;
  };
  function settle(button){
    const old=timers.get(button);if(old)old.forEach(clearTimeout);timers.delete(button);active.delete(button);generations.delete(button);
    button.classList.remove('is-playing','is-finishing');button.classList.add('is-complete');button.dataset.motionState='complete';
    const film=button.querySelector('.category-morph-film');if(film?.hasAttribute('src'))film.removeAttribute('src');
  }
  function play(button){
    if(!button || !button.isConnected)return;
    const spec=catalogue[button.dataset.categoryMotion];
    if(!spec||reduced()||document.hidden){settle(button);return;}
    const old=timers.get(button);
    if(old){old.forEach(clearTimeout)}
    const generation=++serial;generations.set(button,generation);
    // Replacing the <img> restarts the decoder without refetching unique URLs.
    const previous=button.querySelector('.category-morph-film');
    if(!previous)return;
    const film=previous.cloneNode(false);
    film.removeAttribute('src');
    previous.replaceWith(film);
    button.classList.remove('is-playing','is-finishing','is-complete');
    button.dataset.motionState='loading';active.add(button);
    let started=false;
    const begin=()=>{
      if(started)return; started=true;
      if(generations.get(button)!==generation||!button.isConnected||film!==button.querySelector('.category-morph-film')||button.dataset.motionState!=='loading')return;
      (timers.get(button)||[]).forEach(clearTimeout);
      if(reduced()||document.hidden){settle(button);return;}
      button.classList.remove('has-fallback');
      button.dataset.motionState='playing';
      button.classList.add('is-playing');
      const a=setTimeout(()=>{
        if(button.isConnected){button.classList.add('is-finishing');button.dataset.motionState='finishing'}
      },settleDelay);
      const b=setTimeout(()=>{
        settle(button);
      },duration+120);
      timers.set(button,[a,b]);
    };
    film.addEventListener('load',begin,{once:true});
    film.addEventListener('error',()=>{
      if(generations.get(button)!==generation||film!==button.querySelector('.category-morph-film')||button.dataset.motionState!=='loading')return;
      settle(button);if(!button.querySelector('.category-morph-final')?.naturalWidth)button.classList.add('has-fallback');
      button.dataset.motionState='fallback';
    },{once:true});
    const deadline=setTimeout(()=>{if(generations.get(button)!==generation||button.dataset.motionState!=='loading')return;settle(button);if(!button.querySelector('.category-morph-final')?.naturalWidth)button.classList.add('has-fallback');button.dataset.motionState='fallback';},4500);
    timers.set(button,[deadline]);
    film.src=film.dataset.motionSrc;
    // Cached animation may decode synchronously on some browsers.
    if(film.complete&&film.naturalWidth)queueMicrotask(begin);
  };
  const settleAll=()=>[...active].forEach(settle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settleAll()});
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{if(e.matches)settleAll()});
  window.NexaPagMicrobots={markup,play,settle,settleAll,activity:()=>({active:active.size,loading:[...active].filter(b=>b.dataset.motionState==='loading').length})};
  // Any failed static frame should not leave a blank icon.
  document.addEventListener('error',event=>{
    const target=event.target;
    if(target?.classList?.contains('category-morph-final')){
      target.closest('.category-morph')?.classList.add('has-fallback');
    }
  },true);
})();