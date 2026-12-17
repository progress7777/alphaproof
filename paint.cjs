'use strict';
// Read the composed first viewport, not just load events. No scrolling or style edits.
function state(){
 const root=document.querySelector('main,[role=main]')||document.body;
 const area=innerWidth*innerHeight;
 const fraction=r=>Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))*Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))/area;
 const hidden=e=>!e.checkVisibility({opacityProperty:true,visibilityProperty:true});
 const notes=new Set(),parts=[];
 if(!document.body||hidden(document.body)||+getComputedStyle(document.body).opacity<.1)notes.add('본문 투명');
 if(root&&root!==document.body&&hidden(root))notes.add('주 콘텐츠 숨김');
 if(root?.matches('[aria-busy=true]'))notes.add('주 콘텐츠 준비 중');
 const hit=new Set();
 for(const x of [.12,.5,.88])for(const y of [.2,.5,.8]){
  let e=document.elementFromPoint(innerWidth*x,innerHeight*y);
  for(let n=0;e&&n<6;n++,e=e.parentElement)hit.add(e)
 }
 // Decorative video often sits below a transparent foreground or has pointer-events:none.
 for(const e of document.querySelectorAll('video')){
  if(fraction(e.getBoundingClientRect())>=.24&&!e.poster&&e.readyState<2&&(e.autoplay||e.loop||e.error)&&!e.closest('[hidden],[inert]')&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none')notes.add('주요 배경 영상 미준비')
 }
 for(const e of document.querySelectorAll('[class*="preload" i],[id*="preload" i],[class*="loading" i],[id*="loading" i],[class*="skeleton" i]')){
  if(!hidden(e)&&getComputedStyle(e).zIndex!=='-1'&&Number(getComputedStyle(e).opacity)>.15)hit.add(e)
 }
 for(const e of hit){
  if(!e||e===document.documentElement||e===document.body)continue;
  const r=e.getBoundingClientRect(),f=fraction(r);
  if(f<.12)continue;
  const style=getComputedStyle(e);
  if(f>.6&&/^(fixed|absolute)$/.test(style.position)&&/preloader|loading[-_ ]?(screen|overlay)|skeleton/i.test(e.id+' '+e.className))notes.add('로딩 덮개 유지');
  if(f>.24&&(hidden(e)||+style.opacity<.1))notes.add('주요 영역 투명');
  if(e.tagName==='IMG'&&(!e.complete||!e.naturalWidth))notes.add('큰 이미지 미표시');
  if(e.tagName==='VIDEO'&&e.autoplay&&e.readyState<2&&!e.poster)notes.add('영상 프레임 미준비');
  if(f>.25&&e.matches('main,section,article,[role=main]')&&!e.innerText.trim()&&!e.querySelector('img,video,canvas,svg,picture,iframe')&&style.backgroundImage==='none')notes.add('주요 영역 비어 있음');
  parts.push(e.tagName+':'+Math.round(r.width)+'x'+Math.round(r.height));
 }
 if(root&&root!==document.body&&root.getBoundingClientRect().height<2&&root.innerText.trim().length>60&&getComputedStyle(root).display!=='contents')notes.add('본문 높이 붕괴');
 return {notes:[...notes],signature:[innerWidth,innerHeight,document.documentElement.scrollHeight,...parts].join('/')}
}
async function ready(p){
 let prev='',start=Date.now(),s;
 do{
  s=await p.evaluate(state);
  if(!s.notes.length&&s.signature===prev)return s.notes;
  prev=s.signature;
  await p.waitForTimeout(s.notes.length?170:105)
 }while(Date.now()-start<2450);
 return s.notes.length?s.notes:['첫 화면 배치 미안정']
}
module.exports={ready,state};
