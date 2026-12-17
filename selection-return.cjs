'use strict';
const key=s=>s?.marker&&s?.content&&s?.consistent!==false?JSON.stringify([s.marker,s.content]):null;
const samePage=(a,b)=>!!a?.url&&a.url===b?.url&&a.width===b?.width&&a.height===b?.height;
function approved(rules,scope){
 const matches=Array.isArray(rules)?rules.filter(r=>r&&r.approved===true&&typeof r.reference==='string'&&r.reference.trim()&&
   ['preserve','reset'].includes(r.expect)&&['method','kind','from','detail','marker','content'].every(k=>!!scope[k]&&scope[k]===r[k])&&
   (r.expect!=='reset'||!!r.resetTo?.marker&&!!r.resetTo?.content)):[];
 return matches.length===1?matches[0]:null
}
function assess({method,kind,start,early,samples,detail,reached,rules}){
 const a=key(start),b=samples.at(-2),end=samples.at(-1),z=key(end);
 const scope={method,kind,from:start?.url,detail,marker:start?.marker,content:start?.content};
 const rule=approved(rules,scope);
 const base={method,kind,start,early,samples,detail,reached,intent:rule?{expect:rule.expect,reference:rule.reference}:null,end};
 if(!reached||!a||!z||!samePage(start,b)||!samePage(start,end)||key(b)!==z||Math.abs(b.y-end.y)>15)
  return {...base,observation:'미확인',result:'미확인',status:1,reason:!reached?'상세 도착 근거 부족':!a||!z?'선택 표식 또는 표시 콘텐츠 근거 부족':'복귀 화면 또는 상태 미안정'};
 if(z!==a&&(start.marker===end.marker||start.content===end.content))return {...base,observation:'미확인',result:'미확인',status:1,reason:'선택 표식과 실제 표시 변화가 일치하지 않음'};
 const e=key(early);
 const observation=z===a?(samePage(start,early)&&e&&e!==a?'지연 복원':'선택 유지'):'초기화';
 const position=Math.abs(end.y-start.y)<=80;
 const ok=rule?.expect==='reset'?z===key(rule.resetTo):rule?.expect==='preserve'?z===a:null;
 const result=ok===false?'결함':ok===true?'정상':observation==='초기화'?'기획 의도 미확인':'선택 일치 관찰 · 기획 의도 미확인';
 return {...base,observation,result,status:ok===false?0:(ok===true||z===a)&&position?2:1,position,
  reason:!position?'스크롤 위치 차이 별도 확인':rule?'승인 근거와 대조':'승인된 기획 근거 없음'};
}
module.exports={assess};
