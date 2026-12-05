// 夜魇防线 · Minion art: every monster is a 2D ink figure on a 3D plane (same as the boss), drawn Mignola-style: flat muted colour, huge hard-edged black shadow masses, chunky angular shapes.
// Each tier is its own creature (wraith, bell, gargoyle, toad-monk, boar ogre, spider mask, devil), not a ball.
// A cut slices the figure along the blade's real angle: each half is the drawing clipped to one side of the line, with a flesh edge.
// The hit circle is still the round body (f.r); horns, ears and wings are decoration outside it.
// Loads after game.js; replaces the 3D ball and hemisphere halves, leaves every rule alone.
const MN={PXW:88,frames:{},halfTex:{},geo:{},mats:{},dir:1};   // PXW: canvas px per world unit
const mnHex=c=>'#'+c.toString(16).padStart(6,'0');
function mnShade(c,k){const r=(c>>16)&255,g=(c>>8)&255,b=c&255,f=v=>Math.max(0,Math.min(255,Math.round(k<1?v*k:v+(255-v)*(k-1))));return `rgb(${f(r)},${f(g)},${f(b)})`}
const mnFlat=c=>{const r=(c>>16)&255,g=(c>>8)&255,b=c&255,l=(r+g+b)/3,f=v=>Math.round(v*.78+l*.22*.9);return `rgb(${f(r)},${f(g)},${f(b)})`};   // muted, slightly desaturated flat colour
const mnSize=t=>Math.ceil(TIERS[t].r*MN.PXW*4.6/2)*2;

// ---------- drawing one figure, centred at 0,0, body radius R, looking right ----------
function mnDraw(c,t,R,fr){
  // Seven creatures with their own silhouettes (none of them a ball). The hit circle is the core of each body, radius R.
  // Mignola-style: flat muted colour, one big angular spot-black shadow mass, thick ink, eyes glowing out of the dark.
  const K='#000',B='#efe3c4',RED='#b3261e',SB='#0b0708',col=TIERS[t].c,base=mnFlat(col),dark=mnShade(col,.55),lw=Math.max(3,R*.11),A=(fr.ph||0)*Math.PI*2,fl=Math.sin(A)*.5,bl=fr.blink;
  // 8-frame loop: everything below moves on the phase angle A, so frame 7 flows back into frame 0
  c.translate(0,Math.sin(A*2)*R*.07);c.rotate(Math.sin(A)*.06);{const q=t===1?.09:.045;c.scale(1+Math.sin(A*2)*q,1-Math.sin(A*2)*q)}
  c.lineJoin='round';c.lineCap='round';
  const ink=w=>{c.lineWidth=w||lw;c.strokeStyle=K;c.stroke()};
  const P=(pts,close)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(R*x,R*y):c.moveTo(R*x,R*y));if(close!==false)c.closePath()};
  // fill a silhouette, carve the spot black into it (clipped), then ink the edge
  const body=(path,fill,shadow)=>{path();c.fillStyle=fill;c.fill();c.save();path();c.clip();
    P(shadow||[[.4,-2.2],[.3,-.7],[.58,-.42],[.28,.02],[.5,.26],[.02,.52],[.2,.66],[-.4,.74],[-.24,.86],[-2.2,.92],[-2.2,2.2],[2.2,2.2],[2.2,-2.2]]);c.fillStyle=SB;c.fill();c.restore();path();ink(lw*1.15)};
  const eye=(x,y,r,o={})=>{if(bl){c.beginPath();c.moveTo(R*(x-r),R*y);c.lineTo(R*(x+r),R*y);ink(lw*.7);return}
    c.save();c.translate(R*x,R*y);c.rotate(o.rot||0);c.beginPath();c.ellipse(0,0,R*r,R*r*(o.h||.8),0,0,7);c.fillStyle=o.col||'#f2d873';c.fill();ink(lw*.5);
    if(o.slit){c.beginPath();c.ellipse(R*r*.1,0,R*r*.16,R*r*(o.h||.8)*.8,0,0,7);c.fillStyle=K;c.fill()}c.restore()};
  const teeth=(x0,x1,y,n,l,up)=>{for(let i=0;i<n;i++){const x=x0+(x1-x0)*(n>1?i/(n-1):.5),w=Math.abs(x1-x0)/(n*1.7)+.03;P([[x-w,y],[x,y+(up?-l:l)],[x+w,y]]);c.fillStyle=B;c.fill();ink(lw*.4)}};
  const wing=(s,W,x0,y0)=>{c.save();c.scale(s,1);c.translate(R*x0,R*y0);c.rotate(-fl*.8);
    P([[0,0],[W*.35,-W*.8],[W*1.1,-W*.62],[W*.98,-W*.22],[W*.8,-W*.2],[W*.74,W*.05],[W*.52,-W*.04],[W*.44,W*.22],[W*.24,W*.06],[0,W*.32]]);c.fillStyle='#120c0e';c.fill();ink(lw*.8);
    c.beginPath();for(const[x,y]of[[1.02,-.55],[.76,0],[.45,.18]]){c.moveTo(0,0);c.lineTo(R*W*x,R*W*y)}c.lineWidth=lw*.4;c.strokeStyle='#4a3a34';c.stroke();c.restore()};
  const sway=Math.sin(A)*.06;

  if(t===0){ // 墨团: a hooded ink wraith, tattered hem trailing
    const hem=[];for(let i=0;i<=8;i++){const x=.95-i*.2375,dy=(i%2?.0:.38)+Math.sin(A+i)*.09;hem.push([x*(.9+.1*Math.cos(i)),.75+dy])}
    body(()=>P([[0,-1.2],[.62,-.95],[.95,-.35],[1.0,.35],...hem,[-1.0,.35],[-.95,-.35],[-.62,-.95]]),base);
    P([[0,-.82],[.48,-.62],[.55,-.05],[.3,.22],[-.3,.22],[-.55,-.05],[-.48,-.62]]);c.fillStyle=SB;c.fill();ink(lw*.6);
    eye(-.2,-.3,.12,{h:.55,rot:.3});eye(.2,-.3,.12,{h:.55,rot:-.3});
    for(const[x,y]of[[-.5,1.2],[.25,1.32]]){c.beginPath();c.arc(R*x,R*(y+Math.sin(A+x*3)*.06),R*.07,0,7);c.fillStyle=dark;c.fill();ink(lw*.4)}}

  if(t===1){ // 独眼: a one-eyed bell, like a drowned jellyfish, tentacles dangling
    for(let i=0;i<5;i++){const x=-.7+i*.35,w=Math.sin(A+i*1.3)*.22;P([[x-.09,.3],[x+w,.95],[x+w*1.6,1.5],[x+w+.07,.98],[x+.09,.3]],false);c.fillStyle=dark;c.fill();ink(lw*.6)}
    const sc=[];for(let i=0;i<=6;i++){const x=1.05-i*.35;sc.push([x,.4+(i%2?.16:0)])}
    body(()=>{c.beginPath();c.moveTo(-R*1.05,R*.4);c.bezierCurveTo(-R*1.1,-R*.75,-R*.5,-R*1.15,0,-R*1.15);c.bezierCurveTo(R*.5,-R*1.15,R*1.1,-R*.75,R*1.05,R*.4);sc.forEach(([x,y])=>c.lineTo(R*x,R*y));c.closePath()},base);
    c.beginPath();c.ellipse(0,-R*.3,R*.5,R*.42,0,0,7);c.fillStyle=SB;c.fill();
    if(bl){c.beginPath();c.moveTo(-R*.4,-R*.3);c.quadraticCurveTo(0,-R*.1,R*.4,-R*.3);ink(lw)}else{c.beginPath();c.ellipse(0,-R*.3,R*.4,R*.33,0,0,7);c.fillStyle='#e8d9a8';c.fill();ink(lw*.5);
      c.beginPath();c.ellipse(R*.04,-R*.3,R*.24,R*.24,0,0,7);c.fillStyle=RED;c.fill();c.beginPath();c.ellipse(R*.05,-R*.3,R*.06,R*.2,0,0,7);c.fillStyle=K;c.fill()}
    for(const s of[-1,1]){P([[s*.62,-.75],[s*.5,-1.0],[s*.36,-.8]]);c.fillStyle=SB;c.fill()}}

  if(t===2){ // 蝠耳: a crouching gargoyle bat, huge ears, wings half open
    for(const s of[-1,1])wing(s,1.25,.6,-.2);
    for(const s of[-1,1]){P([[s*.18,-.7],[s*.6,-1.85],[s*.88,-.42]]);c.fillStyle=base;c.fill();ink();P([[s*.36,-.72],[s*.58,-1.5],[s*.7,-.6]]);c.fillStyle='#5e1a10';c.fill()}
    body(()=>P([[0,-.98],[.58,-.82],[.92,-.2],[.82,.45],[.55,.8],[.62,1.05],[.32,.95],[.12,1.08],[0,.9],[-.12,1.08],[-.32,.95],[-.62,1.05],[-.55,.8],[-.82,.45],[-.92,-.2],[-.58,-.82]]),base);
    eye(-.3,-.38,.15,{rot:.4,h:.6});eye(.3,-.38,.15,{rot:-.4,h:.6});
    P([[-.16,-.12],[0,.02],[.16,-.12],[0,-.22]]);c.fillStyle=SB;c.fill();
    P([[-.36,.12],[.36,.12],[.2,.34],[-.2,.34]]);c.fillStyle=SB;c.fill();teeth(-.22,.22,.12,3,.16)}

  if(t===3){ // 三目: a squat toad-monk in a pointed hood, three eyes in the dark of the hood, two candles burning on the shoulders
    for(const s of[-1,1]){c.fillStyle=B;c.fillRect(R*(s*.86-.08),-R*.62,R*.16,R*.4);c.strokeStyle=K;c.lineWidth=lw*.6;c.strokeRect(R*(s*.86-.08),-R*.62,R*.16,R*.4);
      const fy=-R*(.92+.05*Math.sin(A*2+s));c.beginPath();c.moveTo(R*s*.86,-R*.62);c.quadraticCurveTo(R*(s*.86+.12),fy+R*.12,R*s*.86,fy);c.quadraticCurveTo(R*(s*.86-.12),fy+R*.12,R*s*.86,-R*.62);c.fillStyle='#e0762a';c.fill();ink(lw*.4)}
    body(()=>P([[0,-1.35],[.4,-.7],[.95,-.3],[1.18,.5],[1.0,.92],[-1.0,.92],[-1.18,.5],[-.95,-.3],[-.4,-.7]]),base);
    P([[0,-1.05],[.42,-.42],[.38,.08],[-.38,.08],[-.42,-.42]]);c.fillStyle=SB;c.fill();ink(lw*.5);
    eye(0,-.6,.13,{col:'#e8442a',h:.9});eye(-.19,-.22,.15,{h:.7});eye(.19,-.22,.15,{h:.7});
    P([[-.7,.38],[.7,.38],[.5,.62],[-.5,.62]]);c.fillStyle=SB;c.fill();teeth(-.55,.55,.38,6,.13)}

  if(t===4){ // 獠牙: a block-headed boar ogre, heavy brow, tusks curling up past the snout
    for(const s of[-1,1]){P([[s*.62,-.82],[s*.95,-1.25],[s*1.0,-.62]]);c.fillStyle=dark;c.fill();ink()}
    body(()=>P([[-.78,-.95],[.78,-.95],[.95,-.6],[1.05,.55],[.8,.98],[-.8,.98],[-1.05,.55],[-.95,-.6]]),base);
    P([[-.86,-.62],[.86,-.62],[.8,-.32],[.1,-.2],[-.1,-.2],[-.8,-.32]]);c.fillStyle=SB;c.fill();ink(lw*.6);
    eye(-.38,-.38,.1,{col:'#e8442a',h:.6});eye(.38,-.38,.1,{col:'#e8442a',h:.6});
    P([[-.34,-.08],[.34,-.08],[.38,.28],[-.38,.28]]);c.fillStyle=mnShade(col,1.25);c.fill();ink(lw*.6);for(const s of[-1,1]){c.beginPath();c.ellipse(R*s*.14,R*.1,R*.06,R*.1,0,0,7);c.fillStyle=K;c.fill()}
    P([[-.72,.45],[.72,.45],[.62,.8],[-.62,.8]]);c.fillStyle=SB;c.fill();teeth(-.42,.42,.8,4,.16,1);
    for(const s of[-1,1]){P([[s*.48,.72],[s*.6,.25],[s*.95,-.15],[s*.74,.32],[s*.66,.75]]);c.fillStyle=B;c.fill();ink(lw*.7)}}

  if(t===5){ // 四瞳: a cracked bone mask walking on crooked spider legs
    for(const s of[-1,1])for(let i=0;i<3;i++){const a=.2+i*.32,k=Math.sin(A*2+i*2.1+(s>0?Math.PI:0))*.26,x0=s*.5,y0=.2+i*.2,x1=s*(1.2+i*.12),y1=-.25+i*.4+k,x2=s*(1.35+i*.15),y2=1.3+i*.15;
      c.beginPath();c.moveTo(R*x0,R*y0);c.lineTo(R*x1,R*y1);c.lineTo(R*x2,R*y2);c.lineWidth=lw*1.3;c.strokeStyle=K;c.stroke();c.lineWidth=lw*.5;c.strokeStyle='#3a2e2e';c.stroke()}
    body(()=>{c.beginPath();c.moveTo(0,-R*1.12);c.bezierCurveTo(R*1.0,-R*1.12,R*.95,R*.7,0,R*1.08);c.bezierCurveTo(-R*.95,R*.7,-R*1.0,-R*1.12,0,-R*1.12);c.closePath()},base);
    for(const[x,y,r]of[[-.32,-.45,.15],[.32,-.45,.15],[-.2,-.08,.12],[.2,-.08,.12]]){c.beginPath();c.ellipse(R*x,R*y,R*r*1.25,R*r,0,0,7);c.fillStyle=SB;c.fill();eye(x,y,r*.6,{col:'#e8442a',h:1})}
    c.beginPath();c.moveTo(-R*.36,R*.42);c.quadraticCurveTo(0,R*.55,R*.36,R*.42);ink(lw*.8);c.beginPath();for(let i=0;i<5;i++){const x=-.28+i*.14,y=.46+Math.sin(i/4*Math.PI)*.06;c.moveTo(R*x,R*(y-.09));c.lineTo(R*x,R*(y+.09))}ink(lw*.5);
    c.beginPath();c.moveTo(-R*.05,-R*1.1);c.lineTo(-R*.16,-R*.78);c.lineTo(-R*.04,-R*.66);c.lineTo(-R*.12,-R*.5);ink(lw*.6)}

  if(t>=6){ // 角魔 (and the king's minion form): a shield-shaped devil with great horns, cape-wings and a pointed beard
    for(const s of[-1,1])wing(s,1.15,.55,-.25);
    for(const s of[-1,1]){c.beginPath();c.moveTo(R*s*.22,-R*.8);c.bezierCurveTo(R*s*.6,-R*1.7,R*s*1.35,-R*1.55,R*s*1.25,-R*1.0);c.bezierCurveTo(R*s*1.15,-R*1.3,R*s*.75,-R*1.3,R*s*.55,-R*.68);c.closePath();c.fillStyle='#d9cba8';c.fill();ink(lw*.9);
      c.save();c.clip();c.beginPath();c.moveTo(R*s*.9,-R*1.7);c.lineTo(R*s*1.4,-R*1.6);c.lineTo(R*s*1.4,-R*.6);c.lineTo(R*s*.9,-R*1.15);c.closePath();c.fillStyle=SB;c.fill();c.restore()}
    body(()=>P([[0,-1.02],[.88,-.42],[.7,.48],[.22,.9],[0,1.3],[-.22,.9],[-.7,.48],[-.88,-.42]]),base);
    for(const s of[-1,1]){P([[s*.7,-.42],[s*.12,-.2],[s*.6,-.24]]);c.fillStyle=SB;c.fill();eye(s*.34,-.08,.15,{col:'#e8442a',slit:1,rot:-s*.38,h:.55})}
    if(t===7){eye(0,-.5,.12,{col:'#e8442a',slit:1,h:.8});for(const x of[-.4,-.2,0,.2,.4]){const h=.32+(.4-Math.abs(x))*.6;P([[x-.08,-.86+Math.abs(x)*.3],[x,-.86-h+Math.abs(x)*.3],[x+.08,-.86+Math.abs(x)*.3]]);c.fillStyle='#e0a63a';c.fill();ink(lw*.5)}}
    P([[-.45,.3],[.45,.3],[0,.62]]);c.fillStyle=SB;c.fill();teeth(-.32,.32,.3,4,.13)}
}

// ---------- two 8-frame action sets on top of the idle loop (jinhao 2026-12-05): swallow (gulp) and knocked back (hurt) ----------
// Every creature shares the same staging: a whole-figure pose per frame, then overlays at the front of the face (maw, chomp, bulge, stars).
const MN_GULP=[ // [dx, dy, rot, sx, sy, maw 0..1, bulge y (R) or null]
  [-.12,0,-.16,.9,1.12,.25,null],[-.16,-.04,-.22,.88,1.16,.6,null],[.22,.02,.08,1.14,.9,1,null],[.36,.04,.14,1.2,.86,1,null],
  [.2,.06,.04,1.16,.84,-1,null],[.04,0,0,1.08,1,0,.2],[0,0,-.04,1.04,1.04,0,.5],[0,0,0,1.02,1,0,.78]];
const MN_HURT=[ // [dx, rot, sx, sy, flash, stars]
  [-.26,-.3,1.22,.78,.85,0],[-.34,-.44,.86,1.16,.45,1],[-.3,-.4,.94,1.06,.15,1],[-.2,-.26,1.04,.96,0,1],
  [-.1,-.08,1.08,.92,0,1],[-.04,.1,.96,1.04,0,.7],[0,-.05,1.02,.98,0,.4],[0,0,1,1,0,0]];
function mnStar(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let i=0;i<8;i++){const an=i*Math.PI/4,rk=i%2?r*.4:r;c.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}c.closePath();c.fillStyle='#efe3c4';c.fill();c.lineWidth=Math.max(2,r*.25);c.strokeStyle='#000';c.stroke();c.restore()}
function mnDrawAct(c,t,R,act,k,S){const K='#000',B='#efe3c4',lw=Math.max(3,R*.11);
  if(act==='gulp'){const[dx,dy,rot,sx,sy,maw,bul]=MN_GULP[k];c.save();c.translate(R*dx,R*dy);c.rotate(rot);c.scale(sx,sy);mnDraw(c,t,R,{ph:k/8,blink:maw<0});
    const mx=R*.5,my=R*.12;
    if(maw>0){const ow=R*.62*maw,oh=R*.56*maw;c.beginPath();c.ellipse(mx,my,ow,oh,0,0,7);c.fillStyle='#120608';c.fill();c.lineWidth=lw;c.strokeStyle=K;c.stroke();
      c.save();c.beginPath();c.ellipse(mx,my,ow,oh,0,0,7);c.clip();c.beginPath();c.ellipse(mx,my+oh*.75,ow*.6,oh*.35,0,0,7);c.fillStyle='#b3261e';c.fill();
      for(const up of[1,-1])for(let i=0;i<5;i++){const a=Math.PI*(.15+i*.175),x=mx+Math.cos(a)*ow*(up>0?1:1),y=my-up*Math.sin(a)*oh;c.beginPath();c.moveTo(x-R*.07,y);c.lineTo(x,y+up*R*.2*maw);c.lineTo(x+R*.07,y);c.closePath();c.fillStyle=B;c.fill();c.lineWidth=lw*.35;c.stroke()}c.restore()}
    else if(maw<0){c.beginPath();c.moveTo(mx-R*.5,my);for(let i=0;i<=6;i++)c.lineTo(mx-R*.5+i*R*.17,my+(i%2?R*.12:-R*.12));c.lineWidth=lw*1.2;c.strokeStyle=K;c.stroke();
      for(let i=0;i<5;i++){const a=-1.2+i*.6;c.beginPath();c.moveTo(mx+R*.55+Math.cos(a)*R*.25,my+Math.sin(a)*R*.25);c.lineTo(mx+R*.55+Math.cos(a)*R*.55,my+Math.sin(a)*R*.55);c.lineWidth=lw*.8;c.stroke()}}
    if(bul!=null){c.beginPath();c.ellipse(0,R*bul,R*.42,R*.36,0,0,7);c.fillStyle='#0b0708';c.fill();c.lineWidth=lw;c.strokeStyle=K;c.stroke();c.beginPath();c.arc(-R*.12,R*(bul-.12),R*.1,0,7);c.fillStyle='#b3261e';c.fill()}
    c.restore();return}
  const[dx,rot,sx,sy,fl,st]=MN_HURT[k];c.save();c.translate(R*dx,R*.05);c.rotate(rot);c.scale(sx,sy);mnDraw(c,t,R,{ph:k/8,blink:k<4});c.restore();
  if(fl>0){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=fl;c.fillStyle=B;c.fillRect(0,0,S,S);c.restore()}
  if(k<3){const r=R*(.5+k*.25);c.save();c.globalAlpha=1-k*.3;c.translate(R*.9,R*.1);c.beginPath();for(let i=0;i<14;i++){const an=i*Math.PI/7,rk=i%2?r*.45:r;c.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}c.closePath();c.fillStyle=k?'#b3261e':B;c.fill();c.lineWidth=lw*.7;c.strokeStyle=K;c.stroke();c.restore()}
  if(st>0){c.save();c.globalAlpha=st;for(let i=0;i<3;i++){const an=k*.8+i*Math.PI*2/3;mnStar(c,R*(-.2+Math.cos(an)*.6),-R*(1.2+Math.sin(an)*.18),R*.17,k*.5+i)}c.restore()}
  for(let i=0;i<3&&k<5;i++){const d=k+1;c.beginPath();c.arc(R*(.7+d*.16+i*.1),-R*(.4-i*.35)+d*R*.06,R*(.09-i*.02),0,7);c.fillStyle=K;c.fill()}}

// ---------- sprite cache: 8 animation frames per tier (k 0..7) + a blink frame (k 8); action frames 'g0'..'g7' (gulp) and 'h0'..'h7' (hurt) ----------
function mnFrame(t,k){const key=t+':'+k;let m=MN.mats[key];if(m)return m;const S=mnSize(t),cv=PF.canvas(S,S),c=cv.getContext('2d');c.translate(S/2,S/2+TIERS[t].r*MN.PXW*.12);
  if(typeof k==='string')mnDrawAct(c,t,TIERS[t].r*MN.PXW,k[0]==='g'?'gulp':'hurt',+k[1],S);else mnDraw(c,t,TIERS[t].r*MN.PXW,{ph:k===8?0:k/8,blink:k===8});const tx=new THREE.CanvasTexture(cv);tx.minFilter=THREE.LinearFilter;tx.generateMipmaps=false;
  MN.frames[key]=cv;m=MN.mats[key]=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:THREE.DoubleSide});return m}
function mnGeo(t){return MN.geo[t]||(MN.geo[t]=new THREE.PlaneGeometry(mnSize(t)/MN.PXW,mnSize(t)/MN.PXW).translate(0,-TIERS[t].r*.12,0))}
function mnMesh(t){return new THREE.Mesh(mnGeo(t),mnFrame(t,0))}

// ---------- wrap game functions ----------
{const _mk=mkFruit;mkFruit=function(t){const f=_mk.apply(this,arguments);scene.remove(f.m);const m=mnMesh(t);m.position.copy(f.m.position);m.scale.copy(f.m.scale);f.m=m;f.spin=0;f.dir=Math.random()<.5?-1:1;scene.add(m);return f}}
{const _sl=slice;slice=function(f){MN.dir=f.dir||1;return _sl.apply(this,arguments)}}
// a half: the figure clipped to one side of the cut line (normal = (-sin a, cos a) in world space), with a raw flesh edge
function mnHalfMat(t,ang,dir){const n=24,q=Math.round(((ang%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*n)%n,key=t+':'+q+':'+dir;let m=MN.halfTex[key];if(m)return m;
  mnFrame(t,0);const src=MN.frames[t+':0'],S=src.width,cv=PF.canvas(S,S),c=cv.getContext('2d'),a=q/n*Math.PI*2,R=TIERS[t].r*MN.PXW,cy=S/2+R*.12,
    nx=-Math.sin(a)*dir,ny=-Math.cos(a),tx=-ny,ty=nx;   // canvas y points down; dir mirrors the drawing
  c.save();c.beginPath();c.moveTo(S/2+tx*S,cy+ty*S);c.lineTo(S/2+tx*S+nx*S,cy+ty*S+ny*S);c.lineTo(S/2-tx*S+nx*S,cy-ty*S+ny*S);c.lineTo(S/2-tx*S,cy-ty*S);c.closePath();c.clip();
  if(dir<0){c.translate(S,0);c.scale(-1,1)}c.drawImage(src,0,0);c.restore();
  // flesh edge where the line crosses the body circle
  c.save();c.beginPath();c.arc(S/2,cy,R*.96,0,7);c.clip();c.beginPath();c.moveTo(S/2-tx*R,cy-ty*R);c.lineTo(S/2+tx*R,cy+ty*R);
  c.lineWidth=R*.34;c.strokeStyle='#000';c.stroke();c.lineWidth=R*.2;c.strokeStyle=mnHex(TIERS[t].f);c.stroke();c.lineWidth=R*.06;c.strokeStyle='#b3261e';c.setLineDash([R*.12,R*.18]);c.stroke();c.restore();
  const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;m=MN.halfTex[key]=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
  // perf/memory: keep at most 40 cut textures (a half lives ~1-2 s); free the oldest
  (MN.halfQ||(MN.halfQ=[])).push(key);while(MN.halfQ.length>40){const ok=MN.halfQ.shift(),old=MN.halfTex[ok];if(old){old.map.dispose();old.dispose()}delete MN.halfTex[ok]}
  return m}
{const _mh=mkHalf;mkHalf=function(t,x,y,vx,vy,ang){_mh.apply(this,arguments);const h=halves[halves.length-1];scene.remove(h.o);
  const o=new THREE.Mesh(mnGeo(t),mnHalfMat(t,ang,MN.dir));o.position.set(x,y,12);scene.add(o);h.o=o;h.spin*=.6}}
// per frame: pick the animation frame, mirror to the travel direction, a little sway
{const _an=animate;animate=function(dt){_an.apply(this,arguments);const now=performance.now();
  for(const f of fruits){if(f.dead||f.boss||!f.m.material||!f.m.geometry.parameters)continue;
    if(Math.abs(f.vx)>.6&&!(f.gulpT&&now-f.gulpT<560))f.dir=f.vx>0?1:-1;const bl=Math.sin(now/900+f.id*7)>.97;let k=bl?8:Math.floor(now/(f.t<=2?55:85)+f.id*3)%8;   // 8 frames: ~18 fps for the small fliers, ~12 fps for the big ones
    const ga=f.gulpT?now-f.gulpT:1e9,ha=f.knockT?now-f.knockT:1e9;   // actions: gulp 8 x 70ms, knocked back 8 x 60ms; the newer one wins
    if(ga<560&&ga<=ha)k='g'+Math.floor(ga/70);else if(ha<480&&!f.swal)k='h'+Math.floor(ha/60);
    f.m.material=mnFrame(f.t,k);
    // size: the game's own scale (spawn pop, being swallowed) times the fed growth f.r/TIERS.r; never compound our own last value
    const cur=Math.abs(f.m.scale.y)||1,base=(f._mys!=null&&Math.abs(cur-f._mys)<1e-6)?f._base:cur,s=base*(f.r/TIERS[f.t].r||1);f._base=base;f._mys=s;f.m.scale.set(s,s,1);   // mirror by turning the plane round (scale stays positive: the face layer reads it)
    f.m.rotation.set(0,f.dir<0?Math.PI:0,(Math.sin(now/420+f.id)*.07-Math.max(-.25,Math.min(.25,f.vx*.03)))*f.dir)}}}
// faces are part of the drawings now; faceOf keeps only the firefly-slow sparkle
{const _fo=faceOf;faceOf=function(c,f,now,u){if(f.boss)return _fo.apply(this,arguments);if(!(f.slow>0))return;const q=toS(f.x,f.y),R=f.r*u;
  for(let i=0;i<4;i++){const an=now/300+i*Math.PI/2+f.id;c.globalAlpha=.6+.4*Math.sin(now/90+i);c.fillStyle='#ffe27a';c.beginPath();c.arc(q.x+Math.cos(an)*R*1.25,q.y+Math.sin(an)*R*1.25,3,0,7);c.fill()}c.globalAlpha=1}}
