const fs=require('fs');const {JSDOM}=require('jsdom');
const path=require('path');const html=fs.readFileSync(process.env.F||path.join(__dirname,'..','index.html'),'utf8');
const dom=new JSDOM(html.replace(/<script>[\s\S]*<\/script>/,''),{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;let now=0,nodes=0;
const param=()=>new Proxy({value:0},{get:(o,k)=>k in o?o[k]:(()=>{})});
function node(){nodes++;const o={connect(){},disconnect(){},start(){},stop(){},frequencyBinCount:128,getByteFrequencyData(){},getFloatFrequencyData(a){a.fill(-60)},getByteTimeDomainData(){},fftSize:256,minDecibels:0,maxDecibels:0,smoothingTimeConstant:0,
  frequency:param(),detune:param(),gain:param(),Q:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),delayTime:param()};return o}
class AC{constructor(){this.sampleRate=44100;this.destination={}}get currentTime(){return now}
 createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}suspend(){}}
AC.prototype.createMediaStreamDestination=function(){nodes++;return{stream:{},connect(){}}};w.Audio=function(){return{play:()=>Promise.resolve(),pause(){}}};w.navigator.mediaSession={setActionHandler(a,f){(w.__mh=w.__mh||{})[a]=f},metadata:null};w.MediaMetadata=function(o){Object.assign(this,o)};
for(const k of ['Gain','BiquadFilter','DynamicsCompressor','Analyser','WaveShaper','Delay','Convolver','Oscillator','BufferSource'])AC.prototype['create'+k]=node;
w.AudioContext=AC;w.Worker=function(){throw 0};w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>k==="createLinearGradient"?(()=>({addColorStop(){}})):()=>{}});
let timers=[];w.setInterval=(f)=>{timers.push(f);return 1};w.clearInterval=()=>{timers=[]};w.requestAnimationFrame=()=>{};
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
w.eval(code);
const doc=w.document;doc.getElementById('play').click();
const EXPECT=37,styles=doc.querySelectorAll('#presets .pset');
if(styles.length!==EXPECT){console.log('FAIL: expected',EXPECT,'styles, found',styles.length);process.exit(1)}
for(const b of styles){
  b.click();const t0=now;
  while(now<t0+130){now+=.025;timers.forEach(f=>f())}
  console.log(b.dataset.id,'bar',doc.getElementById('bar').textContent,'ok, nodes so far',nodes);
}
console.log('key:',doc.getElementById('key').textContent);for(let i=0;i<4;i++){doc.getElementById('reroll').click();const t0=now;while(now<t0+20){now+=.025;timers.forEach(f=>f())}console.log('reroll',doc.getElementById('seed').textContent,doc.getElementById('key').textContent)}
w.__mh.nexttrack();console.log('next ->',w.navigator.mediaSession.metadata.title);w.__mh.pause();console.log('pause ->',w.navigator.mediaSession.playbackState);w.__mh.play();console.log('play ->',w.navigator.mediaSession.playbackState,doc.getElementById('play').title);w.__mh.previoustrack();console.log('prev ->',w.navigator.mediaSession.metadata.title);
