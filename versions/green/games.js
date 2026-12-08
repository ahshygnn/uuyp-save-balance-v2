'use strict';

// Reference prices are prototype data in cents, not a live Steam quotation.
const BALANCE_GAMES = [
  {id:'dawn',name:'Warhammer 40,000: Dawn of War IV',image:'dawn',original:25800,steam:25800,yoyo:22920,categories:['多人','动作'],rank:1},
  {id:'nba',name:'《NBA 2K27》',image:'nba',original:29800,steam:13410,yoyo:11990,categories:['多人','单人'],rank:2},
  {id:'rdr2',name:'Red Dead Redemption 2',image:'rdr2',original:27900,steam:6975,yoyo:6320,categories:['动作','单人','氛围'],rank:3,endingDays:0.25,low:'史低'},
  {id:'resident',name:'Resident Evil Requiem',image:'resident',original:34800,steam:19836,yoyo:17676,categories:['动作','解谜','单人','氛围'],rank:4,endingDays:10,low:'新史低'},
  {id:'dumpster',name:'浣熊模拟器 / Dumpster Gang',image:'dumpster',original:3500,steam:2975,yoyo:2687,categories:['多人','独立'],rank:5,endingDays:10},
  {id:'daylight',name:'黎明杀机',image:'daylight',original:9375,steam:3750,yoyo:3462,categories:['多人','动作','氛围'],rank:6,endingDays:10},
  {id:'blade',name:'影之刃零',image:'blade',original:26800,steam:26800,yoyo:23776,categories:['动作','单人'],rank:7},
  {id:'cyberpunk',name:'赛博朋克 2077',image:'cyberpunk',original:29800,steam:8940,yoyo:8195,categories:['动作','单人','氛围'],rank:8,endingDays:3}
];
const GAME_CATEGORIES=['全部','多人','动作','解谜','独立','单人','氛围'];
const GAME_SORTS=[['popular','综合排序'],['price','悠悠价从低到高'],['saving','节省金额最多'],['discount','折扣力度最大']];
const gameView={tab:'popular',category:'全部',sort:'popular',low:false,ending:false,max:null};
const gameEscape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gameDiscount=g=>Math.round((1-g.steam/g.original)*100);
const gameMoney=n=>'¥'+(n/100).toFixed(2);
const gameOriginal=n=>'¥'+(n/100).toFixed(2).replace(/\.00$/,'');
const gameIcon=(name)=>name==='filter'?'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 4h18l-7 8v7l-4 2v-9L3 4Z"/></svg>':'<svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function gameSteamPriceRow(g){
  const discount=gameDiscount(g),price=n=>'¥ '+Number((n/100).toFixed(2));
  return `<div class="game-steam-row"><img class="game-steam-logo" src="assets/platforms/steam.jpg" width="16" height="16" alt="Steam">${discount?`<span class="game-steam-price-strip"><span class="game-discount">-${discount}%</span><span class="game-steam-price-values"><del class="game-list-original">${price(g.original)}</del><strong class="game-current-price">${price(g.steam)}</strong></span></span>${g.low?`<span class="game-low">${g.low}</span>`:''}`:`<strong class="game-current-price">${price(g.steam)}</strong>`}</div>`;
}
function gamePrices(g){
  const saved=g.steam-g.yoyo,price=n=>'¥ '+Number((n/100).toFixed(2));
  return `<div class="game-prices">${gameSteamPriceRow(g)}<div class="game-yoyo-row"><span class="game-extra-saving">再省 <strong>${price(saved)}</strong></span><span class="game-estimated-cost">预估花费 <strong>${price(g.yoyo)}</strong></span></div></div>`;
}

function filteredGames(){
  const games=BALANCE_GAMES.filter(g=>(gameView.tab==='popular'||gameDiscount(g)>0)&&(gameView.category==='全部'||g.categories.includes(gameView.category))&&(!gameView.low||g.low)&&(!gameView.ending||(g.endingDays!=null&&g.endingDays<=3))&&(gameView.max===null||g.yoyo<=gameView.max));
  return games.sort((a,b)=>gameView.sort==='price'?a.yoyo-b.yoyo:gameView.sort==='saving'?(b.steam-b.yoyo)-(a.steam-a.yoyo):gameView.sort==='discount'?gameDiscount(b)-gameDiscount(a):a.rank-b.rank);
}

function gameSection(){
  const games=filteredGames(),activeFilters=Number(gameView.low)+Number(gameView.ending)+Number(gameView.max!==null);
  return `<section id="balance-games" class="balance-games" aria-label="游戏推荐"><div class="games-tabs" role="tablist" aria-label="游戏推荐类型">${[['popular','畅销必玩'],['deals','限时特惠']].map(([key,label])=>`<button type="button" role="tab" id="games-tab-${key}" aria-controls="game-list" aria-selected="${gameView.tab===key}" data-games="tab" data-value="${key}">${label}</button>`).join('')}</div><div class="games-toolbar"><div class="game-categories" role="group" aria-label="游戏分类">${GAME_CATEGORIES.map(label=>`<button type="button" aria-pressed="${gameView.category===label}" data-games="category" data-value="${label}">${label}</button>`).join('')}</div><div class="game-tools"><button type="button" class="game-sort ${gameView.sort!=='popular'?'is-active':''}" data-games="sort" aria-label="排序：${GAME_SORTS.find(([key])=>key===gameView.sort)[1]}">排序${gameIcon('down')}</button><button type="button" class="game-filter ${activeFilters?'is-active':''}" data-games="filter" aria-label="筛选游戏${activeFilters?'，已应用'+activeFilters+'项条件':''}">${gameIcon('filter')}${activeFilters?'<sup>'+activeFilters+'</sup>':''}</button></div></div>${activeFilters?`<div class="games-active-filters"><span>${[gameView.low?'只看史低':'',gameView.ending?'3天内结束':'',gameView.max!==null?'悠悠价 ≤ '+gameOriginal(gameView.max):''].filter(Boolean).join(' · ')}</span><button type="button" data-games="clear-filters">清除筛选</button></div>`:''}<div id="game-list" role="tabpanel" aria-labelledby="games-tab-${gameView.tab}"><span class="game-sr-only" role="status">共 ${games.length} 款游戏</span>${games.length?games.map(g=>`<button type="button" class="game-card" data-games="plan" data-id="${g.id}" aria-label="${gameEscape(g.name)}，Steam ${gameMoney(g.steam)}，悠悠预估花费 ${gameMoney(g.yoyo)}，节省 ${gameMoney(g.steam-g.yoyo)}"><span class="game-cover"><img src="assets/games/${g.image}.jpg" alt="${gameEscape(g.name)}" loading="lazy" width="320" height="153"></span><span class="game-card-info"><span class="game-title-row"><span class="game-title">${gameEscape(g.name)}</span></span>${gamePrices(g)}</span></button>`).join(''):'<div class="games-empty"><strong>暂无符合条件的游戏</strong><p>试试其他分类，或清除筛选条件。</p><button type="button" data-games="reset">查看全部游戏</button></div>'}</div><p class="games-note">游戏与价格为演示数据，实际花费以生成方案时为准。</p></section>`;
}

function refreshGames(focusSelector){
  const section=document.getElementById('balance-games');
  if(!section)return;
  section.outerHTML=gameSection();
  if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});
}

function gameShow(title,html){
  show(title,html);
  modal.classList.add('game-dialog');
  positionGameDialog();
}

function positionGameDialog(){
  const phone=document.querySelector('.phone').getBoundingClientRect();
  modal.style.setProperty('--game-dialog-x',(phone.left+phone.width/2)+'px');
}

let gameReturnPosition=null;
function openGamePlan(g){
  if(isOffline()){showToast('价格获取失败，请恢复行情后重试');return;}
  inputAmount=g.steam/100;
  const record=newRecord(inputAmount,quotePrice(),'G'+Date.now().toString(36).toUpperCase());
  record.sourceGameId=g.id;record.sourceGameName=g.name;
  gameReturnPosition={recordId:record.id,scrollTop:content.scrollTop,gameId:g.id};
  db.records.unshift(record);save();openRecord(record.id);
}

function gameSortDialog(){
  gameShow('游戏排序',`<div class="game-sort-options">${GAME_SORTS.map(([value,label])=>`<button type="button" data-games="sort-option" data-value="${value}" aria-pressed="${gameView.sort===value}"><span>${label}</span><span aria-hidden="true">${gameView.sort===value?'✓':''}</span></button>`).join('')}</div>`);
}

function gameFilterDialog(){
  gameShow('筛选游戏',`<div class="game-filter-fields"><label class="game-check"><span>只看史低 / 新史低</span><input type="checkbox" id="games-low" ${gameView.low?'checked':''}></label><label class="game-check"><span>优惠 3 天内结束</span><input type="checkbox" id="games-ending" ${gameView.ending?'checked':''}></label><label class="game-max-label" for="games-max">悠悠预估花费上限</label><div class="game-max-input"><span>¥</span><input type="number" id="games-max" min="0" step="0.01" inputmode="decimal" placeholder="不限" value="${gameView.max===null?'':(gameView.max/100).toFixed(2)}"></div><p class="game-filter-error" id="games-filter-error" role="alert" hidden>请输入大于或等于 0 的有效金额。</p></div><div class="game-filter-actions"><button type="button" class="secondary" data-games="filter-reset">重置</button><button type="button" class="primary" data-games="filter-apply">确认筛选</button></div>`);
}

// Extend the existing review home and detail views without changing their state machine.
const homeBeforeGames=home,detailBeforeGames=detail;
home=function(){
  homeBeforeGames();
  const faq=content.querySelector('.review-home > .review-faq');
  if(faq)faq.insertAdjacentHTML('beforebegin',gameSection());
};
detail=function(){
  detailBeforeGames();
  const record=current();
  const game=BALANCE_GAMES.find(g=>g.id===record?.sourceGameId);
  const target=content.querySelector('.review-target');
  if(game&&target&&page==='detail'&&!record.cancelled){
    target.className='review-target game-target-display';
    target.innerHTML=`<span class="game-target-cover ${game.endingDays!=null&&game.id!=='resident'?'game-target-art-cropped':''}"><img src="assets/games/${game.image}${game.id==='resident'?'-clean':''}.jpg" alt="${gameEscape(game.name)}"></span><div class="game-target-info"><span class="game-target-name">${gameEscape(game.name)}</span><div class="game-steam-row"><img class="game-steam-logo" src="assets/platforms/steam.jpg" width="16" height="16" alt="Steam"><strong class="game-current-price">¥ ${Number((game.steam/100).toFixed(2))}</strong></div></div>`;
  }
};

document.addEventListener('click',e=>{
  const button=e.target.closest('[data-games]');
  if(!button||button.disabled)return;
  const action=button.dataset.games;
  if(action==='tab'){gameView.tab=button.dataset.value;refreshGames('#games-tab-'+gameView.tab);}
  else if(action==='category'){gameView.category=button.dataset.value;refreshGames('[data-games="category"][data-value="'+gameView.category+'"]');}
  else if(action==='sort')gameSortDialog();
  else if(action==='sort-option'){gameView.sort=button.dataset.value;close();refreshGames('[data-games="sort"]');}
  else if(action==='filter')gameFilterDialog();
  else if(action==='filter-reset'){document.getElementById('games-low').checked=false;document.getElementById('games-ending').checked=false;document.getElementById('games-max').value='';document.getElementById('games-filter-error').hidden=true;}
  else if(action==='filter-apply'){
    const max=document.getElementById('games-max'),raw=max.value.trim(),value=Number(raw);
    if(max.validity.badInput||(raw!==''&&(!Number.isFinite(value)||value<0))){document.getElementById('games-filter-error').hidden=false;max.focus();return;}
    gameView.low=document.getElementById('games-low').checked;gameView.ending=document.getElementById('games-ending').checked;gameView.max=raw===''?null:Math.round(value*100);close();refreshGames('[data-games="filter"]');
  }
  else if(action==='clear-filters'){gameView.low=false;gameView.ending=false;gameView.max=null;refreshGames('[data-games="filter"]');}
  else if(action==='reset'){Object.assign(gameView,{tab:'popular',category:'全部',low:false,ending:false,max:null});refreshGames('#games-tab-popular');}
  else if(action==='plan'){
    const g=BALANCE_GAMES.find(g=>g.id===button.dataset.id);if(g)openGamePlan(g);
  }
});
document.addEventListener('keydown',e=>{
  const tab=e.target.closest('[data-games="tab"]');if(!tab||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();gameView.tab=gameView.tab==='popular'?'deals':'popular';refreshGames('#games-tab-'+gameView.tab);
});
modal.addEventListener('close',()=>modal.classList.remove('game-dialog'));
window.addEventListener('resize',()=>{if(modal.open&&modal.classList.contains('game-dialog'))positionGameDialog();});
const backBeforeGamePlan=document.getElementById('back').onclick;
document.getElementById('back').onclick=()=>{
  const position=page==='detail'&&current()?.id===gameReturnPosition?.recordId?gameReturnPosition:null;
  backBeforeGamePlan();
  if(position&&page==='home'){
    content.scrollTop=position.scrollTop;
    content.querySelector('[data-games="plan"][data-id="'+position.gameId+'"]')?.focus({preventScroll:true});
    gameReturnPosition=null;
  }
};
if(page==='home')home();
