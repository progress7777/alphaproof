'use strict';
const fs=require('node:fs'),path=require('node:path');
const origin='https://preview.alphaproof.test';
const types=new Map(Object.entries({
 html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',
 jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',avif:'image/avif',
 gif:'image/gif',svg:'image/svg+xml',ico:'image/x-icon',woff:'font/woff',woff2:'font/woff2',
 ttf:'font/ttf',otf:'font/otf',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg'
}));
function preview(folder,entry='index.html'){
 if(!folder||/^(?:[\\/]{2}|[a-z]+:\/\/)/i.test(folder))throw Error('Use a local static output folder');
 const root=fs.realpathSync(folder);
 if(root===path.parse(root).root||fs.lstatSync(folder).isSymbolicLink()||!fs.statSync(root).isDirectory())
  throw Error('Expected a dedicated static folder');
 function lookup(url){
  if(url.origin!==origin||url.username||url.password)return;
  const parts=decodeURIComponent(url.pathname).split('/').filter(Boolean);
  if(url.pathname.endsWith('/'))parts.push('index.html');
  let file=root;
  for(const part of parts){
   if(/^[.]|[\\:\x00-\x1f]|[. ]$|^(node_modules|result-.*|con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part))return;
   file=path.join(file,part);
   if(fs.lstatSync(file).isSymbolicLink())return;
  }
  const type=types.get(path.extname(file).slice(1).toLowerCase());
  if(!type||!fs.realpathSync(file).startsWith(root+path.sep))return;
  const stat=fs.statSync(file);
  if(!stat.isFile()||stat.nlink!==1||stat.size>32*1024*1024)return;
  return {file,type};
 }
 if(!entry||/[?#:\\\x00-\x1f%]/.test(entry)||entry.split('/').some(s=>!s||s.startsWith('.')))
  throw Error('Use a relative HTML file inside the selected folder');
 const url=new URL(entry==='index.html'?'/':entry,origin);
 if(lookup(url)?.type!=='text/html')throw Error('Static HTML required');
 return {origin,lookup,url:url.href};
}
module.exports={preview,origin};
