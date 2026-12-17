'use strict';
// Browser-side geometry only. No image pixels leave the browser.
function visual(){
 const result=[],seen=new Set();
 const shown=e=>e.offsetWidth>1&&e.offsetHeight>1&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.closest('[hidden],[inert],[aria-hidden=true]');
 const add=(type,e,detail,tip)=>{
  const r=e.getBoundingClientRect();
  const label=(e.id?'#'+e.id:e.localName+' '+(e.getAttribute('alt')||e.innerText||'').trim().replace(/\s+/g,' ').slice(0,28)).slice(0,55);
  const key=type+':'+label+':'+Math.round(r.y+scrollY);
  if(seen.has(key)||result.filter(x=>x.type===type).length>=3)return;
  seen.add(key);
  const box=[r.x,r.y,r.width,r.height].map(Math.round);
  result.push({type,label,detail,tip,key,box,y:Math.round(r.y+scrollY)})
 };
 for(const e of [...document.querySelectorAll('img,video')].slice(0,220)){
  if(!shown(e)||e.clientWidth<140||e.clientHeight<90)continue;
  const s=getComputedStyle(e),w=e.naturalWidth||e.videoWidth,h=e.naturalHeight||e.videoHeight;
  if(!w||!h||s.objectFit!=='cover')continue;
  const cw=e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);
  const ch=e.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom);
  if(cw<=0||ch<=0)continue;
  const scale=Math.max(cw/w,ch/h);
  const x=cw/(w*scale),y=ch/(h*scale);
  const pos=s.objectPosition.split(' ').map(t=>t.endsWith('%')?parseFloat(t)/100:NaN);
  let focal='';
  const percent=pos.length===2&&pos.every(v=>Number.isFinite(v)&&v>=0&&v<=1);
  const edges=percent?' · 좌/우/상/하 잘림 '+[pos[0]*(1-x),(1-pos[0])*(1-x),pos[1]*(1-y),(1-pos[1])*(1-y)].map(t=>Math.round(t*100)).join('/')+'%':' · 위치 환산 불가';
  if(e.hasAttribute('data-focus-x')&&e.hasAttribute('data-focus-y')&&percent){
   const num=t=>t.trim()?Number(t):NaN,fx=num(e.dataset.focusX),fy=num(e.dataset.focusY);
   if([fx,fy].every(v=>v>=0&&v<=1)){
    const dx=fx-pos[0]*(1-x),dy=fy-pos[1]*(1-y);
    focal=dx<0||dx>x||dy<0||dy>y?' · 지정 초점 영역 밖':' · 지정 초점 안'
   }
  }
  if(x*y<.55||focal.includes('밖'))add('이미지 크롭',e,'원본 면적 약 '+Math.round(x*y*100)+'% 표시 · 위치 '+s.objectPosition+edges+(focal||' · 피사체 미확인'),'의도한 피사체 위치를 원본과 비교하고, 필요하면 object-position 또는 모바일 이미지를 조정하세요.')
 }
 const groups=[...document.querySelectorAll('main,section,ul,ol,main div,[role=list]')].slice(0,450);
 for(const parent of groups){
  if(parent.children.length<2||parent.children.length>40||!shown(parent))continue;
  const children=[...parent.children].filter(e=>shown(e)&&!['absolute','fixed','sticky'].includes(getComputedStyle(e).position)&&e.offsetWidth>65&&e.offsetHeight>32);
  const rects=children.map(e=>e.getBoundingClientRect());
  if(children.length>=3&&/grid|flex/.test(getComputedStyle(parent).display)){
   for(let j=0;j<children.length;j++){
    const b=rects[j];
    const peers=rects.filter((r,i)=>i!==j&&children[i].localName===children[j].localName&&Math.abs(r.width-b.width)<4&&Math.abs(r.top-b.top)<32&&Math.abs(r.x-b.x)>b.width*.8);
    if(peers.length<2||Math.max(...peers.map(r=>r.top))-Math.min(...peers.map(r=>r.top))>2)continue;
    const delta=Math.round(b.top-peers[0].top);
    if(Math.abs(delta)>=6)add('정렬 편차',children[j],'같은 폭 이웃 '+peers.length+'개 대비 상단 '+delta+'px','의도적인 엇갈림인지 확인하고 행 정렬과 개별 margin·transform을 대조하세요.')
   }
  }
  for(let i=1;i<rects.length;i++){
   const a=rects[i-1],b=rects[i],gap=b.top-a.bottom;
   if(gap>Math.max(180,innerHeight*.42)&&a.width>innerWidth*.45&&b.width>innerWidth*.45&&Math.abs(a.x-b.x)<40){
    const area=[...parent.querySelectorAll('img,video,canvas,svg,p,h1,h2,h3,button,a,[style]')].filter(e=>shown(e)&&!e.contains(children[i])&&!e.contains(children[i-1])&&
     (e.matches('img,video,canvas,svg,p,h1,h2,h3,button,a')||getComputedStyle(e).backgroundImage!=='none')).map(e=>e.getBoundingClientRect());
    let occupied=0;
    for(let u=1;u<=5;u++)for(let v=1;v<=5;v++){
     const x=b.left+b.width*u/6,y=a.bottom+gap*v/6;
     if(area.some(r=>r.left<x&&x<r.right&&r.top<y&&y<r.bottom))occupied++
    }
    add('큰 여백',children[i],'앞 형제와 '+Math.round(gap)+'px 간격 · 콘텐츠 교차 '+occupied+'/25 (영역 기준)','배경 연출·고정 스크롤 구간인지 확인한 뒤 빈 영역의 높이와 반응형 간격을 점검하세요.')
   }
  }
 }
 return result
}
async function scan(p,emit,picture,snap){
 const findings=await p.evaluate(visual);
 for(const x of findings){
  const [left,top,width,height]=x.box;
  const onScreen=top>=0&&left>=0&&top+height<=p.viewportSize().height&&left+width<=p.viewportSize().width;
  const row=[x.type,'의도한 구성인지 화면으로 확인',x.label+' · 문서 Y '+x.y+'px · '+x.detail,1,x.tip,onScreen?x.box:null];
  // Off-screen candidates must not be illustrated by an unrelated first viewport.
  emit(row,null,onScreen?snap:null,'화면에서 '+x.label+' 확인')
 }
}
module.exports={visual,scan};
