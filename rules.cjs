'use strict';
function plan(raw=''){
 const lines=String(raw).split(/\n/).map(s=>s.trim().replace(/^[-•]\s*/,'').replace(/\s+/g,' ')).filter(Boolean);
 if(lines.length>12||lines.some(x=>x.length>200))throw Error('기획 조건은 12줄 이내, 한 줄은 200자 이내로 입력하세요.');
 let journeys=0;
 return lines.map((line,i)=>{
  const device=/^(PC|모바일)\s*[:：]\s*/i.exec(line);
  const rule={id:'요구 '+(i+1),line,kind:device?.[1].toUpperCase(),type:'unknown'};
  const t=line.slice(device?.[0].length||0).replace(/[.。]$/,'').replace(/[“”‘’']/g,'"');
  const a=t.match(/^"([^"]{1,70})"(?:을|를)?\s*(?:누르면|클릭하면|탭하면|→)\s*"([^"]{1,100})"(?:이|가)?\s*(?:보인다|표시된다|나온다|보여야 한다|표시되어야 한다|표시|노출)?$/);
  if(a&&++journeys<=3)return {...rule,type:'journey',link:a[1],expect:a[2]};
  const f=t.match(/^(본문|문서 제목|페이지 제목|주요 제목|H1)(?:에는|에|은|는|:)?\s*"([^"]{1,120})"(?:이|가|을|를)?\s*(?:포함|포함한다|있어야 한다|있다|표시|표시된다|보인다|보여야 한다|포함해야 한다|없어야 한다|없음|금지)$/i);
  if(f)return {...rule,type:f[1]==='본문'?'text':/주요|H1/i.test(f[1])?'h1':'title',phrase:f[2],negative:/없어야 한다|없음|금지/.test(t.slice(t.lastIndexOf('"')+1))};
  const preset=[[/^가로 (?:스크롤|넘침)(?:이|은)?\s*(?:없음|금지|없어야 한다)$/,'가로 넘침'],[/^첫 화면 이미지(?:가|는)?\s*(?:모두 )?(?:로드|로딩|표시|로드되어야 한다)$/,'첫 화면 이미지'],[/^메뉴(?:를)? 열고 닫으면 (?:원래 상태로 )?복귀(?:한다)?$/,'메뉴 복귀'],[/^뒤로 가기(?:로| 시)? (?:원래 )?위치 복원$/,'이전 화면 복귀'],[/^(?:마우스 )?드래그 시 대상 변화$/,'드래그'],[/^스와이프 시 대상 변화$/,'스와이프']];
  const m=preset.find(([re])=>re.test(t));
  return m?{...rule,type:'existing',target:m[1]}:rule;
 });
}
function evaluateRule(rule,m,items,limited){
 if(rule.type==='existing'){
  const matches=items.filter(item=>item.title===rule.target||rule.target==='첫 화면 이미지'&&item.title==='첫 화면 배경·영상'||rule.target==='이전 화면 복귀'&&/선택 복귀/.test(item.title));
  const x=matches.find(r=>r.status===0)||matches.find(r=>r.status!==2)||matches[0];
  const missed=rule.target==='이전 화면 복귀'&&items.filter(r=>r.title==='페이지 전환').length>matches.length;
  if(!x)return [1,'대상 동선 미실행'];
  const status=x.status===0?0:missed||x.status!==2?1:2;
  return [status,x.title+' '+matches.length+'건'+(missed?' · 일부 경로 복귀 미실행':'')+' · '+x.got,x];
 }
 if(!rule.phrase)return [1,'지원하지 않는 문장 또는 링크 동선 3개 초과'];
 const str=rule.type==='h1'?m.h1.join(' '):m[rule.type];
 const present=str.includes(rule.phrase);
 return [limited&&!present?1:present!==!!rule.negative?2:0,({h1:'H1',title:'문서 제목',text:'본문'})[rule.type]+'에서 '+(present?'발견':'미발견')];
}
function grade(x){
 const {title:t,got:g}=x;
 if(x.status===1){
  if(/중단|대기 시간|실패|미수집|조작 불가|확인 불가|확인하지 못|미실행|미지원|지원하지/.test(g))return;
  if(['탐색 범위','로딩·용량','중간·하단 등장 효과','자동 슬라이드 후보','호버 중 재생','호버 정지 비교','배경 영상','스크롤 등장·고정','섹션 전환','슬라이드 버튼','탭·필터','메뉴','팝업·아코디언'].includes(t))x.status=3;
  if(t==='스크롤 후 가림'&&g==='0건')x.status=2;
 }
}
function classify(x){
 grade(x);
 x.source=x.status===0?'사이트':x.status===1?'근거 부족':x.status===3?'관찰':'검증';
 if(x.status===1){
  if(/미지원|지원하지/.test(x.got))x.source='지원 범위';
  else if(/중단|조작 불가|시간 초과|측정 실패|엔진/.test(x.got))x.source='엔진';
  else if(/접속|제한|차단|오류·응답/.test(x.title+x.got))x.source='환경';
 }
 x.severity=x.status!==0?'':/접속|전환|경로|링크|실행 오류/.test(x.title)?'높음':/제목|검색/.test(x.title)?'낮음':'보통';
 return x
}
module.exports={plan,evaluateRule,classify};
