import re,sys
s=open(sys.argv[1]).read()
script=re.search(r'<script>(.*)</script>',s,re.S).group(1)
body=re.sub(r'<link[^>]*>','',s[:s.index('<script>')])
harness='''<script>
try{localStorage.clear()}catch(e){}const Q=new URLSearchParams(location.search);window.__SECS=+(Q.get("secs")||34);window.__ID=Q.get("id")||"routine";window.__C=null;window.__noagc=Q.get("noagc")==="1";
class AC extends OfflineAudioContext{constructor(){super(12,44100*window.__SECS,44100);this._t=0;window.__C=this}get currentTime(){return this._t}resume(){}suspend(){return Promise.resolve()}createMediaStreamDestination(){throw new Error("off")}}
window.AudioContext=AC;window.Worker=function(){throw 0};let __timers=[];window.setInterval=f=>{__timers.push(f);return 1};window.clearInterval=()=>{};
{let a=1;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
window.__run=function(){document.querySelector('#presets .pset[data-id="'+window.__ID+'"]').click();
 const nx=+(Q.get("next")||0);for(let i=0;i<nx;i++)document.getElementById('reroll').click();
 const off=Q.get("off");if(off)for(const k of off.split("~"))document.querySelector('#layers button[data-k="'+k+'"]').click();
 if(!document.getElementById('play').classList.contains('playing'))document.getElementById('play').click();
 const C0=window.__C,G=window.__G,KS=["kick","hat","bass","acid","stab","lead","arp","pad","perc","fx"];C0.destination.channelInterpretation="discrete";const mg=C0.createChannelMerger(12);
 KS.forEach((k,i)=>{const g=C0.createGain();g.channelCount=1;g.channelCountMode="explicit";g.channelInterpretation="speakers";const h=C0.createBiquadFilter();h.type="highpass";h.frequency.value=60;h.Q.value=.5;const sh=C0.createBiquadFilter();sh.type="highshelf";sh.frequency.value=1500;sh.gain.value=4;G.A[k].connect(h);h.connect(sh);sh.connect(g);g.connect(mg,0,i+2)});mg.connect(C0.destination);
 const C=window.__C;while(C._t<window.__SECS-.4){C._t+=.025;__timers.forEach(f=>f())}
 return C.startRendering().then(b=>{const L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,u=new Uint8Array(n*2);
 const lv={};["kick","hat","bass","acid","stab","lead","arp","pad","perc","fx"].forEach((k,i)=>{const c=b.getChannelData(i+2),a=[];for(let s0=0;s0+44100<=n;s0+=44100){let e=0;for(let j=s0;j<s0+44100;j++)e+=c[j]*c[j];a.push(+(10*Math.log10(e/44100+1e-12)).toFixed(1))}lv[k]=a});window.__LV=lv;
 for(let k=0;k<n;k++){let v=Math.max(-1,Math.min(1,(L[k]+R[k])/2))*32767|0;u[2*k]=v&255;u[2*k+1]=(v>>8)&255}
 let s="";for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return JSON.stringify({mix:btoa(s),lv:window.__LV,role:window.__S.role,mood:window.__S.mood,tempo:window.__S.tempo})})};
</script>'''
import os
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','t3.html'),'w').write(body+harness+'<script>'+script.replace('const S={','const S=window.__S={').replace('let ctx=null,G={},','let ctx=null,G=window.__G={},')+'</script></body></html>')
