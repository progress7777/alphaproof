#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),{preview}=require('./preview.cjs');
const help='Usage: node cli.cjs --demo | --preview <trusted-static-folder> [entry.html] [--six]\nWrites a new results/run-* folder. Live URLs are not supported.';
async function cli(args){
 if(!args.length||args[0]==='--help'){console.log(help);return}
 const six=args.at(-1)==='--six';
 if(six)args=args.slice(0,-1);
 const demo=args[0]==='--demo'&&args.length===1;
 if(!demo&&!(args[0]==='--preview'&&args.length>=2&&args.length<=3))throw Error(help);
 const spec=preview(demo?path.join(__dirname,'examples','demo'):args[1],args[2]);
 const started=performance.now(),data=await require('./run.cjs').audit({preview:spec,six,progress:o=>console.log(o.kind+' · '+o.phase)});
 const output={version:'0.1.0',mode:'offline-preview',seconds:(performance.now()-started)/1000,...data};
 fs.mkdirSync('results',{recursive:true});
 if(fs.lstatSync('results').isSymbolicLink()||path.resolve('results')!==fs.realpathSync('results'))throw Error('Results directory must not redirect to another location');
 const dir=fs.mkdtempSync(path.join('results','run-'));
 fs.writeFileSync(path.join(dir,'audit.json'),JSON.stringify(output,null,2),{encoding:'utf8',flag:'wx',mode:0o600});
 fs.writeFileSync(path.join(dir,'report.html'),require('./report.cjs').html(output),{encoding:'utf8',flag:'wx',mode:0o600});
 console.log('Open '+path.join(dir,'report.html'));
 if(data.interruption||data.views.length!==(six?6:2)||data.views.some(v=>v.interrupted||v.mismatch||!v.actual))process.exitCode=2;
}
cli(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
