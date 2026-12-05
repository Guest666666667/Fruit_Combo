// 夜魇防线 · Screen effects: slash streaks, merge shockwaves, breach flashes, hit-stop, vignettes, embers.
// Loads after game.js and wraps a few game functions without changing their rules: it only adds feedback.
// Hit-stop and damage flashes belong to game.js. Everything here is drawn on the 2D UI canvas (fxDraw is called from draw2d right after the companions).
const FX={rings:[],streaks:[],sparks:[],flash:0,flashCol:'#efe3c4',iris:-1,embers:[],vg:null,vgKey:''};
const fxNow=()=>performance.now();
function fxShake(s){shakeT=Math.max(shakeT,s)}

// ---- wrappers: call the original, then add feedback ----
{const _slice=slice;slice=function(f,a,b,chain){const t=f.t,x=f.x,y=f.y,r=f.r,ang=Math.atan2(b.y-a.y,b.x-a.x);
  _slice.apply(this,arguments);
  FX.streaks.push({x,y,r,ang,t:fxNow(),k:t});
  for(let i=0;i<4+t;i++){const an=ang+(Math.random()<.5?0:Math.PI)+(Math.random()-.5)*.7,v=3+Math.random()*4;FX.sparks.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:.28+Math.random()*.15,col:i%3?'#efe3c4':'#b3261e'})}}}
{const _merge=merge;merge=function(...fs){const n=fs.length,t=fs[0].t+1,x=fs.reduce((s,f)=>s+f.x,0)/n,y=fs.reduce((s,f)=>s+f.y,0)/n;
  _merge.apply(this,fs);
  const R=(TIERS[t]||TIERS[TIERS.length-1]).r;FX.rings.push({x,y,r0:R,r1:R*2.6+t*.35,t:fxNow(),dur:420+t*40,k:t,spikes:6+t*2,rot:Math.random()*6});
  if(t>=4){FX.flash=Math.max(FX.flash,.12+t*.025);FX.flashCol='#efe3c4'}
  fxShake(.06+t*.03);SND.thump&&SND.thump(t)}}
{const _lose=lose;lose=function(f){const x=f.x,t=f.t;_lose.apply(this,arguments);
  FX.rings.push({x,y:-VH/2+.6,r0:.3,r1:1.6+t*.25,t:fxNow(),dur:360,k:t,spikes:0,red:1,rot:0})}}
{const _sb=startBoss;startBoss=function(f){_sb.apply(this,arguments);FX.flash=.5;FX.flashCol='#b3261e';SND.duck&&SND.duck(.35,2.4)}}
{const _st=start;start=function(){_st.apply(this,arguments);FX.rings=[];FX.streaks=[];FX.sparks=[];FX.flash=0;FX.iris=fxNow()}}
{const _go=gameOver;gameOver=function(win){_go.apply(this,arguments);SND.duck&&SND.duck(.25,2)}}
// hit-stop, breach flash and the end-of-run slow-mo live in game.js (gameplay feel); this file only adds visuals on top


// ---- boss dive telegraph (jinhao 2026-12-05: restyled): a jagged ink shaft down the landing column, bone fangs pouring down it,
// and a red seal with a skull where the boss will crash through the wall. Steps at 8 frames (~11 fps) like the rest of the hand-drawn art.
function fxJag(y,seed,fr){const v=Math.sin(y*.07+seed)*Math.sin(y*.023+seed*2.3+fr*1.7);return v*7+(((y/18|0)+fr)%2?3:-3)}
function fxSkull(x,y,r){ctx.beginPath();ctx.moveTo(x-r,y-r*.1);ctx.arc(x,y-r*.1,r,Math.PI,0);ctx.lineTo(x+r*.75,y+r*.55);ctx.lineTo(x-r*.75,y+r*.55);ctx.closePath();ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();
  ctx.fillStyle='#000';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*r*.15,y-r*.05);ctx.lineTo(x+s*r*.62,y-r*.28);ctx.lineTo(x+s*r*.5,y+r*.2);ctx.closePath();ctx.fill()}
  ctx.beginPath();ctx.moveTo(x,y+r*.12);ctx.lineTo(x-r*.12,y+r*.32);ctx.lineTo(x+r*.12,y+r*.32);ctx.closePath();ctx.fill();
  for(let i=-2;i<=2;i++){ctx.fillRect(x+i*r*.24-1,y+r*.4,2,r*.18)}}
function fxDiveTele(now){const f=boss;if(!f||f.dead)return;const dive=f.ph==='dive';if(!(dive||(f.ph==='wind'&&f.skill==='dive')))return;
  const u=ch/VH,R=f.r*u,k=dive?1:Math.max(0,Math.min(1,1-f.wt/f.w0)),fr=Math.floor(now/90)%8,x=toS(f.tx,0).x,w=R*2,q=toS(f.x,f.y),
    y0=dive?q.y:toS(0,VH/2-f.r-1.6).y,yb=ch,yw=toS(0,zoneTop()).y;
  // the shaft: black ink with ragged brushed edges, darker as the dive nears
  const edge=(s)=>{const o=[];for(let y=y0;y<=yb;y+=14)o.push([x+s*w/2+fxJag(y,s*3,fr)*(s),y]);return o};
  const L=edge(-1),Rr=edge(1);ctx.save();ctx.beginPath();L.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));for(let i=Rr.length-1;i>=0;i--)ctx.lineTo(Rr[i][0],Rr[i][1]);ctx.closePath();
  ctx.globalAlpha=.28+.32*k;ctx.fillStyle='#0b0708';ctx.fill();ctx.clip();
  // hatching inside: diagonal red brush strokes, like a woodcut
  ctx.globalAlpha=.25+.35*k;ctx.strokeStyle='#b3261e';ctx.lineWidth=3;for(let y=y0-w+((fr*9)%26);y<yb;y+=26){ctx.beginPath();ctx.moveTo(x-w,y);ctx.lineTo(x+w,y+w*.6);ctx.stroke()}ctx.restore();
  for(const[side,P]of[[-1,L],[1,Rr]]){ctx.beginPath();P.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.globalAlpha=.9;ctx.lineWidth=8;ctx.strokeStyle='#000';ctx.stroke();ctx.lineWidth=3.5;ctx.strokeStyle=k>.75&&fr%2?'#efe3c4':'#c8302a';ctx.stroke()}
  // bone fangs pouring down the shaft, faster as the dive nears
  const sp=60+220*k,off=(now/1000*sp)%58;ctx.globalAlpha=Math.min(1,.45+.6*k);
  for(let y=y0+R*.8+off;y<yw-24;y+=58){const s=11+5*k;ctx.beginPath();ctx.moveTo(x-s,y);ctx.lineTo(x,y+s*1.6);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s*.6);ctx.closePath();ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke()}
  // the seal on the wall where it lands: a jagged red ring that tightens, inward thorns, a skull
  const rr=w*.62*(1.5-.5*k),rot=now/900;ctx.globalAlpha=.95;ctx.beginPath();for(let i=0;i<24;i++){const an=rot+i/24*Math.PI*2,rk=rr*(i%2?.9:1.04);ctx.lineTo(x+Math.cos(an)*rk,yw+Math.sin(an)*rk*.42)}ctx.closePath();
  ctx.lineWidth=9;ctx.strokeStyle='#000';ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='#c8302a';ctx.stroke();
  ctx.fillStyle='#000';for(let i=0;i<8;i++){const an=-rot*1.3+i/8*Math.PI*2,cx=Math.cos(an),sy=Math.sin(an)*.42;ctx.beginPath();ctx.moveTo(x+cx*rr*.95-sy*8,yw+sy*rr*.95+cx*3);ctx.lineTo(x+cx*rr*.62,yw+sy*rr*.62);ctx.lineTo(x+cx*rr*.95+sy*8,yw+sy*rr*.95-cx*3);ctx.fill()}
  const bob=fr%2?2:0;fxSkull(x,yw-6-bob,10+8*k);
  // the dive itself: speed streaks behind the boss
  if(dive){ctx.strokeStyle='#efe3c4';ctx.lineWidth=3;for(let i=0;i<6;i++){const xx=q.x+(i-2.5)*R*.32,l=R*(1.2+((fr+i*3)%4)*.25);ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(xx,q.y-R*.9);ctx.lineTo(xx,q.y-R*.9-l);ctx.stroke()}}
  ctx.globalAlpha=1}
// ---- 免疫: a hit on the armoured boss stamps an iron "免疫" over it ----
FX.imm=[];
function fxImmune(now){const f=boss;if(f&&f.clank!=null&&f.clank!==FX.lastClank){FX.lastClank=f.clank;FX.imm.push({x:f.x,y:f.y+f.r*.6,t:now,rot:(Math.random()-.5)*.3})}
  FX.imm=FX.imm.filter(m=>now-m.t<650);
  for(const m of FX.imm){const k=(now-m.t)/650,q=toS(m.x,m.y),sc=k<.12?1.5-k/.12*.5:1,y=q.y-k*40;ctx.save();ctx.translate(q.x+(k<.2?(Math.random()-.5)*6:0),y);ctx.rotate(m.rot);ctx.scale(sc,sc);ctx.globalAlpha=k<.7?1:1-(k-.7)/.3;
    ctx.fillStyle='#000';ctx.fillRect(-46,-20,92,40);ctx.fillStyle='#4a5658';ctx.fillRect(-42,-16,84,32);ctx.fillStyle='#8fa3a6';ctx.fillRect(-42,-16,84,6);
    for(const[a,b]of[[-36,-10],[36,-10],[-36,10],[36,10]]){ctx.beginPath();ctx.arc(a,b,2.5,0,7);ctx.fillStyle='#000';ctx.fill()}
    txt('免疫',0,1,24,'#efe3c4','center',5,'T');ctx.restore()}
  ctx.globalAlpha=1}

// ---- thorn plants (jinhao 2026-12-05: thorns should look like real plants growing). Each pad is a branch of a 株; drawn as a tapering
// black stem (thick at the root, thinner by fork depth and toward the tip), a durability vein inside, hooked thorns, small blade leaves,
// a gnarled root knot, swollen fork knots, curling tendrils with a red bud on growing tips, splinters on cut ends. Dead wood is grey-brown.
// The stem follows the pad's straight collision segments exactly (only the width and ornaments are decorative).
function thDepth(p){let d=0,q=p;while(q&&q.par&&d<8){q=q.par;d++}return d}
const thHash=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
function drawThorns(now){const u=ch/VH;
  for(const p of pads){if(p.cat||p.pts.length<2)continue;
    const sp=p.pts.map(q=>toS(q.x,q.y)),n=sp.length,dead=p.root===false,kk=i=>p.dur?Math.max(0,p.seg[Math.min(i,p.seg.length-1)]/p.max):1,
      al=p.dur?(dead?.78:1):Math.min(1,p.life/p.max*3)*(p.life<.6&&Math.floor(p.life*10)%2?.4:1),d=thDepth(p),
      w0=Math.max(6,u*.3*Math.pow(.8,d)),wd=i=>Math.max(4,w0*(1-.5*i/(n-1+(p.grow?2:0))));
    ctx.globalAlpha=al;ctx.lineCap='round';ctx.lineJoin='round';
    const yg=i=>p.gp===1&&i-1===p.seg.length-1,ys=i=>yg(i)?.55:1;   // the young shoot still stretching toward p.tgt: thin, fresh green, no wear colour
    const STEM=dead?'#5a4e3e':'#3e5226',SHD=dead?'#2e281f':'#1a2410';
    // ink outline, then the stem, segment by segment so it tapers
    for(let i=1;i<n;i++){ctx.strokeStyle='#000';ctx.lineWidth=(wd(i-1)+wd(i))/2*ys(i)+4;ctx.beginPath();ctx.moveTo(sp[i-1].x,sp[i-1].y);ctx.lineTo(sp[i].x,sp[i].y);ctx.stroke()}
    for(let i=1;i<n;i++){ctx.strokeStyle=yg(i)?'#6e9a3a':STEM;ctx.lineWidth=(wd(i-1)+wd(i))/2*ys(i);ctx.beginPath();ctx.moveTo(sp[i-1].x,sp[i-1].y);ctx.lineTo(sp[i].x,sp[i].y);ctx.stroke()}
    for(let i=1;i<n;i++){const a=sp[i-1],b=sp[i],tx=b.x-a.x,ty=b.y-a.y,l=Math.hypot(tx,ty)||1,w=(wd(i-1)+wd(i))/2*ys(i),ox=ty/l*w*.22,oy=-tx/l*w*.22;   // hard spot-black shadow down one side
      ctx.strokeStyle=SHD;ctx.lineWidth=w*.45;ctx.beginPath();ctx.moveTo(a.x-ox,a.y-oy);ctx.lineTo(b.x-ox,b.y-oy);ctx.stroke()}
    // vein: bone while healthy, amber when worn, blinking red when about to break; white flash on a hit
    for(let i=1;i<n;i++){const k=kk(i-1),hot=p.flash>0&&p.fi===i-1,bl=k<.25&&Math.floor(now/120)%2;
      ctx.strokeStyle=yg(i)?'#c4dc8a':hot?'#ffffff':dead?'#7a6a52':k>.5?'#8fa860':k>.25?'#d9a42b':bl?'#5e1a10':'#c8302a';ctx.lineWidth=Math.max(1.6,(wd(i-1)+wd(i))*.1)+(hot?2:0)+(k<=.5?1:0);
      const a=sp[i-1],b=sp[i],tx=b.x-a.x,ty=b.y-a.y,l=Math.hypot(tx,ty)||1,ox=-ty/l*wd(i)*.18,oy=tx/l*wd(i)*.18;ctx.beginPath();ctx.moveTo(a.x+ox,a.y+oy);ctx.lineTo(b.x+ox,b.y+oy);ctx.stroke()}
    // hooked thorns and blade leaves along the stem (fixed per pad, so they don't crawl)
    let acc=0,side=1;
    for(let i=1;i<n;i++){const a=sp[i-1],b=sp[i],sl=Math.hypot(b.x-a.x,b.y-a.y);if(sl<1)continue;const tx=(b.x-a.x)/sl,ty=(b.y-a.y)/sl;
      for(let t=(14-acc);t<sl&&!yg(i);t+=14){side=-side;const h=thHash(i*7+t,p.ph||0),x=a.x+tx*t,y=a.y+ty*t,nx=-ty*side,ny=tx*side,w=wd(i-1)*.5,L=w+7+h*7;
        if(h>kk(i-1)+.35)continue;   // worn stems have lost thorns
        ctx.beginPath();ctx.moveTo(x-tx*5+nx*w*.5,y-ty*5+ny*w*.5);ctx.quadraticCurveTo(x+nx*L*.7-tx*1,y+ny*L*.7-ty*1,x+nx*L+tx*6,y+ny*L+ty*6);ctx.quadraticCurveTo(x+nx*w,y+ny*w,x+tx*5+nx*w*.5,y+ty*5+ny*w*.5);ctx.fillStyle=dead?'#8a7a62':'#cdbf9e';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();
        if(!dead&&h<.22){const lx=x-nx*w*.6,ly=y-ny*w*.6,lw=9+h*30;ctx.beginPath();ctx.moveTo(lx,ly);ctx.quadraticCurveTo(lx-nx*lw*.5+tx*lw*.6,ly-ny*lw*.5+ty*lw*.6,lx-nx*lw*.3+tx*lw*1.3,ly-ny*lw*.3+ty*lw*1.3);ctx.quadraticCurveTo(lx-nx*lw*.05+tx*lw*.5,ly-ny*lw*.05+ty*lw*.5,lx,ly);ctx.fillStyle='#55722f';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}
        if(!dead&&h>.84&&kk(i-1)>.4){ctx.fillStyle='#b3261e';ctx.beginPath();ctx.arc(x-nx*w*1.1,y-ny*w*1.1,2.8,0,7);ctx.fill()}}
      acc=(acc+sl)%14}
    if(p.dur)for(const e of[0,1]){const q=sp[e?n-1:0],o=sp[e?n-2:1],dx=q.x-o.x,dy=q.y-o.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,w=wd(e?n-1:0);
      if(p.ends[e]==='cut'){for(const[sx,len]of[[-4,12],[1,7],[5,10]]){ctx.beginPath();ctx.moveTo(q.x-uy*(sx-3),q.y+ux*(sx-3));ctx.lineTo(q.x+ux*len-uy*sx,q.y+uy*len+ux*sx);ctx.lineTo(q.x-uy*(sx+3),q.y+ux*(sx+3));ctx.closePath();ctx.fillStyle=dead?'#8a7a62':'#cdbf9e';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}}
      else if(p.ends[e]==='root'){   // gnarled root knot with roots clawing into the earth
        ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(q.x,q.y+3,w*1.3,w*.7,0,0,7);ctx.fill();ctx.strokeStyle='#000';
        for(const[s,k]of[[-1,1],[1,1],[-1,.6],[1,.5]]){ctx.lineWidth=Math.max(2,w*.35*k);ctx.beginPath();ctx.moveTo(q.x,q.y+2);ctx.quadraticCurveTo(q.x+s*w*1.2*k,q.y+w*.2,q.x+s*w*2.2*k,q.y+w*1.1*k);ctx.stroke()}
        ctx.fillStyle=STEM;ctx.beginPath();ctx.ellipse(q.x-w*.2,q.y+1,w*.6,w*.3,0,0,7);ctx.fill()}
      else if(p.ends[e]==='fork'){ctx.fillStyle='#000';ctx.beginPath();ctx.arc(q.x,q.y,w*.75+2,0,7);ctx.fill();ctx.fillStyle=STEM;ctx.beginPath();ctx.arc(q.x-1,q.y-1,w*.45,0,7);ctx.fill()}
      else if(e&&!dead&&(p.grow||p.ends[1]==='tip'||p.ends[1]==='open')){   // growing tip: a curling tendril and a pulsing red bud
        const cs=(p.ph||0)>Math.PI?1:-1,sw=Math.sin(now/600+(p.ph||0))*.25;ctx.strokeStyle='#000';ctx.lineWidth=2.4;ctx.beginPath();let x=q.x,y=q.y,an=Math.atan2(uy,ux);ctx.moveTo(x,y);
        for(let k=0;k<9;k++){an+=cs*(.32+k*.05)+sw*.05;const st=5-k*.35;x+=Math.cos(an)*st;y+=Math.sin(an)*st;ctx.lineTo(x,y)}ctx.stroke();
        if(p.grow){const pu=1+.18*Math.sin(now/200+(p.ph||0)*3);ctx.beginPath();ctx.moveTo(q.x+ux*9*pu,q.y+uy*9*pu);ctx.quadraticCurveTo(q.x-uy*6*pu,q.y+ux*6*pu,q.x-ux*2,q.y-uy*2);ctx.quadraticCurveTo(q.x+uy*6*pu,q.y-ux*6*pu,q.x+ux*9*pu,q.y+uy*9*pu);ctx.fillStyle='#b3261e';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}}}}
  ctx.globalAlpha=1}
// the knock line: a row of small iron studs on the wall face; cold bone-blue, red while overheated
function drawKnockLine(now){const ky=toS(0,knockTop()).y,hot=typeof kHot!=='undefined'&&kHot;ctx.globalAlpha=hot?.55+.25*Math.sin(now/90):.4;
  for(let x=10;x<cw;x+=22){ctx.save();ctx.translate(x,ky);ctx.rotate(Math.PI/4);ctx.fillStyle='#000';ctx.fillRect(-4,-4,8,8);ctx.fillStyle=hot?'#c8302a':'#9fc6cf';ctx.fillRect(-2.2,-2.2,4.4,4.4);ctx.restore()}
  ctx.globalAlpha=1}
// ---- drawing ----
function fxVignette(){const k=cw+'x'+ch;if(FX.vgKey!==k){FX.vgKey=k;const c=PF.canvas(Math.max(2,Math.round(cw/3)),Math.max(2,Math.round(ch/3))),g=c.getContext('2d'),w=c.width,h=c.height;
    const gr=g.createRadialGradient(w/2,h*.55,Math.min(w,h)*.32,w/2,h*.55,Math.hypot(w,h)*.62);gr.addColorStop(0,'rgba(179,38,30,0)');gr.addColorStop(1,'rgba(179,38,30,1)');g.fillStyle=gr;g.fillRect(0,0,w,h);FX.vg=c}
  return FX.vg}
function fxDraw(now){
  if(state==='menu')return;
  fxDiveTele(now);
  const u=ch/VH,dt=Math.min(.05,(now-(FX.last||now))/1000);FX.last=now;
  // embers rising off the red horizon: a handful of tiny squares, very faint, behind the action
  if(state==='play'&&FX.embers.length<12&&Math.random()<.08)FX.embers.push({x:Math.random()*cw,y:ch*(.55+Math.random()*.2),v:12+Math.random()*18,w:Math.random()*6,life:1});
  for(const e of FX.embers){e.y-=e.v*dt;e.x+=Math.sin(now/600+e.w)*.3;e.life-=dt*.25;ctx.globalAlpha=Math.max(0,Math.min(.45,e.life*.6));ctx.fillStyle=e.w>3?'#d9682b':'#b3261e';ctx.fillRect(e.x,e.y,2.5,2.5)}
  FX.embers=FX.embers.filter(e=>e.life>0);ctx.globalAlpha=1;
  // slash streaks: one long bone-white sliver through the monster, black edge, fades in ~180ms
  FX.streaks=FX.streaks.filter(s=>now-s.t<200);
  for(const s of FX.streaks){const q=toS(s.x,s.y),k=(now-s.t)/200,L=(s.r*u)*(2.4+k*1.2),w=(4+s.k)*(1-k),c=Math.cos(s.ang),sn=-Math.sin(s.ang);
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(sn,c));ctx.globalAlpha=1-k;
    ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(-L,0);ctx.quadraticCurveTo(0,-w-3,L,0);ctx.quadraticCurveTo(0,w+3,-L,0);ctx.fill();
    ctx.fillStyle='#efe3c4';ctx.beginPath();ctx.moveTo(-L*.95,0);ctx.quadraticCurveTo(0,-w,L*.95,0);ctx.quadraticCurveTo(0,w,-L*.95,0);ctx.fill();ctx.restore()}
  ctx.globalAlpha=1;
  // sparks: short ink-and-bone shards flying off the cut
  for(const p of FX.sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=6*dt;const q=toS(p.x,p.y),q2=toS(p.x-p.vx*.04,p.y-p.vy*.04);
    ctx.globalAlpha=Math.max(0,Math.min(1,p.life*4));ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q2.x,q2.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
  FX.sparks=FX.sparks.filter(p=>p.life>0);ctx.globalAlpha=1;
  // shockwaves: thick black ring with a bone inner line and radial ink spikes; red ring for a breach
  FX.rings=FX.rings.filter(r=>now-r.t<r.dur);
  for(const r of FX.rings){const k=(now-r.t)/r.dur,e=1-Math.pow(1-k,3),q=toS(r.x,r.y),R=(r.r0+(r.r1-r.r0)*e)*u,w=(r.red?6:7+r.k)*(1-k)+1;
    ctx.globalAlpha=1-k*k;ctx.lineWidth=w+4;ctx.strokeStyle='#000';ctx.beginPath();ctx.arc(q.x,q.y,R,0,7);ctx.stroke();
    ctx.lineWidth=w;ctx.strokeStyle=r.red?'#c8302a':'#efe3c4';ctx.beginPath();ctx.arc(q.x,q.y,R,0,7);ctx.stroke();
    if(r.spikes){ctx.fillStyle='#000';for(let i=0;i<r.spikes;i++){const a=r.rot+i/r.spikes*Math.PI*2,l=(10+r.k*3)*(1-k),c=Math.cos(a),s=Math.sin(a),px=-s*3,py=c*3;
      ctx.beginPath();ctx.moveTo(q.x+c*R+px,q.y+s*R+py);ctx.lineTo(q.x+c*(R+l*2),q.y+s*(R+l*2));ctx.lineTo(q.x+c*R-px,q.y+s*R-py);ctx.fill()}}}
  ctx.globalAlpha=1;
  // a slow red heartbeat on the screen edge while the castle is low (the breach flash itself is game.js's hurtT)
  const va=state==='play'&&hp>0&&hp/HPM()<.3&&!(typeof hurtT==='number'&&hurtT>0)?(.14+.12*Math.max(0,Math.sin(now/260))):0;
  if(va>.01){ctx.globalAlpha=va;ctx.drawImage(fxVignette(),0,0,cw,ch);ctx.globalAlpha=1}
  fxImmune(now);
  // flash (merge of a big monster, boss arrival, end of run)
  if(FX.flash>.01){ctx.globalAlpha=FX.flash;ctx.fillStyle=FX.flashCol;ctx.fillRect(0,0,cw,ch);ctx.globalAlpha=1;FX.flash*=Math.pow(.02,dt)}
}
// drawn above the HUD: only the run-start iris
function fxTop(now){
  // run start: an ink iris that opens from the centre
  if(FX.iris>0){const k=(now-FX.iris)/520;if(k>=1)FX.iris=-1;else{const R=Math.hypot(cw,ch)*.6*(1-Math.pow(1-k,3));
    const r=Math.max(1,R);ctx.fillStyle='#000';ctx.beginPath();ctx.rect(0,0,cw,ch);ctx.moveTo(cw/2+r,ch*.55);ctx.arc(cw/2,ch*.55,r,0,Math.PI*2);ctx.fill('evenodd');
    ctx.lineWidth=6;ctx.strokeStyle='#b3261e';ctx.beginPath();ctx.arc(cw/2,ch*.55,Math.max(1,R),0,7);ctx.stroke()}}
}
