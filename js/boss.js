// 夜魇防线 · Boss art: 夜魇王 drawn as a 2D ink figure on a 3D plane that sits at the boss's depth,
// so monsters in front of it still cover it. Only reads boss state; the rules live in game.js.
// Looks: GUARD (can't be hurt) = wings wrapped, ribcage shut, bone plates orbiting, eyes slitted.
//        WEAK  (bossVul, the only phase it can be hurt) = plates fall away, wings hang open, ribs swing wide on a beating red heart, spiral eyes, tongue out.
//        WIND  (casting)       = eyes blaze, jaw drops, claws rise; DIVE = wings swept back with speed streaks.
const BOSS_PX=512,BOSS_R=92;   // canvas size and boss radius on it, in px
const BV={c:null,tex:null,mesh:null,f:null,vul:0,wind:0,dive:0,open:.5,sag:0,t:0,plates:null,last:0};
const bossIsVul=f=>typeof bossVul==='function'?!!bossVul(f):(f.ph==='stun'||f.ph==='weak'||f.vul>0);
function bossSetup(){if(BV.c)return;BV.c=PF.canvas(BOSS_PX,BOSS_PX);BV.tex=new THREE.CanvasTexture(BV.c);BV.tex.minFilter=THREE.LinearFilter;BV.tex.generateMipmaps=false;
  BV.mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:BV.tex,transparent:true,depthWrite:false}))}
const bLerp=(a,b,k)=>a+(b-a)*k;
function bossUpdate(now){
  const f=boss&&!boss.dead?boss:null;
  if(!f){if(BV.f){scene.remove(BV.mesh);BV.f=null}return}
  bossSetup();if(BV.f!==f){BV.f=f;scene.add(BV.mesh);BV.vul=0;BV.wind=0;BV.dive=0;BV.plates=null;BV.last=now}
  f.m.visible=false;   // the 3D ball is replaced by the drawing
  const dt=Math.min(.05,(now-BV.last)/1000);BV.last=now;BV.t+=dt;const k=1-Math.pow(.0005,dt);
  const vul=bossIsVul(f),wind=f.ph==='wind',dive=f.ph==='dive';
  BV.vul=bLerp(BV.vul,vul?1:0,k*.9);BV.wind=bLerp(BV.wind,wind?1:0,k*1.4);BV.dive=bLerp(BV.dive,dive?1:0,k*1.4);
  BV.open=bLerp(BV.open,dive?1.15:vul?1:wind?.85:.3,k);
  const W=BOSS_PX/BOSS_R*f.r;BV.mesh.scale.set(W,W,1);BV.mesh.position.set(f.x,f.y-.04*W+BV.vul*.55*f.r,(f.z||0)+.01);   // when dazed, lift the art so the open heart sits on the hit circle
  if(now-(BV.dn||0)>=33||f.ph!==BV.lph){BV.dn=now;BV.lph=f.ph;bossDraw(BV.c.getContext('2d'),f,now);BV.tex.needsUpdate=true}}   // perf: redraw + re-upload the 512px texture at most ~30 times a second
{const _an=animate;animate=function(dt){_an.apply(this,arguments);bossUpdate(performance.now())}}
{const _fo=faceOf;faceOf=function(c,f){if(f.boss)return;return _fo.apply(this,arguments)}}

// ---------- drawing ----------
function bossDraw(c,f,now){
  const R=BOSS_R,K='#000',B='#efe3c4',RED='#b3261e',HOT='#ff4a2a',t=BV.t,vul=BV.vul,wd=BV.wind,dv=BV.dive,en=f.bhp<=f.bmax/2,
    breathe=Math.sin(t*2.2),shake=wd>.3?Math.sin(now/22)*2.2*wd:0,
    wk=f.ph==='wind'&&f.w0?1-f.wt/f.w0:0;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,BOSS_PX,BOSS_PX);
  c.setTransform(1,0,0,1,BOSS_PX/2+shake,BOSS_PX/2+R*.1);c.rotate(Math.sin(t*1.3)*.04*vul+(f.vx||0)*.006);
  c.lineJoin='round';c.lineCap='round';
  const ink=(w)=>{c.lineWidth=w;c.strokeStyle=K;c.stroke()};
  // ---- bone plates: orbit while guarded (back half here), fall away when weak
  if(!BV.plates)BV.plates=Array.from({length:6},(_,i)=>({a:i/6*Math.PI*2,dy:0}));
  const plate=(p,front)=>{const a=p.a+t*.9,x=Math.cos(a)*R*1.7,y=Math.sin(a)*R*.42-R*.05+p.dy,z=Math.sin(a);if((z>0)!==front)return;
    const al=1-vul;if(al<.03)return;c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(a*.5);const s=R*(.2+.06*z);
    c.beginPath();c.moveTo(0,-s*1.3);c.lineTo(s*.8,-s*.2);c.lineTo(s*.5,s);c.lineTo(-s*.5,s);c.lineTo(-s*.8,-s*.2);c.closePath();c.fillStyle=front?B:'#b8ab90';c.fill();ink(4);
    c.beginPath();c.moveTo(0,-s*.7);c.lineTo(0,s*.5);c.moveTo(-s*.35,0);c.lineTo(s*.35,0);ink(3);c.restore()};
  for(const p of BV.plates){p.dy=vul>.05?Math.min(R*1.6,p.dy+R*.06*vul):Math.max(0,p.dy-R*.08)}
  for(const p of BV.plates)plate(p,false);
  // a faint ward ring while guarded
  if(vul<.95){c.save();c.globalAlpha=(1-vul)*.5;c.setLineDash([R*.18,R*.12]);c.lineDashOffset=-t*40;c.beginPath();c.ellipse(0,-R*.05,R*1.7,R*.42,0,0,7);c.lineWidth=3;c.strokeStyle=B;c.stroke();c.setLineDash([]);c.restore()}
  // ---- cloak wings: tattered, bone fingers; folded in front when guarded, flung wide when weak, swept back in a dive
  const op=BV.open;
  for(const s of[-1,1]){c.save();c.scale(s,1);const fl=Math.sin(t*(2+wd*6))*.08*(1-vul*.6),lift=dv*.5-vul*.25,
      sx=R*.55,sy=-R*.25,tipX=R*(1.1+1.15*op),tipY=-R*(.9+lift+fl*3),
      ribs=[[tipX,tipY],[R*(1.0+1.05*op),-R*(.1+lift*.6)],[R*(.85+.85*op),R*(.55-lift*.3)],[R*(.6+.5*op),R*(1.1)]];
    c.beginPath();c.moveTo(sx,sy);for(let i=0;i<ribs.length;i++){const[x,y]=ribs[i],nx=i<ribs.length-1?ribs[i+1]:[R*.45,R*1.15];
      c.lineTo(x,y);c.quadraticCurveTo((x+nx[0])/2-R*.05,(y+nx[1])/2-R*.12,nx[0],nx[1])}
    c.lineTo(R*.3,R*.6);c.closePath();c.fillStyle='#120c0e';c.fill();ink(5);
    c.beginPath();for(const[x,y]of ribs){c.moveTo(sx,sy);c.quadraticCurveTo((sx+x)/2,(sy+y)/2-R*.15,x,y)}c.lineWidth=4;c.strokeStyle='#4a3a34';c.stroke();
    c.beginPath();c.arc(tipX,tipY,R*.05,0,7);c.fillStyle=B;c.fill();ink(2);
    // claw hanging from each wing tip
    c.beginPath();c.moveTo(tipX,tipY);c.lineTo(tipX+R*.16,tipY-R*.18);c.lineTo(tipX+R*.06,tipY+R*.02);c.fillStyle=B;c.fill();ink(2);
    c.restore()}
  // dive streaks
  if(dv>.05){c.save();c.globalAlpha=dv*.8;c.strokeStyle=B;c.lineWidth=4;for(let i=0;i<7;i++){const x=(i-3)*R*.32,l=R*(.8+((i*37+now/20)%60)/60);c.beginPath();c.moveTo(x,-R*1.1-l);c.lineTo(x,-R*1.1);c.stroke()}c.restore()}
  // ---- ram horns behind the head
  for(const s of[-1,1]){c.save();c.scale(s,1);c.beginPath();c.moveTo(R*.35,-R*.85);c.bezierCurveTo(R*1.1,-R*1.35,R*1.45,-R*.6,R*1.05,-R*.25);c.bezierCurveTo(R*.95,-R*.1,R*.75,-R*.25,R*.85,-R*.4);
    c.bezierCurveTo(R*1.05,-R*.65,R*.85,-R*1.0,R*.45,-R*.62);c.closePath();c.fillStyle='#d9cba8';c.fill();ink(5);
    c.beginPath();for(let i=1;i<5;i++){const a=i/5;c.moveTo(R*(.45+.6*a),-R*(.95+.2*Math.sin(a*3)));c.lineTo(R*(.55+.55*a),-R*(.72+.1*Math.sin(a*3)))}ink(2.5);c.restore()}
  // ---- robe body: hooded teardrop with a torn hem
  c.save();c.scale(1,1+breathe*.015);
  c.beginPath();c.moveTo(-R*.62,-R*.55);c.bezierCurveTo(-R*.95,R*.2,-R*.9,R*.9,-R*.75,R*1.45);
  const hem=8;for(let i=0;i<=hem;i++){const x=-R*.75+R*1.5*i/hem,y=R*(1.45+(i%2?.22:0)+Math.sin(t*3+i)*.04);c.lineTo(x,y)}
  c.bezierCurveTo(R*.9,R*.9,R*.95,R*.2,R*.62,-R*.55);c.closePath();c.fillStyle='#160f11';c.fill();ink(6);
  c.beginPath();for(const x of[-.42,-.15,.15,.42]){c.moveTo(R*x,R*.5);c.quadraticCurveTo(R*x*1.25,R*1.0,R*x*1.15,R*1.4)}c.lineWidth=3;c.strokeStyle='#3a2226';c.stroke();
  // ---- ribcage + heart: ribs shut over a dull heart while guarded; when weak the ribs swing wide and a big red heart beats in the open
  const hy=R*.5,beat=1+.16*Math.max(0,Math.sin(t*8))*vul;
  const heart=(sc,fill,hi)=>{c.save();c.translate(0,hy);c.scale(sc,sc);c.beginPath();c.moveTo(0,R*.26);c.bezierCurveTo(-R*.36,0,-R*.26,-R*.28,0,-R*.12);c.bezierCurveTo(R*.26,-R*.28,R*.36,0,0,R*.26);
    c.fillStyle=fill;c.fill();ink(4/sc);c.beginPath();c.moveTo(-R*.1,-R*.12);c.quadraticCurveTo(-R*.13,R*.02,-R*.03,R*.1);c.lineWidth=3/sc;c.strokeStyle=hi;c.stroke();c.restore()};
  heart(1,'#5e1a10','#8a2a18');
  for(const s2 of[-1,1])for(let i=0;i<4;i++){const y=hy-R*.3+i*R*.17,len=R*(.52-i*.04);
    c.save();c.translate(s2*(R*.04+vul*R*.3),y-vul*R*.05);c.rotate(-s2*vul*(.55-i*.08));c.scale(s2,1);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.6,-R*.1,len,R*.06);c.lineWidth=R*.11;c.strokeStyle=K;c.stroke();c.lineWidth=R*.06;c.strokeStyle=B;c.stroke();c.restore()}
  if(vul<.6){c.save();c.globalAlpha=1-vul/.6;c.beginPath();c.moveTo(0,hy-R*.36);c.lineTo(0,hy+R*.32);c.lineWidth=R*.12;c.strokeStyle=K;c.stroke();c.lineWidth=R*.06;c.strokeStyle=B;c.stroke();c.restore()}
  if(vul>.05){c.save();c.globalAlpha=Math.min(1,vul*1.5);c.beginPath();c.arc(0,hy,R*.5*beat,0,7);c.fillStyle='rgba(255,74,42,.28)';c.fill();
    c.lineWidth=4;c.strokeStyle=HOT;c.setLineDash([R*.12,R*.08]);c.lineDashOffset=t*30;c.stroke();c.setLineDash([]);heart(1.35*beat,HOT,'#ffd0b0');
    c.fillStyle='#c8302a';for(let i=0;i<3;i++){const dy=((t*.8+i/3)%1);c.globalAlpha=Math.min(1,vul*1.5)*(1-dy);c.beginPath();c.arc((i-1)*R*.12,hy+R*.35+dy*R*.5,R*.035,0,7);c.fill()}c.restore()}
  c.restore();
  // ---- skeletal hands: low at rest, raised while casting
  for(const s of[-1,1]){const hx2=s*R*(1.0+.15*wd),hy2=R*(.75-1.0*wd)+Math.sin(t*2+s)*R*.04;c.save();c.translate(hx2,hy2);c.scale(s,1);c.rotate(-.5*wd);
    c.beginPath();c.moveTo(-R*.35,R*.1);c.quadraticCurveTo(-R*.15,0,0,0);c.lineWidth=R*.12;c.strokeStyle=K;c.stroke();c.lineWidth=R*.05;c.strokeStyle=B;c.stroke();
    for(let i=0;i<4;i++){const a=-1.1+i*.45-wd*.3,l=R*(.3+(i===1||i===2?.06:0));c.beginPath();c.moveTo(0,0);const mx=Math.cos(a)*l*.55,my=Math.sin(a)*l*.55;c.lineTo(mx,my);
      c.quadraticCurveTo(mx+Math.cos(a+.6)*l*.4,my+Math.sin(a+.6)*l*.4,mx+Math.cos(a+.9)*l*.55,my+Math.sin(a+.9)*l*.55);c.lineWidth=R*.08;c.strokeStyle=K;c.stroke();c.lineWidth=R*.035;c.strokeStyle=B;c.stroke()}
    if(wd>.3){c.globalAlpha=wd*(.6+.4*Math.sin(now/60));c.beginPath();c.arc(R*.12,-R*.12,R*(.12+.1*wk),0,7);c.fillStyle=f.skill==='summon'?'#7a3aa0':HOT;c.fill();ink(2);c.globalAlpha=1}
    c.restore()}
  // ---- head: bone skull-mask in a black hood, moon shadow on one side
  const hy3=-R*.42+breathe*R*.02+vul*R*.08;c.save();c.translate(0,hy3);c.rotate(vul*Math.sin(t*1.6)*.12);
  c.beginPath();c.moveTo(-R*.72,R*.3);c.bezierCurveTo(-R*.85,-R*.5,-R*.4,-R*.95,0,-R*1.02);c.bezierCurveTo(R*.4,-R*.95,R*.85,-R*.5,R*.72,R*.3);c.closePath();c.fillStyle='#0d0809';c.fill();ink(6);
  const jaw=R*(.04+.3*wd*(.5+.5*wk)+.16*vul);
  // upper skull
  c.beginPath();c.moveTo(-R*.5,R*.12);c.bezierCurveTo(-R*.62,-R*.45,-R*.3,-R*.78,0,-R*.78);c.bezierCurveTo(R*.3,-R*.78,R*.62,-R*.45,R*.5,R*.12);
  c.quadraticCurveTo(R*.3,R*.2,0,R*.18);c.quadraticCurveTo(-R*.3,R*.2,-R*.5,R*.12);c.closePath();c.fillStyle=B;c.fill();
  c.save();c.clip();c.beginPath();for(const[x,y]of[[.12,-.9],[.06,-.55],[.22,-.4],[.08,-.12],[.26,0],[.14,.25],[.8,.3],[.8,-.9]])c.lineTo(R*x,R*y);c.closePath();c.fillStyle='#0b0708';c.fill();c.restore();   // spot-black half mask
  c.beginPath();c.moveTo(-R*.5,R*.12);c.bezierCurveTo(-R*.62,-R*.45,-R*.3,-R*.78,0,-R*.78);c.bezierCurveTo(R*.3,-R*.78,R*.62,-R*.45,R*.5,R*.12);ink(5);
  // cracks (glow red once enraged)
  c.beginPath();c.moveTo(-R*.05,-R*.78);c.lineTo(-R*.12,-R*.6);c.lineTo(-R*.04,-R*.5);c.lineTo(-R*.14,-R*.38);c.moveTo(R*.3,-R*.62);c.lineTo(R*.22,-R*.5);c.lineTo(R*.3,-R*.42);
  if(en){c.lineWidth=5;c.strokeStyle=K;c.stroke();c.lineWidth=2.5;c.strokeStyle=HOT;c.stroke()}else ink(2.5);
  // eyes: slits when guarded, blazing when casting, spirals when weak
  const eyes=[[-.24,-.22,.13,.35],[.24,-.22,.13,-.35],[0,-.52,.09,0]];
  for(const[ex,ey,er,rot]of eyes){const x=R*ex,y=R*ey,r=R*er;c.save();c.translate(x,y);c.rotate(rot);
    c.beginPath();c.ellipse(0,0,r*1.35,r*1.1,0,0,7);c.fillStyle=K;c.fill();
    if(vul>.5){c.rotate(-rot);c.beginPath();for(let a=0;a<12;a+=.4){const rr=r*.9*(a/12);c.lineTo(Math.cos(a+t*6)*rr,Math.sin(a+t*6)*rr)}c.lineWidth=2.5;c.strokeStyle=B;c.stroke()}
    else{const op2=.28+.72*Math.max(wd,.0),glow=wd>.3;c.beginPath();c.ellipse(0,0,r*1.05,r*op2,0,0,7);c.fillStyle=glow?HOT:RED;c.fill();
      c.beginPath();c.ellipse(0,0,r*.16,r*op2*.85,0,0,7);c.fillStyle=K;c.fill();
      if(glow){c.globalAlpha=wd*.7;c.strokeStyle=HOT;c.lineWidth=3;for(let i=0;i<6;i++){const a=i/6*Math.PI*2+t*2;c.beginPath();c.moveTo(Math.cos(a)*r*1.4,Math.sin(a)*r*1.2);c.lineTo(Math.cos(a)*r*(2+wk),Math.sin(a)*r*(1.6+wk));c.stroke()}c.globalAlpha=1}}
    c.restore()}
  // brow ridge, angry
  c.beginPath();c.moveTo(-R*.44,-R*.42);c.lineTo(-R*.08,-R*.3+vul*R*.1);c.moveTo(R*.44,-R*.42);c.lineTo(R*.08,-R*.3+vul*R*.1);ink(6);
  // nose slits
  c.beginPath();c.moveTo(-R*.05,-R*.05);c.lineTo(-R*.02,R*.05);c.moveTo(R*.05,-R*.05);c.lineTo(R*.02,R*.05);ink(4);
  // mouth: a long fanged maw; the jaw drops when casting, hangs slack when weak
  c.beginPath();c.moveTo(-R*.46,R*.14);c.quadraticCurveTo(0,R*.24,R*.46,R*.14);c.lineTo(R*.38,R*.2+jaw);c.quadraticCurveTo(0,R*.3+jaw*1.2,-R*.38,R*.2+jaw);c.closePath();
  c.fillStyle=wd>.3||vul>.5?'#5e1a10':K;c.fill();ink(4);
  if(vul>.3){c.save();c.globalAlpha=vul;c.beginPath();c.moveTo(-R*.05,R*.22+jaw);c.quadraticCurveTo(R*.02,R*.5+jaw,R*.12,R*.42+jaw+Math.sin(t*3)*R*.03);c.quadraticCurveTo(R*.12,R*.28+jaw,R*.06,R*.22+jaw);c.fillStyle='#c8302a';c.fill();ink(3);c.restore()}
  c.fillStyle=B;const nT=8;for(let i=0;i<nT;i++){const x=-R*.4+i*R*.8/(nT-1),y0=R*(.16+.06*Math.sin(i/(nT-1)*Math.PI)),l=R*(i===1||i===nT-2?.17:.09);
    c.beginPath();c.moveTo(x-R*.04,y0);c.lineTo(x,y0+l);c.lineTo(x+R*.04,y0);c.fill();ink(2);
    const yb=R*(.2+.06*Math.sin(i/(nT-1)*Math.PI))+jaw;if(i%2){c.beginPath();c.moveTo(x-R*.04,yb);c.lineTo(x,yb-R*.08);c.lineTo(x+R*.04,yb);c.fill();ink(2)}}
  // crown: seven bone spikes, the middle one with a blood gem; red tips once enraged
  const sp=[[-.5,.32],[-.34,.48],[-.18,.62],[0,.82],[.18,.62],[.34,.48],[.5,.32]];
  for(const[x,h]of sp){const bx=R*x,by=-R*(.62+Math.abs(x)*-.1)-R*.12+Math.abs(x)*R*.18,hh=R*h*(1+.15*wd);c.beginPath();c.moveTo(bx-R*.08,by);c.lineTo(bx+x*R*.12,by-hh);c.lineTo(bx+R*.08,by);c.closePath();
    c.fillStyle=en?(Math.abs(x)<.2?HOT:'#d9a42b'):B;c.fill();ink(4)}
  c.beginPath();c.moveTo(-R*.55,-R*.68);c.quadraticCurveTo(0,-R*.86,R*.55,-R*.68);c.lineWidth=R*.1;c.strokeStyle=K;c.stroke();c.lineWidth=R*.05;c.strokeStyle='#d9a42b';c.stroke();
  c.beginPath();c.moveTo(0,-R*.92);c.lineTo(R*.08,-R*.8);c.lineTo(0,-R*.7);c.lineTo(-R*.08,-R*.8);c.closePath();c.fillStyle=RED;c.fill();ink(3);
  c.restore();
  // front half of the bone plates
  for(const p of BV.plates)plate(p,true);
  // hit flash: white over the whole figure (red tint if the hit was blocked)
  const clank=f.clank!=null&&time-f.clank<.15;
  if(f.flash>0||clank){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=clank?.35:Math.min(.75,f.flash/.15*.75);c.fillStyle=clank?'#b8ab90':'#ffffff';c.fillRect(0,0,BOSS_PX,BOSS_PX);c.restore()}
  // (the hex shield, dazed stars and timer ring are drawn by drawBossFx in game.js)
}
