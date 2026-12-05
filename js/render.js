// 夜魇防线 · Rendering setup: three.js scene, toon fruit materials, painted background.
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
// three setup
const renderer=new THREE.WebGLRenderer({canvas:PF.screen,antialias:(devicePixelRatio||1)<2});renderer.autoClear=false;
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
const scene=new THREE.Scene();
// the 2D UI canvas is drawn every frame and shown as a full-screen texture on top of the 3D scene (one on-screen canvas, as WeChat requires)
const hud3=new THREE.Scene(),hudCam=new THREE.OrthographicCamera(-.5,.5,.5,-.5,0,1);
const uiTex=new THREE.CanvasTexture(ui);uiTex.minFilter=THREE.LinearFilter;uiTex.generateMipmaps=false;
hud3.add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:uiTex,transparent:true,depthTest:false,depthWrite:false})));
const bgC=PF.canvas(2,2),bgTex=new THREE.CanvasTexture(bgC);bgTex.minFilter=THREE.LinearFilter;bgTex.generateMipmaps=false;scene.background=bgTex;
let bgZone=-1;
function drawBg(){const w=bgC.width=Math.round(cw*1.5),h=bgC.height=Math.round(ch*1.5),b=bgC.getContext('2d'),K='#000';bgZone=P.zone;
  let sd=11;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280,R=(a,c)=>a+rnd()*(c-a);
  const zy=Math.round(h*(1-P.zone)),hz=zy-h*.02;           // zone line in canvas px
  // sky: three flat bands, no gradients
  b.fillStyle='#0f1a1c';b.fillRect(0,0,w,h);b.fillStyle='#16282a';b.fillRect(0,h*.16,w,h);b.fillStyle='#22393a';b.fillRect(0,h*.3,w,h);
  b.fillStyle='#5a1812';b.fillRect(0,hz-h*.14,w,h);b.fillStyle='#8a2a18';b.fillRect(0,hz-h*.06,w,h);
  // stars as tiny crosses
  b.fillStyle='#efe3c4';for(let i=0;i<46;i++){const x=R(0,w),y=R(0,h*.3),r=R(.8,2.2);b.globalAlpha=R(.3,.9);b.fillRect(x-r,y-.5,r*2,1.2);b.fillRect(x-.5,y-r,1.2,r*2)}b.globalAlpha=1;
  // the moon: huge flat disc, flat craters, black clouds cutting across
  const mx=w*.66,my=h*.17,mr=w*.21;b.fillStyle='#e8dcc0';b.beginPath();b.arc(mx,my,mr,0,7);b.fill();
  b.fillStyle='#cdbd98';for(const[cx,cy,r]of[[-.35,-.2,.22],[.2,.25,.16],[.38,-.32,.1],[-.1,.5,.09],[.05,-.05,.07]]){b.beginPath();b.arc(mx+cx*mr,my+cy*mr,r*mr,0,7);b.fill()}
  b.fillStyle=K;b.beginPath();b.arc(mx+mr*.28,my,mr*1.02,-1.1,1.1);b.arc(mx+mr*.55,my,mr*.86,1.25,-1.25,true);b.fill();          // hard black shadow crescent
  const cloud=(x,y,L,t)=>{b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x+L*.3,y-t,x+L*.55,y-t*.4);b.quadraticCurveTo(x+L*.8,y-t*.9,x+L,y);b.quadraticCurveTo(x+L*.5,y+t*.35,x,y);b.fill()};
  b.fillStyle=K;cloud(w*.3,my+mr*.55,w*.75,h*.025);cloud(-w*.1,my-mr*.2,w*.6,h*.018);cloud(w*.55,my-mr*.75,w*.6,h*.014);
  // bats
  for(let i=0;i<5;i++){const x=R(w*.1,w*.9),y=R(h*.05,h*.33),s=R(6,12)*w/600;b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x-s,y-s*.9,x-s*2,y-s*.2);b.quadraticCurveTo(x-s*1.2,y,x-s*.9,y+s*.3);b.quadraticCurveTo(x-s*.4,y,x,y+s*.35);b.quadraticCurveTo(x+s*.4,y,x+s*.9,y+s*.3);b.quadraticCurveTo(x+s*1.2,y,x+s*2,y-s*.2);b.quadraticCurveTo(x+s,y-s*.9,x,y);b.fill()}
  // far gothic town: dark teal blocks with spires, a few burning windows
  const far='#0c1415',U=w/480;b.fillStyle=far;b.beginPath();b.moveTo(0,hz);
  let x=0;while(x<w){const bw=R(18,40)*U,bh=R(30,90)*U,top=hz-h*.1-bh*.6;b.lineTo(x,top);if(rnd()<.45){b.lineTo(x+bw/2,top-R(30,80)*U);}b.lineTo(x+bw,top);x+=bw}
  b.lineTo(w,hz);b.fill();
  // cathedral
  const cx=w*.22,cb=hz-h*.08,cwid=70*U;b.beginPath();b.moveTo(cx-cwid,cb);b.lineTo(cx-cwid,cb-90*U);b.lineTo(cx-cwid*.55,cb-140*U);b.lineTo(cx-cwid*.55,cb-90*U);b.lineTo(cx-cwid*.2,cb-90*U);b.lineTo(cx-cwid*.2,cb-150*U);b.lineTo(cx,cb-250*U);b.lineTo(cx+cwid*.2,cb-150*U);b.lineTo(cx+cwid*.2,cb-90*U);b.lineTo(cx+cwid*.55,cb-90*U);b.lineTo(cx+cwid*.55,cb-130*U);b.lineTo(cx+cwid,cb-80*U);b.lineTo(cx+cwid,cb);b.fill();
  b.fillStyle='#d9682b';b.beginPath();b.arc(cx,cb-118*U,9*U,0,7);b.fill();b.fillStyle=far;b.fillRect(cx-1.2*U,cb-128*U,2.4*U,20*U);b.fillRect(cx-10*U,cb-119*U,20*U,2.4*U);
  b.fillStyle='#d9682b';for(let i=0;i<9;i++){const wx=R(0,w),wy=hz-h*.1-R(0,50)*U;b.fillRect(wx,wy,3*U,6*U)}
  // black graveyard hill sitting on the zone line, with dead trees, crosses and stones
  b.fillStyle=K;b.beginPath();b.moveTo(0,hz-h*.05);b.bezierCurveTo(w*.25,hz-h*.11,w*.45,hz-h*.02,w*.62,hz-h*.06);b.bezierCurveTo(w*.8,hz-h*.1,w*.92,hz-h*.05,w,hz-h*.07);b.lineTo(w,h);b.lineTo(0,h);b.fill();
  const tree=(x,y,L,a,d,lw)=>{const x2=x+Math.cos(a)*L,y2=y+Math.sin(a)*L;b.lineWidth=lw;b.beginPath();b.moveTo(x,y);b.quadraticCurveTo((x+x2)/2+R(-L,L)*.25,(y+y2)/2,x2,y2);b.stroke();
    if(d>0){const n=d>3?2:R(1,3)|0;for(let i=0;i<=n;i++)tree(x2,y2,L*R(.55,.78),a+R(-.9,.9),d-1,lw*.62)}};
  b.strokeStyle=K;b.lineCap='round';tree(w*.86,hz-h*.06,h*.07,-Math.PI/2-.15,6,w*.028);tree(w*.06,hz-h*.05,h*.05,-Math.PI/2+.25,5,w*.02);tree(w*.5,hz-h*.035,h*.035,-Math.PI/2-.1,4,w*.012);
  const cross=(x,y,s)=>{b.fillRect(x-s*.12,y-s,s*.24,s);b.fillRect(x-s*.4,y-s*.75,s*.8,s*.2)};
  for(const[px,sz]of[[.3,.035],[.37,.025],[.66,.03],[.72,.022]]){const gy=hz-h*.065+Math.sin(px*9)*h*.01;if(rnd()<.5)cross(w*px,gy,h*sz);else{b.beginPath();b.moveTo(w*px-h*sz*.3,gy);b.lineTo(w*px-h*sz*.3,gy-h*sz*.7);b.arc(w*px,gy-h*sz*.7,h*sz*.3,Math.PI,0);b.lineTo(w*px+h*sz*.3,gy);b.fill()}}
  // ---- the vine zone: dark earth, roots, thorny brambles framing the sides and bottom ----
  b.fillStyle='#1c100e';b.fillRect(0,zy,w,h-zy);
  b.fillStyle='#140b0a';for(let i=0;i<14;i++){b.beginPath();b.ellipse(R(0,w),R(zy+20,h),R(30,90)*U,R(8,20)*U,R(-.3,.3),0,7);b.fill()}
  // hatching
  b.strokeStyle=K;b.lineWidth=1.4*U;for(let i=0;i<70;i++){const x=R(0,w),y=R(zy+10,h),l=R(5,12)*U;b.beginPath();b.moveTo(x,y);b.lineTo(x+l,y-l*.6);b.stroke()}
  // roots hanging down from the top of the zone
  b.strokeStyle=K;for(let i=0;i<9;i++){let x=R(0,w),y=zy,lw=R(4,9)*U;for(let k=0;k<6;k++){const nx=x+R(-24,24)*U,ny=y+R(18,40)*U;b.lineWidth=lw;b.beginPath();b.moveTo(x,y);b.lineTo(nx,ny);b.stroke();x=nx;y=ny;lw*=.72}}
  // ---- the defence wall along the zone line, Mignola-style (jinhao 2026-12-05): big hand-cut stones, flat colour, one hard light from the
  // upper left, huge angular spot-black shadows, thick ink. Rear merlons are pure silhouettes; front merlons cast slanted shadows on the walkway.
  {const Wu=h/VH*1.2,mw=.5*Wu,gap=.28*Wu,per=mw+gap,FACE='#4b5657',MID='#3a4546',DARK='#2a3334',TOP='#cdbf9e',SB='#07090a',ln=Math.max(2,2.6*U);
   const poly=(pts,fill)=>{b.beginPath();pts.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.closePath();if(fill){b.fillStyle=fill;b.fill()}};
   const ink=(w)=>{b.lineWidth=w||ln;b.strokeStyle=K;b.lineJoin='miter';b.stroke()};
   const wob=()=>R(-.035,.035)*Wu;
   // a hand-cut stone: wobbly quad, flat face, an angular black mass carved off its lower-right, ink edge
   const stone=(x,y,ww,hh,face,sh)=>{const q=[[x+wob(),y+wob()],[x+ww+wob(),y+wob()],[x+ww+wob(),y+hh+wob()],[x+wob(),y+hh+wob()]];poly(q,face);
     b.save();poly(q);b.clip();const k=sh==null?R(.35,.6):sh;poly([[x+ww*(1-k*.5),y-2],[x+ww+4,y-2],[x+ww+4,y+hh+4],[x+ww*(.15+k*.2),y+hh+4],[x+ww*(.55+k*.1),y+hh*.55]],SB);b.restore();poly(q);ink()};
   // rear merlons: flat black silhouettes against the sky, a thin bone edge where the moon catches the top
   for(let x=-per/2;x<w;x+=per){poly([[x,zy-.24*Wu],[x,zy-.66*Wu],[x+mw,zy-.66*Wu],[x+mw,zy-.24*Wu]],SB);b.fillStyle='#6d685a';b.fillRect(x,zy-.66*Wu,mw*.7,ln)}
   // walkway: flat mid stone, slanted black shadows cast by each front merlon
   b.fillStyle=MID;b.fillRect(0,zy-.26*Wu,w,.22*Wu);
   for(let x=0;x<w;x+=per)poly([[x+mw,zy-.26*Wu],[x+mw+.34*Wu,zy-.26*Wu],[x+mw+.22*Wu,zy-.04*Wu],[x+mw-.04*Wu,zy-.04*Wu]],SB);
   b.fillStyle=K;b.fillRect(0,zy-.27*Wu,w,ln);
   // facade: two courses of big ashlar blocks with a keystone skull in the middle, bold cracks, broken foot sinking into the earth
   const fy=zy+.1*Wu,fh=1.0*Wu;b.fillStyle=SB;b.fillRect(0,fy,w,fh);
   const rows=[[fy,.48*Wu,0],[fy+.5*Wu,.48*Wu,.55*Wu]];
   for(const[y,hh,off]of rows){for(let x=-off;x<w;){const ww=R(.85,1.25)*Wu;const r=rnd();stone(x+ln*.5,y+ln*.5,ww-ln,hh-ln,r<.2?DARK:r>.85?'#566263':FACE);x+=ww}}
   // cracks: forked black lines
   for(let i=0;i<5;i++){let x=R(0,w),y=fy+R(.05,.6)*Wu;b.beginPath();b.moveTo(x,y);for(let k=0;k<4;k++){x+=R(-.12,.12)*Wu;y+=R(.06,.14)*Wu;b.lineTo(x,y)}ink(ln*1.1)}
   // keystone: a carved skull medallion over the centre
   {const cx=w*.5,cy=fy+.45*Wu,r=.36*Wu;poly([[cx-r*.9,cy-r],[cx+r*.9,cy-r],[cx+r*1.05,cy+r*.2],[cx+r*.5,cy+r],[cx-r*.5,cy+r],[cx-r*1.05,cy+r*.2]],'#5e6a6b');
     b.save();b.clip();poly([[cx+r*.1,cy-r*1.2],[cx+r*1.2,cy-r*1.2],[cx+r*1.2,cy+r*1.2],[cx-r*.3,cy+r*1.2],[cx+r*.25,cy+r*.1]],SB);b.restore();
     poly([[cx-r*.9,cy-r],[cx+r*.9,cy-r],[cx+r*1.05,cy+r*.2],[cx+r*.5,cy+r],[cx-r*.5,cy+r],[cx-r*1.05,cy+r*.2]]);ink(ln*1.3);
     const sr=r*.55;b.beginPath();b.arc(cx,cy-sr*.1,sr,Math.PI,0);b.lineTo(cx+sr*.7,cy+sr*.65);b.lineTo(cx-sr*.7,cy+sr*.65);b.closePath();b.fillStyle=TOP;b.fill();ink(ln);
     b.fillStyle=SB;for(const sg of[-1,1])poly([[cx+sg*sr*.12,cy-sr*.02],[cx+sg*sr*.62,cy-sr*.3],[cx+sg*sr*.52,cy+sr*.22]],SB);poly([[cx,cy+sr*.18],[cx-sr*.13,cy+sr*.4],[cx+sr*.13,cy+sr*.4]],SB)}
   b.fillStyle='#1c100e';b.beginPath();b.moveTo(0,fy+fh+2);for(let x=0;x<=w+.3*Wu;x+=.3*Wu)b.lineTo(x,fy+fh-R(0,.4)*Wu*(.5+.5*Math.sin(x/w*9)));b.lineTo(w,h);b.lineTo(0,h);b.fill();
   // parapet band: bone-lit top edge, flat face, a heavy black underside
   b.fillStyle=FACE;b.fillRect(0,zy-.06*Wu,w,.16*Wu);b.fillStyle=TOP;b.fillRect(0,zy-.09*Wu,w,.06*Wu);b.fillStyle=SB;b.fillRect(0,zy+.06*Wu,w,.06*Wu);
   b.fillStyle=K;b.fillRect(0,zy+.1*Wu,w,ln*1.4);b.fillRect(0,zy-.09*Wu-ln/2,w,ln);
   // front merlons: chunky chipped blocks, bone cap, the right half swallowed by a hard black wedge; every third has an arrow slit
   let n=0;for(let x=0;x<w;x+=per,n++){const y0=zy-.5*Wu,hh=.44*Wu,c=.05*Wu,q=[[x,y0+c],[x+c,y0],[x+mw-c*.4,y0],[x+mw,y0+c*.6],[x+mw,y0+hh],[x,y0+hh]];
     poly(q,FACE);b.save();poly(q);b.clip();b.fillStyle=TOP;b.fillRect(x-2,y0-2,mw+4,.08*Wu);poly([[x+mw*.58,y0-2],[x+mw+2,y0-2],[x+mw+2,y0+hh+2],[x+mw*.3,y0+hh+2],[x+mw*.66,y0+hh*.45]],SB);
     if(n%3===1){b.fillStyle=SB;b.fillRect(x+mw*.4,y0+hh*.25,mw*.12,hh*.55);b.fillRect(x+mw*.3,y0+hh*.42,mw*.32,hh*.1)}b.restore();poly(q);ink()}
   // torn blood-red banners hanging from the facade
   for(const bx of[w*.18,w*.82]){const bw=.42*Wu,bh=.78*Wu,y0=zy+.12*Wu;poly([[bx-bw/2,y0],[bx+bw/2,y0],[bx+bw/2,y0+bh],[bx+bw*.15,y0+bh*.8],[bx,y0+bh*.95],[bx-bw*.2,y0+bh*.78],[bx-bw/2,y0+bh]],'#8a1a14');
     b.save();b.clip();poly([[bx+bw*.1,y0],[bx+bw/2+2,y0],[bx+bw/2+2,y0+bh],[bx-bw*.1,y0+bh]],'#4a0a08');b.restore();
     poly([[bx-bw/2,y0],[bx+bw/2,y0],[bx+bw/2,y0+bh],[bx+bw*.15,y0+bh*.8],[bx,y0+bh*.95],[bx-bw*.2,y0+bh*.78],[bx-bw/2,y0+bh]]);ink();
     b.fillStyle='#d9cba8';b.fillRect(bx-ln*1.2,y0+bh*.2,ln*2.4,bh*.4);b.fillRect(bx-bw*.22,y0+bh*.3,bw*.44,ln*2.4);b.fillStyle=K;b.fillRect(bx-bw/2-ln,y0-ln,bw+ln*2,ln*2)}}
  // brambles: thick black vines with thorns and blood-red berries
  const bramble=(pts,lw)=>{b.strokeStyle=K;b.lineWidth=lw;b.beginPath();pts.forEach((p,i)=>i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]));b.stroke();
    for(let i=1;i<pts.length;i++){const[a0,a1]=pts[i-1],[c0,c1]=pts[i],t=rnd(),px=a0+(c0-a0)*t,py=a1+(c1-a1)*t,an=Math.atan2(c1-a1,c0-a0)+(rnd()<.5?1:-1)*Math.PI/2,L=lw*1.6;
      b.fillStyle=K;b.beginPath();b.moveTo(px+Math.cos(an+1.5)*lw*.5,py+Math.sin(an+1.5)*lw*.5);b.lineTo(px+Math.cos(an)*L,py+Math.sin(an)*L);b.lineTo(px+Math.cos(an-1.5)*lw*.5,py+Math.sin(an-1.5)*lw*.5);b.fill();
      if(rnd()<.35){b.fillStyle='#b3261e';b.beginPath();b.arc(px+Math.cos(an)*lw*1.2,py+Math.sin(an)*lw*1.2,lw*.45,0,7);b.fill()}}};
  const walk=(x,y,dx,dy,n,j)=>{const o=[[x,y]];for(let i=0;i<n;i++){x+=dx+R(-j,j);y+=dy+R(-j,j);o.push([x,y])}return o};
  for(let i=0;i<3;i++){bramble(walk(-10,h-R(0,40)*U,R(10,16)*U,-(h-zy)/9,9,14*U),R(5,8)*U);bramble(walk(w+10,h-R(0,40)*U,-R(10,16)*U,-(h-zy)/9,9,14*U),R(5,8)*U)}
  b.fillStyle=K;b.beginPath();b.moveTo(0,h);for(let x=0;x<=w;x+=w/24)b.lineTo(x,h-R(14,46)*U);b.lineTo(w,h);b.fill();
  for(let i=0;i<4;i++)bramble(walk(R(0,w*.3),h-R(10,30)*U,w/12,R(-6,6)*U,12,10*U),R(4,7)*U);
  // a bone-white skull half buried in the brambles
  const sx=w*.78,sy=h-26*U,sr=11*U;b.fillStyle='#d8ccb0';b.beginPath();b.arc(sx,sy,sr,Math.PI,0);b.lineTo(sx+sr*.7,sy+sr*.6);b.lineTo(sx-sr*.7,sy+sr*.6);b.fill();b.fillStyle=K;b.beginPath();b.arc(sx-sr*.38,sy-sr*.05,sr*.24,0,7);b.arc(sx+sr*.38,sy-sr*.05,sr*.24,0,7);b.fill();
  bgTex.needsUpdate=true}
const cam=new THREE.OrthographicCamera(-4,4,8,-8,.1,100);cam.position.z=20;
scene.add(new THREE.HemisphereLight(0xe8dcc0,0x3a0e0a,.32));
const sun=new THREE.DirectionalLight(0xffffff,1.05);sun.position.set(-7,5,2.2);scene.add(sun);
const toonRamp=new THREE.DataTexture(new Uint8Array([28,28,28,255,255,255,255,255]),2,1,THREE.RGBAFormat);toonRamp.minFilter=toonRamp.magFilter=THREE.NearestFilter;toonRamp.generateMipmaps=false;toonRamp.needsUpdate=true;
const toon=c=>new THREE.MeshToonMaterial({color:c,gradientMap:toonRamp});
const inkMat=new THREE.MeshBasicMaterial({color:0x000000,side:THREE.BackSide});
const geo=TIERS.map(t=>new THREE.SphereGeometry(t.r,28,20));
const mat=TIERS.map(t=>toon(t.c));
const hemiGeo=TIERS.map(t=>new THREE.SphereGeometry(t.r,24,14,0,Math.PI));
const hemiMat=TIERS.map(t=>{const m=toon(t.c);m.side=THREE.DoubleSide;return m});
const capGeo=TIERS.map(t=>new THREE.CircleGeometry(t.r*.97,24));
const capMat=TIERS.map(t=>new THREE.MeshBasicMaterial({color:t.f}));
const dropGeo=new THREE.SphereGeometry(.07,6,4);
const dropMat=TIERS.map(t=>new THREE.MeshBasicMaterial({color:t.f,transparent:true}));
const stemGeo=new THREE.CylinderGeometry(.03,.04,.22,6),stemMat=new THREE.MeshBasicMaterial({color:0x000000});

let vw=8,cw=1,ch=1,dpr=1;
function resize(){
  const z=PF.size();cw=Math.max(1,z.w);ch=Math.max(1,z.h);dpr=z.dpr;
  renderer.setPixelRatio(dpr);renderer.setSize(cw,ch,false);ui.width=Math.round(cw*dpr);ui.height=Math.round(ch*dpr);drawBg();
  vw=VH*cw/ch;cam.left=-vw/2;cam.right=vw/2;cam.top=VH/2;cam.bottom=-VH/2;cam.updateProjectionMatrix();
}
PF.onResize(resize);resize();
const toW=(px,py)=>({x:(px/cw-.5)*vw,y:(.5-py/ch)*VH});
const toS=(x,y)=>({x:(x/vw+.5)*cw,y:(.5-y/VH)*ch});
