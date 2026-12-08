'use strict';
// Product quotes below are prototype fixtures. Keep each purchase tied to its chosen product.
function accessoryQuote(record,key){
 const plan=ACCESSORY_PLANS[key],sample={...record,accessoryPlan:key,productId:plan.id};
 const quote=quotePrice(sample),totals=estimate(record.target,quote,sample);
 return {plan,sample,quote,...totals};
}
function accessoryEta(key){return key==='saver'?'<span aria-hidden="true">◷</span> 预计7~10天':'<span aria-hidden="true">ϟ</span> 最快1~2小时';}
function accessoryCard(record,key){
 const q=accessoryQuote(record,key),selected=record.accessoryPlan===key;
 return `<article class="accessory-plan ${selected?'is-selected':''}" aria-label="${q.plan.label}"><div class="accessory-plan-heading"><b>${q.plan.label}</b><span class="accessory-plan-eta" title="${key==='saver'?'CS2饰品有7天交易保护期，结束后方可出售':'TF2钥匙无交易保护期，收到后可前往Steam出售'}">${accessoryEta(key)}</span>${selected?'<small>已选</small>':''}</div><div class="review-product"><div class="review-product-image"><img src="${q.plan.image}" alt="${q.plan.name}"><span>×${q.qty}</span></div><div class="review-product-info"><b>${q.plan.name}</b><small>在售最低 <i>${money(priceFor(0,q.sample))}</i></small><small>预估花费 <strong>${money(q.spend)}</strong></small></div><button class="primary review-buy" data-action="accessory-buy" data-plan="${key}" ${isOffline()?'disabled':''} aria-label="购买${q.plan.label}">购买</button></div></article>`;
}
const detailBeforeAccessoryPlans=detail;
detail=function(){
 detailBeforeAccessoryPlans();
 const r=current();if(!r||r.cancelled||page!=='detail')return;
 const product=content.querySelector('.review-timeline>.step:nth-child(2) .review-product');
 if(!r.paidAt&&!reviewPending(r)&&product){
  product.outerHTML=`<div class="accessory-plans">${accessoryCard(r,'saver')}${accessoryCard(r,'fast')}</div>`;
 }else if(product){
  const key=r.accessoryPlan||'fast';
  product.insertAdjacentHTML('beforebegin',`<div class="accessory-paid-label"><b>${ACCESSORY_PLANS[key].label}</b><span class="accessory-plan-eta">${accessoryEta(key)}</span></div>`);
 }
 if(r.accessoryPlan==='saver'){
  const sale=content.querySelector('.review-steam');
  if(sale)sale.insertAdjacentHTML('afterend','<p class="accessory-protection-note">CS2 饰品有 7 天交易保护期，保护期结束后才可在 Steam 出售。</p>');
 }
};
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-action="accessory-buy"]');if(!button||button.disabled)return;
 event.stopImmediatePropagation();
 const r=current(),key=button.dataset.plan;
 if(!r||r.paidAt||reviewPending(r)||!ACCESSORY_PLANS[key])return;
 const q=accessoryQuote(r,key);
 r.accessoryPlan=key;r.productId=q.plan.id;r.qty=q.qty;r.quotedPrice=q.quote;
 save();buyDialog(false);
},true);
const fromHomepage=new URLSearchParams(location.search).get('entry')==='homepage';
const statusBeforeHomepage=reviewStatusBar;
reviewStatusBar=function(){statusBeforeHomepage();if(fromHomepage){const spans=document.querySelectorAll('.statusbar>span');if(spans[0])spans[0].textContent='11:06';if(spans[1])spans[1].textContent='▮▮▮　◉　87 ▰';if(page==='home')document.getElementById('back').style.visibility='visible';}};
const backBeforeHomepage=document.getElementById('back').onclick;
document.getElementById('back').onclick=()=>{if(page==='home'&&fromHomepage){location.assign(new URL('home/starting-discount/',document.baseURI).href);return;}backBeforeHomepage();};
render();
