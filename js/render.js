// 夜魇防线 · Rendering setup: three.js scene, toon fruit materials, painted background.
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
// three setup
const renderer=new THREE.WebGLRenderer({canvas:PF.screen,antialias:true});renderer.autoClear=false;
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
  // iron fence along the zone line
  b.fillStyle=K;b.fillRect(0,zy-5*U,w,7*U);b.fillRect(0,zy-26*U,w,4*U);
  for(let x=6*U;x<w;x+=22*U){b.fillRect(x-1.8*U,zy-40*U,3.6*U,42*U);b.beginPath();b.moveTo(x-5*U,zy-38*U);b.lineTo(x,zy-50*U);b.lineTo(x+5*U,zy-38*U);b.fill()}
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
