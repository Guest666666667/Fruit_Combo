// 夜魇防线 · Sound: original gothic music loop and effects, synthesised with Web Audio (no audio files).
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
// ================= sound: an original gothic loop and effects, all synthesised (no audio files) =================
const SND=(()=>{
  let ac=null,comp,lastCut=0,duckUntil=0,master,musicG,sfxG,rev,noise,on=PF.get('fc-snd')!=='0',timer=null,step=0,nextT=0,level=0,lastB=0;
  const hz=m=>440*Math.pow(2,(m-69)/12),E=60/80/2;   // 80 bpm, eighth notes
  function init(){if(ac)return true;ac=PF.audio();if(!ac)return false;
    master=ac.createGain();master.gain.value=on?.9:0;comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.18;master.connect(comp);comp.connect(ac.destination);   // glue + keeps stacked hits from clipping on phone speakers
    rev=ac.createConvolver();const L=ac.sampleRate*2.4|0,ib=ac.createBuffer(2,L,ac.sampleRate);
    for(let c=0;c<2;c++){const d=ib.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}rev.buffer=ib;
    const wet=ac.createGain();wet.gain.value=.32;rev.connect(wet);wet.connect(master);
    musicG=ac.createGain();musicG.gain.value=.5;musicG.connect(master);musicG.connect(rev);
    sfxG=ac.createGain();sfxG.gain.value=.85;sfxG.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    return true}
  function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
  function osc(type,f,t,a,peak,d,out,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);
    env(g,t,a,peak,d);o.connect(g);g.connect(out);o.start(t);o.stop(t+a+d+.05);return o}
  function nz(t,dur,peak,type,f0,f1,out,q){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;fl.type=type;fl.Q.value=q||1;
    fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,.005,peak,dur);s.connect(fl);fl.connect(g);g.connect(out||sfxG);s.start(t);s.stop(t+dur+.05)}
  function bell(m,t,peak,out){const f=hz(m);osc('sine',f,t,.004,peak,1.6,out||sfxG);osc('sine',f*2.76,t,.002,peak*.35,.5,out||sfxG);osc('sine',f*5.4,t,.002,peak*.12,.2,out||sfxG)}
  function organ(ms,t,dur,peak){for(const m of ms)for(const dt of[-7,7]){const o=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=dt;
    fl.type='lowpass';fl.frequency.value=900+level*120;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+.35);g.gain.setValueAtTime(peak,t+dur-.3);g.gain.linearRampToValueAtTime(0.0001,t+dur+.4);
    o.connect(fl);fl.connect(g);g.connect(musicG);o.start(t);o.stop(t+dur+.5)}}
  // D minor: Dm  Bb  Gm  A  |  Dm  F  Gm  A(sus→A)
  const CH=[[50,53,57],[46,50,53],[43,46,50],[45,49,52],[50,53,57],[41,45,48],[43,46,50],[45,49,52]];
  const BASS=[0,0,12,0,7,0,12,10];
  const MEL=[{0:74,3:77,6:76},{0:74,4:70},{0:79,3:77,5:74},{0:73,4:76,6:73},{0:74,2:77,4:81},{0:81,3:79,6:77},{0:79,2:77,4:74,6:70},{0:73,2:76,4:73,6:69}];
  function playStep(i,t){const bar=(i>>3)%8,st=i%8,c=CH[bar];
    if(st===0)organ(c.map(m=>m+12),t,E*8,.022);
    osc('triangle',hz(c[0]-12+BASS[st]),t,.01,.16,E*.9,musicG);
    if(st===0||st===4){osc('sine',95,t,.003,.5,.28,musicG,38)}
    if(level>=2&&st%2===1)nz(t,.05,.05,'highpass',7000,0,musicG);
    if(level>=4&&(st===2||st===6))nz(t,.12,.12,'bandpass',1800,900,musicG,.8);
    const m=MEL[bar][st];if(m&&(level>=1||bar<4))bell(m,t,.06,musicG)}
  function sched(){while(nextT<ac.currentTime+.2){playStep(step,nextT);nextT+=E;step++}}
  function startMusic(){if(timer||!ac)return;nextT=ac.currentTime+.1;step=0;timer=setInterval(sched,50)}
  const now=()=>ac.currentTime;
  return{
    unlock(){if(!init())return;if(ac.state==='suspended')ac.resume();startMusic()},
    get on(){return on},
    toggle(){on=!on;PF.set('fc-snd',on?'1':'0');if(ac)master.gain.setTargetAtTime(on?.9:0,ac.currentTime,.05)},
    level(l){level=l},
    click(){if(!ac)return;osc('square',660,now(),.002,.05,.05,sfxG,440)},
    cut(t){if(!ac)return;const T=now(),dense=T-lastCut<.05,j=1+(Math.random()-.5)*.16;lastCut=T;   // slight pitch jitter; chained cuts get quieter so a combo stays crisp
      nz(T,.14,dense?.2:.35,'bandpass',4200*j,700,sfxG,1.4);osc('triangle',(520-t*35)*j,T,.002,dense?.07:.12,.09,sfxG,(260-t*15)*j);if(t>=3)osc('sine',90-t*6,T,.002,.12+t*.02,.16,sfxG,45)},
    thump(t){if(!ac)return;const T=now();osc('sine',70-t*4,T,.003,.25+t*.04,.35+t*.04,sfxG,32);nz(T,.18,.08+t*.02,'lowpass',500,90);if(t>=5)this.duck(.5,.8)},
    duck(to,sec){if(!ac)return;const T=now();if(T<duckUntil&&to>.4)return;duckUntil=T+sec;musicG.gain.cancelScheduledValues(T);musicG.gain.setTargetAtTime(.5*to,T,.04);musicG.gain.setTargetAtTime(.5,T+sec,.5)},
    net(){if(!ac)return;const T=now();osc('triangle',150,T,.004,.22,.25,sfxG,110);nz(T,.08,.1,'lowpass',900,300)},
    bounce(){if(!ac)return;const T=now();if(T-lastB<.06)return;lastB=T;osc('sine',210,T,.002,.22,.18,sfxG,150);osc('square',105,T,.002,.05,.12,sfxG,90)},
    merge(t){if(!ac)return;const T=now(),m=[62,65,69,72,74,77,81,86][t]||86;bell(m,T,.2,sfxG);bell(m+7,T+.07,.12,sfxG);bell(m,T,.06,rev)},
    lose(big){if(!ac)return;const T=now();nz(T,.3,big?.5:.3,'lowpass',400,120);osc('sine',big?70:110,T,.003,big?.5:.3,.4,sfxG,35)},
    light(){if(!ac)return;const T=now();[74,77,81,86].forEach((m,i)=>bell(m,T+i*.08,.12,sfxG))},
    pick(){if(!ac)return;const T=now();bell(69,T,.14,sfxG);bell(74,T+.1,.14,sfxG)},
    bond(t){if(!ac)return;const T=now(),m=[62,65,69,72,74,77,81,86][t]||74;bell(m,T,.09,sfxG)},
    boss(){if(!ac)return;const T=now();organ([26,33,38,41],T,2.2,.06);osc('sine',55,T,.05,.5,1.6,sfxG,28);[50,53,56].forEach((m,i)=>bell(m,T+.3+i*.25,.16,sfxG))},
    roar(){if(!ac)return;const T=now();nz(T,.5,.3,'lowpass',600,150);osc('sawtooth',80,T,.05,.12,.45,sfxG,45)},
    over(win){if(!ac)return;const T=now();if(win)[62,66,69,74,78].forEach((m,i)=>bell(m,T+i*.12,.16,sfxG));else{organ([38,41,45,50],T,1.6,.05);osc('sine',60,T,.01,.5,1.2,sfxG,30)}}
  }})();
