'use strict';
// Only compare list state parameters explicitly recognized as non-content keys.
function destination(raw,landed,stats){
 const a=new URL(raw),b=new URL(landed);
 const path=u=>u.pathname.replace(/\.html?$/,'').replace(/\/$/,'');
 function equivalent(u,request=false){
  if(u.origin!==a.origin||u.username||u.password||path(u)!==path(a)||(!request||u.hash)&&u.hash!==a.hash)return false;
  const q=new URLSearchParams(u.search);
  for(const [k,re] of Object.entries({listTop:/^\d{1,8}$/,listFilter:/^[\w-]{1,50}$/,listCase:/^[\w-]{1,64}$/,listPreview:/^home$/})){
   if(!a.searchParams.has(k)&&q.getAll(k).length===1&&re.test(q.get(k)))q.delete(k);
  }
  return q.toString()===a.searchParams.toString()
 }
 return !!stats.chain.length&&stats.chain.every(s=>equivalent(new URL(s),true))&&equivalent(b)&&new URL(stats.chain.at(-1)).pathname===b.pathname
}
function assets(){
 const visible=e=>{
  const r=e.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.right>0&&r.left<innerWidth&&r.top<innerHeight&&r.bottom>0&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})
 };
 const refs=new Map(),videos=[];
 let partial=false;
 function add(type,src){
  if(!src)return;
  const u=new URL(src,location.href);u.hash='';
  if(!['http:','https:'].includes(u.protocol)){partial=true;return}
  refs.set(type+u.href,{type,url:u.href})
 }
 const all=document.querySelectorAll('body,body *');
 for(let i=0;i<Math.min(all.length,3000);i++){
  const e=all[i];if(!visible(e))continue;
  for(const pseudo of [null,'::before','::after']){
   const s=getComputedStyle(e,pseudo);
   if(pseudo&&(s.content==='none'||s.display==='none'))continue;
   for(const match of s.backgroundImage.matchAll(/url\("([^"]+)"\)/g))add('배경',match[1])
  }
  if(e.localName==='video'){
   add('포스터',e.poster);
   videos.push({ready:e.readyState,error:e.error?.code||0,paused:e.paused})
  }
 }
 return {refs:[...refs.values()],videos,partial:partial||all.length>3000}
}
function mediaRow({refs,videos,partial},network){
 let errors=0,unknown=0;
 const samples=refs.map(({type,url})=>{
  const r=network.get(url);
  const failed=[404,410].includes(r?.status)||r?.status>=500;
  const ok=r?.done&&r.status>=200&&r.status<300&&r.mime.startsWith('image/');
  if(failed)errors++;else if(!ok)unknown++;
  return type+' '+new URL(url).pathname.split('/').pop().slice(0,44)+' '+(r?.status||'응답 없음')+(failed?' 오류':ok?' 수신':' 미확인')
 });
 for(const v of videos){
  if(v.error||v.ready<2)unknown++;
  samples.push('영상 readyState '+v.ready+' / 오류 코드 '+v.error)
 }
 if(partial)unknown++;
 if(!samples.length&&!partial)return;
 samples.sort((a,b)=>Number(a.endsWith('수신'))-Number(b.endsWith('수신')));
 return ['첫 화면 배경·영상','CSS 배경·포스터 이미지 응답 완료 및 영상 첫 프레임 준비',
  '검출 '+samples.length+' · 오류 '+errors+' · 미확인 '+unknown+' · '+samples.slice(0,5).join(', ')+(partial?' · 표본 제한':''),errors?0:unknown?1:2,
  '네트워크 수신과 영상 준비 상태 기준입니다. 외부 리소스 차단·지연은 미확인, 실제 노출·재생은 별도 확인하세요.']
}
function selection(){
 const visible=e=>e.offsetWidth&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&!e.closest('[hidden],[inert],[aria-hidden=true]');
 const active=sel=>[...document.querySelectorAll(sel)].filter(visible);
 const filters=active('[data-filter][aria-pressed=true],[data-filter][aria-selected=true],[data-filter].active');
 const f=filters[0],scope=f?.closest('section,main')||document;
 const cards=[...scope.querySelectorAll('[data-category]')].filter(visible);
 const key=f?.dataset.filter;
 const matched=key&&filters.length===1&&cards.length?cards.every(c=>key==='all'||c.dataset.category.split(/[\s,]+/).includes(key)):null;
 const slides=active('[data-reel-slot=center],.swiper-slide-active,.slick-current,.splide__slide.is-active,[aria-roledescription=slide][aria-current=true]');
 const id=e=>e?.dataset.name||e?.id||e?.getAttribute('data-swiper-slide-index')||e?.ariaLabel||e?.innerText?.trim().slice(0,42)||e?.pathname;
 const slide=slides.length===1?slides[0]:null;
 const controls=active('[data-reel-target][aria-pressed=true]');
 const service=controls.length===1?controls[0].dataset.reelTarget:null;
 const tabs=active('[role=tab][aria-selected=true]');
 const tab=tabs.length===1?tabs[0]:null;
 const panel=tab&&document.getElementById(tab.getAttribute('aria-controls'));
 const sLink=slide?.matches('a[href]')?slide:slide?.querySelector('a[href]');
 const sText=slide?.querySelector('h1,h2,h3,img');
 const slideContent=sLink?.pathname||sText?.getAttribute('alt')||sText?.textContent?.trim()||null;
 return {key:filters.length===1?key:null,matched,n:cards.length,card:id(cards[0]),slide:id(slide),slideContent,service,
  tab:tab?.id||tab?.getAttribute('aria-controls'),tabContent:panel&&visible(panel)?panel.id:null,consistent:service&&slide?.dataset.reelService?service===slide.dataset.reelService:null}
}
module.exports={destination,assets,mediaRow,selection};
