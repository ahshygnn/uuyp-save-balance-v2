'use strict';
document.getElementById('market-search').addEventListener('input',event=>{
  const query=event.target.value.trim().toLowerCase();let visible=0;
  document.querySelectorAll('.product').forEach(product=>{product.hidden=!product.dataset.name.toLowerCase().includes(query);if(!product.hidden)visible++;});
  document.getElementById('no-results').hidden=visible>0;
});
