'use strict';
// Decode captures only in a separate offline page, never in the audited document.
async function check(p,src){
 if(!src)return '캡처 없음';
 return p.evaluate(async url=>{
  const img=new Image();img.src=url;await img.decode();
  const c=document.createElement('canvas');c.width=144;c.height=100;
  const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
  const pixels=g.getImageData(0,0,c.width,c.height).data;
  for(let i=4;i<pixels.length;i+=4)
   if(Math.max(...[0,1,2].map(j=>Math.abs(pixels[i+j]-pixels[j])))>12)return '';
  return '첫 화면 단색 캡처'
 },src).catch(()=>'캡처 판독 실패')
}
async function verifyFrames(browser,data){
 const page=await browser.newPage({offline:true,serviceWorkers:'block'}).catch(()=>null);
 const changed=[];
 try{
  for(const v of data.views){
   const rows=data.items.filter(x=>x.kind===v.kind),shot=rows.find(x=>x.title==='표시 영역')?.after;
   if(!v.actual)continue;
   const reason=[page?await check(page,data.shots[shot]):'캡처 판독 실패',...(v.paint||[])].filter(Boolean).join(' · ');
   if(!reason)continue;
   v.frameWarning=reason;
   for(const x of rows){
    if(reason==='주요 배경 영상 미준비'&&['메뉴 대체 닫기','메뉴 노출','메뉴 복귀','키보드 포커스'].includes(x.title))continue;
    if(x.route&&x.title==='페이지 전환'&&x.status===0&&x.recheck?.verdict==='재현'&&/HTTP (404|410|5\d\d)/.test(x.got))continue;
    if(![0,2].includes(x.status)||['문서 제목','검색 기본 정보','표시 영역','실행 오류·응답'].includes(x.title))continue;
    changed.push({kind:v.kind,title:x.title,from:x.status,reason});
    x.frameOriginal=x.status;x.status=1;x.severity='';x.source='환경';
    x.got+=' · '+reason+' · 실제 노출 미확인';
    x.tip='일반 브라우저에서 로딩과 가림을 비교하세요. 저장한 캡처만으로 사이트 오류나 정상으로 확정할 수 없습니다.';
    if(x.recheck)x.recheck={...x.recheck,verdict:'재검증 불가',evidence:'첫 화면 시각 근거 부족 · '+x.recheck.evidence}
   }
  }
 }finally{await page?.close().catch(()=>{})}
 return changed
}
module.exports={check,verifyFrames};
