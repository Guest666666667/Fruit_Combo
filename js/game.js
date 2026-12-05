// 夜魇防线 · Game state, flow, slicing, vine nets, physics, merging, in-play 2D effects and the main loop.
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
// state
let state='menu',fruits=[],halves=[],drops=[],pads=[],floats=[],trails=[],queue=[];
let hp=HPMAX,best=0,charge=4,time=0,spawnT=.6,maxTier=0,peak=0,stroke=null,uid=0,merges=0,cuts=0;
best=+PF.get('fc-best-time')||0;
let hitStop=0,hurtT=0,endT=0,endWin=false,bestCombo=0,tut=+PF.get('fc-tut')||0;   // tut bits: 1 = has cut, 2 = has grown a thorn
// ---------- experience (jinhao 2026-12-05): kills level you up, not new stages ----------
// Kill xp (jinhao): tier n gives 20^(n-1) (1, 20, 400, 8000 …), far more than the xp of the minions it swallowed, so keeping big monsters pays.
// Level step L-1 → L costs 10·20^((L-1)/2), rounded to 2 digits (10, 45, 200, 890, 4000 …): about two levels per monster tier.
// Monster xp stops at the top tier while steps keep growing, so late levels get very slow on purpose; no cap. Enemies speed up after Lv7.
// Odd levels: pick a companion. Even levels: a blessing point (no popup once the tree is full).
const XPT=[0,1,2,3,4,5,6,7].map(t=>Math.pow(20,t));
let xp=0,xpT7=-1;
const sig2=v=>{const e=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.round(v/e)*e};
const XPC=[0];for(let L=1;L<=80;L++)XPC.push(XPC[L-1]+sig2(10*Math.pow(20,(L-1)/2)));
const xpNeed=n=>n<=0?0:XPC[Math.min(n,XPC.length-1)];   // total xp to reach level n
function xpInfo(){const n=lvl,a=xpNeed(n),b=xpNeed(n+1);return{lv:n,cur:xp,from:n?a:0,to:b,f:Math.max(0,Math.min(1,(xp-(n?a:0))/(b-(n?a:0))))}}
function gainXP(f){if(f.boss)return;xp+=XPT[f.t]*(M.xp||1);
  while(xp>=xpNeed(lvl+1)){lvl++;SND.level(Math.min(6,lvl));
    if(lvl%2&&PK.some(petAvail))pend++;else pts++;
    if(lvl===7)xpT7=time;float(0,VH/2-4.2,'升级 Lv'+lvl,'#e8c547',26)}}
const enemyPace=()=>xpT7<0?1:Math.min(2,1+(time-xpT7)*.0025);   // after the 7th reward: +15% per minute, up to double
const stopFor=s=>{hitStop=Math.min(.12,Math.max(hitStop,s))};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

function mkFruit(t,x,y,vx,vy,pop){
  const m=new THREE.Mesh(geo[t],mat[t]);{const o=new THREE.Mesh(geo[t],inkMat);o.scale.setScalar(1+.07/TIERS[t].r);m.add(o)}
  if(t!==0&&t!==6){const s=new THREE.Mesh(stemGeo,stemMat);s.position.y=TIERS[t].r+.06;s.rotation.z=.3;m.add(s)}
  m.position.set(x,y,0);m.rotation.set(Math.random()*.6-.3,Math.random()*6,0);scene.add(m);
  const f={id:uid++,t,x,y,vx,vy,r:TIERS[t].r,m,spin:(Math.random()-.5)*3,pop:pop?0:1};
  fruits.push(f);if(t>maxTier){maxTier=t;drawLadder()}if(t>peak)peak=t;return f;
}
function killFruit(f){scene.remove(f.m);f.dead=true}
function mkHalf(t,x,y,vx,vy,ang){
  const o=new THREE.Group(),i=new THREE.Group();i.rotation.x=-Math.PI/2-.6;
  const c=new THREE.Mesh(capGeo[t],capMat[t]);c.rotation.y=Math.PI;
  const ink=new THREE.Mesh(hemiGeo[t],inkMat);ink.scale.setScalar(1+.07/TIERS[t].r);i.add(ink,new THREE.Mesh(hemiGeo[t],hemiMat[t]),c);o.add(i);o.rotation.z=ang;o.position.set(x,y,0);scene.add(o);
  halves.push({o,x,y,vx,vy,life:1.6,spin:(Math.random()-.5)*5});
}
function juice(t,x,y,n){
  for(let k=0;k<n&&drops.length<220;k++){
    const m=new THREE.Mesh(dropGeo,dropMat[t]);m.position.set(x,y,14);scene.add(m);
    const a=Math.random()*Math.PI*2,s=2+Math.random()*5;
    drops.push({m,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+2,life:.5+Math.random()*.3});
  }
}
function float(x,y,txt,col,size){floats.push({x,y,txt,col,size:size||20,life:1})}

let hudKey='';
// three-choice rewards: the next node of each skill-tree arm, or an animal (+1 or level up)
function draft(){
  const pool=PK.filter(petAvail),out=[];
  while(out.length<3&&pool.length)out.push({k:pool.splice(Math.floor(Math.random()*pool.length),1)[0]});
  return out;
}
const armOf=id=>ARMS.find(a=>a.nodes.includes(id));
function ownedText(){const a=PK.filter(pn).map(k=>PETDEF[k].n+'×'+pn(k)+' Lv'+pl(k)),b=[...lit].map(id=>CMAP[id].n);return [a.length?'伙伴：'+a.join('、'):'',b.length?'祝福：'+b.join('、'):''].filter(Boolean).join('\n')}

// game flow
function clearAll(){
  [...fruits.map(f=>f.m),...halves.map(h=>h.o),...drops.map(d=>d.m)].forEach(m=>scene.remove(m));
  fruits=[];halves=[];drops=[];pads=[];floats=[];trails=[];queue=[];stroke=null;pets=[];webs=[];nuts=[];
}
function start(){boss=null;
  clearAll();M={...M0};lit=new Set();pts=0;meteorT=20;slowT=0;PN={};PL={};lvl=0;xp=0;xpT7=-1;pend=0;stage=0;hp=HPMAX;charge=0;time=0;spawnT=1.4;growT=[];growBank=0;kPress=0;kHot=false;kPressT=-9;hitStop=0;hurtT=0;endT=0;bestCombo=0;maxTier=0;peak=0;merges=0;cuts=0;hudKey='';
  ov=null;over=null;SND.level(0);state='play';   // no free companion or blessing at the start: both come only from reaching new stages
}
function endRun(win){if(state!=='play')return;state='won';endWin=win;endT=win?1.5:1.7;shakeT=.6;hitStop=0;if(!win)hurtT=1}
function gameOver(win){SND.over(win);
  state='over';const rec=win&&(!best||time<best);if(rec){best=time;PF.set('fc-best-time',best)}
  over={win,rec,time,t:performance.now(),info:`斩杀 ${cuts} · 连斩 ${bestCombo} · 最高 ${TIERS[peak].n}`+(ownedText()?'\n'+ownedText():'')};
}
// which tier a new monster is: the player's level sets the top tier (Lv6 → tiers 1–5), and the odds fall off as a power law,
// weight(t) ∝ (t+1)^-SPAWN_POW, so the smallest monsters always make up the bulk.
const SPAWN_POW=1.1;
function spawnTop(){return Math.min(TIERS.length-2,Math.max(0,stage-1)+M.top)}   // stage = highest tier ever reached, never drops (jinhao): stage 6 → tiers 1–5
function pickTier(){const t0=Math.min(M.noBlue?1:0,spawnTop()),top=Math.max(t0,spawnTop());let sum=0;const w=[];
  for(let t=t0;t<=top;t++){w.push(Math.pow(t-t0+1,-SPAWN_POW));sum+=w[w.length-1]}let r=Math.random()*sum;for(let k=0;k<w.length;k++){r-=w[k];if(r<=0)return t0+k}return top}
function spawnWave(){
  // monsters arrive in small same-tier groups from one side
  if(stage<1&&time<16){const side=Math.random()<.5?-1:1,t=pickTier();for(let i=0;i<3;i++)queue.push({d:i*.45,t,side});return}   // opening: one slow group at a time
  if(stage<2&&time<40){const side=Math.random()<.5?-1:1,t=pickTier();for(let i=0;i<3;i++)queue.push({d:i*.35,t,side});return}
  const groups=1+Math.floor(stage/4)+Math.floor(Math.random()*Math.min(3,1+stage/4));   // higher stage: more monsters per wave
  let d=0;for(let g=0;g<groups;g++){const t=pickTier();
    let n=Math.random()<.45?2:Math.random()<.5?3:1;const side=Math.random()<.5?-1:1;for(let i=0;i<n;i++){queue.push({d,t,side});d+=.28}d+=.4}
}
function launch(t,sd){
  const r=TIERS[t].r,side=sd||(Math.random()<.5?-1:1),x=side*(vw/2-r-.05),y=VH*(.04+Math.random()*.36);
  const vx=-side*(2.4+Math.random()*3.2),vy=1+Math.random()*3.5;
  mkFruit(t,x,y,vx,vy).nj=time+1.1;   // just-launched monsters can't swallow yet, so a group doesn't merge the instant it appears
}
function lose(f){SND.lose(f.t>=maxTier);
  const cost=Math.round(DMG[f.t]*P.dmg*Math.max(.2,M.dmg));hp=Math.max(0,hp-cost);
  float(f.x,-VH/2+1.2,f.t>=3?TIERS[f.t].n+'冲破防线 -'+cost:'-'+cost,'#c8302a',20+f.t*2);killFruit(f);
  if(f.t>=maxTier)shakeT=.3;hurtT=Math.max(hurtT,.25+cost/60);
  if(hp<=0){if(M.revive===1){M.revive=2;hp=HPM();float(0,0,'月光庇护：复活','#e0a63a',28)}else endRun(false)}
}

// slicing / paddles
function segDist(px,py,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1e-6;let u=((px-ax)*dx+(py-ay)*dy)/l;u=Math.max(0,Math.min(1,u));
  const cx=ax+u*dx,cy=ay+u*dy;return{d:Math.hypot(px-cx,py-cy),cx,cy};
}
let splats=[];
function splat(x,y,t,ang){const n=4+t;for(let i=0;i<n;i++){const a=ang+(Math.random()-.5)*1.2+(i%2?Math.PI:0),d=TIERS[t].r*(.6+Math.random()*1.6);
  splats.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,r:(.08+Math.random()*.16)*(1+t*.15),c:i%3?hex(TIERS[t].f):'#000',t:performance.now(),k:Math.random()*9})}
  if(splats.length>90)splats.splice(0,splats.length-90)}
function slice(f,a,b,chain){const st=stroke||{combo:0};
  const ang=Math.atan2(b.y-a.y,b.x-a.x),nx=-Math.sin(ang),ny=Math.cos(ang);
  killFruit(f);cuts++;gainXP(f);SND.cut(f.t);splat(f.x,f.y,f.t,ang);stopFor(.025+.01*f.t);if(!(tut&1)){tut|=1;PF.set('fc-tut',tut)}
  const bx=Math.cos(ang)*2.5,by=Math.sin(ang)*2.5;   // halves carry the blade's momentum
  mkHalf(f.t,f.x,f.y,f.vx*.4+nx*2.6+bx,f.vy*.4+ny*2.6+by,ang);mkHalf(f.t,f.x,f.y,f.vx*.4-nx*2.6+bx,f.vy*.4-ny*2.6+by,ang+Math.PI);if(f.t>=4)shakeT=Math.max(shakeT,.12);
  juice(f.t,f.x,f.y,8+f.t*2);
  // killing heals nothing by itself; only the 斩 ring's 饮血 gives a little back on combos
  st.combo++;bestCombo=Math.max(bestCombo,st.combo);if(st.combo>=3)stopFor(.05);const th=M.combo?2:3,isCombo=st.combo>=th,mult=isCombo?(M.combo?2:1.5):1;
  if(M.killGrow)growNow(M.killGrow);   // 斩魔充能: each kill grows or mends a thorn segment at once
  if(M.combo&&isCombo)gainXP(f);   // 连斩: combo kills give double xp
  if(M.cutCharge){growBank+=M.cutCharge*(M.cutMul||1)*mult;while(growBank>=1){growBank--;growNow(1)}}   // 斩魔充能-style blessings: kills grow thorns instantly
  if(M.leech&&st.combo>=2){const before=hp;hp=Math.min(HPM(),hp+1*P.heal);if(hp>before)float(f.x,f.y+f.r,'+1 城防','#8fb04a',18)}
  if(M.steady&&f.t>=3){const h=Math.round((f.t-2)*P.heal),before=hp;hp=Math.min(HPM(),hp+h);if(hp>before)float(f.x,f.y+f.r+.4,'+'+Math.round(hp-before)+' 城防','#8fb04a',18)}   // 沉着应对: stage 4+ kills heal (stage - 3)
  if(M.flow&&Math.random()<M.flow&&petReset())float(f.x,f.y+f.r+1.2,'顺势','#d8382c',18);
  if(M.slowCut&&st.combo===3){slowT=1.5;float(f.x,f.y+1.6,'月光刃','#efe3c4',22)}
  if(isCombo)float(f.x,f.y+f.r+.9,'连斩 ×'+st.combo,'#7ff3ff',24);
  if(!chain&&M.cleave&&Math.random()<M.cleave){let o=null,od=2.2;for(const q of fruits){if(q.dead||q.held||q.boss||q.t>f.t)continue;const dd=Math.hypot(q.x-f.x,q.y-f.y);if(dd<od){od=dd;o=q}}
    if(o){float(o.x,o.y+o.r+.4,'溅血','#d8382c',18);slice(o,{x:f.x,y:f.y},{x:o.x,y:o.y},true)}}
}
const zoneTop=()=>-VH/2+VH*P.zone;                // visual: top of the painted wall; thorn plants grow below it
const knockTop=()=>-VH/2+VH*P.zone*P.kzone;       // logic: below this line the blade knocks instead of cutting (half the wall, jinhao)
function thornEnergy(){return{cur:0,max:1,name:'',low:false}}   // legacy HUD hook: there is no 荆魂 any more
// ---------- knock pressure (jinhao): every knock-back fills the gauge; when full it overheats and the blade can't knock until it drains ----------
let kPress=0,kHot=false,kPressT=-9;
const pressMax=()=>P.pMax*(M.pCap||1);
function pressInfo(){return{f:Math.max(0,Math.min(1,kPress/pressMax())),hot:kHot}}   // for the HUD gauge
function addPress(){kPress+=P.pKnock*(M.pCost||1);kPressT=time;if(kPress>=pressMax()){kPress=pressMax();kHot=true;SND.lose&&SND.lose(false);if(M.pBurst){for(const o of fruits)if(!o.dead&&!o.boss&&o.y<zoneTop()+1){o.vy=Math.max(o.vy,0)+9;o.vx*=.5;knock(o)}shakeT=Math.max(shakeT,.3)}float(0,knockTop()+1,'过压！','#c8302a',26)}}
function pressStep(dt){const k=M.pCool||1;if(kHot){kPress-=pressMax()/P.pLock*k*dt;if(kPress<=0){kPress=0;kHot=false}}else if(time-kPressT>.5)kPress=Math.max(0,kPress-P.pDrain*k*dt)}
// ---------- thorn plants (jinhao): thorns are 株 that grow up from roots at the bottom, twist and branch ----------
// A plant is a tree of branches; each branch is a pad (a chain of segments, each with its own durability).
// Every growing tip adds one segment per growEvery() seconds, all tips at the same pace, so a plant that has forked more grows faster in total.
// A tip forks every 3–5 segments (up to tipCap() tips per plant); near the top of the wall it bends sideways into a canopy.
// When a segment breaks, the part still joined to the root regrows from the break in a fresh direction;
// the part cut off (and everything branching from it) stays as a wall but never grows or mends again.
// Stats: count = plants (thornPlants, blessing M.layers), quality = durability (P.padLife×M.netLife), speed = growEvery() (M.growSpd), M.forks = more tips.
const SEGLEN=.5;
const thornPlants=()=>Math.min(5,1+(M.layers||0));   // base: one plant in the middle; blessings add more
const PLANTK=[0,-.62,.62,-.31,.31];                   // fixed root slots: middle first, then left, right, …
const plantX=i=>PLANTK[i]*vw/2;
const thornLo=()=>-VH/2+1.2,thornHi=()=>zoneTop()-.5;
const growEvery=()=>P.growEvery/Math.max(.2,M.growSpd||1);   // seconds per new segment, per growing tip
const tipCap=()=>8+(M.forks||0);
const segLife=()=>Math.max(1,Math.round(P.padLife*M.netLife));
let growT=[],growBank=0;
function mkBranch(plant,pts,par,pi,lean){const L=segLife(),p={pts,seg:pts.slice(1).map(()=>L),max:L,ends:[par?'fork':'root','open'],dur:1,life:1,hit:new Map(),flash:0,fi:-1,
  plant,root:true,grow:true,par,pi,lean,h:Math.PI/2-lean,ph:Math.random()*6,n:0,fk:3+(Math.random()*3|0)};pads.push(p);return p}
const tipsOf=i=>pads.filter(p=>p.plant===i&&p.root&&p.grow&&p.life>0);
// only LIVING wood (still on a root) crowds a tip: cut-off dead wood never blocks or stalls the living plant (jinhao)
function crowded(b,p){for(const o of pads){if(!o.dur||o.life<=0||o.pts.length<2||o.root===false)continue;
  for(let i=1;i<o.pts.length;i++){if(o===p&&i>=o.pts.length-2)continue;if(o===p.par&&p.n<3&&Math.abs(i-1-p.pi)<=2)continue;
    if(segDist(b.x,b.y,o.pts[i-1].x,o.pts[i-1].y,o.pts[i].x,o.pts[i].y).d<.3)return true}}return false}
// Growth is continuous (jinhao): a tip picks where its next segment goes, then the shoot stretches toward it in real time.
// The unfinished shoot (p.gp=1: the last segment, durability 1) already blocks monsters, but the first touch snaps it; the tip then regrows from there.
// p.tgt = where the shoot is heading, p.g = 0..1 progress. A tip boxed in by living wood waits (p.stall) and tries again.
function startSeg(p){const a=p.pts[p.pts.length-1],hi=thornHi(),top=a.y>hi-1.1;
  if(Math.abs(a.x)>vw/2-.3||p.pts.length>40){p.grow=false;return false}
  const tgt=top?(p.lean>=0?.1:Math.PI-.1):Math.PI/2-p.lean;   // up and a little outward; sideways once it reaches the top
  p.h+=(tgt-p.h)*.3+(Math.random()-.5)*.5;
  for(const off of[0,.6,-.6,1.2,-1.2]){const an=p.h+off+Math.sin(p.n*1.3+p.ph)*.45;   // the twist
    const b={x:a.x+Math.cos(an)*SEGLEN,y:Math.max(thornLo(),Math.min(hi,a.y+Math.sin(an)*SEGLEN))};
    if(Math.abs(b.x)>vw/2-.25||crowded(b,p))continue;
    p.h+=off*.5;p.tgt=b;p.g=0;p.gp=1;p.pts.push({x:a.x,y:a.y});p.seg.push(1);return true}
  p.stall=time+2;return false}
function finishSeg(p){const q=p.pts[p.pts.length-1];q.x=p.tgt.x;q.y=p.tgt.y;p.seg[p.seg.length-1]=segLife();p.gp=0;p.n++;grown(q);
  if(--p.fk<=0){p.fk=3+(Math.random()*3|0);if(tipsOf(p.plant).length<tipCap())fork(p)}}
function tipStep(p,dt){if(!p.gp){if(p.stall>time||!startSeg(p))return false}
  p.g+=dt/growEvery();const a=p.pts[p.pts.length-2],q=p.pts[p.pts.length-1],k=Math.min(1,p.g);q.x=a.x+(p.tgt.x-a.x)*k;q.y=a.y+(p.tgt.y-a.y)*k;
  if(p.g>=1)finishSeg(p);return true}
function fork(p){const s=Math.random()<.5?-1:1,a=p.pts[p.pts.length-1];
  const cl=Math.max(-1.25,Math.min(1.25,p.lean+s*(.6+Math.random()*.35)));p.lean=Math.max(-1.25,Math.min(1.25,p.lean-s*.3));
  mkBranch(p.plant,[{x:a.x,y:a.y}],p,p.pts.length-1,cl)}
function mendPlant(i){let wp=null,wi=-1,wk=.75;for(const p of pads){if(p.plant!==i||!p.root||!p.dur||p.life<=0)continue;p.seg.forEach((v,j)=>{if(p.gp&&j===p.seg.length-1)return;const k=v/p.max;if(v>0&&k<wk){wk=k;wp=p;wi=j}})}
  if(wp)wp.seg[wi]=Math.min(wp.max,wp.seg[wi]+wp.max*.5)}
function growNow(n){const k=thornPlants(),E=growEvery();for(let j=0;j<n;j++){const i=Math.random()*k|0,t=tipsOf(i);if(!(t.length&&tipStep(t[Math.random()*t.length|0],E)))mendPlant(i)}}   // instant: finish a shoot at once
function growThorns(dt){const n=thornPlants(),E=growEvery();
  for(let i=0;i<n;i++){if(!pads.some(p=>p.plant===i&&!p.par&&p.root&&p.life>0))mkBranch(i,[{x:plantX(i),y:thornLo()}],null,0,(Math.random()-.5)*.4);
    // per-tip speed falls as the plant has more growing tips (jinhao): speed = tips^log2(P.tipDecay), so 1 tip = 1, 2 tips = .8 each, 4 = .64, 8 = .51 (tipDecay .8)
    const tips=tipsOf(i),sp=Math.pow(Math.max(1,tips.length),Math.log2(Math.max(.05,P.tipDecay)));
    let any=false;for(const p of tips)if(tipStep(p,dt*sp))any=true;
    if(any)growT[i]=E;else{growT[i]=(growT[i]??E)-dt;if(growT[i]<=0){growT[i]+=E;mendPlant(i)}}}}   // nothing growing: mend one worn segment per growEvery
function grown(q){juice(0,q.x,q.y,2)}
function hitThorn(p,i,c){if(i<0||!p.dur||i>=p.seg.length)return;p.seg[i]-=c;p.flash=.12;p.fi=i;if(p.seg[i]<=0&&!p.brk)p.brk=i+1}
function smashThorns(x,y,R){for(const p of pads){if(!p.dur||p.life<=0)continue;for(let i=1;i<p.pts.length;i++){const a=p.pts[i-1],b=p.pts[i];if(Math.hypot((a.x+b.x)/2-x,(a.y+b.y)/2-y)<R)p.seg[i-1]=0}
  const bi=p.seg.findIndex(v=>v<=0);if(bi>=0&&!p.brk)p.brk=bi+1}}   // the boss dive: a whole chunk goes at once
function detach(p){p.root=false;p.grow=false;p.gp=0;for(const c of pads)if(c.par===p)detach(c)}
function snapAt(p,i){const a=p.pts[i],b=p.pts[i+1];p.brk=0;if(!b)return;const shoot=p.gp&&i===p.seg.length-1;
  splat((a.x+b.x)/2,(a.y+b.y)/2,0,Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2);if(!shoot)SND.lose(false);   // a snapped young shoot is a small loss: no alarm
  const rp=p.pts.slice(i+1),rs=p.seg.slice(i+1),kids=pads.filter(c=>c.par===p&&c.pi>i);
  p.pts=p.pts.slice(0,i+1);p.seg=p.seg.slice(0,i);p.gp=0;p.g=0;
  let q=null;if(rp.length>=2){q={pts:rp,seg:rs,max:p.max,ends:['cut',p.ends[1]==='open'?'tip':p.ends[1]],dur:1,life:1,hit:new Map(),flash:0,fi:-1,plant:p.plant,root:false,grow:false,par:null,pi:0,lean:p.lean,h:p.h,ph:p.ph,n:0,fk:9};pads.push(q)}
  for(const c of kids){c.par=q;c.pi-=i+1;detach(c)}
  if(p.root){p.grow=true;p.stall=0;p.ends[1]='open';p.n=0;p.fk=2+(Math.random()*3|0);p.h=Math.PI/2-p.lean+(Math.random()-.5)*1.4}   // still on the root: regrow from the break, any direction
  else{p.ends[1]='cut';if(p.pts.length<2)p.life=0}
  for(const o of[p,q])if(o&&o.life>0){const bi=o.seg.findIndex(v=>v<=0);if(bi>=0)o.brk=bi+1}}
function breakThorns(){for(let n=0;n<40;n++){const L=pads.filter(p=>p.brk&&p.life>0);if(!L.length)break;for(const p of L)snapAt(p,p.brk-1)}}

function beginStroke(p){p.t=performance.now();
  const w=toW(p.x,p.y);
  stroke={pts:[p],w0:w,wl:w,kind:'blade',combo:0,piece:null,lt:p.t};trails.push(stroke);
}
function moveStroke(p){if(!stroke||state!=='play')return;p.t=performance.now();stroke.pts.push(p);
  const wp=toW(p.x,p.y),wprev=stroke.wl;stroke.wl=wp;
  const dtS=Math.max(.004,(p.t-(stroke.lt||p.t-16))/1000),sp=Math.hypot(wp.x-wprev.x,wp.y-wprev.y)/dtS;stroke.lt=p.t;
  stroke.v=stroke.v==null?sp:stroke.v*.5+sp*.5;
  const inZ=wp.y<=knockTop();if(inZ)p.zone=kHot?2:1;   // below the knock line the blade knocks monsters back up instead of cutting (2 = overheated: does nothing)
  if(stroke.v>=P.cutSpd){p.fast=1;stroke.lf=p.t;if(inZ)checkKnock(wprev,wp);else checkCut(wprev,wp)}
  else if(p.t-(stroke.lf||0)>120)stroke.combo=0;
}
// wall-zone blade (jinhao): same as a thorn bounce — no damage, the monster is flung back up along the swing
function checkKnock(a,b){if(kHot)return;const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;
  for(const f of fruits){if(f.dead||f.held||segDist(f.x,f.y,a.x,a.y,b.x,b.y).d>=f.r+.14+M.blade)continue;
    if(f.boss){if(f.ph==='dive')bossKnock(f);else bossHit(f,a,b);continue}   // a diving boss is flung back (no daze); a dazed one still takes the cut
    if(time-(f.kbT||-9)<.25)continue;f.kbT=time;
    f.vy=Math.max(Math.abs(f.vy),9+Math.random()*2)*M.bounce;f.vx=f.vx*.3+dx/l*3.5;f.slow=0;knock(f);juice(f.t,f.x,f.y-f.r*.5,4);SND.bounce();stopFor(.02);addPress();if(kHot)return}}
function checkCut(a,b){for(const f of fruits)if(!f.dead&&segDist(f.x,f.y,a.x,a.y,b.x,b.y).d<f.r+.14+M.blade){if(f.boss)bossHit(f,a,b);else slice(f,a,b)}}
function endStroke(){if(stroke)stroke.end=performance.now();stroke=null}



// ---------- boss: the strongest monster, grown by the player, now has to be beaten ----------
let boss=null;
function startBoss(f){boss=f;f.r=TIERS[f.t].r;f.boss=1;f.bmax=f.bhp=48;f.ph='rise';f.cd=1.2;f.flash=0;f.ri=-1;f.tr=2;f.pt=[];f.vx=0;f.vy=6;shakeT=.6;SND.boss();stopFor(.12);
  queue=[];for(const o of fruits)if(o!==f&&!o.dead){splat(o.x,o.y,o.t,Math.random()*6);juice(o.t,o.x,o.y,6);killFruit(o)}   // the king swallows the small fry: a clean arena
  float(0,2,'夜魇王苏醒了！','#c8302a',34)}
// The fight is a fixed rotation, so it can be learned:
//   hover (armoured) → summon burst → dive → [dazed] → rend thorns → dive → [dazed] → …
//   below half health: summon → dive → dive → rend → dive, shorter gaps, bigger bursts.
// It only takes damage while DAZED ('weak'): after a dive it is stunned on the defence line,
// long (3.4 s) if thorns stopped it, short (2 s) if it smashed through. Every other phase is armoured.
// Small monsters keep trickling out of side portals for the whole fight.
// Phases (f.ph): rise · hover · wind (f.skill = summon | dive | rend) · dive · weak
const BOSS_ROT=['summon','dive','rend','dive'],BOSS_ROT2=['summon','dive','dive','rend','dive'];
function bossStep(dt){const f=boss;if(f.dead){boss=null;return}   // dt is real time here
  f.flash=Math.max(0,f.flash-dt);f.clang=Math.max(0,(f.clang||0)-dt);const low=f.bhp<=f.bmax/2,hover=VH/2-f.r-1.6,tx=Math.sin(time*.7)*(vw/2-f.r-.3);
  f.pt=(f.pt||[]).filter(g=>time-g.t<.6);
  if(f.ph!=='rise'){f.tr=(f.tr??1.5)-dt;if(f.tr<=0){f.tr=(low?1.7:2.6)/4;if(fruits.filter(o=>!o.dead&&!o.boss).length<22)bossMinion(f,Math.random()<.5?-1:1,VH*(.05+Math.random()*.3),Math.random()<.7?0:1)}}   // the endless trickle
  if(f.ph==='rise'){f.vy+=(hover-f.y)*6*dt-f.vy*3*dt;f.vx+=(tx-f.x)*3*dt-f.vx*2.4*dt;if(Math.abs(f.y-hover)<.5){f.ph='hover'}}
  else if(f.ph==='hover'){f.vy=(hover-f.y)*3;f.vx=(tx-f.x)*1.4;f.cd-=dt;if(f.cd<=0)bossPick(f)}
  else if(f.ph==='wind'){f.vy=(hover-f.y)*3;f.vx=f.skill==='dive'?(f.tx-f.x)*6:(tx-f.x)*.4;f.wt-=dt;if(f.wt<=0)bossCast(f)}
  else if(f.ph==='dive'){f.vx=0;f.x=f.tx}   // a straight drop: it lands exactly on the marked column
  else if(f.ph==='weak'){f.vx=(f.wx-f.x)*4;f.vy=(f.wy+Math.sin(time*3)*.15-f.y)*4;f.wt-=dt;if(f.wt<=0){f.ph='rise';f.cd=low?.9:1.5;f.vy=4;SND.roar()}}
}
const bossVul=f=>!!f&&f.ph==='weak';   // true while the boss can be hurt (the art layer reads this)
function bossMinion(f,side,y,t){const r=TIERS[t].r;f.pt.push({side,y,t:time,k:t});mkFruit(t,side*(vw/2-r-.05),y,-side*(2.4+Math.random()*3),1+Math.random()*3)}
function bossPick(f){const low=f.bhp<=f.bmax/2,rot=low?BOSS_ROT2:BOSS_ROT;let k=rot[(f.ri=(f.ri??-1)+1)%rot.length];
  const segs=[];for(const p of pads)if(p.dur)p.seg.forEach((v,i)=>{if(v>0)segs.push({p,i})});if(k==='rend'&&!segs.length)k='summon';
  f.ph='wind';f.skill=k;f.wt=k==='dive'?(low?.85:1.1):k==='rend'?1.2:1;f.w0=f.wt;SND.roar();
  if(k==='dive')f.tx=Math.max(-vw/2+f.r+.1,Math.min(vw/2-f.r-.1,(Math.random()-.5)*(vw-2*f.r)));
  if(k==='rend'){f.tg=[];for(let n=0;n<(low?4:3)&&segs.length;n++)f.tg.push(segs.splice(Math.random()*segs.length|0,1)[0])}
  if(k==='summon'){f.tg=[];const n=12;for(let i=0;i<n;i++)f.tg.push({side:i%2?1:-1,y:VH*(.03+(i>>1)/6*.36+Math.random()*.02),t:Math.random()<.5?0:Math.random()<.7?1:2})}}
function bossCast(f){const k=f.skill,low=f.bhp<=f.bmax/2;f.cd=low?.9:1.6;
  if(k==='dive'){f.ph='dive';f.x=f.tx;f.vx=0;f.vy=-15;SND.roar()}
  else{f.ph='hover';
    if(k==='rend'){for(const g of f.tg)if(pads.includes(g.p)&&g.p.seg[g.i]>0)hitThorn(g.p,g.i,999);shakeT=.25}
    if(k==='summon')for(const g of f.tg)bossMinion(f,g.side,g.y,g.t)}
  f.tg=null}
// knocked back by the player's blade mid-dive: no daze, it just flies up and goes on with its rotation (jinhao)
function bossKnock(f){f.ph='rise';f.vy=13;f.vx=0;f.cd=f.bhp<=f.bmax/2?.9:1.6;knock(f);shakeT=.25;stopFor(.06);SND.bounce();addPress();float(f.x,f.y-f.r-.3,'弹回','#7fd0e8',22)}
function bossDaze(f,sec){f.ph='weak';f.wt=f.w0=sec;f.wx=f.x;f.wy=Math.max(f.y,-VH/2+f.r+.9);f.vx=f.vy=0;f.tr=Math.max(f.tr||0,1);SND.bounce&&SND.bounce()}
function drawBossFx(now){const f=boss;if(!f||f.dead)return;const u=ch/VH,bl=.55+.45*Math.sin(now/70),q=toS(f.x,f.y),R=f.r*u;
  for(const g of f.pt||[]){const e=(time-g.t)/.6,p=toS(g.side*(vw/2-.2),g.y),r=(14+10*g.k)*Math.sin(Math.min(1,e)*Math.PI);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(now/160*g.side);   // small portal for each trickling monster
    ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,0,r*.6,r,0,0,7);ctx.fill();ctx.strokeStyle='#c8302a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r*.6,0,4);ctx.stroke();ctx.restore()}
  if(f.ph==='wind'){const k=1-f.wt/f.w0;ctx.globalAlpha=.35+.4*k;ctx.lineWidth=4+6*k;ctx.strokeStyle='#c8302a';ctx.beginPath();ctx.arc(q.x,q.y,R*(1.15+.25*k),0,7);ctx.stroke();ctx.globalAlpha=1}
  // the dive telegraph is drawn by fx.js (art layer)
  if(f.ph==='wind'&&f.skill==='rend'&&f.tg){const k=1-f.wt/f.w0;for(const g of f.tg){if(!pads.includes(g.p))continue;const a=g.p.pts[g.i],b=g.p.pts[g.i+1];if(!a||!b)continue;const m=toS((a.x+b.x)/2,(a.y+b.y)/2),s=10+8*k;
    ctx.globalAlpha=bl;ctx.strokeStyle='#000';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(m.x-s,m.y-s);ctx.lineTo(m.x+s,m.y+s);ctx.moveTo(m.x+s,m.y-s);ctx.lineTo(m.x-s,m.y+s);ctx.stroke();
    ctx.strokeStyle='#c8302a';ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.arc(m.x,m.y,s*1.5,0,7);ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}}
  if(f.ph==='wind'&&f.skill==='summon'&&f.tg){const k=1-f.wt/f.w0;for(const g of f.tg){const p=toS(g.side*(vw/2-.2),g.y),r=(10+18*k)*(1+g.t*.2);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(now/180*g.side);
    ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,0,r*.6,r,0,0,7);ctx.fill();ctx.strokeStyle='#c8302a';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,r*(.4+i*.25),i,i+3.6);ctx.stroke()}ctx.restore()}}
  if(f.ph==='weak'){const e=f.wt/f.w0,pu=.6+.4*Math.sin(now/90);   // dazed: bone glow, a shrinking timer ring and circling stars — cut now!
    // (the dazed look itself — open ribs, beating heart, spiral eyes — is drawn by boss.js)
    ctx.lineWidth=9;ctx.strokeStyle='#000';ctx.beginPath();ctx.arc(q.x,q.y,R*1.3,-Math.PI/2,-Math.PI/2+e*Math.PI*2);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#efe3c4';ctx.stroke();
    for(let i=0;i<4;i++){const an=now/260+i*Math.PI/2,x=q.x+Math.cos(an)*R*.9,y=q.y-R*1.05+Math.sin(an)*R*.22;ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.beginPath();for(let j=0;j<10;j++){const rr=j%2?4:10,a2=j*Math.PI/5;ctx.lineTo(Math.cos(a2)*rr,Math.sin(a2)*rr)}ctx.closePath();
      ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}}
  else if(f.clang>0){const a=f.clang/.2;ctx.globalAlpha=a;ctx.lineWidth=6;ctx.strokeStyle='#000';ctx.beginPath();for(let i=0;i<=6;i++){const an=i/6*Math.PI*2+.3;ctx.lineTo(q.x+Math.cos(an)*R*1.25,q.y+Math.sin(an)*R*1.25)}ctx.stroke();   // armoured: the blade glances off a hex shield
    ctx.lineWidth=3;ctx.strokeStyle='#8fa3a6';ctx.stroke();ctx.globalAlpha=1}}
function bossHit(f,a,b){const st=stroke||{};if(st.bossT&&time-st.bossT<.2)return;st.bossT=time;
  let dmg=1+M.bossDmg;
  if(M.behead&&f.ph==='dive'){dmg+=3;bossDaze(f,2.4);float(f.x,f.y+f.r+1,'斩首！','#d8382c',26)}
  else if(!bossVul(f)){f.clang=.2;f.clank=time;SND.bounce&&SND.bounce();juice(6,f.x,f.y,3);return}   // armoured: no damage outside the dazed window
  const hb=f.bhp;f.bhp=Math.max(0,f.bhp-dmg);f.flash=.15;SND.cut(5);stopFor(.05);
  if(hb>f.bmax/2&&f.bhp<=f.bmax/2){shakeT=.5;SND.roar();f.ri=-1;f.wt=Math.min(f.wt,.4)}   // half health: it gets angry and switches to the harder rotation
  splat(f.x,f.y,6,Math.atan2(b.y-a.y,b.x-a.x));juice(f.t,f.x,f.y,8);
  float(f.x+(Math.random()-.5),f.y+f.r,'-'+dmg,'#efe3c4',22);
  if(f.bhp<=0){killFruit(f);boss=null;cuts++;const an=Math.atan2(b.y-a.y,b.x-a.x);
    for(let i=0;i<3;i++)mkHalf(f.t,f.x,f.y,Math.cos(an+i)*3,4+i,an+i*2);juice(f.t,f.x,f.y,40);endRun(true)}}
function bossBreach(f){const cost=Math.round(120*Math.max(.3,M.dmg));hp=Math.max(0,hp-cost);shakeT=.6;SND.lose(true);
  float(f.x,-VH/2+1.6,'防线被撞 -'+cost,'#c8302a',26);f.y=-VH/2+f.r+.2;bossDaze(f,2);hurtT=.9;stopFor(.12);
  if(hp<=0){if(M.revive===1){M.revive=2;hp=HPM();float(0,0,'月光庇护：复活','#e0a63a',28)}else endRun(false)}}

// ---------- in-play guidance: no text, just marks ----------
// a red chevron on the defence line under every monster that is falling through the zone toward it
function drawDanger(now){if(state!=='play')return;const zt=zoneTop(),y=toS(0,-VH/2+1.75).y,bl=.6+.4*Math.sin(now/90);
  for(const f of fruits){if(f.dead||f.boss||f.vy>=0||f.y>zt+f.r)continue;const x=toS(f.x,0).x,k=Math.min(1,Math.max(.5,1-(f.y+VH/2)/(zt+VH/2)));
    ctx.globalAlpha=k*bl;ctx.fillStyle='#c8302a';ctx.strokeStyle='#000';ctx.lineWidth=3;const s=9+f.t*1.5;
    ctx.beginPath();ctx.moveTo(x-s,y-s*.9);ctx.lineTo(x,y);ctx.lineTo(x+s,y-s*.9);ctx.lineTo(x+s,y-s*.4);ctx.lineTo(x,y+s*.5);ctx.lineTo(x-s,y-s*.4);ctx.closePath();ctx.stroke();ctx.fill()}
  ctx.globalAlpha=1}
// first runs only: a ghost blade sweeps across a monster until the player has cut once,
// then a ghost vine draws itself in the defence zone until the player has grown a thorn
function drawHints(now){if(state!=='play'||ov||boss)return;
  if(!(tut&1)){const f=fruits.find(f=>!f.dead&&f.y>zoneTop());if(!f)return;const q=toS(f.x,f.y),R=Math.max(f.r*ch/VH,34),k=(now%1200)/1200;if(k>.7)return;const e=k/.7;
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(-.5);ctx.globalAlpha=Math.sin(e*Math.PI)*.9;
    ctx.strokeStyle='#000';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-R*2.2,0);ctx.lineTo(-R*2.2+R*4.4*e,0);ctx.stroke();ctx.strokeStyle='#efe3c4';ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.arc(-R*2.2+R*4.4*e,0,10,0,7);ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();ctx.restore();ctx.globalAlpha=1;return}
  if(false){const zy=zoneTop(),y=toS(0,(zy-VH/2)/2+.6).y,x0=cw*.2,x1=cw*.8,k=(now%1800)/1800;if(k>.8)return;const e=Math.min(1,k/.6),xe=x0+(x1-x0)*e;
    ctx.globalAlpha=k>.6?1-(k-.6)/.2:.9;ctx.setLineDash([12,9]);ctx.strokeStyle='#efe3c4';ctx.lineWidth=6;ctx.beginPath();for(let x=x0;x<=xe;x+=6){const yy=y+Math.sin((x-x0)/40)*6;x===x0?ctx.moveTo(x,yy):ctx.lineTo(x,yy)}ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(xe,y+Math.sin((xe-x0)/40)*6,10,0,7);ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();ctx.globalAlpha=1}}
// physics
function step(dt){
  if(M.meteor){meteorT-=dt;if(meteorT<=0){meteorT=15;const t=Math.max(1,stage),x=(Math.random()-.5)*vw*.6;mkFruit(t,x,VH/2+TIERS[t].r,0,-1.5);float(x,VH/2-1.2,'坠星魔','#e0a63a',20)}}
  time+=dt;if(M.hpRegen)hp=Math.min(HPM(),hp+dt*M.hpRegen*P.heal);
  spawnT-=dt;if(spawnT<=0){const crowd=fruits.filter(f=>!f.dead&&!f.boss).length;   // hold back while the screen is crowded or the boss is up
    if(boss||crowd>=11+stage)spawnT=.8;else{spawnWave();spawnT=P.spawn*M.spawn*(.75+Math.random()*.5)*Math.max(.675,1-.05*stage)*(stage<1&&time<16?1.9:stage<2&&time<40?1.35:1)}}   // higher stage: faster waves (growth halved, jinhao)
  for(const q of queue){q.d-=dt;if(q.d<=0){launch(q.t,q.side);q.done=1}}queue=queue.filter(q=>!q.done);
  updatePets(dt);growThorns(dt);pressStep(dt);
  if(boss)bossStep(dt);
  swallowStep();
  const live=fruits.filter(f=>!f.dead&&!f.held&&!f.boss);
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
    const a=live[i],b=live[j];if(a.dead||b.dead)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-4,rr=a.r+b.r;
    if(a.t===b.t&&!boss&&time>(a.nj||0)&&time>(b.nj||0)){
      if(d<rr){swallow(a,b);continue}
      const mg=P.magnet*M.magnet;if(mg>0&&d<rr*3.2){const k=mg*4/d*dt;a.vx+=dx*k/d;a.vy+=dy*k/d;b.vx-=dx*k/d;b.vy-=dy*k/d}
    }
  }
  for(const f of fruits){if(f.dead||f.held)continue;
    if(f.slow>0)f.slow-=dt;const md=dt*P.mspd*enemyPace()*(f.slow>0?.5:1);   // monster time (fireflies slow it down): P.mspd scales how fast monsters move, keeping the same arcs
    if(!f.boss||f.ph==='dive')f.vy-=G()*md*(f.boss?.6:1);f.vx*=.999;
    if(!f.gd&&f.vy<0&&f.y<-VH/2+.9){f.gd=1;if(Math.random()<M.guard){const w=Math.max(1.4,f.r*3),yy=f.y-f.r-.15;pads.push({pts:[{x:f.x-w/2,y:yy},{x:f.x+w/2,y:yy}],life:1.2,max:1.2,hit:new Map()});float(f.x,yy+.8,'守护藤','#c8452a',18)}}f.x+=f.vx*md;f.y+=f.vy*md;
    if(f.x-f.r<-vw/2){f.x=-vw/2+f.r;f.vx=Math.abs(f.vx)*.8}
    if(f.x+f.r>vw/2){f.x=vw/2-f.r;f.vx=-Math.abs(f.vx)*.8}
    if(f.y-f.r>VH/2+3&&f.vy>0)f.vy*=.9;
    for(const p of pads){if(f.boss&&f.ph!=='dive')break;if(time-(p.hit.get(f.id)??-9)<.25)continue;if(p.cat&&p.cd>time)continue;   // a cat rests between punches
      let s=null,a,b,si=-1;
      for(let i=1;i<p.pts.length;i++){const q=segDist(f.x,f.y,p.pts[i-1].x,p.pts[i-1].y,p.pts[i].x,p.pts[i].y);if(!s||q.d<s.d){s=q;a=p.pts[i-1];b=p.pts[i];si=i-1}}
      if(!s||s.d>f.r+.1)continue;
      let nx=-(b.y-a.y),ny=b.x-a.x;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
      if(Math.abs(ny)<.2){if((f.x-s.cx)*nx<0){nx=-nx;ny=-ny}}else if(ny<0){nx=-nx;ny=-ny}
      const side=(f.x-s.cx)*nx+(f.y-s.cy)*ny,vn=f.vx*nx+f.vy*ny;
      if(side<0||vn>=0)continue;
      if(f.boss&&f.ph==='dive'){smashThorns(s.cx,s.cy,f.r+1.6);p.hit.set(f.id,time);f.y=s.cy+ny*(f.r+.12);bossDaze(f,3.4);shakeT=.4;stopFor(.1);juice(f.t,s.cx,s.cy,10);float(f.x,f.y+f.r+.4,'挡住了！','#efe3c4',24);break}   // thorns stop the dive: a long daze
      f.vx-=2*vn*nx;f.vy-=2*vn*ny;
      const out=f.vx*nx+f.vy*ny,minOut=(9+Math.random()*2)*M.bounce;if(out<minOut){f.vx+=(minOut-out)*nx;f.vy+=(minOut-out)*ny}
      let aimed=0;if(M.aim){let g=null,gd=7;for(const o of fruits)if(o!==f&&!o.dead&&!o.held&&o.t===f.t){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<gd){gd=d;g=o}}if(g){f.vx=Math.max(-5,Math.min(5,(g.x-f.x)*1.1));aimed=1}}
      f.x=s.cx+nx*(f.r+.12);f.y=s.cy+ny*(f.r+.12);p.hit.set(f.id,time);knock(f);if(p.cat)p.cd=time+(pl('cat')>=2?1:1.6)*petCdK();if(p.dur)hitThorn(p,si,(f.boss?16:2+f.t*2)*(aimed?.5:1));juice(f.t,s.cx,s.cy,4);SND.bounce();
    }
    if(f.boss){if(f.y-f.r<-VH/2&&f.vy<0)bossBreach(f)}
    else if(f.y<-VH/2-f.r-.3&&f.vy<0)lose(f);
  }
  fruits=fruits.filter(f=>!f.dead);breakThorns();
  // progress = the highest monster alive right now; losing it drops the progress back
  {const lm=fruits.reduce((m,f)=>Math.max(m,f.t),0);maxTier=Math.max(maxTier,lm,stage)}   // progress never goes back
  for(const p of pads){if(p.dur)p.flash=Math.max(0,p.flash-dt);else p.life-=dt}pads=pads.filter(p=>p.life>0);
}
// ---------- swallowing: a monster that touches one of its own tier swallows it ----------
// f.fed = how many it has swallowed (one makes it 20% bigger, two make it evolve to the next tier).
// Art hooks: f.gulpT = performance.now() when it starts a swallow (~0.56 s), f.knockT = performance.now() when it is bounced back.
// The victim is pulled into the eater's mouth (f.swal = eater) over 0.3 s and then disappears.
function swallow(a,b){if(a.swal||b.swal)return;
  const busy=f=>f.eating&&!f.eating.dead;if(busy(a)&&busy(b))return;
  const e=busy(a)?a:busy(b)?b:(a.fed||0)!==(b.fed||0)?((a.fed||0)>(b.fed||0)?a:b):(a.id<b.id?a:b),v=e===a?b:a;
  v.swal=e;v.held={swal:1};v.st=time;v.sx=v.x;v.sy=v.y;e.eating=v;e.gulpT=performance.now();SND.bond&&SND.bond(e.t)}
function swallowStep(){for(const v of fruits){const e=v.swal;if(!e||v.dead)continue;
    if(e.dead||boss){v.swal=null;v.held=null;v.m.scale.setScalar(1);continue}   // eater gone (or the boss woke): let it go
    const k=Math.min(1,(time-v.st)/.3);v.x=v.sx+(e.x-v.sx)*k*k;v.y=v.sy+(e.y+e.r*.2-v.sy)*k*k;v.vx=v.vy=0;v.m.scale.setScalar(Math.max(.05,1-k*.85));
    e.vx*=.9;e.vy*=.9;   // the eater all but stops while it gulps
    if(k>=1){killFruit(v);e.eating=null;const fed=(e.fed||0)+1+(v.fed||0);juice(e.t,e.x,e.y,5);
      if(fed>=2||(fed>=1&&Math.random()<M.twin)){const nf=merge(e);if(nf&&fed>2){nf.fed=1;nf.r=TIERS[nf.t].r*1.2}}   // two swallowed: evolve (spare food carries over)
      else{e.fed=fed;e.r=TIERS[e.t].r*1.2}}}}
const knock=f=>{if(f&&!f.boss)f.knockT=performance.now()};
function merge(...fs){
  const n=fs.length,t=fs[0].t,x=fs.reduce((s,f)=>s+f.x,0)/n,y=fs.reduce((s,f)=>s+f.y,0)/n,vx=fs.reduce((s,f)=>s+f.vx,0)/n,vy=Math.max(fs.reduce((s,f)=>s+f.vy,0)/n,0)+3;
  for(const f of fs)killFruit(f);merges++;juice(t,x,y,10);SND.merge(t+1);
  const nt=(M.dup&&t+3<TIERS.length-1&&Math.random()<M.dup)?t+2:t+1;   // 跃升: sometimes skip a tier, never straight into the boss
  const nf=mkFruit(nt,x,y,vx,vy*M.pop,true);if(nt>t+1)float(x,y+1.4,'跃升','#a483e0',20);
  if(nt>stage&&nt<TIERS.length-1){stage=nt;spawnT=Math.max(spawnT,2.2)}   // a new record tier: a short breather (rewards now come from xp)
  stopFor(.04+.008*t);
  if(M.mergeHeal){const h=Math.round(M.mergeHeal*(5+t*2)*P.heal);hp=Math.min(HPM(),hp+h);float(x,y-.6,'+'+h+' 城防','#8aa04a',16)}
  if(pn('firefly')){const R=1.2+.5*pn('firefly'),T=pl('firefly')>=2?2.5:1.5;for(const o of fruits)if(!o.dead&&!o.boss&&Math.hypot(o.x-x,o.y-y)<R+o.r)o.slow=Math.max(o.slow||0,T)}
  if(M.shock)for(const o of fruits)if(!o.dead&&o!==nf&&Math.hypot(o.x-x,o.y-y)<2.2){o.vy=Math.max(o.vy,0)+3.5;knock(o)}
  if(nt===TIERS.length-1)startBoss(nf);
  return nf;
}

// render

// ---------- monster faces: drawn on the 2D layer over each 3D body ----------
// monsters' order, back to front: bigger tiers (and the boss) behind, older behind newer. 3D z and 2D faces both follow it,
// so a monster's face can never show through a monster that is in front of it.
const monsterOrder=()=>fruits.filter(f=>!f.dead).sort((a,b)=>(b.boss?99:b.t)-(a.boss?99:a.t)||a.id-b.id);
const faceC=PF.canvas(2,2),fctx=faceC.getContext('2d');
function faceOf(c,f,now,u){const q=toS(f.x,f.y),R=f.r*u*(f.m.scale.x||1),t=f.t,lk=Math.max(-1,Math.min(1,f.vx/6)),bl=(Math.sin(now/900+f.id*7)>.97)?.15:1;
    c.save();c.translate(q.x-R*.08,q.y-R*.06);
    const K='#000',B='#efe3c4';c.fillStyle=K;c.strokeStyle=K;c.lineJoin='round';
    // wings on the small fliers, horns on the big ones
    if(t<=2){const fl=Math.sin(now/70+f.id)*.5;for(const s of[-1,1]){c.beginPath();c.moveTo(s*R*.85,-R*.1);c.quadraticCurveTo(s*R*1.6,-R*(.9+fl),s*R*1.9,-R*(.2+fl*.6));c.quadraticCurveTo(s*R*1.45,-R*.05,s*R*1.5,R*.25);c.quadraticCurveTo(s*R*1.15,R*.05,s*R*.85,R*.25);c.fill()}}
    if(t===2)for(const s of[-1,1]){c.beginPath();c.moveTo(s*R*.3,-R*.85);c.lineTo(s*R*.62,-R*1.45);c.lineTo(s*R*.75,-R*.6);c.fill()}
    if(t===3||t>=5){const hl=t===7?1.9:t===6?1.6:1.25;for(const s of[-1,1]){c.beginPath();c.moveTo(s*R*.25,-R*.9);c.quadraticCurveTo(s*R*.55,-R*hl,s*R*(t>=6?1.05:.7),-R*(hl+.05));c.quadraticCurveTo(s*R*.75,-R*1.05,s*R*.7,-R*.68);c.fill()}
      if(t===7){c.beginPath();c.moveTo(-R*.15,-R*.95);c.lineTo(0,-R*1.55);c.lineTo(R*.15,-R*.95);c.fill()}}
    // eyes
    const E={0:[[0,-.1,.42]],1:[[0,-.15,.36]],2:[[-.3,-.15,.22],[.3,-.15,.22]],3:[[-.36,-.12,.18],[.36,-.12,.18],[0,-.5,.16]],4:[[-.32,-.22,.2],[.32,-.22,.2]],
      5:[[-.38,-.3,.14],[.38,-.3,.14],[-.2,0,.13],[.2,0,.13]],6:[[-.34,-.22,.17],[.34,-.22,.17]],7:[[-.42,-.25,.15],[.42,-.25,.15],[0,-.48,.17]]}[t];
    const glow=t===7||f.boss;
    for(const[ex,ey,er]of E){const x=ex*R,y=ey*R,r=er*R;c.beginPath();c.ellipse(x,y,r*1.15,r*bl,0,0,7);c.fillStyle=K;c.fill();
      c.beginPath();c.ellipse(x,y,r*.9,r*.85*bl,0,0,7);c.fillStyle=glow?'#ff4a2a':B;c.fill();
      if(bl>.5){c.fillStyle=K;c.beginPath();if(t===6||glow)c.ellipse(x+lk*r*.3,y,r*.18,r*.7,0,0,7);else c.arc(x+lk*r*.35,y+r*.1,r*.42,0,7);c.fill()}}
    if(t===6||glow){c.fillStyle=K;for(const s of[-1,1]){c.beginPath();c.moveTo(s*R*.62,-R*.5);c.lineTo(s*R*.12,-R*.32);c.lineTo(s*R*.62,-R*.36);c.fill()}}
    // mouths
    const mw=R*(t>=4?.62:.34),my=R*(t===0?.38:.32);c.fillStyle=K;c.beginPath();
    if(t<=1){c.ellipse(0,my,mw*.5,R*.1,0,0,7);c.fill()}
    else{c.moveTo(-mw,my-R*.05);c.quadraticCurveTo(0,my+R*(t>=4?.45:.25),mw,my-R*.05);c.quadraticCurveTo(0,my+R*.08,-mw,my-R*.05);c.fill();
      c.fillStyle=B;const n=t>=4?5:3;for(let i=0;i<n;i++){const x=-mw*.75+i*(mw*1.5/(n-1)),tw=R*.07;c.beginPath();c.moveTo(x-tw,my);c.lineTo(x,my+R*(t>=4?.17:.1));c.lineTo(x+tw,my);c.fill()}
      if(t===4||t>=6)for(const s of[-1,1]){c.beginPath();c.moveTo(s*mw*.55-R*.06,my+R*.05);c.lineTo(s*mw*.55,my+R*.36);c.lineTo(s*mw*.55+R*.06,my+R*.05);c.fill()}}
    if(f.slow>0){for(let i=0;i<4;i++){const an=now/300+i*Math.PI/2+f.id;c.globalAlpha=.6+.4*Math.sin(now/90+i);c.fillStyle='#ffe27a';c.beginPath();c.arc(Math.cos(an)*R*1.25,Math.sin(an)*R*1.25,3,0,7);c.fill()}c.globalAlpha=1}
    if(f.boss&&f.flash>0){c.globalAlpha=f.flash/.15*.7;c.fillStyle=B;c.beginPath();c.arc(R*.08,R*.06,R*1.02,0,7);c.fill()}
    c.restore()}
function drawFaces(now){const u=ch/VH;
  if(faceC.width!==ui.width||faceC.height!==ui.height){faceC.width=ui.width;faceC.height=ui.height}
  const c=fctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,faceC.width,faceC.height);c.setTransform(dpr,0,0,dpr,0,0);
  for(const f of monsterOrder()){if(!f.m.visible)continue;const q=toS(f.x,f.y),R=f.r*u*(f.m.scale.x||1);
    c.globalCompositeOperation='destination-out';c.beginPath();c.arc(q.x,q.y,R*1.06,0,7);c.fill();c.globalCompositeOperation='source-over';   // this body hides whatever was painted behind it
    faceOf(c,f,now,u)}
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(faceC,0,0);ctx.restore()}
function draw2d(){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);T={s:1,ox:0,oy:0};CLIP=null;
  const now=performance.now();ctx.lineCap='round';ctx.lineJoin='round';
  const zy=toS(0,zoneTop()).y;
  ctx.fillStyle='#000';for(let i=0;i<3;i++){const sp=18+i*7,T=(now/1000/sp+i*.37)%1,x=-40+T*(cw+80),y=ch*(.08+.07*i)+Math.sin(now/700+i*2)*14,s=7+i*2,fl=Math.sin(now/90+i*3);
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-s,y-s*fl,x-s*2.1,y-s*.4*fl);ctx.quadraticCurveTo(x-s*1.1,y+s*.1,x,y+s*.45);ctx.quadraticCurveTo(x+s*1.1,y+s*.1,x+s*2.1,y-s*.4*fl);ctx.quadraticCurveTo(x+s,y-s*fl,x,y);ctx.fill()}
  
  // the knock line (logic, half the wall): below it the blade knocks instead of cutting; faint blue, red while the pressure gauge is overheated
  if(typeof drawKnockLine==='function')drawKnockLine(now);else{const ky=toS(0,knockTop()).y;ctx.globalAlpha=.3+.12*Math.sin(now/400);ctx.fillStyle=kHot?'#c8302a':'#7fd0e8';for(let x=0;x<cw;x+=18)ctx.fillRect(x,ky,10,2);ctx.globalAlpha=1}
  ctx.font='13px Nunito,sans-serif';ctx.textAlign='right';ctx.fillStyle='rgba(239,227,196,.6)';
  
  if(typeof drawThorns==='function')drawThorns(now);else{
  for(const p of pads){if(p.cat||p.pts.length<2)continue;const sp=p.pts.map(q=>toS(q.x,q.y)),kk=i=>p.dur?Math.max(0,p.seg[Math.min(i,p.seg.length-1)]/p.max):1,
      al=p.dur?(p.root===false?.72:1):Math.min(1,p.life/p.max*3)*(p.life<.6&&Math.floor(p.life*10)%2?.4:1);   // a branch cut off from its root is dead wood: dimmer
    ctx.globalAlpha=al;const path=()=>{ctx.beginPath();sp.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y))};
    ctx.lineCap='round';
    for(let i=1;i<sp.length;i++){const k=kk(i-1),hot=p.flash>0&&p.fi===i-1,bl=k<.25&&Math.floor(now/120)%2;
      ctx.strokeStyle=hot?'#ffffff':p.root===false?'#6b5f4a':k>.5?'#efe3c4':k>.25?'#d9a42b':bl?'#5e1a10':'#c8302a';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(sp[i-1].x,sp[i-1].y);ctx.lineTo(sp[i].x,sp[i].y);ctx.stroke()}
    path();ctx.strokeStyle='#000';ctx.lineWidth=10;ctx.stroke();path();ctx.strokeStyle='#5e1a10';ctx.lineWidth=3;ctx.stroke();
    let acc=0,flip=1;ctx.fillStyle='#000';
    for(let i=1;i<sp.length;i++){const a=sp[i-1],b=sp[i],sl=Math.hypot(b.x-a.x,b.y-a.y);acc+=sl;if(acc<16)continue;acc=0;flip=-flip;
      const tx=(b.x-a.x)/(sl||1),ty=(b.y-a.y)/(sl||1),nx=-ty*flip,ny=tx*flip,cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;
      if((i*37%100)/100>kk(i-1)+.2)continue;ctx.beginPath();ctx.moveTo(cx-tx*5+nx*4,cy-ty*5+ny*4);ctx.lineTo(cx+nx*13+tx*3,cy+ny*13+ty*3);ctx.lineTo(cx+tx*5+nx*4,cy+ty*5+ny*4);ctx.fill();
      if(i%3===0){ctx.fillStyle='#b3261e';ctx.beginPath();ctx.arc(cx-nx*8,cy-ny*8,3.2,0,7);ctx.fill();ctx.fillStyle='#000'}}
    if(p.dur)for(const e of[0,1]){const q=sp[e?sp.length-1:0],o=sp[e?sp.length-2:1];
      if(p.ends[e]==='cut'){const dx=q.x-o.x,dy=q.y-o.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;   // splintered stub
        for(const[sx,len]of[[-4,13],[1,8],[5,11]]){ctx.beginPath();ctx.moveTo(q.x-uy*(sx-3),q.y+ux*(sx-3));ctx.lineTo(q.x+ux*len-uy*sx,q.y+uy*len+ux*sx);ctx.lineTo(q.x-uy*(sx+3),q.y+ux*(sx+3));ctx.closePath();ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}}
      else if(p.ends[e]==='root'){ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(q.x,q.y+4,16,7,0,0,7);ctx.fill();ctx.strokeStyle='#5e1a10';ctx.lineWidth=3;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.quadraticCurveTo(q.x+s*10,q.y+2,q.x+s*18,q.y+9);ctx.stroke()}}   // root knot
      else if(e&&p.ends[1]==='open'&&p.grow){const pu=1+.15*Math.sin(now/200+p.ph*3);ctx.beginPath();ctx.arc(q.x,q.y,6*pu,0,7);ctx.fillStyle='#000';ctx.fill();ctx.beginPath();ctx.arc(q.x,q.y,3.4*pu,0,7);ctx.fillStyle='#b3261e';ctx.fill()}}}   // growing bud
  }
  ctx.globalAlpha=1;drawBossFx(now);drawFaces(now);drawDanger(now);drawHints(now);
  const u=ch/VH;splats=splats.filter(p=>now-p.t<1400);for(const p of splats){const q=toS(p.x,p.y),a=1-(now-p.t)/1400,r=p.r*u*(1+Math.min(1,(now-p.t)/120)*.4);ctx.globalAlpha=a;ctx.fillStyle=p.c;ctx.beginPath();
    for(let i=0;i<9;i++){const an=i/9*Math.PI*2,rr2=r*(.7+.3*Math.sin(p.k+i*2.3));i?ctx.lineTo(q.x+Math.cos(an)*rr2,q.y+Math.sin(an)*rr2):ctx.moveTo(q.x+Math.cos(an)*rr2,q.y+Math.sin(an)*rr2)}ctx.fill()}ctx.globalAlpha=1;
  drawPets(now);if(typeof fxDraw==='function')fxDraw(now);
  trails=trails.filter(s=>!s.end||now-s.end<200);
  for(const s of trails){
    if(s.piece&&!s.end&&s.piece.wpts.length>1){const sp=s.piece.wpts.map(q=>toS(q.x,q.y));ctx.setLineDash([10,8]);ctx.strokeStyle='#efe3c4aa';ctx.lineWidth=5;ctx.beginPath();sp.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();ctx.setLineDash([])}
    if(s.kind==='blade'){
      const pts=s.pts.filter(p=>now-p.t<140);if(pts.length<2)continue;
      ctx.strokeStyle='rgba(239,227,196,.25)';ctx.lineWidth=3;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
      for(const pass of[0,1])for(let i=1;i<pts.length;i++){if(!pts[i].fast)continue;const k=i/pts.length;
        ctx.strokeStyle=pass?(pts[i].zone===2?'#6b2a22':pts[i].zone?'#7fd0e8':'#efe3c4'):'#000';ctx.lineWidth=pass?1+k*7:4+k*12;
        ctx.beginPath();ctx.moveTo(pts[i-1].x,pts[i-1].y);ctx.lineTo(pts[i].x,pts[i].y);ctx.stroke()}
      if(!s.end){const q=pts[pts.length-1],o=pts[Math.max(0,pts.length-4)],an=Math.atan2(q.y-o.y,q.x-o.x);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(an);
        ctx.beginPath();ctx.moveTo(-6,0);ctx.quadraticCurveTo(10,-26,34,-14);ctx.quadraticCurveTo(14,-14,4,8);ctx.closePath();ctx.fillStyle=q.zone===2?'#6b2a22':q.zone?'#7fd0e8':'#efe3c4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();
        ctx.fillStyle='#000';ctx.fillRect(-16,-3,16,6);ctx.restore()}
    }else if(s.kind==='pad'&&!s.end){
      const sp=s.wpts.map(q=>toS(q.x,q.y));if(sp.length<2)continue;
      ctx.setLineDash([10,8]);ctx.strokeStyle='#efe3c4aa';ctx.lineWidth=5;
      ctx.beginPath();sp.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();ctx.setLineDash([]);
    }else if(s.kind==='empty'){
      const pts=s.pts.slice(-12);if(pts.length<2)continue;ctx.strokeStyle='#ffffff40';ctx.lineWidth=4;
      ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
    }
  }
  ctx.textAlign='center';
  // floating text: a bit smaller, nudged so labels never sit on top of each other, never under the top bar
  const placed=[],yMin=PF.safeTop()+90;
  for(const f of [...floats].sort((a,b)=>b.life-a.life)){const p=toS(f.x,f.y),sz=f.size*.85;ctx.globalAlpha=Math.min(1,f.life*2);
    ctx.font=F(sz);const w=ctx.measureText(f.txt).width,h=sz*FS;let x=Math.max(w/2+6,Math.min(cw-w/2-6,p.x)),y=Math.max(yMin,p.y);
    for(let k=0;k<6;k++){const hit=placed.find(r=>Math.abs(r.x-x)<(r.w+w)/2&&Math.abs(r.y-y)<(r.h+h)/2);if(!hit)break;y=hit.y+(hit.h+h)/2+2}
    placed.push({x,y,w,h});ctx.lineWidth=4;ctx.strokeStyle='#000000';ctx.lineJoin='round';
    ctx.strokeText(f.txt,x,y);ctx.fillStyle=f.col;ctx.fillText(f.txt,x,y)}
  ctx.globalAlpha=1;
  if(hurtT>0||state==='won'){const a=state==='won'&&endWin?Math.max(0,endT-1)*.8:Math.min(.55,hurtT*.7);if(a>0){const g=ctx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.3,cw/2,ch/2,Math.max(cw,ch)*.75);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,state==='won'&&endWin?'rgba(239,227,196,'+a+')':'rgba(179,38,30,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch)}}
  drawUI(now);if(typeof fxTop==='function')fxTop(now);
}
function animate(dt){
  {const ord=monsterOrder(),n=ord.length,gap=Math.min(3.2,80/Math.max(1,n));ord.forEach((f,i)=>f.z=10-(n-1-i)*gap)}
  for(const f of fruits){f.m.position.set(f.x,f.y,f.z||0);f.m.rotation.y+=f.spin*dt;
    if(f.pop<1){f.pop=Math.min(1,f.pop+dt*4);const s=.6+.4*(1+2.7*Math.pow(f.pop-1,3)+1.7*Math.pow(f.pop-1,2));f.m.scale.setScalar(s)}}
  for(const h of halves){h.vy-=G()*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.life-=dt;h.o.position.set(h.x,h.y,12);h.o.rotation.z+=h.spin*dt;
    if(h.life<=0||h.y<-VH/2-2){scene.remove(h.o);h.dead=1}}
  halves=halves.filter(h=>!h.dead);
  for(const d of drops){d.vy-=G()*.6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.life-=dt;d.m.position.set(d.x,d.y,14);d.m.scale.setScalar(Math.max(.1,d.life*1.6));
    if(d.life<=0){scene.remove(d.m);d.dead=1}}
  drops=drops.filter(d=>!d.dead);
  for(const f of floats){f.y+=dt*1.2;f.life-=dt*.9}floats=floats.filter(f=>f.life>0);
}
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(state==='play'){if(hitStop>0)hitStop-=dt;else{if(slowT>0)slowT-=dt;const k=(M.slow&&hp<30?.7:1)*(slowT>0?.5:1);step(dt*k/2);step(dt*k/2)}hud();if(pend>0&&state==='play')openPick(false);else if(pts>0&&state==='play'&&typeof spendDone==='function'&&!spendDone())afterPicks(false)}
  if(hurtT>0)hurtT-=dt;
  if(state==='won'){endT-=dt;animate(dt*.3);hud();if(endT<=0)gameOver(endWin)}else if(state!=='pause')animate(hitStop>0?dt*.15:dt);
  if(shakeT>0){shakeT-=dt;const a=shakeT/.3*.25;cam.position.set((Math.random()-.5)*a,(Math.random()-.5)*a,20)}else cam.position.set(0,0,20);
  if(P.zone!==bgZone)drawBg();
  draw2d();uiTex.needsUpdate=true;renderer.clear();renderer.render(scene,cam);renderer.render(hud3,hudCam);requestAnimationFrame(loop);
}
