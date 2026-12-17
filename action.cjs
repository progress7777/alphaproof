'use strict';
// Only a read-only preparation may be retried. A dispatched input is never replayed.
function identify(e,a){
 const name=(e.getAttribute('aria-label')||e.innerText||e.querySelector('img')?.alt||'').trim().replace(/\s+/g,' ').slice(0,80);
 if(e.closest('form,[contenteditable]')||e.matches('[form],[download],:disabled,[aria-disabled=true]'))return false;
 if(a.region&&e.closest('section,header,footer,main')?.id!==a.region)return false;
 if(a.url)return e.tagName==='A'&&e.href===a.url&&e.origin===location.origin&&(!e.target||e.target==='_self')&&name===a.label;
 return a.rail||name===a.label
}
function point(e){
 const r=e.getBoundingClientRect(),x=(Math.max(r.left,0)+Math.min(r.right,innerWidth))/2,y=(Math.max(r.top,0)+Math.min(r.bottom,innerHeight))/2;
 if(e.closest('[inert],[hidden],[aria-hidden=true]')||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return '숨김';
 if(x<0||y<0||x>=innerWidth||y>=innerHeight||r.width<1||r.height<1)return '화면 밖';
 return e.contains(document.elementFromPoint(x,y))?'':'중앙 가림'
}
async function settle(p,max=550,min=100){
 return p.evaluate(async({max,min})=>{
  const start=performance.now();let prev='',since=start;
  while(performance.now()-start<max){
   await new Promise(resolve=>requestAnimationFrame(resolve));
   const sig=[scrollX,scrollY,document.documentElement.scrollHeight,document.documentElement.scrollWidth,document.title].join('|');
   const now=performance.now();
   if(sig!==prev){prev=sig;since=now;continue}
   if(now-since>=min&&document.readyState!=='loading'&&document.fonts.status==='loaded'&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity))return true
  }
  return false
 },{min,max})
}
async function prepare(p,a,{home,notify,rail=false}){
 let reason='대상 변경';
 for(let pass=0;pass<2;pass++){
  let l=p.locator(a.sel);
  const id={...a,rail};
  if(a.url){
   const matches=await p.locator('a[href]').evaluateAll((els,a)=>els.flatMap((e,i)=>{
    if(e.href!==a.url||e.closest('[inert],[hidden],[aria-hidden=true]')||!e.checkVisibility({opacityProperty:true,visibilityProperty:true})||!e.offsetWidth)return [];
    const n=(e.ariaLabel||e.innerText||e.querySelector('img')?.alt||'').replace(/\s+/g,' ').trim().slice(0,80);
    if(a.region&&e.closest('section,header,footer,main')?.id!==a.region)return [];
    const group=[e.parentElement.localName,e.parentElement.getAttribute('aria-label')||'',...Array.from(e.parentElement.querySelectorAll('a[href]')).slice(0,12).map(a=>a.pathname)].join('|');
    return a.label===n?[{i,group:group===a.group,exact:e.matches(a.sel)||(a.tail!==a.sel&&e.matches('main>'+a.tail))}]:[]
   }),a);
   const group=matches.filter(m=>m.group);
   const exact=group.length===1?group:group.filter(m=>m.exact);
   if(matches.length>1&&exact.length!==1)throw Error('대상 변경 · 동명 링크 중복');
   if(matches.length)l=p.locator('a[href]').nth((exact[0]||matches[0]).i);
   if(!matches.length)reason='숨김 또는 대상 변경';
  }
  if(await l.count()===1&&await l.evaluate(identify,id,{timeout:500}).catch(()=>false)){
   await l.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}),null,{timeout:700});
   await settle(p,440,80);
   reason=await l.evaluate(point,null,{timeout:450}).catch(()=>'대상 변경');
   if(rail||!reason){
    if(!await l.evaluate(identify,id,{timeout:400}).catch(()=>false))throw Error('대상 변경');
    return l;
   }
  }
  if(pass)break;
  notify(a.label+' · '+reason);
  const popup=p.locator('dialog[open]:visible,[role=dialog]:visible');
  if(await popup.count())await p.keyboard.press('Escape');
  else if(a.url&&reason!=='중앙 가림'){
   // Restore the original document, not the target URL. Never click a hidden slide.
   await p.goto(home,{waitUntil:'domcontentloaded',timeout:12000});
   await settle(p,900,170);
   if(await popup.count())await p.keyboard.press('Escape');
  }else await p.waitForTimeout(200);
 }
 throw Error(reason)
}
// Record the trusted activation after any browser auto-scroll, not the trial coordinate.
async function activationY(p,el,action){
 const key='ap-'+require('node:crypto').randomUUID()+':';
 let y=null;
 const listen=m=>{
  const t=m.text();
  if(m.type()==='debug'&&t.startsWith(key)&&/^-?\d+$/.test(t.slice(key.length)))y=Number(t.slice(key.length))
 };
 p.on('console',listen);
 try{
  await el.evaluate((node,k)=>node.addEventListener('click',ev=>{
   if(ev.isTrusted)console.debug(k+Math.round(scrollY))
  },{once:true,capture:true}),key);
  await action();
  return y
 }finally{p.off('console',listen)}
}
module.exports={activationY,identify,point,settle,prepare};
