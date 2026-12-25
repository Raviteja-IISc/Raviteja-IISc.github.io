'use strict';
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.links');
if(toggle && nav){
 const close=()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');};
 toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();toggle.focus();}});
}
const filters=document.querySelectorAll('[data-filter]');
filters.forEach(btn=>btn.addEventListener('click',()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 document.querySelectorAll('[data-category]').forEach(card=>{card.hidden=btn.dataset.filter!=='all'&&!card.dataset.category.split(' ').includes(btn.dataset.filter);});
}));
document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()));
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
