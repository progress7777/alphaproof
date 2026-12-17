'use strict';
const {snapshot,observe,stableSlide}=require('./transitions.cjs');
const {destination,selection}=require('./evidence.cjs');
const {prepare,identify,point,settle}=require('./action.cjs');
// Browser functions are evaluated in a disposable context, never installed on the site.
function inventory(light){
 const shown=e=>e.getBoundingClientRect().height>0&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().width>2;
 const text=e=>(e.getAttribute('aria-label')||e.innerText||e.querySelector('img')?.alt||'').trim().replace(/\s+/g,' ').slice(0,80);
 const framer=!!document.querySelector('[data-framer-name],[data-framer-component-type]');
 const controls=[...document.querySelectorAll('a[href],button,summary,[role=tab],[role=button]')];
 const path=e=>{let a=[];while(e&&e!==document.body){a.unshift(e.localName+':nth-child('+([...e.parentNode.children].indexOf(e)+1)+')');e=e.parentElement}return 'body>'+a.join('>')};
 const items={};let nameless=0,small=0;
 const risky=/enquir|inquir|newsletter|donat|동의|수락|거부|accept all|reject all|patient|appointment|donate|donation|apply|buy|sign.in|sign.up|add.to|wishlist|상담|접수|진료신청|주문|후원|기부|신청|예약|reservation|inquiry|checkin|sign-up|signup|basket|form-submit|신청|문의|결제|다운로드|공유|예약|삭제|로그|가입|탈퇴|구매|보내기|전송|저장|장바구니|logout|login|cart|book|checkout|submit|subscribe|download|purchase|delete|remove|payment|signout|trial|contact|account|register|confirm|cancel|token|admin/i;
 const describe=(e,label,url)=>({sel:path(e),label,url,region:e.closest('section,header,footer,main')?.id||'',tail:path(e).replace(/^.*main:nth-child\(\d+\)>/,''),group:url?[e.parentElement.localName,e.parentElement.getAttribute('aria-label')||'',...Array.from(e.parentElement.querySelectorAll('a[href]')).slice(0,12).map(a=>a.pathname)].join('|'):''});
 const set=(k,e,label,url)=>{items[k]??=describe(e,label,url)};
 const targets=[],obstacles=[];
 const links=new Set(),paths=new Map();
 for(const e of controls.slice(0,500)){
  if(!shown(e)||e.closest('[hidden],[inert],[aria-hidden=true]')||getComputedStyle(e).pointerEvents==='none')continue;
  const label=text(e),r=e.getBoundingClientRect(),c=String(e.className);
  const inView=r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;
  if(!light&&inView&&r.height>0){
   const hits=[];
   for(const i of [.1,.3,.5,.7,.9])for(const j of [.1,.3,.5,.7,.9]){
    const left=Math.max(0,r.left),top=Math.max(0,r.top);
    const hit=document.elementFromPoint(left+i*(Math.min(innerWidth,r.right)-left),top+j*(Math.min(innerHeight,r.bottom)-top));
    if(e.contains(hit))hits.push([i,j])
   }
   if(!hits.length)obstacles.push((label||e.className||e.localName).slice(0,28)+' 0/25');
   else targets.push({label:label||e.localName,hits:hits.length,small:Math.min(r.width,r.height)<24})
  }
  if(!label&&!e.hasAttribute('aria-labelledby')&&!e.title)nameless++;
  if(Math.min(r.width,r.height)<24)small++;
  if(e.closest('form,[contenteditable]')||e.hasAttribute('form')||e.matches(':disabled,[download],[aria-disabled=true]')||r.right<0||r.left>=innerWidth||r.bottom<=0||risky.test(label+' '+(e.href||'')))continue;
  if(e.matches('a[href]')){
   if(e.origin!==location.origin||e.search||e.username||e.password||e.target&&e.target!=='_self'||!/^\/[a-z0-9_./-]*$/i.test(e.pathname)||/\.[^/]+$/.test(e.pathname)&&! /\.html?$/i.test(e.pathname))continue;
   if(!label||/skip/.test(c))continue;
   if(e.matches('[data-reel-slot=center]'))set('pickedSlide',e,label,e.href);
   if(e.closest('[role=tabpanel][id]')&&!items.pickedTab)set('pickedTab',e,label,e.href);
   if(e.closest('[data-category]')&&e.querySelector('img,picture')&&e.closest('section,main')&&!e.closest('[aria-hidden=true]'))set('pickedCard',e,label,e.href);
   if(r.top<innerHeight){
    const center=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    if(!e.contains(center))continue;
   }
   if(!framer||inView&&r.height>=12&&r.width>=12&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&!e.closest('[data-framer-appear-id][style*="opacity: 0;"]'))set('hover',e,label);
   if(e.pathname!==location.pathname){
    links.add(e.href);
    const shape=e.pathname.replace(/\/$/,'').replace(/\.html?$/,'').replace(/\/\d+/g,'/:id').replace(/^(\/[^/]+)\/.+$/,'$1/:entry');
    if(!paths.has(shape)&&!/reel-card|swiper-slide|brand|logo/.test(c)&&!e.pathname.endsWith('/index.html'))paths.set(shape,describe(e,label,e.href));
    if(!/reel-card|swiper-slide|brand|logo/.test(c)&&!e.pathname.endsWith('/index.html'))set('detail',e,label,e.href);
   }else if(e.hash.length>1&&document.getElementById(e.hash.slice(1))){
    const dest=document.getElementById(e.hash.slice(1)).getBoundingClientRect();
    if(!items.anchor||!items.anchor.far&&dest.top>=innerHeight)items.anchor={...describe(e,label,e.href),far:dest.top>=innerHeight};
   }
   continue;
  }
  if(/다음|next|→|›/i.test(label+' '+c)&&!/step|단계/i.test(label+c))set('next',e,label);
  else if(/메뉴|menu|burger|nav-button/i.test(label+' '+c)||e.matches('[aria-haspopup=menu]')||e.hasAttribute('aria-expanded')&&document.getElementById(e.getAttribute('aria-controls'))?.matches('nav,[role=navigation],[role=menu]'))set('menu',e,label);
  else if(e.matches('summary,[aria-haspopup=dialog]')||/모달|팝업|확대|lightbox|modal/i.test(label+' '+c))set('popup',e,label);
  else if(e.matches('[role=tab],[data-filter]')||/필터|filter|tab-btn/.test(c))if(!e.matches('[aria-selected=true],[aria-pressed=true],.active,.is-active'))set('filter',e,label);
 }
 const rail=[...document.querySelectorAll('[aria-roledescription="carousel"],[aria-label*="슬라이드"][role=region],main [class*=carousel],.swiper,.reel-card,[aria-roledescription=carousel],[class*=slider],[class*=reel],.splide')].find(e=>e!==document.body&&shown(e)&&e.clientWidth>innerWidth*.28&&e.clientHeight>70&&!e.closest('form'));
 if(!rail&&items.next){
  const btn=document.querySelector(items.next.sel);
  const root=btn?.closest('section,[role=region],article');
  if(root&&root.offsetWidth>innerWidth*.28&&root.offsetHeight>70&&root.offsetHeight<innerHeight*1.6&&!root.querySelector('form,input,textarea,iframe,video[controls]'))set('rail',root,root.ariaLabel||'다음 버튼 연결 영역')
 }
 if(rail)set('rail',rail,rail.getAttribute('aria-label')||String(rail.className).slice(0,45));
 if(light==='controls')return {items,paths:[...paths.values()]};
 const cut=[],over=[],wrap=[],distort=[],blank=[],align=[];
 const boxes=[],partial=[];
 for(const e of [...document.querySelectorAll('h1,h2,h3,p,button,main a,img,main section')].slice(0,400)){
  if(!shown(e))continue;
  const r=e.getBoundingClientRect(),s=getComputedStyle(e),t=text(e).slice(0,22)||e.localName;
  if(e.matches('p,h1,h2,h3,button')&&e.clientWidth>0&&((e.scrollWidth>e.clientWidth+3&&/hidden|clip/.test(s.overflowX))||(e.scrollHeight>e.clientHeight+3&&/hidden|clip/.test(s.overflowY))))cut.push(t);
  if(e.matches('h1,h2,h3')){
   const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),range=document.createRange(),lines=[];
   for(let n=walker.nextNode();n;n=walker.nextNode()){
    if(!n.textContent.trim())continue;
    range.selectNodeContents(n);
    for(const box of range.getClientRects()){
     const y=box.top+box.height/2;
     if(box.width&&box.height&&!lines.some(v=>Math.abs(v-y)<box.height*.55))lines.push(y)
    }
   }
   if(lines.length>=4)wrap.push(t+' '+lines.length+'줄')
  }
  if(e.matches('img')&&e.naturalHeight&&r.height&&s.objectFit==='fill'&&Math.abs((r.width/r.height)/(e.naturalWidth/e.naturalHeight)-1)>.12)distort.push(t);
  if(e.matches('section')&&e.previousElementSibling&&r.top-e.previousElementSibling.getBoundingClientRect().bottom>innerHeight*.6)blank.push(t);
  if(e.matches('h2')&&e.parentElement.parentElement){const prev=e.parentElement.previousElementSibling?.querySelector('h2');if(prev&&Math.abs(prev.getBoundingClientRect().left-r.left)>3&&Math.abs(prev.getBoundingClientRect().left-r.left)<18)align.push(t)}
  if(r.top<innerHeight&&r.bottom>0&&e.matches('h1,h2,button,main a')&&r.width>20&&r.height>12){
    const x=r.left+r.width/2,y=r.top+r.height/2;
    if(x>0&&y>0&&x<innerWidth&&y<innerHeight){const top=document.elementFromPoint(x,y);if(top&&!e.contains(top)&&!top.contains(e)){
      const xs=[.1,.3,.5,.7,.9],left=Math.max(0,r.left),up=Math.max(0,r.top);
      const count=xs.flatMap(i=>xs.map(j=>document.elementFromPoint(left+i*(Math.min(innerWidth,r.right)-left),up+j*(Math.min(innerHeight,r.bottom)-up)))).filter(el=>e.contains(el)).length;
      if(count)partial.push(t+' '+count+'/25');else over.push(t)
    }}
    boxes.push(r);
  }
 }
 const vids=[...document.querySelectorAll('video')].slice(0,3).map(e=>({time:e.currentTime,loop:e.loop,poster:!!e.poster,ready:e.readyState,paused:e.paused,error:!!e.error}));
 const nav=performance.getEntriesByType('navigation')[0];
 const assets=performance.getEntriesByType('resource').filter(e=>e.initiatorType==='img'||/\.(jpg|webp|png|avif)(\?|$)/i.test(e.name));
 const fmt=a=>a.length+'건'+(a.length?' ('+a.slice(0,2).join(', ')+')':'');
 return {items,partial,targets,obstacles,framer,paths:[...paths.values()],count:links.size,vids,geometry:[cut,over,wrap,distort,blank,align].map(fmt),samples:boxes.length,
 meta:[document.documentElement.lang,document.querySelector('meta[name=description]')?.content?.trim(),document.querySelector('meta[name=viewport]')?.content].map(Boolean),
 nameless,small,assets:assets.length,slow:assets.filter(e=>e.duration>2000).length,large:performance.getEntriesByType('resource').filter(e=>e.transferSize>1500000).length,
 dcl:Math.round(nav?.domContentLoadedEventEnd||0),paint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)}
}
function monitor({sel,long}){
 const scope=sel?document.querySelector(sel):null;
 const nodes=[...new Set([scope,scope?.parentElement,...(scope?[...scope.querySelectorAll('*')].slice(0,14):[]),...document.querySelectorAll('h1,h2,main section,img,nav,dialog,button,[class*=slide],[class*=reel],[class*=reveal],[class*=parallax],[role=tabpanel],video')])].filter(Boolean).filter(e=>{const b=e.getBoundingClientRect();return b.top<innerHeight*2&&b.bottom>-innerHeight}).slice(0,90);
 let scoped=false,firstLocal=0,lastLocal=0;
 const local=new Set(),baseline=scope?window.__apNoise||[]:[];
 const identity=()=>[...document.querySelectorAll('[aria-current=true],.is-current,.is-active,.swiper-slide-active,.reel-detail')].slice(0,8).map(e=>e.ariaLabel||e.getAttribute('data-index')||e.innerText?.trim().slice(0,30)||e.getAttribute('href')).filter(Boolean).join(', ').slice(0,100);
 const origin=identity();
 const props=['X','Y','너비','높이','불투명도','변형','색','배경','표시','선택','가로스크롤'];
 const frame=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return [Math.round(b.left),Math.round(b.top+(s.position==='fixed'?0:scrollY)),Math.round(b.width),Math.round(b.height),s.opacity,s.transform,s.color,s.backgroundColor,s.display+s.visibility,e.getAttribute('aria-expanded')||e.getAttribute('aria-selected')||e.getAttribute('aria-pressed')||e.getAttribute('aria-current')||e.getAttribute('aria-hidden')||'',e.scrollLeft]};
 const name=e=>e.localName+(typeof e.className==='string'&&e.className?'.'+e.className.split(' ')[0]:'');
 const first=nodes.map(frame),t=performance.now(),startY=scrollY;
 let prev=t,last=t,run=true,frames=0,gap=0,initial=0,end=0,top=0,bursts=[],lastMove=-1000,prior=first;
 let overflow=0,overflowSamples=0,blankFrames=0,blankRun=0;
 const baseWidth=document.documentElement.scrollWidth;
 const changed=new Set(),css=new Set(),points=[];
 function sample(now){
  if(!run)return;
  gap=Math.max(gap,now-prev);prev=now;frames++;
  if(now-last>=(long?115:35)){
   last=now;const ms=Math.round(now-t);
   let moving=false;
   const current=nodes.map(frame);
   const excess=document.documentElement.scrollWidth-Math.max(baseWidth,innerWidth);
   if(excess>8){overflowSamples++;overflow=Math.max(overflow,excess)}
   if(scope&&scope.isConnected){
    const r=scope.getBoundingClientRect();
    if(r.width>innerWidth*.35&&r.height>innerHeight*.22&&r.bottom>0&&r.top<innerHeight){
     const hidden=!scope.checkVisibility({opacityProperty:true,visibilityProperty:true});
     blankRun=hidden?blankRun+1:0;
     blankFrames=Math.max(blankFrames,blankRun)
    }
   }
   current.forEach((row,i)=>row.forEach((v,k)=>{
    if(v===prior[i][k])return;
    moving=true;
    if(scope?.contains(nodes[i])){
     const key=i+':'+k;
     local.add(key);
     if(!baseline.includes(key)){scoped=true;firstLocal||=ms;lastLocal=ms}
    }
    if(changed.size<5)changed.add(name(nodes[i])+' '+props[k]);
    if(k<4)top=Math.max(top,Math.abs(v-first[i][k]));
   }));
   prior=current;
   for(const a of document.getAnimations().slice(0,12)){
    const timing=a.effect?.getTiming();
    if(timing&&css.size<3)css.add((a.transitionProperty||a.animationName||'motion')+' '+timing.duration+'ms / 지연 '+timing.delay+'ms / '+timing.easing);
   }
   if(moving||scrollY!==startY&&!initial){
    if(ms-lastMove>500)bursts.push(ms);
    lastMove=ms;initial||=ms;end=ms;
   }
   if(points.length<8&&moving)points.push(ms);
  }
  if(now-t<(long?18000:4500))requestAnimationFrame(sample);
 }
 requestAnimationFrame(sample);
 window.__apSettling=()=>scoped&&performance.now()-t-lastLocal<=160;
 window.__apFinish=()=>{run=false;return {overflow,overflowSamples,blankFrames,local:[...local],firstLocal,lastLocal,scoped,origin,final:identity(),frames,gap:Math.round(gap),changed:[...changed],css:[...css],bursts,initial,end,top,dy:Math.round(scrollY-startY),elapsed:Math.round(performance.now()-t),points}};
}
async function explore(p,mobile,emit,snap,spec,stats){
 const delay=ms=>p.waitForTimeout(ms);
 const shot=async()=> 'data:image/jpeg;base64,'+(await p.screenshot({type:'jpeg',quality:53,timeout:2500})).toString('base64');
 const home=p.url();
 const initial=p.locator('dialog[open]:visible,[role=dialog]:visible');
 if(await initial.count()){
  await p.keyboard.press('Escape');await settle(p,520);
  const closed=!(await initial.count());
  emit(['초기 팝업','Escape로 닫기',closed?'표시 대화상자 사라짐':'팝업 유지',closed?2:1,'동의·제출 버튼은 누르지 않습니다.'],snap,await shot(),'Escape');
 }
 const info=await p.evaluate(inventory),items=info.items;
 const say=(title,want,got,status=1,tip='캡처와 기획 의도를 직접 대조하세요.',before=null,after=null,step='자동 탐색',mid=null)=>emit([title,want,got,status,tip],before,after,step,mid);
 const uncertain=(title,reason)=>say(title,'자동 조작 근거 확보',reason);
 const words={pickedSlide:'활성 슬라이드',pickedCard:'필터 카드',menu:'메뉴',popup:'팝업·아코디언',next:'슬라이드 버튼',filter:'탭·필터',rail:'슬라이드 영역',hover:'호버 대상',anchor:'섹션 이동',detail:'내부 페이지'};
 say('탐색 범위','대표 요소별 한 개씩 확인',Object.keys(items).map(k=>words[k]+' '+items[k].label).join(' · ')+' / 내부 주소 후보 '+info.count+'개',1,'발견 목록입니다. 미발견·미조작 요소는 통과로 간주하지 않습니다.',null,snap);
 const flags=['텍스트 잘림','전면 가림 의심','긴 제목','이미지 비율','큰 섹션 간격','작은 정렬 차이'];
 say('배치와 겹침','가림·왜곡 의심 지점 확인',info.geometry.map((a,i)=>flags[i]+' '+a).join(' / '),info.samples&&!info.geometry.some(x=>!x.startsWith('0건'))?2:1,'중앙이 가려진 요소는 25개 지점을 확인합니다. 긴 제목은 실제 텍스트 4줄 이상 후보입니다.',null,snap);
 if(info.partial.length)say('부분 가림','노출 영역의 입력 가능 지점',info.partial.slice(0,5).join(', '),3,'가려진 중앙 외의 표본 지점이 대상에 닿습니다. 동작 성공과 구분합니다.',null,snap);

 say('검색 기본 정보','언어·설명·viewport 존재',['lang','description','viewport'].map((s,i)=>s+(info.meta[i]?' 있음':' 없음')).join(' / '),info.meta.every(Boolean)?2:0,'검색 순위 판정은 아닙니다.');
 const hitEvidence=state=>{
  const {targets,obstacles}=state;
  return '화면 교차 '+(targets.length+obstacles.length)+' · 도달 '+targets.length+' · 부분 '+targets.filter(t=>t.hits<25).length+' · 도달 중 24px 미만 '+targets.filter(t=>t.small).length+' · 전면 가림 후보 '+obstacles.length+' '+obstacles.slice(0,2).join(', ')
 };
 say('입력 지점 표본','가시 영역 25점에서 대상 또는 자식 도달',hitEvidence(info),3,'실제 클릭 성공과 다릅니다. 닫힌 패널과 중복 레이어도 포함될 수 있습니다.',null,snap);
 say('조작 대상','이름 및 크기 점검','이름 단서 없음 '+info.nameless+' · 24px 미만 '+info.small,info.nameless||info.small?1:2,'표시 요소의 단순 표본입니다. 접근성 준수 판정은 아닙니다.');
 say('로딩·용량','첫 렌더링과 큰 리소스 확인','DOM 준비 '+info.dcl+'ms · 첫 콘텐츠 '+(info.paint?info.paint+'ms':'미측정')+' · 이미지 '+info.assets+'개 중 2초 초과 '+info.slow+'개 · 전체 1.5MB 초과 '+info.large+'개',1,'단일 실행 측정값입니다. 외부 리소스 차단과 회선 영향을 받습니다.');
 const reset=async()=>{
  if(p.url()!==home)await p.goto(home,{waitUntil:'domcontentloaded',timeout:10000});
  const stable=await p.evaluate(()=>{
   if(!scrollX&&!scrollY&&document.readyState==='complete'&&document.fonts.status==='loaded'&&!document.getAnimations().length)return true;
   scrollTo({top:0,behavior:'instant'});return false
  });
  if(!stable)await settle(p,300,60);
 };
 async function attempt(title,fn,target=''){
  try{await fn()}catch(e){say(title,'조작 및 결과 확인','조작·측정 중단: '+(e.name==='TimeoutError'?'대상 대기 시간 초과':/^(중앙 가림|숨김|대상 변경|화면 밖)/.test(e.message)?e.message:e.name+' '+(e.stack?.match(/(?:explore|scroll|action|evidence)\.cjs:\d+/)?.[0]||'')),1,'대상 가림과 화면 전환 여부를 확인하세요.',null,null,target||'자동 탐색')}
 }
 await attempt('스크롤 방식',()=>require('./scroll.cjs')(p,mobile,say,shot,reset));
 const targets=new WeakMap();
 const focus=async a=>{
  const l=await prepare(p,a,{home,rail:a===items.rail,notify:g=>say('재시도','원래 대상 확인',g,3,'입력 전 위치와 동일한 이름·주소를 다시 확인합니다.')});
  targets.set(l,a);
  return l
 };
 async function motion(title,step,a,action,long=false){
  const before=await shot();
  await p.evaluate(()=>{window.__apNoise=[]});
  if(a&&!long){
   await p.evaluate(monitor,{sel:a.sel,long:false});await delay(320);
   await p.evaluate(()=>{window.__apNoise=window.__apFinish().local});
  }
  await p.evaluate(monitor,{sel:a?.sel,long});
  const task=action().then(()=>true,()=>false);
  await delay(long?3000:125);
  const mid=await shot().catch(()=>null);
  const ok=await task;
  if(long)await delay(6500);
  else await settle(p,700,190).catch(()=>{});
  if(!long&&ok&&await p.evaluate(()=>window.__apSettling?.()).catch(()=>false))await delay(360);
  const trace=await p.evaluate(()=>window.__apFinish?.()).catch(()=>null);
  const after=await shot().catch(()=>null);
  if(!trace||!ok){say(title,'동작 중 변화 기록','화면 전환 또는 입력 중단으로 연속 측정 불가',1,undefined,before,after,step,mid);return}
  const t=trace;
  if(t.overflowSamples>=2||t.blankFrames>=2)say('전환 중 배치','기준 폭 유지 및 대상 표시',title+' · 초과 폭 '+t.overflow+'px ('+t.overflowSamples+'표본) · 큰 대상 숨김 연속 '+t.blankFrames+'표본',1,'시작·중간·종료 화면을 비교하고 의도한 페이드와 가로 밀림을 구별하세요.',before,after,step,mid);
  const got=(t.changed.join(', ')||'요소 변화 미관찰')+' · 최대 좌표/크기 차 '+t.top+'px · 스크롤 Δ'+t.dy+'px · '+t.elapsed+'ms 관찰 / '+t.frames+'프레임, 최대 간격 '+t.gap+'ms'+(t.initial?' · 변화 표본 '+t.initial+'~'+t.end+'ms':'')+(long?' · 변화 시작 후보 '+(t.bursts.slice(0,5).join(', ')||'없음')+'ms':'')+' · CSS/애니메이션 설정 '+(t.css.join(', ')||'미수집');
  const noise=await p.evaluate(()=>window.__apNoise?.length||0);
  const stable=t.scoped&&t.elapsed-t.lastLocal>160;
  const specific=stable&&['호버','드래그','스와이프'].includes(title);
  const selection=t.origin&&t.final&&t.origin!==t.final?' · 활성 표시 '+t.origin+' → '+t.final:'';
  const timing=long&&t.bursts.length>1?' · 변화 간격 '+t.bursts.slice(1,4).map((v,i)=>v-t.bursts[i]).join(', ')+'ms':'';
  const phase=long?'':(' · 대상 '+(t.scoped?t.firstLocal+'~'+t.lastLocal+'ms / '+(stable?'안정':'종료 미확인'):'변화 미분리')+' · 선행 변화 제외 '+noise+'개');
  say(title,specific?'대상 자체 또는 자식의 변화와 안정 관찰':'조작 중 화면 변화 관찰',got.replace('없음ms','없음')+selection+timing+phase,specific?2:1,'조작 전 320ms와 같은 변화는 제외합니다. 중간 표본은 전환 순간을 보장하지 않습니다.',before,after,step,mid);
  return t
 }
 await attempt('키보드 포커스',async()=>{
  await p.keyboard.press('Tab');await settle(p,340,100);
  const k=await p.evaluate(()=>{
   const e=document.activeElement,r=e.getBoundingClientRect();
   const x=(Math.max(0,r.left)+Math.min(innerWidth,r.right))/2,y=(Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2;
   const ok=e!==document.body&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.contains(document.elementFromPoint(x,y));
   return {ok,detail:e.tagName+' '+Math.round(r.left)+','+Math.round(r.top)+'px · '+(ok?'중앙 노출':'화면 밖 또는 중앙 미도달')}
  });
  say('키보드 포커스','첫 Tab 대상이 화면에 위치',k.detail,k.ok?2:1,'포커스 테두리와 전체 순서는 별도 확인하세요.',snap,await shot(),'Tab');
  await p.keyboard.press('Shift+Tab');await reset()
 });
 if(info.vids.length)await attempt('배경 영상',async()=>{
  await p.waitForFunction(t=>[...document.querySelectorAll('video')].every((v,i)=>v.currentTime>t[i]+0.1),info.vids.map(v=>v.time),{timeout:820}).catch(()=>{});
  const now=await p.evaluate(()=>Array.from(document.querySelectorAll('video'),e=>e.currentTime));
  const end=await p.evaluate(()=>Array.from(document.querySelectorAll('video'),e=>e.error?'오류':e.ended?'종료':e.paused?'일시정지':'재생 상태'));
  say('배경 영상','재생 위치 변화 및 반복·대체 이미지 설정',info.vids.map((v,i)=>v.time.toFixed(2)+' → '+(now[i]??0).toFixed(2)+'초 / 반복 '+v.loop+' / 포스터 '+v.poster+' / 준비 '+v.ready+' / 오류 '+v.error+' / 종료 표본 '+(end[i]||'소실')).join(' · '),1,'시각 차이만 측정합니다. 실제 반복 완료나 자동 재생 정책은 별도 확인하세요.',snap,await shot());
 });
 if(!mobile&&items.hover)await attempt('호버',async()=>{
  let a=items.hover,l;
  if(info.framer){
   // Preserve the visible breakpoint and scroll position; re-resolve after animation.
   await settle(p,650,120);
   a=(await p.evaluate(inventory,'controls')).items.hover;
   if(!a)throw Error('숨김 · 현재 보이는 링크 없음');
   l=p.locator(a.sel);
   if(await l.count()!==1||!await l.evaluate(identify,a)||await l.evaluate(point))throw Error('대상 변경 · 호버 지점 미확인');
  }else l=await focus(a);
  const style=()=>l.evaluate(e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor,s.transform,s.opacity].join('/')});
  const original=await style();
  await motion('호버','마우스 올리기 · '+a.label,a,async()=>{
   if(info.framer&&(!await l.evaluate(identify,a)||await l.evaluate(point)))throw Error('대상 변경');
   await l.hover({timeout:1800})
  });
  const hovered=await style(),over=original===hovered?null:await shot();
  await p.mouse.move(1,1);await settle(p,630,130);
  const resting=await style();
  if(original!==hovered)say('호버 복귀','색상·배경·변형·불투명도 복원',original===resting?'이탈 후 초기 스타일 일치':'이탈 후 초기 스타일과 차이',original===resting?2:1,'지연과 장시간 전환은 별도로 확인하세요.',over,await shot(),'포인터 이탈')
 });
 await attempt('스크롤 등장·고정',async()=>{
  await reset();
  await motion('스크롤 등장·고정','한 화면 아래로 천천히 스크롤',null,()=>p.evaluate(()=>scrollBy({top:innerHeight*.88,behavior:'smooth'})));
  const firstHit=await p.evaluate(inventory);
  let hidden=firstHit.samples?firstHit.geometry[1]:'측정 표본 없음';
  if(firstHit.samples&&hidden!=='0건'){
   const y=await p.evaluate(()=>scrollY);
   await settle(p,750,260);
   const next=await p.evaluate(inventory,true);
   if(next.samples&&Math.abs(y-await p.evaluate(()=>scrollY))<2)hidden+=' → 재측정 '+next.geometry[1]+(next.geometry[1]!=='0건'?' · '+(firstHit.obstacles.some(x=>next.obstacles.includes(x))?'동일 가림 지속 후보':'가림 대상 변경'):'');
  }
  say('스크롤 후 가림','고정 요소와 본문 겹침 표본',hidden+' · '+hitEvidence(firstHit),hidden==='0건'||hidden.endsWith('→ 재측정 0건')?2:1,'중앙에 다른 요소가 있는지 확인한 후보입니다.',null,await shot());
  const depth=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  if(depth>p.viewportSize().height*1.6){
   const parts=[];
   for(const fraction of [.25,.5,.75,1]){
    const target=Math.round(fraction*depth);
    if(target<=await p.evaluate(()=>scrollY+40))continue;
    await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),target);
    await p.evaluate(monitor,{sel:null,long:false});
    await settle(p,550,180);
    const sample=await p.evaluate(()=>{
     const t=window.__apFinish(),b=document.elementFromPoint(innerWidth/2,innerHeight/2);
     return Math.round(scrollY)+'px '+(b?.localName||'-')+' · '+(t.changed.slice(0,2).join(', ')||'변화 미관찰')
    });
    parts.push(sample);
   }
   if(parts.length)say('중간·하단 등장 효과','깊이별 위치·스타일 변화 기록',parts.join(' / '),1,'스크롤 직후 최대 0.55초씩 관찰합니다. 지연 등장과 패럴랙스 효과는 별도 확인하세요.',snap,await shot(),'최초 문서 높이 기준 구간 이동');
  }
  await reset()
 });
 const press=async l=>{
  const trial=()=>mobile?l.tap({trial:true,timeout:900}):l.click({trial:true,timeout:900});
  try{await trial()}catch(e){
   const why=/intercepts pointer/.test(e.message)?'가림':/stable/.test(e.message)?'배치 변동':'대기 초과';
   await delay(320);
   if(await initial.count())await p.keyboard.press('Escape');
   await l.scrollIntoViewIfNeeded({timeout:1200});
   say('입력 재시도','실제 입력 전 준비 검사',why+' · 1회 재확인',3,'클릭/탭이 발생한 이후에는 자동 반복하지 않습니다.');
   await trial()
  }
  const a=targets.get(l);
  const handle=await l.elementHandle({timeout:600});
  try{
   if(!a||!await handle.evaluate(identify,a)||await handle.evaluate(point))throw Error('대상 변경');
   const timeout=a.url?9500:2000;
   return await (mobile?handle.tap({timeout}):handle.click({timeout}))
  }finally{await handle.dispose().catch(()=>{})}
 };
 async function selectedJourney(target,mode,selected){
  const name={filter:'필터 선택 복귀',tab:'탭 선택 복귀',slide:'슬라이드 선택 복귀'}[mode];
  await attempt(name,async()=>{
   const t=performance.now(),l=await focus(target);
   const describe=s=>mode==='tab'?[s.tab,s.tabContent]:mode==='filter'?[s.key,s.card]:[s.slide?[s.service,s.slide].filter(Boolean).join(' / '):null,s.slideContent];
   const read=async()=>{
    const s=await p.evaluate(selection),[marker,content]=describe(s);
    const area=await p.evaluate(()=>({y:Math.round(scrollY),width:innerWidth,height:innerHeight}));
    return {marker,content,label:mode==='filter'?s.card:mode==='slide'?s.slide:s.tab,consistent:mode==='tab'?null:mode==='filter'?s.matched:s.consistent,url:p.url(),...area,ms:Math.round(performance.now()-t)}
   };
   const start=await read(),prior=describe(selected);
   const log=(ob,detail,after)=>{
    const label=s=>[s?.marker,s?.label||s?.content].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(' / ')||'?';
    const change=label(ob.start)+' → '+label(ob.early)+' → '+label(ob.end);
    const wording=ob.observation==='초기화'?'선택 초기화 재현':ob.observation;
    emit([name,'상세에서 브라우저 뒤로 가기 · 선택과 화면 표시 대조',
     wording+' · '+change+' · '+ob.result+' · '+ob.reason+(ob.end?' · Δ'+Math.abs(ob.end.y-start.y)+'px':''),ob.status,
     '선택 변화와 계약·기획 기준을 구분하세요. 뒤로 가기와 목록 링크·새로고침은 다른 동작입니다.',undefined,ob],before,after,target.label+' → 뒤로 가기',detail);
   };
   const before=await shot();
   const assess=require('./selection-return.cjs').assess;
   const options={method:'browser-back',kind:mode,start,detail:target.url,rules:spec.selectionIntent};
   if(!start.marker||!start.content||start.marker!==prior[0]||start.content!==prior[1])return log(assess({...options,samples:[],reached:false}),null,before);
   stats.nav=0;stats.chain=[];
   await press(l);
   await p.waitForURL(u=>u.href!==start.url,{waitUntil:'domcontentloaded',timeout:3500}).catch(()=>{});
   await settle(p,900,200);
   const detail=await shot();
   const reached=stats.nav>=200&&stats.nav<300&&p.url()!==start.url&&destination(target.url,p.url(),stats)&&await p.locator('h1:visible').count()>0;
   if(p.url()===start.url)return log(assess({...options,samples:[],reached:false}),detail,detail);
   await p.goBack({waitUntil:'domcontentloaded',timeout:9000});
   const early=await read().catch(()=>null);
   await settle(p,1150,350);
   const samples=[await read().catch(()=>null)];
   await delay(1100);samples.push(await read().catch(()=>null));
   log(assess({...options,early,samples,reached}),detail,await shot());
  },target.label);
  await reset()
 }
 const input=mobile?'터치 모의':'클릭';
 for(const key of ['menu','popup','filter','next']){
  const a=items[key];if(!a)continue;
  await attempt(words[key],async()=>{
   const l=await focus(a);
   const get=()=>l.evaluate(e=>[e.getAttribute('aria-expanded'),e.getAttribute('aria-selected'),e.getAttribute('aria-pressed'),e.closest('details')?.open,document.querySelectorAll('dialog[open],[role=dialog]:not([hidden])').length].join('/'),null,{timeout:900}).catch(()=>'?');
   const panel=()=>l.evaluate(e=>{
    let region=document.getElementById(e.getAttribute('aria-controls'))||e.closest('details')?.querySelector('nav,[role=menu]');
    if(!region){
     const navs=[...document.querySelectorAll('header nav,header [role="menu"],[role="navigation"],[role="menu"]')];
     if(navs.length!==1||!e.closest('header')?.contains(navs[0]))return null;
     region=navs[0];
    }
    return [...region.querySelectorAll('a[href],button,[role=menuitem]')].slice(0,100).filter(x=>{
     if(x.closest('[inert],[hidden],[aria-hidden=true]')||!x.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;
     const b=x.getBoundingClientRect();
     return b.width>0&&b.height>0&&x.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }).length
   },null,{timeout:650}).catch(()=>null);
   const old=await get();
   const priorCount=key==='menu'?await panel():null;
   const prior=await p.evaluate(selection);
   const fallback=key==='next'&&!prior.slide&&items.rail&&await l.evaluate((e,sel)=>{
    const rail=document.querySelector(sel);
    return !!rail&&(rail.contains(e)||e.closest('section,article,[role=region]')?.contains(rail))
   },items.rail.sel);
   const originalSlide=fallback?await stableSlide(p,items.rail):'';
   await motion(words[key],input+' · '+a.label,a,()=>press(l));
   const opened=await get();
   const openCount=key==='menu'?await panel():null;
   if(key==='filter'||key==='next'){
    await settle(p,850,210);
    const selected=await p.evaluate(selection);
    if(fallback&&originalSlide&&!selected.slide){
     const after=await stableSlide(p,items.rail);
     if(after){
      say('슬라이드 선택','같은 표시 영역에서 주로 보이는 콘텐츠 전후 대조',originalSlide+' → '+after,originalSlide===after?1:2,'입력 전후 각 2회 일치한 가시 면적 우세 요소입니다. 자동 재생과의 인과관계는 미확인입니다.',null,await shot(),a.label);
      await reset();return
     }
    }
    const filter=key==='filter';
    const tab=filter&&await l.getAttribute('role')==='tab'&&!await l.getAttribute('data-filter');
    const keyName=tab?'tab':filter?'key':'slide';
    const wanted=tab?(await l.getAttribute('id')||await l.getAttribute('aria-controls')):filter?await l.getAttribute('data-filter'):null;
    const changed=!!selected[keyName]&&!!prior[keyName]&&selected[keyName]!==prior[keyName];
    const correct=tab?!!selected.tabContent:filter?selected.matched:selected.consistent;
    const evidence=(prior[keyName]||'선택 표식 없음')+' → '+(selected[keyName]||'?')+(filter?' · 표시 '+selected.n+'개 · '+(selected.card||'-'):' · 서비스 '+(selected.service||'-'));
    const ok=changed&&(filter?selected.key===wanted&&correct===true:correct!==false);
    say(filter?'필터 결과':'슬라이드 선택','선택 변경 및 표시 콘텐츠 대조',evidence,ok?2:changed&&correct===false?0:1,'명시된 카테고리 또는 활성 슬라이드 기준입니다.',null,await shot(),a.label);
    const target=(await p.evaluate(inventory,'controls')).items[tab?'pickedTab':filter?'pickedCard':'pickedSlide'];
    if(ok&&target&&await l.evaluate((el,{sel,tab})=>{
     const item=document.querySelector(sel);
     return tab?document.getElementById(el.getAttribute('aria-controls'))?.contains(item):el.closest('section,main,header')?.contains(item)
    },{sel:target.sel,tab}))await selectedJourney(target,tab?'tab':filter?'filter':'slide',selected);
   }
   if(key==='menu'||key==='popup'){
    await p.keyboard.press('Escape');
    const deadline=Date.now()+1300;
    let closed;
    do{await delay(90);closed=await get()}while(closed!==old&&Date.now()<deadline);
    await settle(p,400,90);closed=await get();
    const endCount=key==='menu'?await panel():null;
    if(key==='menu'){
     const counts=[priorCount,openCount,endCount];
     const complete=counts.every(Number.isInteger)&&openCount>priorCount&&endCount===priorCount;
     say('메뉴 노출','열면 선택 가능하고 닫으면 복귀','화면 안에서 누를 수 있는 항목 '+counts.map(n=>n??'?').join(' → '),complete?2:1,'가림, 메뉴 펼침과 Escape 닫기를 직접 확인하세요.',null,await shot(),'메뉴 → Escape');
     if(!complete&&closed===old)closed='?'
    }
    say(words[key]+' 복귀','열림 상태 변화 후 복원',old+' → '+opened+' → '+closed,old!=='?'&&old!==opened&&opened!=='?'&&closed===old?2:1,closed===opened&&opened!==old?'Escape 후에도 열림 · 닫기 버튼을 별도 확인하세요.':'expanded/selected/pressed/details/대화상자 수 기준입니다.',null,await shot(),'Escape');
    if(key==='menu'&&p.url()===home&&Number.isInteger(priorCount)&&openCount>priorCount&&endCount===openCount){
     // Escape left the panel open. Only an explicit close control or the same verified toggle.
     let result='닫기 대상 불명확',done=false;
     try{
      const close=p.locator('header button:visible,nav button:visible,[role=navigation] button:visible').filter({hasNot:p.locator('input')});
      const panelId=await l.getAttribute('aria-controls',{timeout:500});
      const ids=await close.evaluateAll((bs,id)=>bs.flatMap((e,i)=>id&&document.getElementById(id)&&(document.getElementById(id).contains(e)||e.getAttribute('aria-controls')===id)&&!e.form&&!e.closest('form,[contenteditable]')&&/^(close (?:main )?(?:menu|navigation)|메뉴 닫기|메뉴닫기)$/i.test((e.getAttribute('aria-label')||e.innerText).trim())?[i]:[]),panelId);
      const btn=ids.length===1?close.nth(ids[0]):l;
      const valid=el=>!el.form&&!el.disabled&&!el.matches('[form],[aria-disabled=true]')&&!el.closest('form,[contenteditable],a[href]')&&el.tagName==='BUTTON'&&/^(?:(?:open|close|toggle) )?(?:main )?(?:menu|navigation)$|^(?:전체)?메뉴(?: ?(?:열기|닫기))?$/i.test((el.getAttribute('aria-label')||el.innerText).trim());
      const handle=await btn.elementHandle({timeout:600});
      try{
       if(ids.length<=1&&await handle.evaluate(valid)&&!await handle.evaluate(point)&&await panel()===openCount&&await get()===opened){
        const method=mobile?'tap':'click';
        await handle[method]({trial:true,timeout:650});
        if(await handle.evaluate(valid)&&await panel()===openCount&&await get()===opened){
         await handle[method]({timeout:900});
         const until=Date.now()+1450;
         do{await delay(90);if(await panel()===priorCount&&await get()===old)break}while(Date.now()<until);
         await settle(p,550,150);
         const count=await panel(),state=await get();
         done=count===priorCount&&state===old&&old!=='?'&&p.url()===home;
         result=(ids.length?'닫기 버튼':'메뉴 토글')+' · 도달 항목 '+openCount+' → '+count+' · 상태 '+state;
         if(done)closed=old
        }
       }
      }finally{await handle.dispose()}
     }catch{result='닫기 조작 미확인'}
     say('메뉴 대체 닫기','Esc 뒤 남은 메뉴의 별도 복귀',result,done?2:1,'Esc 동작과 별도로 확인합니다.',null,await shot(),'메뉴 버튼으로 닫기')
    }
    if(closed!==old||p.url()!==home){await p.goto(home,{waitUntil:'domcontentloaded',timeout:10000});await settle(p,700)}
    if(await initial.count())await p.keyboard.press('Escape')
   }
   await reset()
  })
 }
 if(items.rail)await attempt('슬라이드',async()=>{
  const a=items.rail,l=await focus(a);
  if(!mobile)await p.mouse.move(1,1);
  const idle=await motion('자동 슬라이드 후보','약 10초 정지 관찰',a,async()=>{},true);
  if(!mobile&&idle?.scoped&&idle.bursts.length>=2){
   await l.hover({timeout:1700});
   const held=await motion('호버 중 재생','마우스 고정 관찰',a,async()=>{},true);
   say('호버 정지 비교','정지 상태와 호버 상태의 변화 비교','평상시 '+idle.bursts.length+'회 / 호버 중 '+(held?.bursts.length??'미측정')+'회',1,'영역 밖 애니메이션이 섞일 수 있습니다. 호버 해제 후 재개 및 마지막 장 반복은 별도 확인하세요.');
  }
  const b=await l.boundingBox(),left=Math.max(0,b.x),right=Math.min(p.viewportSize().width,b.x+b.width);
  if(right-left<90)return uncertain('드래그','표시 영역 부족');
  const x=Math.round(left+(right-left)*.72),y=Math.round(Math.min(p.viewportSize().height*.85,b.y+b.height*.52)),dx=Math.round((right-left)*.44);
  await motion(mobile?'스와이프':'드래그','왼쪽 '+dx+'px · '+a.label,a,async()=>{
   if(mobile){
    const c=await p.context().newCDPSession(p);
    const send=(type,i)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:i==null?[]:[{x:x-dx*i/12,y}]});
    try{await send('touchStart',0);for(let i=1;i<=12;i++){await send('touchMove',i);await delay(20)}await send('touchEnd')}finally{await c.detach()}
   }else{
    await p.mouse.move(x,y);await p.mouse.down();
    try{for(let i=1;i<=12;i++){await p.mouse.move(x-dx*i/12,y);await delay(20)}}finally{await p.mouse.up()}
   }
  });await reset()
 });
 if(items.anchor)await attempt('섹션 전환',async()=>{
  const a=items.anchor,l=await focus(a);
  if(await l.evaluate(e=>e.href)!==a.url)return;
  const top=()=>p.evaluate(hash=>document.getElementById(hash)?.getBoundingClientRect().top,new URL(a.url).hash.slice(1));
  const startTop=await top();
  const trace=await motion('섹션 전환',input+' · '+a.label,a,()=>press(l));
  const seen=await p.evaluate(hash=>{const r=document.getElementById(hash)?.getBoundingClientRect();return !!r&&r.top<innerHeight&&r.bottom>0},new URL(a.url).hash.slice(1));
  const delta=Math.round(startTop-await top());
  const reached=!!trace&&seen&&Math.abs(delta)>10&&(p.url()===a.url||Math.abs(trace.dy)>10);
  say('섹션 도착','동일 대상 조작 후 화면 교차와 이동 증거',a.label+' · 대상 이동 '+delta+'px · '+(seen?'화면 안':'화면 밖')+' · 이동 '+(reached?'확인':'미확인'),reached?2:1,'전환 종료 여부와 고정 헤더는 직접 확인하세요.',null,await shot());await reset()
 },items.anchor.label);
 const routes=info.paths.slice(0,3);
 // Retain all original choices. Add at most one stable content link outside a rotating banner.
 const extra=info.paths.slice(3).find(a=>/\b(exhibitions?|collection|portfolio|gallery|news|programs?)\b|전시|작품|갤러리/i.test(a.label+' '+new URL(a.url).pathname));
 if(extra)routes.push(extra);
 say('경로 선정','서로 다른 경로 그룹 우선',info.count+'개 주소 → '+info.paths.length+'개 그룹 · 최대 '+routes.length+'개 시도',3,'동일한 첫 경로 아래 상세 항목과 숫자 ID는 대표 한 건으로 묶습니다.');
 for(const a of routes)await attempt('페이지 전환',async()=>{
  await reset();
  const l=await focus(a);
  if(await l.evaluate(e=>e.href)!==a.url)return uncertain('페이지 전환','주소 변경');
  const orig=await p.evaluate(()=>[location.href,scrollY,document.body.innerText.slice(0,700),document.querySelector('[data-filter][aria-pressed=true],[role=tab][aria-selected=true]')?.innerText]);
  stats.route={label:a.label,region:a.region,url:a.url};
  const initialPage=await p.evaluate(snapshot);
  const before=await shot();stats.nav=0;stats.chain=[];
  const start=Date.now();
  const prepared=orig[1];
  const clickY=await require('./action.cjs').activationY(p,l,()=>press(l));
  if(clickY!=null)orig[1]=clickY;
  await p.waitForURL(u=>u.href!==orig[0],{waitUntil:'domcontentloaded',timeout:1800}).catch(()=>{});
  const mid=await shot().catch(()=>null);await settle(p,870,180);
  const {d,status,reason}=await observe(p,a.url,initialPage,stats);
  let observed='';
  if(!stats.nav&&d.url!==initialPage.url&&d.time!==initialPage.time){
   const n=await p.evaluate(()=>{const a=performance.getEntriesByType('navigation')[0];return a?{status:a.responseStatus||0,redirects:a.redirectCount,type:a.type,url:location.href,time:performance.timeOrigin}:null}).catch(()=>null);
   if(n?.status&&n.url===d.url&&n.time===d.time)observed=' · 브라우저 관측 HTTP '+n.status+' / 리디렉션 '+n.redirects+'회 (요청 연결 근거 별도)';
  }
  const after=await shot();
  const elapsed=Date.now()-start;
  const fragment=new URL(a.url).hash;
  const visible=!fragment||await p.evaluate(hash=>{
   const el=document.getElementById(decodeURIComponent(hash.slice(1)));
   const r=el?.getBoundingClientRect();
   return !!r&&r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&el.checkVisibility({visibilityProperty:true,opacityProperty:true})
  },fragment).catch(()=>false);
  const match=visible&&status===2;
  say('페이지 전환','목적지와 안정된 본문·표시 제목 또는 고유 콘텐츠 및 문서 응답 또는 동일 문서 전환',new URL(d.url).pathname+' · '+(d.h||'H1 미확인')+' · '+reason+' · HTTP '+(stats.nav||'새 문서 응답 없음')+(fragment?' · 연결 구역 '+(visible?'화면 안':'미확인'):'')+' · 리디렉션 '+Math.max(0,stats.chain.length-1)+'회'+observed+' · 조작~캡처 '+elapsed+'ms',status===0?0:match?2:1,'링크의 실제 주소와 대상 문서를 확인하세요. 캡처 포함 시간은 효과의 길이가 아닙니다.',before,after,input+' · '+a.label,mid);
  if(d.url===orig[0])return;
  if(d.url!==orig[0]&&stats.nav<400&&new URL(d.url).origin===new URL(home).origin){
   const child=await p.evaluate(()=>({width:innerWidth,head:[...document.querySelectorAll('h1')].some(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.innerText.trim()),title:!!document.title.trim()}));
   const check=await require('./engine.cjs').userScroll(p);
   child.scroll=check.scroll;
   const evidence='좌우 이동 '+check.travel+'px · 문서 '+child.scroll+' / 화면 '+child.width+'px · H1 '+child.head+' · 제목 '+child.title;
   stats.route={...stats.route,missing:[!child.head,!child.title,check.status===0]};
   say('하위 화면','제목·H1 및 가로 넘침 확인',new URL(d.url).pathname+' · '+(reason.includes('홈 별칭')?'홈과 동일 · 중복 주의 · ':'')+evidence,!match||check.status===1?1:child.head&&child.title&&check.status===2?2:0,'제목 누락 또는 고정 너비 요소를 확인하세요.',before,after,input+' · '+a.label);
  }
  await p.goBack({waitUntil:'domcontentloaded',timeout:8000});await settle(p,820,200);
  const readBack=()=>p.evaluate(()=>[location.href,scrollY,document.querySelector('[data-filter][aria-pressed=true],[role=tab][aria-selected=true]')?.innerText,!!document.querySelector('dialog[open]')]);
  const first=await readBack();
  const matches=r=>r[0]===orig[0]&&Math.abs(r[1]-orig[1])<=80&&(!orig[3]||r[2]===orig[3]);
  let r=first;
  if(!matches(first)){await delay(1150);r=await readBack()}
  const delta=Math.abs(r[1]-orig[1]);
  stats.route={...stats.route,filterStart:orig[3],filterEnd:r[2],cause:r[0]!==orig[0]?'주소':delta>80?'위치':'필터'};
  const unstable=r[3]||!match||Math.abs(first[1]-r[1])>15;
  say('이전 화면 복귀','이전 주소·스크롤 ±80px 및 선택 필터',a.label+' · 준비 '+Math.round(prepared)+' · 클릭 Y '+(clickY??'미기록')+(match?'':' · 선행 도착 미확인')+' · '+(r[0]===orig[0]?'주소 일치':'주소 변경')+' · Δ'+Math.round(delta)+'px'+(first===r?'':' (재측정 전 '+Math.round(Math.abs(first[1]-orig[1]))+'px)')+(r[3]?' · 팝업 표시':'')+' · '+(orig[3]?'필터 '+orig[3]+' → '+(r[2]||'없음'):'선택 필터 미발견'),!match||clickY==null||r[3]?1:matches(r)?2:unstable?1:0,'복원 지연과 동적 레이아웃을 확인하세요.',before,await shot(),'뒤로 가기',after);
 },a.label);
 if(!mobile){
  const original=p.viewportSize();
  try{for(const width of [1024,768,360])await attempt('폭 변경 '+width+'px',async()=>{
   await p.waitForLoadState('domcontentloaded',{timeout:7000});
   await reset();
   await p.setViewportSize({width,height:820});await settle(p,420,130);
   const measured=await require('./engine.cjs').userScroll(p);
   const size=[measured.width,measured.scroll];
   say('폭 변경 '+width+'px','문서 가로 넘침 없음','실제 '+size[0]+'px / 문서 '+size[1]+'px · 좌우 이동 '+measured.travel+'px'+(measured.wheel==null?'':' / 휠 '+measured.wheel+'px'),size[0]!==width?1:measured.status,'데스크톱 창 너비 변경입니다. 모바일 기기와 다릅니다.',null,await shot(),'창 크기 '+width+' × 820')
  })}finally{await p.setViewportSize(original)}
 }
}
module.exports={explore,inventory,monitor};
