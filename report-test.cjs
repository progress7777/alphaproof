'use strict';
const assert=require('node:assert/strict'),{html}=require('./report.cjs');
const a={version:'0.1.1',seconds:1,views:[{kind:'PC',width:1366,height:768,actual:[1366,768]}],shots:['data:image/jpeg;base64,AA==','https://example.invalid/image.jpg'],items:[
{kind:'PC',title:'<script>alert(1)</script>',got:'selection reset',status:1,selectionReturn:{observation:'초기화'},before:0,after:1},
{kind:'PC',title:'other unknown',status:1},
{kind:'PC',title:'issue',status:0},{kind:'PC',title:'checked',status:2},{kind:'PC',title:'observed',status:3}]};
for(const code of ['ko','en']){
 const r=html(a,code);
 assert(r.includes('lang="'+code+'"'));
 assert(r.includes(code==='ko'?'주요 확인: 선택 초기화':'Priority review: observed selection resets'));
 assert.equal((r.match(/<p>selection reset<\/p>/g)||[]).length,1);
 assert(r.includes('&lt;script&gt;alert(1)&lt;/script&gt;')&&!r.includes('<script>alert'));
 assert(!r.includes('https://example.invalid/image.jpg')&&r.includes('data:image/jpeg;base64,AA=='));
 assert(r.includes('default-src \'none\''));
}
console.log('Bilingual report, priority separation, escaping and local-only image checks OK');
