'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),readline=require('node:readline');
const root=__dirname,marker=path.join(root,'node_modules','.alphaproof-ready'),pkg=require('./package.json');
const localEnv={...process.env,PLAYWRIGHT_BROWSERS_PATH:'0'};
const readyVersion=pkg.dependencies.playwright;
function ready(){
 try{return fs.readFileSync(marker,'utf8')===readyVersion&&JSON.parse(fs.readFileSync(path.join(root,'node_modules','playwright','package.json'),'utf8')).version===readyVersion&&fs.existsSync(path.join(root,'node_modules','playwright','cli.js'))}catch{return false}
}
function execute(program,args,env=localEnv){
 const r=spawnSync(program,args,{cwd:root,env,stdio:['ignore','inherit','inherit'],windowsHide:true});
 if(r.error)throw r.error;
 return r.status??1;
}
function setup(){
 // Fixed npm command; never insert a user's folder or input into a shell.
 const shell=process.env.ComSpec||'cmd.exe';
 if(execute(shell,['/d','/s','/c','npm ci --ignore-scripts --no-audit --no-fund']))throw Error('npm ci failed / 패키지 설치 실패');
 if(execute(process.execPath,[path.join(root,'node_modules','playwright','cli.js'),'install','chromium','--only-shell']))throw Error('Chromium setup failed / 브라우저 설치 실패');
 fs.writeFileSync(marker,readyVersion,{encoding:'utf8'});
}
async function main(){
 if(process.platform!=='win32')throw Error('Windows launcher only. See README for CLI / Windows용 실행 파일입니다.');
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Node.js 22+ required / Node.js 22 이상 필요');
 const rl=readline.createInterface({input:process.stdin,output:process.stdout});
 const lines=rl[Symbol.asyncIterator]();
 const ask=async question=>{console.log(question);const x=await lines.next();return x.done?'':x.value.trim()};
 try{
  const lang=await ask('AlphaProof '+pkg.version+' | 1 한국어 · 2 English · 0 Exit');
  if(lang==='0'||!lang)return;
  if(!['1','2'].includes(lang))throw Error('Choose 1, 2 or 0 / 1, 2 또는 0을 입력하세요');
  const ko=lang==='1';
  const action=await ask(ko?'1 예제로 시작 (추천)\n2 내 정적 사이트 폴더 검사\n3 설치 복구\n0 종료':'1 Run the demo (recommended)\n2 Audit a local static folder\n3 Repair setup\n0 Exit');
  if(!action||action==='0')return;
  if(!['1','2','3'].includes(action))throw Error('Choose 1, 2, 3 or 0 / 목록에서 선택하세요');
  let args=action==='1'?['--demo']:[];
  if(action==='2'){
   const r=await ask(ko?'정적 파일 폴더의 전체 경로를 붙여 넣으세요. (index.html 필요)':'Paste the full path of the static folder (index.html required)');
   const folder=r.replace(/^"(.*)"$/,'$1');
   if(!folder)throw Error('No folder selected / 폴더 미선택');
   // Validate before setup/download. The audit validates again at execution.
   require('./preview.cjs').preview(folder);
   args=['--preview',path.resolve(folder)];
  }
  if(action==='3'||!ready()){
   const yes=await ask(ko?'필요한 Playwright 패키지와 검사용 Chromium을 이 폴더에 설치합니다. 인터넷이 필요합니다. 계속할까요? (Y/N)':'Install Playwright and Chromium into this folder? Internet access is needed. (Y/N)');
   if(yes.toLowerCase()!=='y'){console.log('Setup cancelled / 설치 취소');return}
   setup();
   console.log(ko?'설치 완료':'Setup complete');
   if(action==='3')return;
  }
  if(ko)args.push('--ko');
  if(process.env.AP_NONINTERACTIVE!=='1')args.push('--open');
  const code=execute(process.execPath,[path.join(root,'cli.cjs'),...args]);
  if(code===2)console.log(ko?'부분 검사입니다. 보고서의 미확인 사항을 확인하세요.':'Partial audit. Review unconfirmed items in report.html.');
  else if(code!==0)console.error(ko?'오류 해결은 README.ko.md를 확인하고 설치 문제면 다음 실행에서 3번을 선택하세요.':'See README.md for troubleshooting; choose 3 for setup repair.');
  process.exitCode=code;
 }finally{rl.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
