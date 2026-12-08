'use strict';
const selectedVariant=new URLSearchParams(location.search).get('version')==='standard'?'standard':'green';
document.getElementById('balance-ad').href='versions/'+selectedVariant+'/';
document.querySelectorAll('[data-version]').forEach(link=>{link.classList.toggle('selected',link.dataset.version===selectedVariant);if(link.dataset.version===selectedVariant)link.setAttribute('aria-current','page');});
document.getElementById('market-search').addEventListener('input',event=>{
  const query=event.target.value.trim().toLowerCase();let visible=0;
  document.querySelectorAll('.product').forEach(product=>{product.hidden=!product.dataset.name.toLowerCase().includes(query);if(!product.hidden)visible++;});
  document.getElementById('no-results').hidden=visible>0;
});
