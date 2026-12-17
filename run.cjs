'use strict';
const {explore}=require('./explore.cjs');
const {plan,evaluateRule,classify}=require('./rules.cjs');
async function schedule(viewports,check){for(const view of viewports)await check(view);return '순차'}
const {checks,views:standard,inspect,journey,playwright,wait,picture}=require('./engine.cjs');
const wide=[[1920,1080],[1440,900],[1280,800],[768,1024],[390,844],[320,568]].map(([width,height])=>({width,height}));
async function audit(input){
 const preview=input.preview;
 if(!preview||preview.origin!==require('./preview.cjs').origin||typeof preview.lookup!=='function')throw Error('Local preview required');
 const u=new URL(preview.url);
 if(u.origin!==preview.origin)throw Error('Invalid preview');
 const views=input.six?wide:standard;
 const device=v=>v.width<600?'모바일':'PC';
 const key=v=>device(v)+(input.six?' '+v.width:'');
 const spec={rules:plan(input.plan)};
 const browser=await playwright().chromium.launch({headless:true,chromiumSandbox:true,args:['--disable-quic','--disable-background-networking','--force-webrtc-ip-handling-policy=disable_non_proxied_udp','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND']});
 const data={url:u.href,date:new Date().toISOString(),browser:browser.version(),spec,items:[],shots:[],views:[]};
 const progress=(kind,phase)=>{if(typeof input.progress==='function')input.progress({kind,phase})};
 let limited=false;
 const active=new Set();
 function restrict(reason){limited=reason;for(const halt of active)halt(reason)}
 function put(s){if(!s)return null;let i=data.shots.indexOf(s);return i<0?data.shots.push(s)-1:i}
 try{
  async function checkViewport(v,trial=null){
   const mobile=v.width<600,kind=key(v);
   if(limited){
    if(!trial){
     data.views.push({kind,...v,actual:null,links:[],interrupted:limited,partial:{phase:'화면 준비',recorded:0},protectedStop:true});
     for(const r of [{id:'검사 중단',line:'화면 준비'},...spec.rules.filter(r=>!r.kind||r.kind===device(v))])
      data.items.push(classify({kind,title:r.id,want:r.line,got:limited+' · 미실행',status:1,tip:'접근 가능한 환경에서 직접 확인하세요.',step:'화면 준비',path:u.pathname,before:null,after:null,mid:null,size:null}));
    }
    else for(const x of Array.isArray(trial)?trial:[trial])x.recheck={verdict:'재검증 불가',evidence:'접근 제한'};
    return
   }
   progress(kind,trial?'독립 재검사':'문서 준비');
   const ctx=await browser.newContext({viewport:v,screen:v,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',serviceWorkers:'block',acceptDownloads:false});
   const p=await ctx.newPage();p.setDefaultTimeout(5000);
   await ctx.setOffline(true);
   let ignored=0,failed=0,blockedStyle=0;
   let stopped='',requests=0;
   const stop=reason=>{
    if(stopped)return;
    stopped=reason;
    void ctx.close().catch(()=>{});
   };
   active.add(stop);
   const deadline=setTimeout(()=>stop('검사 화면당 100초 초과'),100000);
   let phase='첫 화면';
   const network=new Map(),assetsByType={},blockedTypes={};

   const responses=new WeakMap();
   p.on('requestfinished',req=>{
    if(req.resourceType()!=='image')return;
    const r=responses.get(req);
    if(r)network.set(r.url().split('#')[0],{status:r.status(),mime:r.headers()['content-type']||'',done:true})
   });
   const stats={nav:0,errors:0,http:[],chain:[]};
   p.on('pageerror',()=>stats.errors++);
   p.on('response',r=>{
     if(r.request().resourceType()==='document'&&r.frame()===p.mainFrame()){
      if([401,403,429].includes(r.status())){restrict('접근 제한 HTTP '+r.status());return}
      stats.nav=r.status();stats.chain=[];
      for(let req=r.request();req;req=req.redirectedFrom())stats.chain.unshift(req.url());
     }
     if(r.request().resourceType()==='image')responses.set(r.request(),r);
     if(r.request().resourceType()==='image')network.set(r.url().split('#')[0],{status:r.status(),mime:r.headers()['content-type']||''});
     if(r.status()>=400&&r.request().resourceType()==='stylesheet')blockedStyle++;
     if(r.status()>=400&&stats.http.length<10)stats.http.push(r.status()+' '+new URL(r.url()).pathname.slice(0,95));
   });
   await ctx.routeWebSocket('**/*',socket=>socket.close());
   await ctx.route('**/*',async route=>{
    if(limited)return route.abort().catch(()=>{});
    if(++requests>8000||stopped){
     stop('요청 8,000건 초과 · 반복 로딩 의심');
     return route.abort().catch(()=>{})
    }
    const r=route.request();
    if(r.isNavigationRequest()){
     try{if(r.frame().page()!==p)return route.abort()}catch{return route.abort()}
    }
    const dest=new URL(r.url());
    if(dest.origin!==u.origin||r.method()!=='GET'||dest.username||dest.password||dest.search){
     const type=r.resourceType();blockedTypes[type]=(blockedTypes[type]||0)+1;
     if(type==='stylesheet')blockedStyle++;
     ignored++;return route.abort()
    }
    try{
     const item=preview.lookup(dest);
     if(item)return await route.fulfill({contentType:item.type,path:item.file,headers:{
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; img-src 'self' data:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'; worker-src 'none'"
     }});
    }catch{}
    if(r.resourceType()==='stylesheet')blockedStyle++;
    return route.fulfill({status:404,body:'Preview resource unavailable'}).catch(()=>{});
   });
   p.on('requestfailed',r=>{if(r.resourceType()==='stylesheet'&&new URL(r.url()).origin===u.origin)blockedStyle++;
    if(new URL(r.url()).origin===u.origin&&['script','stylesheet','image'].includes(r.resourceType()))failed++});
   ctx.on('page',popup=>popup.close().catch(()=>{}));
   const record={kind,...v,links:[]};if(!trial)data.views.push(record);
   function emit([title,want,got,status,tip,box,selectionReturn],before,after,step='페이지 열기',mid=null){
    if(stopped&&title!=='검사 중단'&&!title.startsWith('요구 '))return;
    const size=p.viewportSize()||v;
    if(record.mismatch&&status===2){
     status=1;got+=' · 요청 화면과 실제 표시 영역 불일치';tip='기기 경로와 실제 폭을 맞춘 뒤 다시 확인하세요.'
    }
    if(title==='검색 기본 정보'&&record.noindex)got+=' · 검색 제외 지시 확인';
    if(title==='표시 영역')got+=' · '+(mobile?'터치 에뮬레이션(PC 브라우저)':'PC')+(record.alternate?' · 별도 미디어 주소 단서':'');
    if(blockedStyle&&['표시 영역','검색 기본 정보'].includes(title))tip+=' 화면 크기와 문서 속성만 독립 측정했습니다.';
    if(blockedStyle&&(status===2||status===0)&&/^(가로 넘침|폭 변경|배치와 겹침|스크롤 후 가림|하위 화면|주요 제목|조작 대상|이전 화면 복귀)/.test(title)){
     status=1;got+=' · 외부 스타일 차단, 실제 배치 재확인 필요'
    }
    if(status===0&&((ignored||failed)&&/이미지|실행 오류|필수 문구/.test(title)||title==='표시 영역'&&!mobile)){
     status=1;got+=' · 차단 또는 환경 영향 확인 필요'
    }
    const route=['이전 화면 복귀','페이지 전환','하위 화면'].includes(title)?stats.route:undefined;
    data.items.push(classify({route,kind,title,want,got,status,tip,box,step,...(selectionReturn?{selectionReturn}:{}),path:new URL(p.url()).pathname,before:put(before),after:put(after),mid:put(mid),size:size.width===v.width?null:[size.width,size.height]}));
   }
   try{
    const res=await p.goto(u.href,{waitUntil:'domcontentloaded',timeout:20000});
    if(!res||!res.ok()||!res.headers()['content-type']?.includes('text/html'))throw Error('HTTP '+(res?.status()||'?')+' · HTML 문서 확인 불가');
    if(trial){
     if(new URL(p.url()).pathname!==new URL(data.views.find(view=>view.kind===kind).landing).pathname)throw Error('시작 화면 변경');
     if(Array.isArray(trial)){
      await wait(p);
      const capture=put(await picture(p).catch(()=>null));
      for(const item of trial){
       item.recheck=await require('./replay.cjs').replayStatic(p,item,v,stats,()=>!!blockedStyle,capture);
      }
      return
     }
     const rule=spec.rules.find(r=>r.id===trial.title);
     if(rule&&['title','text','h1'].includes(rule.type)){
      await wait(p);
      const [status,got]=evaluateRule(rule,await p.evaluate(inspect),[],ignored||failed);
      trial.recheck=require('./replay.cjs').compare(status,got);
      trial.recheck.shot=put(await picture(p).catch(()=>null));
     }else trial.recheck=await require('./replay.cjs').replay(p,trial,v,stats,()=>!!blockedStyle,put);
     return
    }
    await wait(p);
    await p.evaluate(()=>Promise.race([Promise.allSettled([...document.images].filter(e=>e.getBoundingClientRect().top<innerHeight).map(e=>e.decode())),new Promise(r=>setTimeout(r,2500))]));
    await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(e=>{
      const r=e.getBoundingClientRect();
      return r.bottom<=0||r.top>=innerHeight||!r.width||!r.height||e.readyState>=2||e.error||!e.autoplay
    }),null,{timeout:1800}).catch(()=>{});
    record.paint=await require('./paint.cjs').ready(p);
    const m=await require('./engine.cjs').measured(p);
    if(/just a moment|attention required|보안 확인|access denied|captcha challenge/i.test(m.title)){
     if(await p.locator('iframe[src*="challenge"],#challenge-form,#challenge-running').count()||/verify you are human|checking your browser|사람인지 확인/i.test(m.text)){restrict('접근 제한 화면');return}
     throw Error('문서 제목 확인 필요 · 차단 여부 미확인')
    }
    record.mismatch=m.width!==v.width||m.height!==v.height;
    record.noindex=m.noindex||/\bnoindex\b/i.test(res.headers()['x-robots-tag']||'');
    record.alternate=m.alternate||new URL(m.url).hostname.startsWith('m.');
    if(!m.text||/just a moment|attention required|보안 확인|access denied/i.test(m.title))throw Error('본문을 읽지 못했거나 접근 제한 화면입니다.');
    const fontsPending=await p.evaluate(()=>document.fonts.status==='loading');
    const snap=await picture(p);
    const endPaint=await p.evaluate(require('./paint.cjs').state);
    record.pendingAtStart=record.paint;
    record.paint=endPaint.notes;
    if(fontsPending&&await p.evaluate(()=>document.fonts.status==='loading'))record.paint.push('글꼴 로딩 미완료');
    if(record.pendingAtStart.includes('첫 화면 배치 미안정'))record.paint.push('첫 화면 배치 미안정');
    Object.assign(record,{actual:[m.width,m.height],title:m.title,links:m.links,landing:m.url});

    const {assets,mediaRow}=require('./evidence.cjs');
    const media=await p.evaluate(assets).catch(()=>null);
    const row=media?mediaRow(media,network):['첫 화면 배경·영상','리소스 확인','측정 실패',1,'페이지 상태를 확인하세요.'];
    for(const c of checks(m,v,spec.phrase)){
     if(c[0]==='첫 화면 이미지'&&!m.images&&row?.[3]===2&&media.refs.some(r=>r.type==='배경')&&!blockedStyle){
      c[1]='img 없음 · 대체 CSS 배경 응답 확인';c[2]='img 0개 · '+row[2];c[3]=2;
      c[4]='배경 이미지 전송 확인만 해당합니다. 디코딩과 실제 노출은 별도 검토하세요.'
     }
     emit(c,null,snap)
    }
    if(row)emit(row,null,snap);
    if(blockedStyle)emit(['렌더링 제한','스타일시트 로딩','외부 스타일 요청 '+blockedStyle+'건 차단 · 실제 화면과 다를 수 있음',1,'레이아웃과 동작은 정상 브라우저에서 별도로 대조하세요.'],null,snap);
    if(Object.keys(assetsByType).length||Object.keys(blockedTypes).length){
     const counts=o=>Object.entries(o).map(([type,count])=>type+' '+count).join(', ')||'없음';
     emit(['외부 리소스','허용된 정적 파일만 조회','수신 '+counts(assetsByType)+' · 제한 '+counts(blockedTypes),3,'요청 건수이며 파일 고유 개수와 다릅니다. 인증·추적·외부 문서와 미허용 형식은 차단합니다.'],null,snap)
    }
    phase='시각·기획 검사';progress(kind,phase);
    if(!blockedStyle)await require('./visual.cjs').scan(p,emit,picture,snap).catch(()=>emit(['시각 검사','기하 측정','측정 실패',1,'수동 확인'],null,snap));
    const rules=spec.rules.filter(r=>!r.kind||r.kind===device(v));
    for(const r of [...(spec.link?[spec]:[]),...rules.filter(x=>x.type==='journey')]){
     await journey(p,m,r,mobile,(row,...a)=>{
      if(r.id){row[0]=r.id+' · '+row[0];row[1]=r.line+' / '+row[1]}
      emit(row,...a);
     });
     await p.goto(u.href,{waitUntil:'domcontentloaded',timeout:15000});
     await wait(p);
    }
    phase='자동 동선';progress(kind,phase);
    await explore(p,mobile,emit,snap,{...spec,selectionIntent:input.selectionIntent},stats).catch(()=>{
     if(!stopped){record.interrupted='자동 탐색 미완료';emit(['자동 탐색','동선 확인','화면 변경 또는 시간 초과',1,'기본 항목만으로 판정하지 마세요.'],null,null)}
    });
    if(stopped)return;
    if(!record.interrupted)phase='기획 대조·최종 집계';
    const list=data.items.filter(x=>x.kind===kind);
    for(const r of rules.filter(r=>r.type!=='journey')){
     const [status,got,ref]=evaluateRule(r,m,list,ignored||failed);
     emit([r.id,r.line,got,status,ref?.tip||'문장과 표시 문구를 대조하세요. 미지원 요구는 수동 확인합니다.'],ref?data.shots[ref.before]:null,ref?data.shots[ref.after]:snap,ref?.step||'기획서 대조');
    }
    emit(['실행 오류·응답','관찰 중 JS 예외 및 HTTP 400 이상 없음','JS 예외 '+stats.errors+'건 · HTTP 오류 '+(stats.http.join(', ')||'없음'),stats.errors||stats.http.length?0:ignored||failed?1:2,'외부 요청 차단에 따른 예외를 구분하세요. 방문한 경로만 확인합니다.'],null,null,'탐색 종료');
   }catch(e){
    if(stopped)return;
    if(trial){trial.recheck={verdict:'재검증 불가',evidence:'독립 접속 실패'};return}
    const reason=e.message.startsWith('HTTP ')||e.message.startsWith('본문')?e.message:'접속·렌더링 실패. 최종 HTTPS 주소와 동일 출처 여부를 확인하세요.';
    const loaded=!!record.actual;
    record.interrupted=loaded?'검사 중단':reason;
    emit([loaded?'검사 중단':'페이지 접속','공개 HTML 열기',loaded?'엔진 중단 · '+e.name:reason,!loaded&&/^HTTP (404|410|5\d\d)/.test(reason)?0:1,'로그인·타 도메인 이동·접근 제한은 우회하지 않습니다.'],null,null);
   }finally{
    clearTimeout(deadline);
    if(stopped){
     if(trial){
      for(const row of Array.isArray(trial)?trial:[trial])row.recheck={verdict:'재검증 불가',evidence:stopped}
     }else{
      record.protectedStop=true;
      record.interrupted=stopped;
      emit(['검사 중단','전체 동선 확인','엔진 보호 중단 · '+stopped,1,'검사하지 못한 동선을 직접 확인하세요. 홈페이지 장애 판정이 아닙니다.'],null,null);
     }
    }
    if(!trial&&record.interrupted){
     record.partial={phase,recorded:data.items.filter(x=>x.kind===kind&&x.title!=='검사 중단').length};
    }
    if(!trial)for(const r of spec.rules.filter(r=>!r.kind||r.kind===device(v))){
     if(!data.items.some(x=>x.kind===kind&&(x.title===r.id||x.title.startsWith(r.id+' ·'))))emit([r.id,r.line,'접속 또는 검사 중단으로 미실행',1,'사이트와 환경을 확인한 후 재검사하세요.'],null,null)
    }
    record.assets=assetsByType;record.restricted=blockedTypes;record.blocked=ignored;record.failed=failed;
    active.delete(stop);if(!stopped)await ctx.close();
   }
  }
  try{
   data.schedule=await schedule(views,v=>checkViewport(v));
  }catch(error){
   // A lost browser can reject newContext/newPage before checkViewport's
   // per-page handler exists. Retain prior evidence, never infer a pass.
   if(browser.isConnected())throw error;
   data.schedule='중단';
   data.interruption={stage:'viewport',reason:'브라우저 연결 종료',error:error.name};
   for(const v of views){
    const kind=key(v);
    if(data.views.some(view=>view.kind===kind))continue;
    data.views.push({kind,...v,actual:null,links:[],interrupted:'브라우저 연결 종료 · 미검사',
     partial:{phase:'화면 준비',recorded:0},protectedStop:true,blocked:null});
    data.items.push(classify({kind,title:'검사 중단',want:'검사 화면 준비',
     got:'브라우저 연결 종료로 엔진 검사 미실행',status:1,tip:'브라우저를 확인하고 다시 검사하세요.',
     step:'화면 준비',path:u.pathname,before:null,after:null,mid:null,size:null}));
   }
  }
  const {classifyReplay,prompt}=require('./replay.cjs');
  const started=performance.now();
  const pending=data.items.filter(x=>x.status===0&&!x.selectionReturn);
  // Two isolated contexts at most; avoid simultaneous navigation on low-memory hosts.
  await schedule(views,async viewport=>{
  const queue=pending.filter(x=>x.kind===key(viewport));
   if(data.interruption||data.views.find(view=>view.width===viewport.width)?.protectedStop){
   for(const row of queue){
    row.initial=0;
    row.recheck={verdict:'재검증 불가',evidence:data.interruption?.reason||'엔진 보호 중단'};classifyReplay(row)
   }
   return
  }
  const passive=queue.filter(x=>['주요 제목','문서 제목','검색 기본 정보','표시 영역','가로 넘침'].includes(x.title));
  if(passive.length>1){
   await checkViewport(viewport,passive).catch(()=>{});
   for(const x of passive)if(x.recheck){x.initial=0;classifyReplay(x)}
  }
  for(const x of queue.filter(x=>!x.recheck)){
   x.initial=0;
   const v=views.find(v=>key(v)===x.kind);
   if(/^(주요 제목|문서 제목|표시 영역|가로 넘침|검색 기본 정보|첫 화면 이미지|폭 변경 |이전 화면 복귀|페이지 전환|하위 화면|요구 \d+$)/.test(x.title)){
    try{await checkViewport(v,x)}catch{x.recheck={verdict:'재검증 불가',evidence:'격리 환경 시작 실패'}}
   }else x.recheck={verdict:'재검증 불가',evidence:'자동 재현 범위 밖'};
   classifyReplay(x)
  }
  });
  data.replayMs=pending.length?Math.round(performance.now()-started):0;
  if(browser.isConnected())await require('./frame-proof.cjs').verifyFrames(browser,data);
  for(const x of data.items)if(x.status<=1)x.request=prompt(x,data.url,data.views.find(v=>v.kind===x.kind));
  data.views.sort((a,b)=>b.width-a.width);
  data.items.sort((a,b)=>Number(a.kind==='모바일')-Number(b.kind==='모바일'));
  return data;
 }finally{await browser.close()}
}
module.exports={audit,schedule};
