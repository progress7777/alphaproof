'use strict';
function read(){
 const candidates=[...document.querySelectorAll('.fp-section,[data-anchor],main section,section')];
 const node=document.elementFromPoint(innerWidth/2,innerHeight/2);
 const current=node?.closest('.fp-section,[data-anchor],section');
 const index=candidates.indexOf(current);
 return {y:Math.round(scrollY),id:index,full:!!current&&current.offsetHeight>=innerHeight*.88&&current.offsetHeight<=innerHeight*1.12,fp:!!current?.matches('.fp-section'),top:current?Math.round(current.getBoundingClientRect().top):null}
}
async function gesture(p,mobile,d){
 if(!mobile){await p.mouse.move(p.viewportSize().width/2,p.viewportSize().height/2);await p.mouse.wheel(0,d*390);return}
 const c=await p.context().newCDPSession(p);
 try{
  const {width,height}=p.viewportSize();
  for(let i=0;i<=12;i++){
   await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:width/2,y:height*(.5+d*(.2-i/30))}]});
   await p.waitForTimeout(22)
  }
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }finally{await c.detach()}
}
module.exports=async(p,mobile,say,shot,reset)=>{
 const start=await p.evaluate(read),before=await shot();
 await gesture(p,mobile,1);
 await p.waitForTimeout(210);
 const mid=await shot();
 await p.waitForTimeout(850);
 const end=await p.evaluate(read),after=await shot();
 const changed=start.id>=0&&end.id>=0&&start.id!==end.id;
 const full=changed&&start.full&&end.full&&(start.fp||Math.abs(end.top)<=3&&Math.abs(start.top)<=3);
 let back;
 if(full||start.fp&&changed){
  await p.waitForTimeout(300);
  await gesture(p,mobile,-1);await p.waitForTimeout(1200);back=await p.evaluate(read)
 }
 say('스크롤 방식','실제 입력 후 화면 중앙 섹션과 문서 위치 비교',
  (full?'전체 화면 전환':end.y!==start.y?'문서 스크롤':changed?'내부 전환 후보':'움직임 미확인')+
  ' · Y '+start.y+' → '+end.y+' · 섹션 '+start.id+' → '+end.id+(back?' → '+back.id:''),
  full||end.y!==start.y?3:1,'섹션 번호 -1은 표본 없음. 구간 이동과 문서 스크롤을 구분합니다.',before,after,mobile?'세로 스와이프':'휠 아래',mid);
 if(back)say('전체 화면 복귀','역방향 입력 후 같은 섹션',start.id+' → '+end.id+' → '+back.id,back.id===start.id&&Math.abs(back.top-start.top)<10?2:1,'역방향 전환 종료를 확인하세요.',after,await shot(),'반대 방향');
 await reset()
};
