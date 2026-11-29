/* NexaPag catalog preview. Fixtures are deliberately not purchasable offers.
   Image artwork is authored local SVG, not a merchant photograph. */
const format=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const fixtures=[
 {id:'lamp',name:'Luminária de mesa',category:'Casa',price:89.90,art:'lamp'},
 {id:'headphones',name:'Fone sem fio',category:'Tecnologia',price:299.90,art:'headphones'},
 {id:'chair',name:'Cadeira de trabalho',category:'Casa',price:1299,art:'chair'},
 {id:'unknown',name:'Acessório de organização',category:'Casa',price:49.90,art:null}
];
const objects={
 lamp:'<path d="M233 364V169c0-36 30-66 66-66" stroke="#455849" stroke-width="19" fill="none" stroke-linecap="round"/><ellipse cx="233" cy="370" rx="92" ry="19" fill="#455849"/><path d="M256 104Q306 61 355 104l31 82H222Z" fill="url(#product)"/><ellipse cx="304" cy="187" rx="82" ry="13" fill="#e5d5b1"/><ellipse cx="304" cy="187" rx="35" ry="7" fill="#fff1c9"/>',
 headphones:'<path d="M131 264v-47c0-82 47-132 109-132s109 50 109 132v47" stroke="#313a35" stroke-width="31" fill="none" stroke-linecap="round"/><path d="M141 195c10-65 50-99 99-99s89 34 99 99" fill="none" stroke="#79857a" stroke-width="7" stroke-linecap="round"/><rect x="112" y="210" width="80" height="142" rx="37" fill="url(#product)"/><rect x="288" y="210" width="80" height="142" rx="37" fill="url(#product)"/><rect x="170" y="222" width="34" height="118" rx="16" fill="#2b3931"/><rect x="276" y="222" width="34" height="118" rx="16" fill="#2b3931"/>',
 chair:'<path d="M167 359l-42 47m187-47 43 47M240 340v55m-3-8-68 15m68-15 68 15" stroke="#415049" stroke-width="11" fill="none" stroke-linecap="round"/><rect x="165" y="112" width="150" height="177" rx="35" fill="url(#product)"/><path d="M170 256q70 30 140 0l24 35q0 30-28 30H174q-28 0-28-30Z" fill="#68786b"/><path d="M141 239h40m118 0h40M149 242v55m182-55v55" stroke="#405349" stroke-width="11" stroke-linecap="round" fill="none"/>'
};
function illustration(kind){
 if(!objects[kind])return '';
 const palette=kind==='lamp'?['#b8a178','#75694c']:kind==='headphones'?['#68776b','#303d35']:['#a5b5a3','#607568'];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f3f2e9"/><stop offset="1" stop-color="#dbe6da"/></linearGradient><linearGradient id="product" x2="1" y2="1"><stop stop-color="'+palette[0]+'"/><stop offset="1" stop-color="'+palette[1]+'"/></linearGradient><filter id="shadow"><feGaussianBlur stdDeviation="13"/></filter></defs><rect width="480" height="480" fill="url(#bg)"/><ellipse cx="240" cy="407" rx="133" ry="17" fill="#687d6b" opacity=".24" filter="url(#shadow)"/>'+objects[kind]+'</svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
let budgetOnly=false,category='Todas',query='',sort='default';
const categories=['Todas','Casa','Tecnologia'];
const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><use href="#i-'+id+'"/></svg>';
const matches=(p,b)=>(!budgetOnly||p.price<=b)&&(category==='Todas'||p.category===category)&&(!fold(query)||fold(p.name+' '+p.category).includes(fold(query)));
const order=()=>[...fixtures].sort((a,b)=>sort==='price-asc'?a.price-b.price:sort==='price-desc'?b.price-a.price:fixtures.indexOf(a)-fixtures.indexOf(b));
const countText=n=>n+' '+(n===1?'exemplo':'exemplos')+'. Valores simulados; nenhuma compra ou redirecionamento.';
export function catalogMarkup(budget){
 const cards=order().map(p=>{
  const src=illustration(p.art);
  return '<article class="nx-product" data-catalog-id="'+p.id+'" data-price="'+p.price+'"'+(!matches(p,budget)?' hidden':'')+'><div class="nx-product-media" data-media-kind="'+(src?'illustration':'missing')+'">'+(src?'<img src="'+src+'" alt="Ilustração de '+p.name+'" width="480" height="480" loading="lazy" decoding="async" data-catalog-image><span class="nx352-media-label">Ilustração</span>':'')+'<span data-image-fallback'+(src?' hidden':'')+'>'+svg('image')+'<span>Imagem indisponível</span></span></div><h3>'+p.name+'</h3><div class="nx-product-price"><strong>'+format(p.price)+'</strong><small>'+p.category+' · preço simulado</small><small data-catalog-result hidden></small><span class="nx352-budget-track" aria-hidden="true" style="--nx352-budget-share:'+Math.min(100,p.price/Math.max(1,budget)*100)+'%;--nx352-budget-tone:'+(p.price>budget?'over':'within')+'"><i></i></span></div><button type="button" data-catalog-compare="'+p.id+'">Comparar com meta '+svg('arrow-up-right')+'</button></article>';
 }).join('');
 const count=fixtures.filter(p=>matches(p,budget)).length;
 return '<section class="nx-catalog" data-budget="'+budget+'" aria-labelledby="catalogHeading">'+
 '<div class="nx-catalog-heading"><h2 id="catalogHeading">Descobrir</h2><span>Catálogo de teste</span></div>'+
 '<div class="nx-catalog-search">'+svg('search')+'<input type="search" id="catalogSearch" aria-label="Buscar produtos de demonstração" placeholder="Buscar produtos" value="'+escape(query)+'" autocomplete="off"><button type="button" data-catalog-clear aria-label="Limpar busca"'+(!query?' hidden':'')+'>'+svg('close')+'</button></div>'+
 '<div class="nx-category-rail" role="group" aria-label="Categorias do catálogo">'+categories.map(c=>'<button type="button" data-catalog-category="'+c+'" aria-pressed="'+(c===category)+'">'+c+'</button>').join('')+'</div>'+
 '<button type="button" class="nx-budget-switch" role="switch" aria-checked="'+budgetOnly+'" aria-controls="catalogGrid"><span><strong>Somente dentro da meta</strong><small>Disponível na semana: '+format(budget)+'</small></span><span class="nx-switch-track" aria-hidden="true"><i></i></span></button>'+
 '<div class="nx-catalog-results"><span id="catalogVisibleCount">'+count+' '+(count===1?'produto':'produtos')+'</span><button type="button" data-catalog-reset'+(!budgetOnly&&category==='Todas'&&!query&&sort==='default'?' hidden':'')+'>Limpar filtros</button><select id="catalogSort" aria-label="Ordenar produtos">'+[['default','Padrão'],['price-asc','Menor preço'],['price-desc','Maior preço']].map(([v,label])=>'<option value="'+v+'"'+(sort===v?' selected':'')+'>'+label+'</option>').join('')+'</select></div>'+
 '<div class="nx-product-grid" id="catalogGrid">'+cards+'</div><div class="nx-catalog-empty" id="catalogEmpty"'+(count?' hidden':'')+'>'+svg('search')+'<strong>Nenhum produto encontrado</strong><p>Experimente outra busca ou remova os filtros.</p><button type="button" data-catalog-reset-empty>Limpar filtros</button></div>'+
 '<p class="nx-catalog-note" role="status" id="catalogCount">'+countText(count)+'</p><p class="nx-catalog-note" id="catalogComparison" role="status" hidden></p></section>';
}
function applyFilters(root){
 const budget=Number(root.dataset.budget);let count=0;const grid=root.querySelector('#catalogGrid');for(const p of order()){const card=grid.querySelector('[data-catalog-id="'+p.id+'"]');if(card)grid.append(card)}
 root.querySelectorAll('.nx-product').forEach(card=>{const p=fixtures.find(x=>x.id===card.dataset.catalogId);card.hidden=!matches(p,budget);if(!card.hidden)count++});
 root.querySelector('.nx-budget-switch').setAttribute('aria-checked',String(budgetOnly));
 root.querySelectorAll('[data-catalog-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.catalogCategory===category)));
 root.querySelector('[data-catalog-clear]').hidden=!query;
 root.querySelector('[data-catalog-reset]').hidden=!budgetOnly&&category==='Todas'&&!query&&sort==='default';
 root.querySelector('#catalogEmpty').hidden=count!==0;
 root.querySelector('#catalogVisibleCount').textContent=count+' '+(count===1?'produto':'produtos');
 root.querySelector('#catalogCount').textContent=countText(count);
 root.querySelector('#catalogComparison').hidden=true;
 root.querySelectorAll('[data-catalog-result]').forEach(el=>{el.hidden=true;el.textContent=''});
}
export function handleCatalogInput(target){
 if(target.matches('#catalogSort')){sort=['default','price-asc','price-desc'].includes(target.value)?target.value:'default';applyFilters(target.closest('.nx-catalog'));return true;}
 if(!target.matches('#catalogSearch'))return false;
 query=target.value;applyFilters(target.closest('.nx-catalog'));return true;
}
export function handleCatalogClick(target){
 const root=target.closest('.nx-catalog');if(!root)return false;
 const budget=Number(root.dataset.budget);
 if(target.closest('.nx-budget-switch')){budgetOnly=!budgetOnly;applyFilters(root);return true;}
 const chip=target.closest('[data-catalog-category]');
 if(chip){category=chip.dataset.catalogCategory;applyFilters(root);return true;}
 if(target.closest('[data-catalog-clear]')){query='';const field=root.querySelector('#catalogSearch');field.value='';field.focus();applyFilters(root);return true;}
 if(target.closest('[data-catalog-reset],[data-catalog-reset-empty]')){query='';category='Todas';budgetOnly=false;sort='default';root.querySelector('#catalogSort').value=sort;const field=root.querySelector('#catalogSearch');field.value='';field.focus();applyFilters(root);return true;}
 const button=target.closest('[data-catalog-compare]');
 if(button){
  const p=fixtures.find(x=>x.id===button.dataset.catalogCompare);if(!p)return false;
  const left=budget-p.price,output=root.querySelector('#catalogComparison');
  output.textContent=p.name+': '+(left>=0?format(left)+' permaneceriam na meta semanal.':format(-left)+' acima da meta semanal.')+' Simulação, sem compra.';
  output.hidden=false;root.querySelectorAll('[data-catalog-result]').forEach(el=>{el.hidden=true;el.textContent=''});const inline=button.closest('.nx-product').querySelector('[data-catalog-result]');inline.textContent=left>=0?format(left)+' restantes':format(-left)+' acima da meta';inline.hidden=false;return true;
 }
 return false;
}
export function handleCatalogImageError(event){
 const img=event.target;if(!(img instanceof HTMLImageElement)||!img.hasAttribute('data-catalog-image'))return;
 img.hidden=true;img.parentElement?.setAttribute('data-media-kind','missing');const fallback=img.parentElement?.querySelector('[data-image-fallback]');if(fallback)fallback.hidden=false;
}
