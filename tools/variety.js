// usage: node sig.js file.html N  -> JSON {preset:[trackSig...]}
const fs=require('fs');const {JSDOM}=require('jsdom');
const html=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','index.html'),'utf8'),N=+process.argv[3]||6;
const dom=new JSDOM(html.replace(/<script>[\s\S]*<\/script>/,''),{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;let now=0;
const param=()=>new Proxy({value:0},{get:(o,k)=>k in o?o[k]:(()=>{})});
function node(){return{connect(){},disconnect(){},start(){},stop(){},frequencyBinCount:128,getByteFrequencyData(){},getFloatFrequencyData(a){a.fill(-60)},getByteTimeDomainData(){},getFloatTimeDomainData(){},fftSize:256,frequency:param(),detune:param(),gain:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),delayTime:param(),pan:param(),playbackRate:param()}}
class AC{constructor(){this.sampleRate=44100;this.destination={}}get currentTime(){return now}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}suspend(){}createMediaStreamDestination(){throw 0}}
for(const k of ['Gain','BiquadFilter','DynamicsCompressor','Analyser','WaveShaper','Delay','Convolver','Oscillator','BufferSource','StereoPanner'])AC.prototype['create'+k]=node;
w.AudioContext=AC;w.Worker=function(){throw 0};w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>k==="createLinearGradient"?(()=>({addColorStop(){}})):()=>{}});
w.HTMLCanvasElement.prototype.toDataURL=()=>"";
{let a=7;w.Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let timers=[];w.setInterval=f=>{timers.push(f);return 1};w.clearInterval=()=>{};w.requestAnimationFrame=()=>{};w.setTimeout=()=>0;
w.eval(html.match(/<script>([\s\S]*)<\/script>/)[1].replace('const S={','const S=window.__S={'));
const doc=w.document;doc.getElementById('play').click();
const run=s=>{const t0=now;while(now<t0+s){now+=.025;timers.forEach(f=>f())}};
const out={};
for(const b of [...doc.querySelectorAll('#presets .pset')].filter(x=>!process.env.ONLY||process.env.ONLY.split(',').includes(x.dataset.id))){
  const id=b.dataset.id;b.click();out[id]=[];
  for(let tr=0;tr<N;tr++){
    if(tr)doc.getElementById('reroll').click();const S=w.__S;
    const bpm=S.tempo,sd=60/bpm/4,t0=now+.4;w.__trace=[];run(sd*16*8+1);
    const pat={};for(const [nm,t] of (w.__trace||[])){if(t<t0||t>=t0+sd*128)continue;const st=Math.round((t-t0)/sd)%16;const key=nm.startsWith('kit:')?'kit':nm==='ohat'?'hat':nm==='snare'?'clap':nm;(pat[key]=pat[key]||new Array(16).fill(0))[st]++}
    const dr={};for(const k of ['kick','clap','hat','kit'])dr[k]=(pat[k]||new Array(16).fill(0)).map(c=>c>=3?'x':c>0?'.':'-').join('');
    const P=S.pat;
    out[id].push({seed:S.seed,bpm:S.tempo,key:S.key,scale:S.scale,mood:S.mood,role:S.role,voice:S.dna&&S.dna.voice,chordType:S.dna&&S.dna.chord,chordBars:S.dna&&S.dna.chordBars,groove:S.dna&&S.dna.groove,
      chords:JSON.stringify(P.chords),comp:JSON.stringify(P.comp||null),hook:JSON.stringify(P.hook),bass:JSON.stringify(P.bass),drums:dr,full:JSON.stringify([P,S.dna,S.p])});
  }
}
fs.writeFileSync(process.argv[4],JSON.stringify(out));
