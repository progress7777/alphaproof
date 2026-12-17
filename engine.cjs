'use strict';
function playwright(){return require('playwright')}
const views=[{width:1366,height:768},{width:390,height:844}];
async function picture(p){
  const prefix='data:image/jpeg;base64,';
  try{
    return prefix+(await p.screenshot({type:'jpeg',quality:80,timeout:1800})).toString('base64');
  }catch(err){
    if(err.name!=='TimeoutError')throw err;
    if(!/waiting for fonts/i.test(err.message)||!await p.evaluate(()=>document.fonts.status==='loading'))
      return prefix+(await p.screenshot({type:'jpeg',quality:80,timeout:6200})).toString('base64');
    // Capture the existing tab's visible surface without changing font or page state.
    const client=await p.context().newCDPSession(p);
    let timer;
    try{
      const shot=await Promise.race([client.send('Page.captureScreenshot',{format:'jpeg',quality:80,fromSurface:true,captureBeyondViewport:false}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(err),5500)})]);
      if(!shot?.data)throw err;
      return prefix+shot.data
    }finally{clearTimeout(timer);await client.detach().catch(()=>{})}
  }
}
async function wait(p){
  await p.waitForLoadState('domcontentloaded',{timeout:5000}).catch(()=>{});
  await p.evaluate(()=>new Promise(resolve=>{
    const start=performance.now();let last='',same=0;
    const finish=setTimeout(resolve,1600);
    function sample(){
     const state=[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.body?.innerText.length].join('/');
     same=last===state?same+1:0;last=state;
     if(same>=3&&performance.now()-start>=650&&document.readyState==='complete'&&document.fonts.status==='loaded'){clearTimeout(finish);resolve()}else setTimeout(sample,70)
    }
    sample()
  })).catch(()=>p.waitForLoadState('domcontentloaded',{timeout:5000}));
  await p.evaluate(()=>Promise.race([document.fonts.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),1700))])).catch(()=>{});
}
// Capture the reachable range, not a descendant's layout width.
function horizontal(){
 const root=document.scrollingElement||document.documentElement;
 const width=innerWidth,scroll=root.scrollWidth,origin=scrollX,y=scrollY;
 if(scroll<=root.clientWidth+1)return {width,scroll,travel:0,status:2};
 const style=getComputedStyle(document.documentElement);
 const locked=['hidden','clip'].includes(style.overflowX)||
  style.overflowX==='visible'&&['hidden','clip'].includes(getComputedStyle(document.body).overflowX);
 let travel=0;
 try{
  for(const left of [scroll,-scroll]){
   scrollTo({left,top:y,behavior:'instant'});
   travel=Math.max(travel,Math.abs(scrollX-origin));
  }
 }finally{scrollTo({left:origin,top:y,behavior:'instant'})}
 const reliable=!locked&&scrollX===origin&&scrollY===y&&root.scrollWidth===scroll;
 return {width,scroll,travel,status:reliable&&travel>1?0:1}
}
async function userScroll(p){
 const m=await p.evaluate(horizontal);
 if(!m.travel)return m;
 const [x,y,inner]=await p.evaluate(()=>[scrollX,scrollY,innerWidth]);
 try{
  await p.mouse.move(Math.min(120,inner/2),120);
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
  for(const offset of [120,52]){
   await p.mouse.move(Math.min(offset,inner/2),offset);
   await p.mouse.wheel(x>0?-120:120,0);
   if(await p.waitForFunction(origin=>Math.abs(scrollX-origin)>1,x,{timeout:400}).then(()=>true,()=>false))break;
   if(await p.evaluate(()=>scrollY)!==y)break;
  }
  const result=await p.evaluate(()=>[scrollX,scrollY,document.scrollingElement.scrollWidth]);
  m.wheel=Math.abs(result[0]-x);
  if(m.wheel<=1||result[1]!==y||result[2]!==m.scroll)m.status=1;
 }finally{await p.evaluate(([x,y])=>scrollTo({left:x,top:y,behavior:'instant'}),[x,y])}
 return m
}
async function measured(p){
 const m=await p.evaluate(inspect);
 if(m.scroll>m.client+1)Object.assign(m,await userScroll(p));
 return m
}
function inspect(){
 const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const norm=s=>s.replace(/\s+/g,' ').trim();
 const range=Array.from(document.images).filter(visible).filter(e=>{
   let b=e.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth;
 });
 const links=Array.from(document.querySelectorAll('a[href]')).filter(visible).map(e=>{
  const t=norm(e.innerText||e.getAttribute('aria-label')||e.querySelector('img')?.alt||'');
  return t.length<70&&e.origin===location.origin&&!e.download?t:'';
 }).filter(Boolean);
 const broken=range.filter(e=>e.complete&&e.naturalWidth===0&&e.currentSrc);
 const bad=broken[0]?.getBoundingClientRect();
 return {width:innerWidth,height:innerHeight,client:(document.scrollingElement||document.documentElement).clientWidth,scroll:(document.scrollingElement||document.documentElement).scrollWidth,
  noindex:[...document.querySelectorAll('meta[name="robots" i]')].some(x=>/\b(noindex|none)\b/i.test(x.content)),
  alternate:!!document.querySelector('link[rel="alternate"][media][href]'),
  title:norm(document.title),h1:[...document.querySelectorAll('h1')].filter(visible).map(e=>norm(e.innerText)).filter(Boolean),
  images:range.length,broken:broken.length,pending:range.filter(e=>!e.complete||!e.currentSrc).length,
  box:bad?[bad.x,bad.y,bad.width,bad.height]:null,links:[...new Set(links)].slice(0,60),
  text:norm(document.body.innerText),url:location.href};
}
function checks(m,v,phrase){
 const ok=m.width===v.width&&m.height===v.height;
 return [
 ['표시 영역','요청한 가로·세로 크기로 표시',m.width+' × '+m.height+' CSS px',ok?2:0,'모바일 viewport 설정을 확인하세요.'],
 ['가로 넘침','문서가 화면 안에 맞아야 함','문서 '+m.scroll+'px / 화면 '+m.width+'px'+(m.travel==null?'':' · 좌우 이동 '+m.travel+'px'+(m.wheel==null?'':' / 휠 '+m.wheel+'px')),!ok?1:m.status??(m.scroll>(m.client??m.width)+1?1:2),'문서 이동 실측 기준입니다. 잠금·잘림은 직접 확인하세요. 내부 스크롤이나 개별 요소 잘림은 별도 확인하세요.'],
 ['문서 제목','브라우저 제목이 비어 있지 않음',m.title||'제목 없음',m.title?2:0,'페이지별 제목을 지정하세요.'],
 ['주요 제목','표시되는 H1 텍스트가 최소 한 개',m.h1.join(' · ').slice(0,160)||'표시되는 H1 텍스트 없음',m.h1.length?2:0,'이 기준은 권장사항입니다. 이미지 제목과 의미 구조도 확인하세요.'],
 ['첫 화면 이미지','첫 화면의 img가 로드됨',m.images+'개 중 실패 '+m.broken+' · 대기 '+m.pending,m.broken?0:!m.images||m.pending?1:2,'CSS 배경과 동영상은 제외합니다. 지연 로딩과 차단된 외부 리소스도 살펴보세요.',m.box],
 ...(phrase?[['필수 문구','본문에 “'+phrase+'” 포함',m.text.includes(phrase)?'렌더링된 본문에서 확인':'현재 본문에서 찾지 못함',m.text.includes(phrase)?2:0,'공백을 정리한 전체 본문 기준입니다. 첫 화면 노출 여부와는 다릅니다.']]:[])
 ];
}
async function journey(p,m,spec,mobile,emit){
 const action=(mobile?'터치 에뮬레이션':'마우스 클릭')+' · '+spec.link;
 const expected='도착 화면에 “'+spec.expect+'” 표시';
 let before,after,box,done=false;
 const unknown=reason=>emit(['링크 이동',expected,reason,1,'같은 출처의 일반 링크 한 개만 지정하세요.'],before,after,action);
 try {
   const candidates=p.locator('a[href]:visible');
   const hit=await candidates.evaluateAll((links,label)=>links.map((a,i)=>({
    i,text:(a.innerText||a.getAttribute('aria-label')||a.querySelector('img')?.alt||'').replace(/\s+/g,' ').trim(),
    url:a.href,external:a.origin!==location.origin||a.hasAttribute('download')||!!a.target&&a.target!=='_self'
   })).filter(a=>a.text===label),spec.link);
   if(hit.length!==1)return unknown('일치하는 표시 링크 '+hit.length+'개');
   const a=hit[0];
   if(a.external||/appointment|예약|결제|가입|문의|주문|enquir|inquir|booking|register|contact|donate|logout|signout|delete|remove|unsubscribe|payment|checkout|purchase|탈퇴|삭제|결제/i.test(decodeURI(a.url)+' '+a.text))return unknown('외부·새 창·상태 변경 가능 링크 제외');
   const link=candidates.nth(a.i);
   await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(350);
   const b=await link.boundingBox();if(!b)return unknown('링크 영역 확인 실패');
   box=[b.x,b.y,b.width,b.height];
   const old=await p.evaluate(()=>({url:location.href,y:scrollY}));
   before=await picture(p);
   if(await link.evaluate(a=>a.href)!==a.url)return unknown('링크가 변경됨');
   if(mobile)await link.tap({timeout:3500});else await link.click({timeout:3500});
   await wait(p);
   const arrived=await p.waitForFunction(text=>{
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode()){
      if(!node.textContent.replace(/\s+/g,' ').includes(text))continue;
      const el=node.parentElement;
      if(el.closest('nav,header:not(main header),footer,[role=navigation]')||!el.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;
      const r=document.createRange();r.selectNodeContents(node);const b=r.getBoundingClientRect();
      if(b.height>0&&b.bottom>0&&b.top<innerHeight&&b.left<innerWidth&&b.right>0&&el.contains(document.elementFromPoint((Math.max(0,b.left)+Math.min(innerWidth,b.right))/2,(Math.max(0,b.top)+Math.min(innerHeight,b.bottom))/2)))return true;
    }return false;
   },spec.expect,{timeout:3000}).then(()=>true,()=>false);
   after=await picture(p);
   const dest=p.url(),changed=dest!==old.url;
   const moved=changed||Math.abs(await p.evaluate(()=>scrollY)-old.y)>10;
   const state=!moved?1:arrived?2:1;
   emit(['링크 이동',expected,new URL(dest).pathname+' · '+(arrived?'문구 확인':'문구 확인 불가')+(!moved?' · 이동 근거 부족':''),state,'화면 안의 단일 텍스트 기준입니다. 문구가 나뉘거나 다른 위치에 있으면 직접 대조하세요.',box],before,after,action);
   done=true;
   if(!changed)return emit(['목록 복귀','이전 위치로 복귀','주소 변화가 없어 뒤로 가기 생략',1,'단일 화면 전환은 직접 확인하세요.'],after,null,'뒤로 가기');
   await p.goBack({waitUntil:'domcontentloaded',timeout:8000});await wait(p);
   const pos=await p.evaluate(()=>({url:location.href,y:scrollY}));
   const delta=Math.abs(pos.y-old.y);
   emit(['목록 복귀','원래 주소 및 세로 위치 ±80px','주소 '+(pos.url===old.url?'일치':'다름')+' · 위치 차이 '+Math.round(delta)+'px',pos.url===old.url&&delta<=80?2:0,'필터·입력값 유지 여부는 별도 확인하세요.'],after,await picture(p),'뒤로 가기');
 }catch{
   if(done)emit(['목록 복귀','이전 위치로 복귀','복귀 화면을 확인하지 못함',1,'이력과 로딩 상태를 확인하세요.'],after,null,'뒤로 가기');
   else unknown('조작 또는 도착 확인 불가');
 }
}
module.exports={userScroll,horizontal,measured,checks,views,inspect,journey,playwright,wait,picture};
