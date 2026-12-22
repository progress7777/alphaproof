#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),{preview}=require('./preview.cjs');
const help='Usage: node cli.cjs --demo | --preview <trusted-static-folder> [entry.html] [--six] [--ko] [--open]\nWrites a new results/run-* folder. Live URLs are not supported.';
async function cli(args){
 if(!args.length||args[0]==='--help'){console.log(help);return}
 const flags=new Set(args.filter(x=>['--six','--ko','--open'].includes(x)));
 args=args.filter(x=>!flags.has(x));
 const six=flags.has('--six');
 const demo=args[0]==='--demo'&&args.length===1;
 if(!demo&&!(args[0]==='--preview'&&args.length>=2&&args.length<=3))throw Error(help);
 const spec=preview(demo?path.join(__dirname,'examples','demo'):args[1],args[2]);
 const en={PC:'Desktop','모바일':'Mobile','독립 재검사':'Independent retry','문서 준비':'Preparing document','시각·기획 검사':'Visual and plan checks','자동 동선':'Navigation checks'};
 const label=x=>flags.has('--ko')?x:(en[x]||x);
 const started=performance.now(),data=await require('./run.cjs').audit({preview:spec,six,progress:o=>console.log(label(o.kind)+' · '+label(o.phase))});
 const output={version:require('./package.json').version,mode:'offline-preview',seconds:(performance.now()-started)/1000,...data};
 fs.mkdirSync('results',{recursive:true});
 if(fs.lstatSync('results').isSymbolicLink()||path.resolve('results')!==fs.realpathSync('results'))throw Error('Results directory must not redirect to another location');
 const dir=fs.mkdtempSync(path.join('results','run-'));
 fs.writeFileSync(path.join(dir,'audit.json'),JSON.stringify(output,null,2),{encoding:'utf8',flag:'wx',mode:0o600});
 fs.writeFileSync(path.join(dir,'report.html'),require('./report.cjs').html(output,flags.has('--ko')?'ko':'en'),{encoding:'utf8',flag:'wx',mode:0o600});
 console.log('Open / 보고서: '+path.join(dir,'report.html'));
 if(flags.has('--open')&&process.platform==='win32'){
  require('node:child_process').spawn('explorer.exe',[path.resolve(dir,'report.html')],{windowsHide:true,stdio:'ignore',detached:true}).on('error',()=>console.error('Open report.html manually / 보고서를 직접 열어 주세요.')).unref()
 }
 if(data.interruption||data.views.length!==(six?6:2)||data.views.some(v=>v.interrupted||v.mismatch||!v.actual))process.exitCode=2;
}
cli(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
