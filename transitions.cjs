'use strict';
const {destination}=require('./evidence.cjs');
function snapshot(){
 const root=document.querySelector('main,[role=main]')||document.body;
 const shown=e=>e.offsetWidth&&e.offsetHeight&&!e.closest('[hidden],[aria-hidden=true],[inert]')&&e.checkVisibility({opacityProperty:true,visibilityProperty:true});
 const h=[...document.querySelectorAll('h1,[role=heading][aria-level="1"]')].find(e=>shown(e)&&e.innerText.trim());
 const content=[...root.querySelectorAll('h2,h3,p,article,section,[role=heading],img')].filter(e=>shown(e)&&!e.closest('nav,header,footer,[role=navigation]')).map(e=>(e.innerText||e.currentSrc||'').trim().slice(0,100)).filter(Boolean).slice(0,60);
 const sections=[...document.querySelectorAll('[doz_type=section][id]')].filter(e=>e.offsetWidth&&e.offsetHeight&&!e.closest('header,footer,nav,[hidden],[inert]'));
 const blocks=sections.map(e=>({id:e.id,text:e.innerText.replace(/\s+/g,' ').trim().slice(0,700)}));
 return {blocks,content,title:document.title.trim(),url:location.href,time:performance.timeOrigin,h:h?.innerText.trim().slice(0,100)||'',body:root.innerText.trim().slice(0,1800),busy:!!root.closest('[aria-busy=true]')||!![...root.querySelectorAll('[aria-busy=true]')].find(shown)}
}
function imweb(start,end,stats){
 if(!start.blocks?.length||!end.blocks?.length||start.time===end.time||!(stats.nav>=200&&stats.nav<300)||!end.title||/404|not found|access denied|찾을 수 없|접근 제한|just a moment/i.test(end.title+' '+end.body.slice(0,130)))return '';
 const same=JSON.stringify(start.blocks)===JSON.stringify(end.blocks);
 const a=new URL(start.url),b=new URL(end.url);
 if(a.origin!==b.origin)return '';
 if(same&&a.pathname==='/'&&b.pathname==='/index'&&!a.search&&!b.search&&start.title===end.title&&end.blocks.some(x=>x.text.length>=20))return '아임웹 홈 별칭 · 섹션 ID와 본문 동일';
 if(!same&&end.blocks.some(x=>x.text.length>=20&&!start.blocks.some(y=>y.id===x.id||y.text===x.text)))return '아임웹 별도 문서 · 섹션 ID와 본문 변경';
 return ''
}
function classifyRouteProof(start,end,stats){
 return imweb(start,end,stats)||alternate(start,end,stats)
}
function alternate(start,end,stats){
 return stats.nav>=200&&stats.nav<300&&start.time!==end.time&&end.title&&
 !/404|not found|access denied|찾을 수 없|접근 제한|just a moment/i.test(end.title+' '+end.body.slice(0,100))&&
 end.content?.some(t=>!start.content?.includes(t))&&end.body!==start.body&&end.body.trim().length>=10
}
function classifyRoute(expected,start,end,stats,stable){
 if([404,410].includes(stats.nav)||stats.nav>=500)return destination(expected,end.url,stats)?[0,'문서 오류']:[1,'응답 오류 · 대상 경로 미확인'];
 if(start.url===end.url)return [1,'주소 변화 없음'];
 const spa=stats.nav===0&&!stats.chain.length&&start.time===end.time;
 const matched=spa?new URL(expected).href===end.url:destination(expected,end.url,stats);
 if(!matched)return [1,'목적 주소 또는 응답 경로 불일치'];
 if(stable&&!end.busy&&imweb(start,end,stats))return [2,imweb(start,end,stats)+' · H1 별도 검사'];
 if(!end.h&&stable&&!end.busy&&alternate(start,end,stats))return [2,'별도 문서 응답·본문 변경·고유 콘텐츠 안정 확인 (H1 별도 검사)'];
 if(!end.h)return [1,'표시된 주요 제목 미확인'];
 if(!stable||end.busy)return [1,'렌더링 안정 미확인'];
 if(!end.body||start.body===end.body||!end.h)return [1,'본문 변화 또는 표시 제목 미확인'];
 if(spa)return end.h!==start.h?[2,'동일 문서 내 전환 · 주소·표시 제목·본문 변경 및 안정']:[1,'동일 문서 제목 유지'];
 return stats.nav>=200&&stats.nav<300?[2,'문서 응답·본문 확인']:[1,'HTTP 근거 미확인']
}
async function observe(p,expected,start,stats){
 const until=Date.now()+2600;let extension=0;
 let prev,stable=false,d;
 do{
  d=await p.evaluate(snapshot);
  if(prev&&prev.h===d.h&&prev.url===d.url&&prev.body===d.body&&!d.busy&&!prev.busy&&(d.h||Date.now()>until-1750&&classifyRouteProof(start,d,stats)&&JSON.stringify(prev.blocks)===JSON.stringify(d.blocks)&&prev.title===d.title&&JSON.stringify(prev.content)===JSON.stringify(d.content))&&(start.body!==d.body||imweb(start,d,stats))&&d.url!==start.url){
   if(stats.nav||start.h!==d.h){stable=true;break}
  }
  if(d.busy||d.url!==start.url&&(!prev||prev.body!==d.body))extension=1500;
  prev=d;
  await p.waitForTimeout(170)
 }while(Date.now()<until+extension);
 const [status,reason]=classifyRoute(expected,start,d,stats,stable);
 return {d,status,reason}
}
// Measure the dominant visible child of the same track before and after input.
// Cropped siblings and fading layers compete by visible area, not DOM order.
function dominant(el){
 if(!el||!el.isConnected)return '';
 const visible=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.closest('[hidden],[aria-hidden=true],[inert]');
 const outer=el.getBoundingClientRect();
 if(!outer.width||!visible(el))return '';
 let best='',score=-1;
 for(const track of [el,...el.querySelectorAll('div,ul,ol,section')].slice(0,65)){
  const children=Array.from(track.children);
  if(children.length<2||children.length>100)continue;
  const candidates=children.map((c,i)=>{
   const r=c.getBoundingClientRect();
   if(!visible(c)||r.width<outer.width*.42||r.height<outer.height*.28)return null;
   const width=Math.min(outer.right,r.right,innerWidth)-Math.max(outer.left,r.left,0);
   const height=Math.min(outer.bottom,r.bottom,innerHeight)-Math.max(outer.top,r.top,0);
   if(width<=0||height<=0)return null;
   const img=c.matches('img')?c:c.querySelector('img,video');
   const title=(c.ariaLabel||c.innerText||img?.alt||'').trim().replace(/\s+/g,' ').slice(0,38);
   const path=(img?.currentSrc||img?.src||getComputedStyle(c).backgroundImage).split('?')[0].split('/').pop().slice(-38);
   return {area:width*height*Number(getComputedStyle(c).opacity),label:(i+1)+'/'+children.length+' '+(title||path||'')};
  }).filter(Boolean).sort((a,b)=>b.area-a.area);
  if(candidates[0]?.area>outer.width*outer.height*.25&&(!candidates[1]||candidates[0].area>candidates[1].area*1.6)){
   const equalGroup=children.every(c=>c.localName===children[0].localName);
   const marked=children.some(c=>c.hasAttribute('aria-hidden')||c.hasAttribute('aria-current'));
   const sliding=track.scrollWidth>outer.width*1.2||getComputedStyle(track).transform!=='none';
   const rank=Number(equalGroup)+Number(marked)*3+Number(sliding)*2;
   if(rank>score){score=rank;best=candidates[0].label}
  }
 }
 return best
}
async function stableSlide(p,rail){
 const sample=()=>p.locator(rail.sel).evaluate(dominant,null,{timeout:750}).catch(()=>'');
 const first=await sample();
 await p.waitForTimeout(185);
 return first&&first===await sample()?first:''
}
module.exports={snapshot,classifyRoute,observe,dominant,stableSlide};
