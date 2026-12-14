import {fileURLToPath} from 'node:url';import {dirname} from 'node:path';const HERE=dirname(fileURLToPath(import.meta.url));
import {spawn} from 'node:child_process';import fs from 'node:fs';
const [ids,secs,outdir]=[process.argv[2].split(','),process.argv[3],process.argv[4]];
const ch=spawn((process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'google-chrome')),['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+(process.env.PORT||9334)+'','--user-data-dir=/tmp/chprof3_'+(process.env.PORT||9334)+'','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let list;for(let i=0;i<40;i++){try{list=await (await fetch('http://127.0.0.1:'+(process.env.PORT||9334)+'/json/list')).json();if(list.length)break}catch(e){}await sleep(250)}
const pg=list.find(t=>t.type==='page');const ws=new WebSocket(pg.webSocketDebuggerUrl);let n=0;const pend={};
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}if(d.method==='Runtime.exceptionThrown')console.log('EXC',JSON.stringify(d.params.exceptionDetails).slice(0,300))};
await new Promise(r=>ws.onopen=r);
const send=(method,params={})=>new Promise(r=>{const i=++n;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
await send('Runtime.enable');await send('Page.enable');
for(const id of ids){
  await send('Page.navigate',{url:`file://${HERE}/out/t3.html?secs=${secs}&id=${id.split(":")[0]}&next=${id.split(":")[1]||0}&off=${id.split(":")[2]||""}&noagc=${process.env.NOAGC||0}`});await sleep(1200);
  const r=await send('Runtime.evaluate',{expression:'window.__run()',awaitPromise:true,returnByValue:true});
  if(!r.result.result.value){console.log('FAIL',id,JSON.stringify(r.result).slice(0,500));continue}const J=JSON.parse(r.result.result.value);fs.writeFileSync(`${outdir}/${id.replace(/:/g,"_")}.json`,JSON.stringify({lv:J.lv,role:J.role,mood:J.mood,tempo:J.tempo}));const b=Buffer.from(J.mix,'base64');const h=Buffer.alloc(44);
  h.write('RIFF',0);h.writeUInt32LE(36+b.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(88200,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(b.length,40);
  fs.writeFileSync(`${outdir}/${id.replace(/:/g,"_")}.wav`,Buffer.concat([h,b]));console.log('ok',id);
}
ws.close();ch.kill();process.exit(0);
