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
const DEF={mspd:.5,cutSpd:9,g:12,magnet:1.5,zone:.35,unitLen:2.5,charges:4,recharge:7.5,cutCharge:0,padLife:4,growEvery:3.52,tipDecay:.8,kzone:.5,pMax:100,pKnock:20,pDrain:14,pLock:3,spawn:1.8,top:4,dmg:1,heal:1};
const DMG=[4,6,9,13,18,24,32,40],HEAL=[3,4,6,8,10,13,16,20];
const SL=[['mspd','怪物速度',.2,1.5,.05],['cutSpd','斩击最低刀速',0,30,1],['g','重力',6,20,.5],['magnet','同级吸附',0,5,.1],['zone','防线区高度',.15,.5,.05],['growEvery','荆棘每段生长秒',.5,8,.04],['tipDecay','每多一倍枝头单枝速度',.3,1,.05],['kzone','反弹区占城墙比例',.2,1,.05],['pKnock','每次反弹压力',0,50,1],['pLock','过压冷却秒',.5,8,.5],['padLife','荆棘耐久',1,40,1],['spawn','出怪间隔',.6,3.5,.1],['dmg','落地伤害倍率',.25,3,.25],['heal','祝福回血倍率',.25,3,.25]];
const P={...DEF};
const M0={layers:0,forks:0,pCap:1,pCost:1,pCool:1,growSpd:1,killGrow:0,netCost:1,netLife:1,netCap:0,netFree:0,guard:0,netLen:1,bounce:1,regen:1,heal:1,combo:0,cutCharge:0,blade:0,seed:0,xpCut:1,top:0,grav:1,xp:1,twin:0,spawn:1,mergeHeal:0,dup:0,mergeNet:0,magnet:1,shock:0,pop:1,dmg:1,hpMax:0,revive:0,slow:0,splash:0,bigHeal:0,slowCut:0,aim:0,flow:0,rally:0,cutMul:1,capMul:1,steady:0,leech:0,cleave:0,bossDmg:0,behead:0,hpRegen:0,noBlue:0,meteor:0,cat:0,bird:0,frog:0,spider:0,squirrel:0,bee:0,firefly:0};
let M={...M0};
// four blessing rings, each with its own job: 斩 attack (a little lifesteal), 棘 thorn control, 愈 defence & recovery, 魇 merging & tempo
const CAT={斩:'#d8382c',棘:'#e08a2e',愈:'#8fb04a',魇:'#a483e0',切:'#9fc9c0',网:'#d0452c',抛:'#9a8cb8',合:'#e0a63a',生:'#8aa04a'};
const CARDS=[
 ['blade','斩',0,'宽刃','刀光判定范围变宽',()=>M.blade+=.22],
 ['combo','斩',1,'连斩','一刀斩 2 只就算连斩，连斩获得双倍经验',()=>M.combo=1],
 ['leech','斩',1,'饮血','一刀斩 2 只起，之后每斩 1 只回复 1 城防',()=>M.leech=1],
 ['cleave','斩',1,'顺势','斩杀时 20% 概率让随机一只伙伴的技能冷却立刻转好',()=>M.flow=.2],
 ['bossDmg','斩',2,'重斩','斩夜魇王每刀多掉 1 血',()=>M.bossDmg+=1],
 ['slowCut','斩',2,'轻拍','拍回怪物积累的压力 -30%',()=>M.pCost-=.3],
 ['behead','斩',2,'众志成城','夜魇王出现后，所有伙伴的技能冷却缩短 40%',()=>M.rally=1],
 ['netLen','棘',0,'轻藤','荆棘生长速度 +25%',()=>M.growSpd+=.25],
 ['netLife','棘',0,'坚韧藤','荆棘耐久 +35%，能多挡几次怪物',()=>M.netLife+=.35],
 ['cutCharge','棘',1,'斩魔充能','每斩杀 2 只怪物，立刻长出或修好一段荆棘',()=>M.cutCharge+=.5],
 ['netCap','棘',1,'荆棘丛生','多长一株荆棘',()=>M.layers+=1],
 ['bounce','棘',1,'荆海','再多长一株荆棘',()=>M.layers+=1],
 ['regen','棘',2,'藤蔓疯长','荆棘生长速度 +50%',()=>M.growSpd+=.5],
 ['aim','棘',2,'枝繁叶茂','每株荆棘最多多分 4 个枝头，长得更快',()=>M.forks+=4],
 ['vital','愈',0,'深根','城防上限 +20，并且每 5 秒回复 1 城防',()=>{M.hpMax+=20;M.hpRegen+=.2}],
 ['juiceShield','愈',0,'荆棘护甲','怪物冲破防线损失的城防 -30%',()=>M.dmg-=.3],
 ['mergeHeal','愈',1,'沉着应对','消灭第 4 阶段及以上的怪物时，回复（阶段 - 3）点城防',()=>M.steady=1],
 ['guard','愈',1,'静心','压力消退速度 +50%',()=>M.pCool+=.5],
 ['hpRegen','愈',1,'夜露','每秒回复 1 城防',()=>M.hpRegen+=1],
 ['slow','愈',2,'过压震波','压力满时，把防线附近的怪物全部震上去',()=>M.pBurst=1],
 ['revive','愈',2,'月光庇护','城防第一次归零时，以满城防复活',()=>M.revive=1],
 ['magnet','魇',0,'同类相吸','同级怪物（包括已结对的）互相吸引的范围和力度 +50%',()=>M.magnet+=.5],
 ['moon','魇',0,'月光轻盈','重力 -20%，怪物落得更慢',()=>M.grav-=.2],
 ['twin','魇',1,'双生魇','怪物有 20% 概率只需吞噬一只同级怪物就完成进化',()=>M.twin+=.2],
 ['dup','魇',1,'跃升','进化时有 20% 概率多跳一级',()=>M.dup+=.2],
 ['shock','魇',1,'饱腹吞噬','进化时把周围的怪物往上托起',()=>M.shock=1],
 ['noBlue','魇',2,'驱散杂鬼','不再出现第 1、2 阶段的怪物（墨团、独眼）',()=>M.noBlue=1],
 ['meteor','魇',2,'坠星魔','每 15 秒从天上落下一只当前阶段的怪物',()=>{M.meteor=1;meteorT=6}]
].map(([id,c,r,n,d,a])=>({id,c,r,n,d,a}));
let pts=0,meteorT=20,slowT=0;
const CMAP=Object.fromEntries(CARDS.map(c=>[c.id,c]));
// spiral skill tree: four arms twist out from the moon seed; each arm is a small binary tree, 1 → 2 → 4 = 7 nodes.
// nodes are in heap order: [0] root, [1][2] its two branches, [3][4] under [1], [5][6] under [2]; a node needs its parent lit
const ARM_ORDER={
 斩:['blade','combo','cleave','leech','slowCut','bossDmg','behead'],          // 宽刃 → 连斩(饮血, 轻拍) | 顺势(重斩, 众志成城)
 棘:['netLen','netCap','netLife','cutCharge','regen','bounce','aim'],          // 轻藤 → 荆棘丛生(斩魔充能, 藤蔓疯长) | 坚韧藤(荆海, 枝繁叶茂)
 愈:['vital','mergeHeal','juiceShield','hpRegen','revive','guard','slow'],     // 深根 → 沉着应对(夜露, 月光庇护) | 荆棘护甲(静心, 过压震波)
 魇:['magnet','twin','moon','dup','shock','noBlue','meteor']};                 // 同类相吸 → 双生魇(跃升, 饱腹吞噬) | 月光轻盈(驱散杂鬼, 坠星魔)
const ARMS=['斩','棘','愈','魇'].map(c=>({c,lab:c,nodes:ARM_ORDER[c],col:CAT[c]}));
const parentIx=j=>j?(j-1)>>1:-1;
let lit=new Set();
const prereq=id=>{for(const a of ARMS){const j=a.nodes.indexOf(id);if(j>=0)return j?a.nodes[parentIx(j)]:null}return null};
const canLight=id=>!lit.has(id)&&(!prereq(id)||lit.has(prereq(id)));
const frontier=()=>ARMS.flatMap(a=>a.nodes.filter(canLight)).map(id=>CMAP[id]);   // every node that can be lit right now
function lightNode(id,free){if(!canLight(id)||(!free&&pts<1))return;if(!free)pts--;lit.add(id);SND.light();CMAP[id].a();hp=Math.min(hp,HPM());charge=Math.min(charge,CAP());hudKey=''}

// animal companions: each kind can come in several (up to cap) and has 3 levels shared by all of that kind
const PETDEF={
 cat:{c:'接',cap:2,n:'功夫猫',add:['功夫猫在城墙上左右巡逻，把落下的怪物踢回上方，每次出手后歇 1.6 秒','再来一只功夫猫'],lv:['拳脚范围更大，走位更快，出手间隔缩短到 1 秒','会主动冲到最低的怪物下面']},
 bird:{c:'接',cap:3,n:'蓝雀',add:['蓝雀每 4 秒俯冲接住一个下落的怪物，托 1 秒再抛回空中','再来一只蓝雀'],lv:['每 2.8 秒出动一次','抛得更高，每次接住回复 2 城防']},
 frog:{c:'救',cap:2,n:'蛙王呱呱',add:['青蛙蹲在城防线左端，卷住身边快冲破防线的怪物，含 2.2 秒再斜着吐回空中','城防线右端再来一只'],lv:['吐得更快，1.5 秒就吐出来','每吐一次回复 3 城防']},
 squirrel:{c:'推',cap:2,n:'松鼠',add:['松鼠每 3 秒朝上方随机角度丢一颗松果，打中的怪物被击退回空中','另一边再来一只松鼠，和它对称着丢'],lv:['每 2.2 秒丢一次','一次丢两颗，散开一点']},
 bee:{c:'合',cap:4,n:'蜂蜂',add:['蜜蜂会找到一对同级怪物，把它们拉到一起','再来一只蜜蜂'],lv:['每次合成回复城防','合成时把周围的怪物向上托起']},
 spider:{c:'网',cap:2,n:'织网蛛',add:['蜘蛛在荆棘区爬，织小网挂住落下的怪物，1.5 秒后把它弹回上方','再来一只蜘蛛'],lv:['每只最多两张网，挂住 2.5 秒','松开时弹得更高']},
 firefly:{c:'合',cap:3,n:'萤火虫',add:['合体时萤火虫围住附近的怪物，让它们减速 1.5 秒','再来一群，减速范围更大'],lv:['减速更久，持续 2.5 秒','荆魂恢复速度 +40%']}};
const PK=Object.keys(PETDEF);
let PN={},PL={},pets=[],webs=[],nuts=[],sqT=0;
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
  if(k==='squirrel'){e.side=i?1:-1}
  if(k==='bee'){e.x=(Math.random()-.5)*4;e.y=4}
  if(k==='spider'){e.y=-VH/2+1.6;e.x=i?1.5:-1.5;e.tx=e.x;e.ty=e.y;e.cd=1.5}
  pets.push(e);
}
const P_=k=>pets.filter(e=>e.k===k);
function moveTo(o,tx,ty,sp,dt){const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy)||1,m=Math.min(d,sp*dt);o.x+=dx/d*m;o.y+=dy/d*m;if(Math.abs(dx)>.05)o.face=dx>0?1:-1}
function freeFruit(f){return !f.dead&&!f.held&&!f.boss}
function updatePets(dt){
  // cats with basins
  const by=zoneTop()+1.3,cl=pl('cat')   /* cats patrol the wall top: their strike line sits just above their heads */;let lows=null;
  if(cl>=3)lows=fruits.filter(f=>freeFruit(f)&&f.vy<0&&f.y<2).sort((a,b)=>a.y-b.y);
  P_('cat').forEach((e,i)=>{const w=cl>=2?2.1:1.5,sp=cl>=2?2.6:1.7,lim=vw/2-w/2-.1,tg=lows&&lows[i];
    if(tg){const d=tg.x-e.x;e.x+=Math.sign(d)*Math.min(Math.abs(d),3.8*dt);if(Math.abs(d)>.05)e.dir=Math.sign(d)}
    else{e.x+=e.dir*sp*dt;if(Math.abs(e.x)>lim)e.dir=-Math.sign(e.x)}
    e.x=Math.max(-lim,Math.min(lim,e.x));e.pad.pts=[{x:e.x-w/2,y:by},{x:e.x+w/2,y:by}]});
  // bluebirds
  const bl=pl('bird'),bcd=(bl>=2?2.8:4)*petCdK();
  for(const b of P_('bird')){
    if(b.st==='fly'){moveTo(b,Math.sin(time*.5+b.ph)*(vw/2-1),2.5+Math.sin(time*1.1+b.ph)*1.2,4,dt);b.cd-=dt;
      if(b.cd<=0){let bf=null,bd=1e9;for(const f of fruits){if(!freeFruit(f)||f.vy>=0||f.y>4||f.y<-4.5||f.t>=6)continue;const d=Math.hypot(f.x-b.x,f.y-b.y);if(d<bd){bd=d;bf=f}}
        if(bf){b.st='dive';b.f=bf}else b.cd=.5}}
    else if(b.st==='dive'){const f=b.f;if(!freeFruit(f)||f.y<-6.5){b.st='fly';b.cd=1;continue}
      moveTo(b,f.x,f.y+f.r+.25,12,dt);
      if(Math.hypot(f.x-b.x,f.y+f.r+.25-b.y)<.4){b.st='hold';b.t=1;f.held=b;if(bl>=3)hp=Math.min(HPM(),hp+2)}}
    else{const f=b.f;b.y=Math.min(b.y+1.6*dt,5);if(f.dead){b.st='fly';b.cd=bcd;continue}
      f.x=b.x;f.y=b.y-f.r-.25;f.vx=0;f.vy=0;b.t-=dt;
      if(b.t<=0){f.held=null;knock(f);f.vy=bl>=3?10:8;f.vx=(Math.random()-.5)*2.5;b.st='fly';b.cd=bcd;b.f=null}}
  }
  // frogs sit on the ends of the defence line: swallow monsters about to cross it, spit them up diagonally
  const fl=pl('frog'),nf=pn('frog');
  for(const e of P_('frog')){
    const zl=zoneTop();e.x=e.side*(vw/2-.75);e.y=zl+.5;if(e.spit)e.spit=Math.max(0,e.spit-dt);
    if(e.st==='idle'){let tf=null;
      for(const f of fruits){if(!freeFruit(f)||f.vy>=0||f.y>-VH/2+1.6+f.r||Math.abs(f.x-e.x)>2.6)continue;   // the tongue only reaches its own end of the line
      if(nf>1&&Math.sign(f.x||e.side)!==e.side)continue;if(!tf||f.y<tf.y)tf=f}
      if(tf){e.st='grab';e.f=tf;tf.held=e;e.t=.28;e.fx=tf.x;e.fy=tf.y}}
    else if(e.st==='grab'){const f=e.f;if(f.dead){e.st='idle';e.f=null;continue}e.t-=dt;const k=1-Math.max(0,e.t)/.28;
      f.x=e.fx+(e.x-e.fx)*k;f.y=e.fy+(e.y+.15-e.fy)*k;f.m.scale.setScalar(Math.max(.05,1-k*.9));
      if(e.t<=0){e.st='eat';e.t=(fl>=2?1.5:2.2)*petCdK();f.m.visible=false}}
    else if(e.st==='eat'){const f=e.f;if(f.dead){e.st='idle';e.f=null;continue}f.x=e.x;f.y=e.y+.2;e.t-=dt;
      if(e.t<=0){f.held=null;f.m.visible=true;f.pop=.2;f.x=e.x-e.side*.6;f.y=e.y+.5+f.r;f.vx=-e.side*(2.5+Math.random()*1.5);f.vy=11+Math.random()*2;knock(f);
        e.st='idle';e.f=null;e.spit=.3;if(fl>=3){hp=Math.min(HPM(),hp+3);float(e.x,e.y+1.5,'+3 城防','#8aa04a',16)}}}
  }
  // squirrels: every few seconds both throw an acorn up into the sky at the same random angle, mirrored.
  // An acorn that hits a monster knocks it back the other way (up and away); it never hurts it.
  const sl=pl('squirrel'),sq=P_('squirrel');
  if(sq.length){if(!sqT)sqT=1.5;sqT-=dt;if(sqT<=0){sqT=(sl>=2?2.2:3)*petCdK();const th=(25+Math.random()*60)*Math.PI/180;   // 25°–85° above the horizon, pointing inward
    for(const e of sq){for(const off of sl>=3?[-.2,.2]:[0]){const a=th+off,vx=-e.side*Math.cos(a)*15,vy=Math.sin(a)*15;nuts.push({x:e.x,y:e.y+.3,vx,vy,a:0})}}}}
  for(const e of sq){e.x=e.side*(vw/2-1.95);e.y=-VH/2+1.35;e.cd=sqT}   // e.cd jumps up on each throw: pets.js plays the throw animation
  for(const n of nuts){n.a+=dt*14;n.vy-=4*dt;n.x+=n.vx*dt;n.y+=n.vy*dt;if(Math.abs(n.x)>vw/2+1||n.y>VH/2+1||n.y<-VH/2-1){n.done=1;continue}
    for(const f of fruits){if(!freeFruit(f)||Math.hypot(f.x-n.x,f.y-n.y)>f.r+.25)continue;
      const sp=Math.hypot(n.vx,n.vy)||1,ux=n.vx/sp,uy=n.vy/sp;   // knock-back: reverse its fall and shove it along the acorn's flight
      f.vx=-f.vx*.4+ux*5;f.vy=Math.max(Math.abs(f.vy)*.5,0)+Math.max(2,uy*9);f.slow=0;knock(f);juice(f.t,n.x,n.y,3);SND.bounce();n.done=1;break}}
  nuts=nuts.filter(n=>!n.done);
  // bees: each claims a same-level pair and pulls it together
  const taken=new Set();
  for(const e of P_('bee')){let pr=null,bd=1e9;const L=fruits.filter(freeFruit);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.t!==b.t||taken.has(a.id)||taken.has(b.id))continue;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<bd&&d<7){bd=d;pr=[a,b]}}
    if(pr){const[a,b]=pr;taken.add(a.id);taken.add(b.id);const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      moveTo(e,mx+Math.cos(time*5+e.ph)*.4,my+.5+Math.sin(time*6+e.ph)*.3,8,dt);
      if(Math.hypot(e.x-mx,e.y-my)<1.6){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=5*dt;a.vx+=dx/d*k;a.vy+=dy/d*k;b.vx-=dx/d*k;b.vy-=dy/d*k;e.busy=1}else e.busy=0}
    else{e.busy=0;moveTo(e,Math.sin(time*.4+e.ph)*(vw/2-1),4+Math.sin(time*.9+e.ph),3,dt)}}
  // spiders weave webs in the net zone that hang fruit for a moment
  const spl=pl('spider'),lo=-VH/2+1.6,zt=zoneTop()-.5;
  for(const e of P_('spider')){
    if(Math.hypot(e.tx-e.x,e.ty-e.y)<.2){e.tx=(Math.random()-.5)*(vw-1.6);e.ty=lo+Math.random()*Math.max(.2,zt-lo)}
    moveTo(e,e.tx,e.ty,1.6,dt);e.cd-=dt;
    if(e.cd<=0&&webs.filter(w=>w.o===e).length<(spl>=2?2:1)){webs.push({o:e,x:e.x,y:e.y,r:.8,life:9,f:null,t:0,g:0});e.cd=3*petCdK()}}
  for(const w of webs){w.life-=dt;w.g=Math.min(1,w.g+dt*2);
    if(!w.f){for(const f of fruits)if(freeFruit(f)&&f.vy<0&&Math.hypot(f.x-w.x,f.y-w.y)<w.r+f.r*.3){w.f=f;f.held=w;f.vx=f.vy=0;w.t=spl>=2?2.5:1.5;break}
      if(w.life<=0)w.done=1}
    else{const f=w.f;if(f.dead){w.done=1;continue}const k=Math.min(1,dt*8);f.x+=(w.x-f.x)*k;f.y+=(w.y-f.y)*k;w.t-=dt;
      if(w.t<=0){f.held=null;knock(f);f.vy=spl>=3?10:7;f.vx=(Math.random()-.5);w.done=1}}}
  webs=webs.filter(w=>!w.done);
}
const petCdK=()=>(M.rally&&boss)?.6:1;   // 众志成城: companions recover 40% faster once the boss is up
function petReset(){   // 顺势: one random companion's skill is ready again at once
  const opts=[];for(const p of pads)if(p.cat&&p.cd>time)opts.push(()=>{p.cd=0});
  for(const e of pets){if(e.k==='bird'&&e.st==='fly'&&e.cd>0)opts.push(()=>{e.cd=0});if(e.k==='frog'&&e.st==='eat'&&e.t>0)opts.push(()=>{e.t=0});if(e.k==='spider'&&e.cd>0)opts.push(()=>{e.cd=0})}
  if(pn('squirrel')&&sqT>.05)opts.push(()=>{sqT=.01});
  if(!opts.length)return false;opts[Math.floor(Math.random()*opts.length)]();return true}
function clearPets(){pets=[];webs=[];nuts=[];sqT=0;PN={};PL={};pads=pads.filter(p=>!p.cat);for(const f of fruits)if(f.held){f.held=null;f.m.visible=true;f.m.scale.setScalar(1)}}
const G=()=>P.g*M.grav,HPM=()=>HPMAX+M.hpMax,CAP=()=>(P.charges+M.netCap)*M.capMul;
let lvl=1,pend=0,stage=0;
const VH=16,HPMAX=100,PADMAX=5.5,PADMIN=.9;
