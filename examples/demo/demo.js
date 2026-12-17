'use strict';
const menu=document.querySelector('.menu'),nav=document.getElementById('links');
function menuOpen(open){menu.setAttribute('aria-expanded',String(open));nav.hidden=!open}
menu.addEventListener('click',()=>menuOpen(nav.hidden));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')menuOpen(false)});
const filters=[...document.querySelectorAll('[data-filter]')];
function filter(key){
 for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===key));
 for(const c of document.querySelectorAll('[data-category]'))c.hidden=key!=='all'&&key!==c.dataset.category;
}
for(const b of filters)b.addEventListener('click',()=>filter(b.dataset.filter));
addEventListener('pageshow',()=>filter('all'));
