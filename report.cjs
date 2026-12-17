'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels=['Issue candidate','Unknown','Checked','Observed'];
function html(a){
 const count=labels.map((_,i)=>a.items.filter(x=>x.status===i).length);
 const important=a.items.filter(x=>x.status===1&&x.selectionReturn?.observation==='초기화'&&!a.views.find(v=>v.kind===x.kind)?.frameWarning);
 const cards=(rows,showEvidence)=>rows.map(x=>{
  const image=a.shots[x.after];
  return '<article><small>'+esc(x.kind)+' · '+esc(labels[x.status])+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.got)+'</p><p class="muted">'+esc(x.tip)+'</p>'+
  (showEvidence&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image)?'<details><summary>View captured evidence</summary><img alt="Capture for this audit item" src="'+image+'"></details>':'')+'</article>';
 }).join('');
 const viewport=a.views.map(v=>'<li>'+esc(v.kind)+' · requested '+esc([v.width,v.height].join(' × '))+' → observed '+esc(v.actual?.join(' × ')||'unconfirmed')+(v.frameWarning?' · '+esc(v.frameWarning):'')+(v.interrupted?' · '+esc(v.interrupted):'')+'</li>').join('');
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:"><title>AlphaProof — Local audit report</title>'+
 '<style>*{box-sizing:border-box}body{margin:0;background:#f5f2eb;color:#252b25;font:16px/1.5 system-ui,sans-serif}main{width:min(1100px,100% - 32px);margin:48px auto}h1{font:500 clamp(34px,6vw,68px)/1.05 Georgia,serif;letter-spacing:-.03em;margin:.35em 0}small,.muted{color:#525f55}.pills{display:flex;flex-wrap:wrap;gap:10px;margin:25px 0}.pills span{padding:8px 12px;background:#e2e8dd;border-radius:4px;font-weight:650}h2{margin-top:30px}article{border-top:1px solid #b5beb3;padding:14px 0;overflow-wrap:anywhere}article h3,article p{margin:.3em 0}details{padding:.4em 0}img{max-width:100%;height:auto;border:1px solid #ccd2c8}</style><main>'+
 '<small>ALPHAPROOF / 0.1.0 · LOCAL STATIC PREVIEW</small><h1>Website audit report</h1><p>Sampled checks only. Unknown does not mean passed. Device sizes are emulated CSS pixels. No live website was tested.</p>'+
 '<div class="pills">'+labels.map((s,i)=>'<span>'+esc(s)+' '+count[i]+'</span>').join('')+'</div><h2>Viewport coverage</h2><ul>'+viewport+'</ul>'+
 (important.length?'<h2>Priority review: observed selection resets</h2><p>A reset can be intentional. Verify the approved requirement before calling it a defect.</p>'+cards(important,true):'')+
 '<h2>Issue candidates and unknowns</h2>'+cards(a.items.filter(x=>x.status<2&&!important.includes(x)),true)+
 '<details><summary>Checked and observed items</summary>'+cards(a.items.filter(x=>x.status>=2),false)+'</details></main></html>';
}
module.exports={html};
