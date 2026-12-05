// 夜魇防线 · Game data: fruit tiers, tuning defaults, blessing cards and tree, animal companions (logic + drawing).
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
const TIERS=[
 {n:'墨团',c:0x3f5a5e,f:0x9fe0c0,r:.30,v:10},
 {n:'独眼',c:0xb3261e,f:0xff9a7a,r:.38,v:20},
 {n:'蝠耳',c:0xd9682b,f:0xffc07a,r:.47,v:40},
 {n:'三目',c:0xdcb43a,f:0xe8e08a,r:.57,v:70},
 {n:'獠牙',c:0x5a7a3a,f:0xb8e07a,r:.68,v:110},
 {n:'四瞳',c:0xcfc2a0,f:0xfff0d0,r:.80,v:160},
 {n:'角魔',c:0x6a4a7a,f:0xd0a0ff,r:.92,v:220},
 {n:'夜魇王',c:0x8a1a1a,f:0xff5040,r:1.06,v:300}];
const DEF={mspd:.5,cutSpd:9,g:12,magnet:1.5,zone:.35,unitLen:2.5,charges:4,recharge:8,cutCharge:.35,padLife:8,spawn:1.8,top:4,dmg:1,heal:1};
const DMG=[4,6,9,13,18,24,32,40],HEAL=[3,4,6,8,10,13,16,20];
const SL=[['mspd','怪物速度',.2,1.5,.05],['cutSpd','斩击最低刀速',0,30,1],['g','重力',6,20,.5],['magnet','同级吸附',0,5,.1],['zone','防线区高度',.15,.5,.05],['unitLen','每格荆魂可画长度',1,6,.25],['charges','荆魂上限（格）',1,8,1],['recharge','荆魂每格恢复秒',2,30,1],['cutCharge','每斩回复荆魂',0,1,.05],['padLife','荆棘耐久',6,80,2],['spawn','出怪间隔',.6,3.5,.1],['top','最大出怪级',1,5,1],['dmg','落地伤害倍率',.25,3,.25],['heal','祝福回血倍率',.25,3,.25]];
const P={...DEF};
const M0={netCost:1,netLife:1,netCap:0,netFree:0,guard:0,netLen:1,bounce:1,regen:1,heal:1,combo:0,cutCharge:0,blade:0,seed:0,xpCut:1,top:0,grav:1,xp:1,twin:0,spawn:1,mergeHeal:0,dup:0,mergeNet:0,magnet:1,shock:0,pop:1,dmg:1,hpMax:0,revive:0,slow:0,splash:0,bigHeal:0,slowCut:0,aim:0,leech:0,cleave:0,bossDmg:0,behead:0,hpRegen:0,noBlue:0,meteor:0,cat:0,bird:0,frog:0,spider:0,squirrel:0,bee:0,firefly:0};
let M={...M0};
// four blessing rings, each with its own job: 斩 attack (a little lifesteal), 棘 thorn control, 愈 defence & recovery, 魇 merging & tempo
const CAT={斩:'#d8382c',棘:'#e08a2e',愈:'#8fb04a',魇:'#a483e0',切:'#9fc9c0',网:'#d0452c',抛:'#9a8cb8',合:'#e0a63a',生:'#8aa04a'};
const CARDS=[
 ['blade','斩',0,'宽刃','刀光判定范围变宽',()=>M.blade+=.22],
 ['combo','斩',1,'连斩','一刀斩 2 只就算连斩，连斩回复的荆魂翻倍',()=>M.combo=1],
 ['leech','斩',1,'饮血','连斩时，每多斩 1 只回复 1 城防',()=>M.leech=1],
 ['cleave','斩',1,'溅血','斩杀时 35% 概率顺势劈开身旁一只不比它大的怪物',()=>M.cleave=.35],
 ['bossDmg','斩',2,'重斩','斩夜魇王每刀多掉 1 血',()=>M.bossDmg+=1],
 ['slowCut','斩',2,'月光刃','一刀连斩 4 只，时间放慢 1.5 秒',()=>M.slowCut=1],
 ['behead','斩',2,'斩首','斩中正在俯冲的夜魇王会打断俯冲，并多掉 2 血',()=>M.behead=1],
 ['netLen','棘',0,'轻藤','画荆棘消耗的荆魂 -25%',()=>M.netCost-=.25],
 ['netLife','棘',0,'坚韧藤','荆棘耐久 +50%，能多挡几次怪物',()=>M.netLife+=.5],
 ['cutCharge','棘',1,'斩魔充能','每斩一只怪物，额外回复 0.2 格荆魂',()=>M.cutCharge+=.2],
 ['netCap','棘',1,'荆魂之瓮','荆魂上限 +1 格，并立刻补满 1 格',()=>{M.netCap++;charge+=1}],
 ['bounce','棘',1,'弹力藤','荆棘把怪物弹得更高，在空中停留更久',()=>M.bounce+=.2],
 ['regen','棘',2,'藤蔓疯长','荆魂自然恢复速度 +60%',()=>M.regen+=.6],
 ['aim','棘',2,'牵引藤','从荆棘弹起的怪物会飞向最近的同级怪物',()=>M.aim=1],
 ['vital','愈',0,'深根','城防上限 +20，并回复 20',()=>{M.hpMax+=20;hp+=20}],
 ['juiceShield','愈',0,'荆棘护甲','怪物冲破防线损失的城防 -20%',()=>M.dmg-=.2],
 ['mergeHeal','愈',1,'合体回血','每次三合一回复城防，合出的怪物越大回得越多',()=>M.mergeHeal+=1],
 ['guard','愈',1,'守护藤','怪物快冲破防线时，30% 概率长出一段藤挡住它',()=>M.guard+=.3],
 ['hpRegen','愈',1,'夜露','每 4 秒回复 1 城防',()=>M.hpRegen+=.25],
 ['slow','愈',2,'危急时缓','城防低于 30 时，时间流速 -30%',()=>M.slow=1],
 ['revive','愈',2,'月光庇护','城防第一次归零时，以 40 点城防复活',()=>M.revive=1],
 ['magnet','魇',0,'同类相吸','同级怪物（包括已结对的）互相吸引的范围和力度 +50%',()=>M.magnet+=.5],
 ['moon','魇',0,'月光轻盈','重力 -12%，怪物落得更慢',()=>M.grav-=.12],
 ['twin','魇',1,'双生魇','成组飞来的同级怪物 40% 概率多来一只，更容易凑齐三只',()=>M.twin+=.4],
 ['dup','魇',1,'分株','三合一时 30% 概率多留下一只原等级的怪物',()=>M.dup+=.3],
 ['shock','魇',1,'合体冲击','三合一时把周围的怪物往上托起',()=>M.shock=1],
 ['noBlue','魇',2,'驱散杂鬼','不再出现墨团，最小从独眼开始',()=>M.noBlue=1],
 ['meteor','魇',2,'坠星魔','每 20 秒从天上落下一只当前阶段的怪物',()=>{M.meteor=1;meteorT=6}]
].map(([id,c,r,n,d,a])=>({id,c,r,n,d,a}));
let pts=0,meteorT=20,slowT=0;
const CMAP=Object.fromEntries(CARDS.map(c=>[c.id,c]));
// spiral skill tree: four arms twist out from the moon seed; each node needs the one before it
const ARMS=['斩','棘','愈','魇'].map(c=>[c,c,CARDS.filter(x=>x.c===c).map(x=>x.id)]).map(([c,lab,nodes])=>({c,lab,nodes,col:CAT[c]}));
let lit=new Set();
const prereq=id=>{for(const a of ARMS){const j=a.nodes.indexOf(id);if(j>=0)return j?a.nodes[j-1]:null}return null};
const canLight=id=>!lit.has(id)&&(!prereq(id)||lit.has(prereq(id)));
const frontier=()=>ARMS.map(a=>a.nodes.find(id=>!lit.has(id))).filter(Boolean).map(id=>CMAP[id]);
function lightNode(id,free){if(!canLight(id)||(!free&&pts<1))return;if(!free)pts--;lit.add(id);SND.light();CMAP[id].a();hp=Math.min(hp,HPM());charge=Math.min(charge,CAP());hudKey=''}

// animal companions: each kind can come in several (up to cap) and has 3 levels shared by all of that kind
const PETDEF={
 cat:{c:'接',cap:2,n:'功夫猫',add:['功夫猫在底部左右走位，出拳飞踢把落下的怪物打回去','再来一只功夫猫'],lv:['拳脚范围更大，走位更快','会主动冲到最低的怪物下面']},
 bird:{c:'接',cap:3,n:'蓝雀',add:['蓝雀每 6 秒俯冲接住一个下落的怪物，托 1 秒再抛回空中','再来一只蓝雀'],lv:['每 4 秒出动一次','抛得更高，每次接住回复 2 城防']},
 frog:{c:'救',cap:2,n:'蛙王呱呱',add:['青蛙蹲在城防线左端，伸舌头卷住快冲破底部的怪物，吞下再斜着吐回空中','城防线右端再来一只'],lv:['消化更快，0.6 秒就吐出来','每吐一次回复 3 城防']},
 squirrel:{c:'切',cap:2,n:'松鼠',add:['松鼠每 10 秒扔一颗松果，自动打掉最小的怪物','另一边再来一只松鼠'],lv:['每 6 秒扔一次','一次扔两颗']},
 bee:{c:'合',cap:4,n:'蜂蜂',add:['蜜蜂会找到一对同级怪物，把它们拉到一起','再来一只蜜蜂'],lv:['每次合成回复城防','合成时把周围的怪物向上托起']},
 spider:{c:'网',cap:2,n:'织网蛛',add:['蜘蛛在荆棘区爬，织小网挂住落下的怪物，1.5 秒后松开','再来一只蜘蛛'],lv:['每只最多两张网，挂住 2.5 秒','松开时把怪物向上弹起']},
 firefly:{c:'合',cap:3,n:'萤火虫',add:['合体时萤火虫围住附近的怪物，让它们减速 1.5 秒','再来一群，减速范围更大'],lv:['减速更久，持续 2.5 秒','荆魂恢复速度 +40%']}};
const PK=Object.keys(PETDEF);
let PN={},PL={},pets=[],webs=[],nuts=[];
const pn=k=>PN[k]||0,pl=k=>PL[k]||0;
const petAvail=k=>pn(k)<PETDEF[k].cap||pl(k)<3;
function addPet(k){if(pn(k)>=PETDEF[k].cap)return;PN[k]=pn(k)+1;if(!PL[k])PL[k]=1;spawnPet(k,PN[k]-1)}
function lvPet(k){if(!pn(k)||pl(k)>=3)return;PL[k]=pl(k)+1;const L=PL[k];
  if(k==='bee'&&L===2)M.mergeHeal+=1;if(k==='bee'&&L===3)M.shock=1;
  if(k==='firefly'&&L===3)M.regen+=.4}
function spawnPet(k,i){
  const e={k,i,x:0,y:0,face:1,ph:Math.random()*6};
  if(k==='cat'){e.x=i?2:-2;e.dir=i?-1:1;e.pad={pts:[{x:0,y:0},{x:1,y:0}],life:1e9,max:1e9,hit:new Map(),cat:1};pads.push(e.pad)}
  if(k==='bird'){e.x=(Math.random()-.5)*4;e.y=3;e.st='fly';e.cd=2+i*1.5}
  if(k==='frog'){e.side=i?1:-1;e.st='idle'}
  if(k==='squirrel'){e.side=i?-1:1;e.cd=3+i*3}
  if(k==='bee'){e.x=(Math.random()-.5)*4;e.y=4}
  if(k==='spider'){e.y=-VH/2+1.6;e.x=i?1.5:-1.5;e.tx=e.x;e.ty=e.y;e.cd=1.5}
  pets.push(e);
}
const P_=k=>pets.filter(e=>e.k===k);
function moveTo(o,tx,ty,sp,dt){const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy)||1,m=Math.min(d,sp*dt);o.x+=dx/d*m;o.y+=dy/d*m;if(Math.abs(dx)>.05)o.face=dx>0?1:-1}
function freeFruit(f){return !f.dead&&!f.held&&!f.boss}
function updatePets(dt){
  // cats with basins
  const by=-VH/2+2.1,cl=pl('cat');let lows=null;
  if(cl>=3)lows=fruits.filter(f=>freeFruit(f)&&f.vy<0&&f.y<2).sort((a,b)=>a.y-b.y);
  P_('cat').forEach((e,i)=>{const w=cl>=2?2.1:1.5,sp=cl>=2?2.6:1.7,lim=vw/2-w/2-.1,tg=lows&&lows[i];
    if(tg){const d=tg.x-e.x;e.x+=Math.sign(d)*Math.min(Math.abs(d),3.8*dt);if(Math.abs(d)>.05)e.dir=Math.sign(d)}
    else{e.x+=e.dir*sp*dt;if(Math.abs(e.x)>lim)e.dir=-Math.sign(e.x)}
    e.x=Math.max(-lim,Math.min(lim,e.x));e.pad.pts=[{x:e.x-w/2,y:by},{x:e.x+w/2,y:by}]});
  // bluebirds
  const bl=pl('bird'),bcd=bl>=2?4:6;
  for(const b of P_('bird')){
    if(b.st==='fly'){moveTo(b,Math.sin(time*.5+b.ph)*(vw/2-1),2.5+Math.sin(time*1.1+b.ph)*1.2,4,dt);b.cd-=dt;
      if(b.cd<=0){let bf=null,bd=1e9;for(const f of fruits){if(!freeFruit(f)||f.vy>=0||f.y>4||f.y<-4.5||f.t>=6)continue;const d=Math.hypot(f.x-b.x,f.y-b.y);if(d<bd){bd=d;bf=f}}
        if(bf){b.st='dive';b.f=bf}else b.cd=.5}}
    else if(b.st==='dive'){const f=b.f;if(!freeFruit(f)||f.y<-6.5){b.st='fly';b.cd=1;continue}
      moveTo(b,f.x,f.y+f.r+.25,12,dt);
      if(Math.hypot(f.x-b.x,f.y+f.r+.25-b.y)<.4){b.st='hold';b.t=1;f.held=b;if(bl>=3)hp=Math.min(HPM(),hp+2)}}
    else{const f=b.f;b.y=Math.min(b.y+1.6*dt,5);if(f.dead){b.st='fly';b.cd=bcd;continue}
      f.x=b.x;f.y=b.y-f.r-.25;f.vx=0;f.vy=0;b.t-=dt;
      if(b.t<=0){f.held=null;f.vy=bl>=3?10:8;f.vx=(Math.random()-.5)*2.5;b.st='fly';b.cd=bcd;b.f=null}}
  }
  // frogs sit on the ends of the defence line: swallow monsters about to cross it, spit them up diagonally
  const fl=pl('frog'),nf=pn('frog');
  for(const e of P_('frog')){
    const zl=zoneTop();e.x=e.side*(vw/2-.75);e.y=zl+.5;if(e.spit)e.spit=Math.max(0,e.spit-dt);
    if(e.st==='idle'){let tf=null;
      for(const f of fruits){if(!freeFruit(f)||f.vy>=0||f.y>-VH/2+1.6+f.r)continue;if(nf>1&&Math.sign(f.x||e.side)!==e.side)continue;if(!tf||f.y<tf.y)tf=f}
      if(tf){e.st='grab';e.f=tf;tf.held=e;e.t=.28;e.fx=tf.x;e.fy=tf.y}}
    else if(e.st==='grab'){const f=e.f;if(f.dead){e.st='idle';e.f=null;continue}e.t-=dt;const k=1-Math.max(0,e.t)/.28;
      f.x=e.fx+(e.x-e.fx)*k;f.y=e.fy+(e.y+.15-e.fy)*k;f.m.scale.setScalar(Math.max(.05,1-k*.9));
      if(e.t<=0){e.st='eat';e.t=fl>=2?.6:1.2;f.m.visible=false}}
    else if(e.st==='eat'){const f=e.f;if(f.dead){e.st='idle';e.f=null;continue}f.x=e.x;f.y=e.y+.2;e.t-=dt;
      if(e.t<=0){f.held=null;f.m.visible=true;f.pop=.2;f.x=e.x-e.side*.6;f.y=e.y+.5+f.r;f.vx=-e.side*(2.5+Math.random()*1.5);f.vy=11+Math.random()*2;
        e.st='idle';e.f=null;e.spit=.3;if(fl>=3){hp=Math.min(HPM(),hp+3);float(e.x,e.y+1.5,'+3 城防','#8aa04a',16)}}}
  }
  // squirrels throw acorns that auto-harvest the smallest fruit
  const sl=pl('squirrel');
  for(const e of P_('squirrel')){e.x=e.side*(vw/2-1.95);e.y=-VH/2+1.35;e.cd-=dt;
    if(e.cd<=0){e.cd=sl>=2?6:10;
      const cand=fruits.filter(f=>freeFruit(f)&&!f.nut&&f.y>-6&&f.y<VH/2-.5).sort((a,b)=>a.t-b.t).slice(0,sl>=3?2:1);
      for(const f of cand){f.nut=1;nuts.push({x:e.x,y:e.y+.3,f,a:0})}}}
  for(const n of nuts){const f=n.f;n.a+=dt*12;if(f.dead){n.done=1;continue}if(f.held){f.nut=0;n.done=1;continue}moveTo(n,f.x,f.y,16,dt);
    if(Math.hypot(f.x-n.x,f.y-n.y)<f.r){n.done=1;slice(f,{x:f.x-1,y:f.y+.3},{x:f.x+1,y:f.y-.3})}}
  nuts=nuts.filter(n=>!n.done);
  // bees: each claims a same-level pair and pulls it together
  const taken=new Set();
  for(const e of P_('bee')){let pr=null,bd=1e9;const L=fruits.filter(freeFruit);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.t!==b.t||taken.has(a.id)||taken.has(b.id))continue;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<bd&&d<7){bd=d;pr=[a,b]}}
    if(pr){const[a,b]=pr;taken.add(a.id);taken.add(b.id);const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      moveTo(e,mx+Math.cos(time*5+e.ph)*.4,my+.5+Math.sin(time*6+e.ph)*.3,8,dt);
      if(Math.hypot(e.x-mx,e.y-my)<1.6){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=3.4*dt;a.vx+=dx/d*k;a.vy+=dy/d*k;b.vx-=dx/d*k;b.vy-=dy/d*k;e.busy=1}else e.busy=0}
    else{e.busy=0;moveTo(e,Math.sin(time*.4+e.ph)*(vw/2-1),4+Math.sin(time*.9+e.ph),3,dt)}}
  // spiders weave webs in the net zone that hang fruit for a moment
  const spl=pl('spider'),lo=-VH/2+1.6,zt=zoneTop()-.5;
  for(const e of P_('spider')){
    if(Math.hypot(e.tx-e.x,e.ty-e.y)<.2){e.tx=(Math.random()-.5)*(vw-1.6);e.ty=lo+Math.random()*Math.max(.2,zt-lo)}
    moveTo(e,e.tx,e.ty,1.6,dt);e.cd-=dt;
    if(e.cd<=0&&webs.filter(w=>w.o===e).length<(spl>=2?2:1)){webs.push({o:e,x:e.x,y:e.y,r:.8,life:9,f:null,t:0,g:0});e.cd=3}}
  for(const w of webs){w.life-=dt;w.g=Math.min(1,w.g+dt*2);
    if(!w.f){for(const f of fruits)if(freeFruit(f)&&f.vy<0&&Math.hypot(f.x-w.x,f.y-w.y)<w.r+f.r*.3){w.f=f;f.held=w;f.vx=f.vy=0;w.t=spl>=2?2.5:1.5;break}
      if(w.life<=0)w.done=1}
    else{const f=w.f;if(f.dead){w.done=1;continue}const k=Math.min(1,dt*8);f.x+=(w.x-f.x)*k;f.y+=(w.y-f.y)*k;w.t-=dt;
      if(w.t<=0){f.held=null;f.vy=spl>=3?9:0;f.vx=(Math.random()-.5);w.done=1}}}
  webs=webs.filter(w=>!w.done);
}
function clearPets(){pets=[];webs=[];nuts=[];PN={};PL={};pads=pads.filter(p=>!p.cat);for(const f of fruits)if(f.held){f.held=null;f.m.visible=true;f.m.scale.setScalar(1)}}
const G=()=>P.g*M.grav,HPM=()=>HPMAX+M.hpMax,CAP=()=>P.charges+M.netCap;
let lvl=1,pend=0,stage=0;
const VH=16,HPMAX=100,PADMAX=5.5,PADMIN=.9;
