import {spawn} from 'node:child_process';import fs from 'node:fs';
const ch=spawn((process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'google-chrome')),['--headless=new','--no-sandbox','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=9395','--user-data-dir=/tmp/chprof9395','--window-size=1280,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let list;for(let i=0;i<40;i++){try{list=await (await fetch('http://127.0.0.1:9395/json/list')).json();if(list.length)break}catch(e){}await sleep(250)}
const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);let n=0;const pend={},errs=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errs.push('console: '+JSON.stringify(d.params.args.map(a=>a.value)))};await new Promise(r=>ws.onopen=r);
const send=(method,params={})=>new Promise(r=>{const i=++n;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true,userGesture:true});return r.result.result?r.result.result.value:r};
const shot=async f=>{f=OUT+f;const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'))};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
const OUT=new URL('./out/',import.meta.url).pathname;fs.mkdirSync(OUT,{recursive:true});const PAGE='file://'+new URL('../index.html',import.meta.url).pathname;
await send('Page.navigate',{url:PAGE});await sleep(3500);await shot('1_initial.png');
console.log('initial expand open?',await ev("document.getElementById('expand').classList.contains('open')"),'title',await ev("document.getElementById('trackName').textContent"));
await ev("document.querySelector('#presets .pset[data-id=deephouse]').click()");await sleep(6000);await shot('2_playing.png');
console.log('after click: open?',await ev("document.getElementById('expand').classList.contains('open')"),'| name',await ev("document.getElementById('trackName').textContent"),'| hash',await ev("location.hash"));
console.log('meters',await ev("[...document.querySelectorAll('#layers button')].map(b=>b.dataset.k+':'+b.querySelector('.pc').textContent).join(' ')"));
const t1=await ev("document.getElementById('toneOut').textContent+' '+document.getElementById('energyOut').textContent");await sleep(15000);
const t2=await ev("document.getElementById('toneOut').textContent+' '+document.getElementById('energyOut').textContent");console.log('ride tone/energy t=6s',t1,' t=21s',t2);
await ev("document.getElementById('like').click()");await ev("document.getElementById('reroll').click()");await sleep(2500);await ev("document.getElementById('reroll').click()");await sleep(2500);
console.log('list',await ev("[...document.querySelectorAll('#tracks li')].map(l=>l.textContent).join(' | ')"));
await ev("document.getElementById('tup').click();document.getElementById('tup').click();document.querySelector('#layers button[data-k=pad]').click();document.getElementById('auto').click()");await sleep(500);
const h=await ev("location.hash");console.log('hash with params',h);
await ev("document.getElementById('tabLiked').click()");await sleep(300);console.log('liked tab',await ev("[...document.querySelectorAll('#tracks li')].map(l=>l.textContent).join(' | ')"));
await shot('3_liked.png');
// open the shared link fresh in a clean profile tab state
await ev("localStorage.clear()");await send('Page.navigate',{url:PAGE+h});await sleep(3000);
console.log('shared open: name',await ev("document.getElementById('trackName').textContent"),'tempo',await ev("document.getElementById('tempoOut').textContent"),'auto',await ev("document.getElementById('auto').getAttribute('aria-pressed')"),'pad',await ev("document.querySelector('#layers button[data-k=pad]').getAttribute('aria-pressed')"),'tone',await ev("document.getElementById('toneOut').textContent"));
await send('Page.navigate',{url:PAGE+'#jungle-12345?v=1'});await sleep(2500);console.log('old link note:',await ev("document.getElementById('desc').textContent"));
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await send('Page.navigate',{url:PAGE});await sleep(2500);await ev("document.querySelector('#presets .pset[data-id=lofi]').click()");await sleep(3000);await shot('4_mobile.png');
console.log('errors',errs);ws.close();ch.kill();process.exit(0);
