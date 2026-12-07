// 夜魇防线 · Canvas UI: buttons, panels, HUD, menu, pick, blessing popups, tuning sheet, input routing.
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
// ================= canvas UI: everything the player sees outside the 3D fruit is drawn here =================
const FS=1.2;   // global text scale: every size passed to txt/para/F is multiplied by this
// two faces only: angular brush title face for big text (>=17, or w==='T'), system sans for small text (w==='B' forces it). No faux bold.
// English (i18n.js): a classic serif for titles and buttons, system sans for small text
const EN_T='"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif',EN_B='-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
const F=(s,w)=>{const en=typeof isEN==='function'&&isEN(),t=(w==='T'||(w!=='B'&&s>=17));return `${Math.round(s*FS*(en&&t?.92:1))}px ${t?(en?EN_T:PF.fontTitle):(en?EN_B:PF.font)}`};
const ease=t=>{t=Math.min(1,Math.max(0,t));const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
function rr(x,y,w,h,r){w=Math.max(0,w);h=Math.max(0,h);r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function txt(s,x,y,size,col,align,stroke,w){if(typeof tr==='function')s=tr(s);ctx.font=F(size,w);ctx.textAlign=align||'center';ctx.textBaseline='middle';
  if(stroke){ctx.lineJoin='round';ctx.lineWidth=stroke;ctx.strokeStyle='#000000';ctx.strokeText(s,x,y)}ctx.fillStyle=col;ctx.fillText(s,x,y)}
function wrap(s,maxW,size){if(typeof tr==='function')s=tr(s);ctx.font=F(size);const out=[];let line='';
  if(!/[\u3000-\u9fff]/.test(s)){for(const para of s.split('\n')){line='';for(const wd of para.split(' ')){const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>maxW&&line){out.push(line);line=wd}else line=t}out.push(line)}return out}   // English: break between words
  for(const c of s){if(c==='\n'){out.push(line);line='';continue}if(ctx.measureText(line+c).width>maxW&&line){out.push(line);line=c}else line+=c}if(line)out.push(line);return out}
function para(s,x,y,maxW,size,col,lh,align){lh*=FS;const L=wrap(s,maxW,size);L.forEach((l,i)=>txt(l,x,y+i*lh,size,col,align||'left'));return L.length*lh}
// shrink a label so it fits a width (English labels run longer than Chinese ones)
function fitSize(s,size,maxW,w){if(typeof tr==='function')s=tr(s);ctx.font=F(size,w);const m=ctx.measureText(s).width;return m>maxW?Math.max(9,size*maxW/m):size}
const paraH=(s,maxW,size,lh)=>s?wrap(s,maxW,size).length*lh*FS:0;

// hit regions are rebuilt every frame; input uses the last frame's list
let hits=[],press=null,T={s:1,ox:0,oy:0},CLIP=null;
function hit(id,x,y,w,h,o){x=x*T.s+T.ox;y=y*T.s+T.oy;w*=T.s;h*=T.s;
  if(CLIP){const x2=Math.min(x+w,CLIP.x+CLIP.w),y2=Math.min(y+h,CLIP.y+CLIP.h);x=Math.max(x,CLIP.x);y=Math.max(y,CLIP.y);w=x2-x;h=y2-y;if(w<=0||h<=0)return}
  hits.push({id,x,y,w,h,...o})}
const inside=(h,p)=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h;
const isDown=id=>press&&press.id===id&&press.inside&&!press.scrolling;
// one control language: square corners, 3px black ink, solid black offset shadow (bottom-right), flat fills
function card(x,y,w,h,fill,sh){sh=sh==null?5:sh;ctx.fillStyle='#000';ctx.fillRect(x+sh,y+sh,w,h);ctx.fillStyle=fill||'#221c1f';ctx.fillRect(x,y,w,h);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeRect(x,y,w,h)}
function button(id,x,y,w,h,label,o={}){
  const dis=o.dis,dn=isDown(id)&&!dis,ghost=o.ghost,col=o.col||(ghost?'#141114':'#a8231a'),off=5,bw=w-off,bh=h-off,d=dn?off-1:0,bx=x+d,by=y+d;
  ctx.save();if(dis)ctx.globalAlpha=.4;
  ctx.fillStyle='#000';ctx.fillRect(x+off,y+off,bw,bh);
  ctx.fillStyle=col;ctx.fillRect(bx,by,bw,bh);
  if(!ghost&&!o.sub){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(bx,by+bh*.62,bw,bh*.38)}
  ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeRect(bx,by,bw,bh);
  if(ghost){ctx.lineWidth=1.5;ctx.strokeStyle='#efe3c4';ctx.strokeRect(bx+4.5,by+4.5,bw-9,bh-9)}
  if(o.glow&&!dis){ctx.globalAlpha=.35+.65*Math.abs(Math.sin(performance.now()/380));ctx.lineWidth=2.5;ctx.strokeStyle='#efe3c4';ctx.strokeRect(bx-5,by-5,bw+10,bh+10);ctx.globalAlpha=1}
  const ink=o.ink||'#efe3c4',cy=by+bh/2;
  if(o.icon)o.icon(bx+bw/2,cy);
  else if(o.sub){txt(label,bx+14,by+18,o.size||16,ink,'left',3);para(o.sub,bx+14,by+38,bw-28,12,o.subInk||'#efe3c4',16)}
  else txt(label,bx+bw/2,cy+1,fitSize(label,o.size||18,bw-14),ink,'center',3);
  if(o.badge){const qx=bx+bw-4,qy=by+2;ctx.save();ctx.translate(qx,qy);ctx.rotate(Math.PI/4);ctx.fillStyle='#b3261e';ctx.fillRect(-10,-10,20,20);ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.strokeRect(-10,-10,20,20);ctx.restore();txt(String(o.badge),qx,qy+1,12,'#efe3c4','center',3)}
  ctx.restore();
  if(!dis)hit(id,x,y,w,h,{on:o.on,scrollKey:o.scrollKey});
}
// button tiers: primary = blood red (one per screen), secondary = deep teal, ghost = black with bone inner line (close / back)
const BTN={pri:{},sec:{col:'#2f4a4c'},ghost:{ghost:1},purple:{col:'#2f4a4c'},blue:{col:'#2f4a4c'},green:{col:'#55692a'}};
function panel(x,y,w,h,o={}){
  ctx.fillStyle='#000';ctx.fillRect(x+7,y+7,w,h);
  ctx.fillStyle=o.fill||'#1c1719';ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#7a1a12';ctx.fillRect(x,y,w,7);
  ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeRect(x,y,w,h);ctx.beginPath();ctx.moveTo(x,y+7);ctx.lineTo(x+w,y+7);ctx.lineWidth=2.5;ctx.stroke();
  ctx.lineWidth=1.5;ctx.strokeStyle=o.edge||'#4f4438';ctx.strokeRect(x+7,y+13,w-14,h-20);
  ctx.fillStyle='#b3261e';for(const[cx,cy]of[[x+7,y+13],[x+w-7,y+13],[x+7,y+h-7],[x+w-7,y+h-7]]){ctx.beginPath();ctx.moveTo(cx,cy-6);ctx.lineTo(cx+6,cy);ctx.lineTo(cx,cy+6);ctx.lineTo(cx-6,cy);ctx.fill()}}
// bookmark tabs sitting on the top edge of a content box: the chosen one joins the box, the others sink and darken
function tabs(list,cur,x,y,w,boxFill,onPick){const tw=(w-8*(list.length-1))/list.length;
  list.forEach(([k,l],i)=>{const on=k===cur,tx=x+i*(tw+8),ty=on?y:y+6,th=on?40:34;
    ctx.fillStyle='#000';ctx.fillRect(tx-2,ty-2,tw+4,th+2);ctx.fillStyle=on?boxFill:'#0e0b0c';ctx.fillRect(tx,ty,tw,th+(on?3:0));
    if(on){ctx.fillStyle='#b3261e';ctx.fillRect(tx,ty,tw,4)}
    txt(l,tx+tw/2,ty+th/2+2,18,on?'#efe3c4':'#b8ab90','center',3);hit('tab'+k,tx,ty-4,tw,th+6,{on:()=>onPick(k)})})}
function ribbon(cx,y,w,label,col){const h=46,x=cx-w/2;ctx.save();
  for(const s of[-1,1]){ctx.beginPath();const ex=s<0?x-22:x+w+22,ix=s<0?x+10:x+w-10;ctx.moveTo(ix,y+12);ctx.lineTo(ex,y+12);ctx.lineTo(ex+s*-12,y+12+h/2);ctx.lineTo(ex,y+12+h);ctx.lineTo(ix,y+12+h);ctx.closePath();ctx.fillStyle='#4a120c';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke()}
  ctx.fillStyle='#000';ctx.fillRect(x+5,y+6,w,h);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath();ctx.fillStyle=col||'#a8231a';ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#000';ctx.stroke();
  ctx.strokeStyle='#efe3c4';ctx.lineWidth=1.5;ctx.strokeRect(x+5,y+5,w-10,h-10);ctx.restore();txt(label,cx,y+h/2+1,fitSize(label,26,w-40),'#efe3c4','center',6)}
function dim(a){ctx.fillStyle=`rgba(5,4,6,${a})`;ctx.fillRect(0,0,cw,ch);hit('block',0,0,cw,ch,{})}
function heart(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s/24,s/24);ctx.beginPath();ctx.moveTo(0,8);ctx.bezierCurveTo(-14,-2,-10,-14,0,-6);ctx.bezierCurveTo(10,-14,14,-2,0,8);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000000';ctx.stroke();ctx.restore()}

// ---------- HUD ----------
let toastMsg='',toastAt=-9e9,shakeT=0;
function toast(t){toastMsg=t;toastAt=performance.now()}
function hud(){}function drawLadder(){}
// small ink icons used on icon buttons
function icoPause(x,y){ctx.fillStyle='#efe3c4';ctx.strokeStyle='#000';ctx.lineWidth=2;for(const d of[-6,3]){ctx.fillRect(x+d,y-9,6,18);ctx.strokeRect(x+d,y-9,6,18)}}
function icoMoon(x,y){ctx.beginPath();ctx.arc(x,y,11,0,7);ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke();
  ctx.beginPath();ctx.arc(x+6,y-4,9,0,7);ctx.fillStyle='#2f4a4c';ctx.fill();ctx.stroke();
  ctx.strokeStyle='#b3261e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,15,Math.PI*.6,Math.PI*1.35);ctx.stroke()}
function icoSound(x,y,on){ctx.fillStyle='#efe3c4';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-10,y-4);ctx.lineTo(x-5,y-4);ctx.lineTo(x+2,y-10);ctx.lineTo(x+2,y+10);ctx.lineTo(x-5,y+4);ctx.lineTo(x-10,y+4);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle=on?'#efe3c4':'#b3261e';ctx.lineWidth=2.5;ctx.beginPath();if(on){ctx.arc(x+4,y,7,-.8,.8);ctx.moveTo(x+8,y-9);ctx.arc(x+4,y,11,-.8,.8)}else{ctx.moveTo(x+6,y-6);ctx.lineTo(x+14,y+6);ctx.moveTo(x+14,y-6);ctx.lineTo(x+6,y+6)}ctx.stroke()}
let hpLag=0,beadT=0,beadLast=0;   // HUD motion: damage chunk that drains behind the HP bar, pop on a new stage bead
function drawHUD(now){
  // one compact top bar: [pause] [stage track] [blessings]; time and boss bar tucked underneath, nothing else
  const top=8+PF.safeTop(),bh=46,rowY=top+bh/2;
  button('pause',10,top,46,bh,'',{...BTN.ghost,icon:icoPause,on:()=>openOv('pause')});
  button('bless',cw-10-52,top,52,bh,'',{...BTN.sec,icon:icoMoon,on:()=>{codexTab='pet';openOv('codex')}});
  const n=TIERS.length,x0=10+46+22,x1=cw-10-52-22,tw=x1-x0,y=rowY-2,R=i=>6.5+i*.75,X=i=>x0+tw*i/(n-1),cur=Math.min(maxTier,n-1),pk=typeof peak==='number'?Math.min(peak,n-1):cur;
  ctx.fillStyle='#000';ctx.fillRect(x0-4,y-4,tw+8,8);ctx.fillStyle='#2a2427';ctx.fillRect(x0,y-2,tw,4);
  if(pk>cur){ctx.fillStyle='#5a2a24';ctx.fillRect(x0,y-2,X(pk)-x0,4)}
  if(cur>0){ctx.fillStyle='#b3261e';ctx.fillRect(x0,y-2,X(cur)-x0,4)}
  if(cur!==beadLast){if(cur>beadLast)beadT=now;beadLast=cur}const bk=Math.min(1,(now-beadT)/600);
  TIERS.forEach((t,i)=>{const r=R(i)*(i===cur&&bk<1?1+.6*Math.sin(bk*Math.PI)*(1-bk):1),x=X(i),on=i<=cur;
    if(i===cur&&bk<1){ctx.globalAlpha=1-bk;ctx.lineWidth=3;ctx.strokeStyle='#efe3c4';ctx.beginPath();ctx.arc(x,y,r+6+bk*22,0,7);ctx.stroke();ctx.globalAlpha=1}
    if(i===cur){ctx.beginPath();ctx.arc(x,y,r+5.5,0,7);ctx.fillStyle='#000';ctx.fill();ctx.beginPath();ctx.arc(x,y,r+3.5+Math.abs(Math.sin(now/300)),0,7);ctx.fillStyle='#efe3c4';ctx.fill()}
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=on?hex(t.c):i<=pk?'#3a2a2a':'#151213';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke();
    if(!on){ctx.beginPath();ctx.arc(x,y,r*.4,0,7);ctx.fillStyle=hex(t.c);ctx.globalAlpha=.45;ctx.fill();ctx.globalAlpha=1}
    if(i===n-1){ctx.beginPath();ctx.moveTo(x-r,y-r+2);ctx.lineTo(x-r*.6,y-r-6);ctx.lineTo(x-r*.2,y-r);ctx.lineTo(x,y-r-8);ctx.lineTo(x+r*.2,y-r);ctx.lineTo(x+r*.6,y-r-6);ctx.lineTo(x+r,y-r+2);ctx.closePath();ctx.fillStyle=on?'#e0a63a':'#3a3236';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}});
  // time: top centre, under the stage track (below the boss bar while the boss is up) (jinhao 2026-12-07)
  txt(fmt(time),cw/2,top+bh+(boss&&!boss.dead?32:14),15,'#efe3c4','center',4,'B');
  // boss: a slim bar under the stage track, a little crown instead of a name
  if(boss&&!boss.dead){const by=top+bh+10,f=boss.bhp/boss.bmax;
    ctx.fillStyle='#000';ctx.fillRect(x0-3,by-3,tw+6,14);ctx.fillStyle='#3a0c0a';ctx.fillRect(x0,by,tw,8);ctx.fillStyle='#c8302a';ctx.fillRect(x0,by,tw*f,8);ctx.fillStyle='#e8745a';ctx.fillRect(x0,by,tw*f,2);
    for(let i=1;i<6;i++){ctx.fillStyle='#000';ctx.fillRect(x0+tw*i/6-1,by,2,8)}
    const cx=x0-12,cy=by+4;ctx.beginPath();ctx.moveTo(cx-7,cy+5);ctx.lineTo(cx-7,cy-4);ctx.lineTo(cx-3,cy);ctx.lineTo(cx,cy-7);ctx.lineTo(cx+3,cy);ctx.lineTo(cx+7,cy-4);ctx.lineTo(cx+7,cy+5);ctx.closePath();ctx.fillStyle='#e0a63a';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}
  // castle HP (bottom): heart + square bar; cracks and flicker when low
  {const bw=Math.min(cw-90,330),bx=(cw-bw)/2+10,by=ch-52-PF.safeBottom(),f=Math.max(0,hp/HPM()),low=hp<30;
   ctx.fillStyle='#000';ctx.fillRect(bx-3,by-3,bw+6,26);ctx.fillStyle='#2a0c0a';ctx.fillRect(bx,by,bw,20);
   if(hp>=hpLag||state!=='play')hpLag=hp;else hpLag=Math.max(hp,hpLag-HPM()*.005);const lf=Math.max(0,hpLag/HPM());
   if(lf>f){ctx.fillStyle='#efe3c4';ctx.fillRect(bx+bw*f,by,bw*(lf-f),20)}
   if(f>0){ctx.globalAlpha=low?.65+.35*Math.sin(now/90):1;ctx.fillStyle='#b8301e';ctx.fillRect(bx,by,(bw)*f,20);ctx.fillStyle='#e0603e';ctx.fillRect(bx,by,bw*f,4);ctx.globalAlpha=1}
   ctx.fillStyle='#000';for(let i=1;i<10;i++)ctx.fillRect(bx+bw*i/10-1,by+12,2,8);
   if(low){ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx+bw*.2,by);ctx.lineTo(bx+bw*.23,by+9);ctx.lineTo(bx+bw*.19,by+20);ctx.moveTo(bx+bw*.55,by);ctx.lineTo(bx+bw*.52,by+11);ctx.stroke()}
   heart(bx-6,by+10,34*(low?1+.12*Math.sin(now/120):1),'#c8302a');
   txt(Math.round(hp)+' / '+HPM(),bx+bw/2+6,by+11,13,'#efe3c4','center',3,'B');
   // experience: a thin yellow bar under the HP bar, level number at its left
   const X=xpInfo(),yy=by+27;ctx.fillStyle='#000';ctx.fillRect(bx-3,yy-2,bw+6,10);ctx.fillStyle='#2b2410';ctx.fillRect(bx,yy,bw,6);
   ctx.fillStyle='#e8c547';ctx.fillRect(bx,yy,bw*X.f,6);ctx.fillStyle='#fff1a8';ctx.fillRect(bx,yy,bw*X.f,2);
   txt('Lv'+X.lv,bx-8,yy+3,11,'#e8c547','right',3,'B');
   // knock pressure gauge (jinhao): top left under the pause button, taller than before (jinhao 2026-12-07); fills with every knock-back; overheated = swollen pulsing red
   const K=pressInfo(),gw=14,gh=62,hs=K.hot?1+.12*Math.sin(now/70):1,cx=10+23,cy=top+bh+24+gh/2,w2=gw*hs,h2=gh*(K.hot?1+.06*Math.sin(now/70):1);
   // gothic restyle: an iron-banded vial of cold liquid with a bone skull stopper; it boils red and cracks when overheated
   const L=cx-w2/2,T=cy-h2/2;if(K.hot){ctx.save();ctx.globalAlpha=.35+.25*Math.sin(now/70);ctx.fillStyle='#c8302a';ctx.fillRect(L-6,T-6,w2+12,h2+12);ctx.restore()}
   ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(L-3,T+2);ctx.lineTo(L+w2/2,T-5);ctx.lineTo(L+w2+3,T+2);ctx.lineTo(L+w2+3,T+h2+3);ctx.lineTo(L-3,T+h2+3);ctx.closePath();ctx.fill();
   ctx.fillStyle=K.hot?'#2a0806':'#141618';ctx.fillRect(L,T+2,w2,h2-2);
   if(K.f>0){const fh=(h2-2)*K.f,col=K.hot?'#e0402e':K.f>.7?'#d9a42b':'#7fb8c8';ctx.fillStyle=col;ctx.fillRect(L,T+h2-fh,w2,fh);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(L+w2*.55,T+h2-fh,w2*.45,fh);
     ctx.fillStyle='rgba(239,227,196,.75)';for(let i=0;i<3;i++){const bt=((now/(K.hot?260:900))+i/3)%1,by2=T+h2-bt*fh;if(fh>6)ctx.fillRect(L+2+i*3%(w2-4),by2,2,2)}}
   ctx.fillStyle='#000';for(const f2 of[.33,.66])ctx.fillRect(L-3,T+h2*f2-1,w2+6,3);
   if(K.hot){ctx.strokeStyle='#000';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(L+2,T+h2*.2);ctx.lineTo(L+w2*.6,T+h2*.32);ctx.lineTo(L+w2*.3,T+h2*.45);ctx.moveTo(L+w2-2,T+h2*.6);ctx.lineTo(L+w2*.4,T+h2*.7);ctx.stroke()}
   {const sx=cx,sy=T-8,r=6;ctx.beginPath();ctx.arc(sx,sy,r,Math.PI,0);ctx.lineTo(sx+r*.7,sy+r*.7);ctx.lineTo(sx-r*.7,sy+r*.7);ctx.closePath();ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();
     ctx.fillStyle=K.hot?'#c8302a':'#000';ctx.fillRect(sx-3.5,sy-1,2.5,2.5);ctx.fillRect(sx+1,sy-1,2.5,2.5)}}
}
function drawToast(now){const a=now-toastAt;if(a>1600)return;const al=Math.min(1,a/120,(1600-a)/300);ctx.save();ctx.globalAlpha=al;
  ctx.font=F(18);const w=ctx.measureText(toastMsg).width+36,h=42,y=PF.safeTop()+96;ctx.translate(cw/2,y);ctx.rotate(-.03);
  ctx.fillStyle='#000';ctx.fillRect(-w/2+5,-h/2+5,w,h);ctx.fillStyle='#efe3c4';ctx.fillRect(-w/2,-h/2,w,h);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeRect(-w/2,-h/2,w,h);
  txt(toastMsg,0,1,18,'#141114');ctx.restore()}

// ---------- menu ----------
// the home page (drawMenu) lives in guide.js with the how-to-play cards

// ---------- pick one of three animals ----------
let pick=null;
function openPick(first){
  const opts=draft();if(!opts.length){pend=0;pick=null;state='play';afterPicks(first);return}
  state='pick';pick={opts,first,t:performance.now()};
}
function choosePick(o,a){SND.pick();
  if(a==='add')addPet(o.k);else lvPet(o.k);hp=Math.min(hp,HPM());charge=Math.min(charge,CAP());
  const first=pick.first;if(!first)pend--;
  if(pend>0)openPick(false);else{pick=null;state='play';afterPicks(first)}
}
function afterPicks(first){if(!spendDone()){prevState='play';state='pause';ov='tree';treeMode='spend';selNode=null;scrollY=0;spendFirst=first;ovT=performance.now()}}
function petActs(k){const d=PETDEF[k],n=pn(k),L=pl(k),acts=[];
  if(!n)acts.push(['add','召唤',d.add[0]]);else{if(n<d.cap)acts.push(['add','+1 只（'+(n+1)+'/'+d.cap+'）',d.add[1]]);if(L<3)acts.push(['lv','升级到 Lv'+(L+1),d.lv[L-1]])}return acts}
function clampLines(s,maxW,size,n){const L=wrap(s,maxW,size);if(L.length<=n)return L;const out=L.slice(0,n);ctx.font=F(size);let l=out[n-1];while(l.length&&ctx.measureText(l+'…').width>maxW)l=l.slice(0,-1);out[n-1]=l+'…';return out}
function drawPick(now){
  dim(.6);const pw=Math.min(cw-24,400),px=(cw-pw)/2,iw=pw-36,n=pick.opts.length;
  const st=PF.safeTop(),avail=ch-st-PF.safeBottom()-24,chh=Math.max(150,Math.min(176,(avail-110)/n-14)),total=88+n*(chh+14)+8,py=st+Math.max(12,(avail-total)/2);
  panel(px,py+22,pw,total-22);ribbon(cw/2,py,Math.min(260,pw-60),'伙伴召集');
  let y=py+86;
  pick.opts.forEach((o,i)=>{const k=o.k,d=PETDEF[k],acts=petActs(k),e=ease((now-pick.t)/380-i*.12),x=px+16+(1-e)*60;
    ctx.globalAlpha=Math.max(0,Math.min(1,e));
    card(x,y,iw,chh,'#2a2124');
    ctx.fillStyle='#141114';ctx.fillRect(x+10,y+10,68,68);ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.strokeRect(x+10,y+10,68,68);critter(ctx,x+44,y+46,21,k,1);
    txt(d.n,x+92,y+28,22,'#efe3c4','left',4);
    txt(pn(k)?pn(k)+'/'+d.cap+' 只 · Lv'+pl(k):'新伙伴',x+92,y+56,13,'#e0a63a','left',3,'B');
    const L=acts.length===1?clampLines(acts[0][2],iw-28,13,2):acts.map(a=>clampLines((a[0]==='lv'?'Lv'+(pl(k)+1)+'：':'+1：')+a[2],iw-28,13,1)[0]);
    L.forEach((l,j)=>txt(l,x+14,y+92+j*19,13,'#efe3c4','left',0,'B'));
    const bw=(iw-24-10*(acts.length-1))/acts.length;
    acts.forEach(([a],j)=>{const lab=a==='add'?(pn(k)?'+1 只':'召唤'):'升到 Lv'+(pl(k)+1);
      button('pk'+i+a,x+12+j*(bw+10),y+chh-54,bw,48,lab,{...(a==='lv'?BTN.sec:BTN.pri),size:19,on:()=>choosePick(o,a)})});
    ctx.globalAlpha=1;y+=chh+14});
}

// ---------- game over ----------
let over=null;
function drawOver(now){
  dim(.55);const pw=Math.min(cw-40,360),px=(cw-pw)/2,e=ease((now-over.t)/450),info=over.info.split('\n')[0],ih=paraH(info,pw-48,13,19),ph=210+ih,py=(ch-ph)/2+(1-e)*40;
  ctx.globalAlpha=Math.min(1,e);panel(px,py,pw,ph);ribbon(cw/2,py-22,Math.min(260,pw-50),over.win?'夜魇王倒下了':'防线失守了',over.win?'#a8231a':'#2f4a4c');
  txt(fmt(over.time),cw/2,py+70,60,'#efe3c4','center',8);
  if(over.rec)txt('新纪录！',cw/2,py+114,18,'#e0a63a','center',4);else if(best)txt('最快 '+fmt(best),cw/2,py+114,14,'#c8bca0','center',3,'B');
  para(info,px+24,py+138,pw-48,14,'#efe3c4',19);
  const bw=(pw-60)/2;button('home',px+24,py+ph-80,bw,60,'回主页',{...BTN.ghost,size:20,on:goHome});button('again',px+36+bw,py+ph-80,bw,60,'再来一局',{glow:true,size:22,on:start});ctx.globalAlpha=1;
}

// ---------- overlays: blessing tree (player page) and tuning (dev) ----------
let ov=null,prevState='menu',selNode=null,tab='num',scrollY=0,treeMode='spend',codexTab='pet',spendFirst=false;
function goHome(){clearAll();boss=null;over=null;pick=null;ov=null;state='menu'}
function icoGear(x,y){ctx.save();ctx.translate(x,y);ctx.fillStyle='#b8ab90';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=i%2?7:10;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fillStyle='#000';ctx.fill();ctx.restore()}
// the player's pause menu (also what opens when the game goes to the background); dev tuning sits behind a small gear
function drawPause(now){
  dim(.6);const pw=Math.min(cw-60,320),ph=392,{px,py}=popBox(pw,ph,now,ovT);panel(px,py,pw,ph);ribbon(cw/2,py-22,Math.min(200,pw-60),'暂停');
  const bw=pw-56,bx=px+28;let y=py+50;
  button('pzGo',bx,y,bw,64,'继续',{glow:true,size:26,on:closeOv});y+=78;
  button('pzSnd',bx,y,bw,54,SND.on?'音乐：开':'音乐：关',{...BTN.sec,size:20,on:()=>SND.toggle()});y+=66;
  button('pzRe',bx,y,bw,54,'重新开始',{...BTN.sec,size:20,on:start});y+=66;
  button('pzHome',bx,y,bw,54,'回主页',{...BTN.ghost,size:20,on:goHome});
  button('pzTune',px+pw-62,py+ph-58,46,46,'',{...BTN.ghost,icon:icoGear,on:()=>{ov='tune';scrollY=0}});
  langButton('pzLang',px+16,py+ph-58,56,46);
  ctx.globalAlpha=1}
function openOv(name){if(state==='pick'||state==='over'||state==='won'||(state==='menu'&&name!=='tune'))return;selNode=null;
  if(ov){ov=name;return}prevState=state;if(state==='play')state='pause';ov=name;scrollY=0;ovT=performance.now()}
function closeOv(){ov=null;if(prevState==='play')state='play';else if(prevState==='menu')state='menu'}
// ---- blessing tree geometry (jinhao 2026-12-05): 4 spiral arms round the moon seed; each arm branches 1 → 2 → 4 (7 nodes).
// Node j of an arm is in heap order: its parent is j-1>>1 (0 = root, 1-2 forks, 3-6 leaves). Edges curl outward in polar space, so the arms still read as a spiral.
const SR0=24,TR=[66,118,172],TSP=[[0],[-.34,.34],[-.52,-.17,.17,.52]];   // moon edge; ring radii; angular offset of each node in its ring
const tDepth=j=>j<1?0:j<3?1:2,tPar=j=>j?(j-1)>>1:-1;
const twist=r=>(r-TR[0])/52*.62;
function tPol(i,j){if(j<0)return{r:SR0,th:i*Math.PI/2-Math.PI/2-.55};const d=tDepth(j),r=TR[d],k=j-(d?(1<<d)-1:0);return{r,th:i*Math.PI/2-Math.PI/2+twist(r)+TSP[d][k]}}
function nodePos(i,j){const p=tPol(i,j);return{x:Math.cos(p.th)*p.r,y:Math.sin(p.th)*p.r}}
const armR=j=>TR[tDepth(j)];
// points of the edge into node j (from its parent, or from the moon for the root), polar interpolation = a curling branch
function edgePts(i,j){const a=tPol(i,tPar(j)),b=tPol(i,j),n=14,o=[];for(let t=0;t<=n;t++){const u=t/n,e=u*u*(3-2*u),r=a.r+(b.r-a.r)*u,th=a.th+(b.th-a.th)*e;o.push({x:Math.cos(th)*r,y:Math.sin(th)*r})}return o}
function chainPts(i,j){const c=[];for(let k=j;k>=0;k=tPar(k))c.unshift(k);let o=[];c.forEach((k,n)=>{const e=edgePts(i,k);o=o.concat(n?e.slice(1):e)});return o}
function polyPath(pts,f){ctx.beginPath();if(f==null)f=1;let L=0;const seg=[];for(let k=1;k<pts.length;k++){const d=Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y);seg.push(d);L+=d}
  let left=L*f;ctx.moveTo(pts[0].x,pts[0].y);let end=pts[0];for(let k=1;k<pts.length&&left>0;k++){const d=seg[k-1];if(d<=left){ctx.lineTo(pts[k].x,pts[k].y);end=pts[k];left-=d}else{const u=left/d;end={x:pts[k-1].x+(pts[k].x-pts[k-1].x)*u,y:pts[k-1].y+(pts[k].y-pts[k-1].y)*u};ctx.lineTo(end.x,end.y);left=0}}return end}
// lighting a node sends light from the moon along the chain of branches to that node
const litFx={},LIT_SEG=190;
function litDur(id){const a=armOf(id);return (a?tDepth(a.nodes.indexOf(id))+1:1)*LIT_SEG}
const outQ=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),2);
const nodeVis=(a,j)=>j===0||lit.has(a.nodes[tPar(j)]);   // a node shows once its parent is lit
const armVis=a=>a.nodes.reduce((m,id,j)=>nodeVis(a,j)?Math.max(m,tDepth(j)):m,0);   // deepest ring shown on an arm
function drawSpiral(cx,cy,S,mode,now){
  {const rv=Math.max(...ARMS.map(a=>TR[armVis(a)]));S*=Math.min(1.8,Math.max(1,232/(rv+46)))}   // zoom in while the tree is still small
  const act=mode==='free'||(mode==='spend'&&pts>0);
  ctx.save();ctx.translate(cx,cy);ctx.scale(S,S);ctx.lineCap='round';ctx.lineJoin='round';
  let moonFlash=0;
  ARMS.forEach((a,i)=>{
    let fj=-1,fp=1;a.nodes.forEach((id,j)=>{const t0=litFx[id];if(t0!=null&&lit.has(id)){const p=(now-t0)/litDur(id);if(p<1.6){fj=j;fp=p}}});
    const anim=fj>=0&&fp<1;
    // dark grooves into every shown node
    a.nodes.forEach((id,j)=>{if(!nodeVis(a,j))return;const e=edgePts(i,j);polyPath(e);ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=11;ctx.stroke();polyPath(e);ctx.strokeStyle=a.col;ctx.globalAlpha=.24;ctx.lineWidth=3;ctx.stroke();ctx.globalAlpha=1});
    // steady lit branches (the one being lit joins when the light arrives)
    a.nodes.forEach((id,j)=>{if(!lit.has(id)||(anim&&j===fj))return;const e=edgePts(i,j);
      ctx.save();ctx.shadowColor=a.col;ctx.shadowBlur=12;polyPath(e);ctx.strokeStyle=a.col;ctx.lineWidth=6;ctx.globalAlpha=anim?.7:1;ctx.stroke();ctx.restore();
      polyPath(e);ctx.strokeStyle='rgba(239,227,196,.55)';ctx.lineWidth=1.5;ctx.stroke()});
    if(anim){const c=chainPts(i,fj),f=outQ(fp);
      ctx.save();ctx.shadowColor=a.col;ctx.shadowBlur=22;const h=polyPath(c,f);ctx.strokeStyle=a.col;ctx.lineWidth=8;ctx.stroke();ctx.restore();
      ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=24;ctx.beginPath();ctx.arc(h.x,h.y,7,0,7);ctx.fillStyle='#fff8e6';ctx.fill();ctx.restore();
      if(fp<.25)moonFlash=Math.max(moonFlash,1-fp/.25)}
    a._fx={fj,fp,anim};
  });
  // moon seed
  if(moonFlash){ctx.save();ctx.globalAlpha=moonFlash;ctx.shadowColor='#fff8e6';ctx.shadowBlur=30;ctx.beginPath();ctx.arc(0,0,30,0,7);ctx.fillStyle='#efe3c455';ctx.fill();ctx.restore()}
  moonSeal(now);
  ARMS.forEach((a,i)=>{const fx=a._fx;a.nodes.forEach((id,j)=>{if(!nodeVis(a,j))return;const q=nodePos(i,j),av=canLight(id),c=CMAP[id],sel=selNode===id,hot=av&&act;
    // while the light is still on its way, the target node is drawn as not yet lit
    const pending=fx.anim&&j===fx.fj,on=lit.has(id)&&!pending;
    let pass=0;if(fx.anim&&j!==fx.fj){let anc=0;for(let k=tPar(fx.fj);k>=0;k=tPar(k))if(k===j)anc=1;if(anc){const pr=outQ(fx.fp)*(tDepth(fx.fj)+1)-(tDepth(j)+1);if(pr>=-.05&&pr<.3)pass=1-Math.abs(pr)/.3}}
    if(on){const pop=(!fx.anim&&j===fx.fj&&fx.fp<1.6)?1-(fx.fp-1)/.6:0;
      if(pop>0){ctx.beginPath();ctx.arc(q.x,q.y,12+28*(1-pop),0,7);ctx.strokeStyle=a.col;ctx.globalAlpha=pop;ctx.lineWidth=4;ctx.stroke();ctx.globalAlpha=1}
      const R=12*(1+.35*pop+.25*pass);
      const sg=sigil(i,a.col,'on'),D=R*3.3;ctx.save();if(pop>0||pass>0){ctx.shadowColor=a.col;ctx.shadowBlur=20}ctx.drawImage(sg,q.x-D/2,q.y-D/2,D,D);ctx.restore();   // lit: a carved star seal in the arm's colour
    }
    else if(hot||pending){const R=pending?11+3*fx.fp:11+Math.abs(Math.sin(now/260))*2,sg=sigil(i,a.col,'can'),D=R*3;ctx.drawImage(sg,q.x-D/2,q.y-D/2,D,D)}   // can be lit: a dark seal, thorn-ringed, pulsing
    else{const r=Math.max(4,5.5/S);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.PI/4);ctx.fillStyle='#000';ctx.fillRect(-r,-r,r*2,r*2);ctx.fillStyle='#4a3f38';ctx.fillRect(-r*.55,-r*.55,r*1.1,r*1.1);ctx.fillStyle='#8a7a66';ctx.fillRect(-r*.55,-r*.55,r*.5,r*.5);ctx.restore()}   // locked: a plain iron nail head, no name
    if(sel){ctx.beginPath();ctx.arc(q.x,q.y,on?19:15,0,7);ctx.strokeStyle='#efe3c4';ctx.lineWidth=2.5/S+1;ctx.stroke()}})});
  ctx.restore();
  // one tap area for the whole tree: the nearest node within 34px wins, so every node gets a >=44px target
  const R=232*S;hit('tree',cx-R,cy-R,R*2,R*2,{on:()=>{let best=null,bd=34;ARMS.forEach((a,i)=>a.nodes.forEach((id,j)=>{if(!nodeVis(a,j))return;const q=nodePos(i,j),d=Math.hypot(cx+q.x*S-tapPt.x,cy+q.y*S-tapPt.y);if(d<bd){bd=d;best=id}}));if(best)selNode=best}});
}
// ---- blessing art: centre moon seal and node seals (hand-drawn look, cached sprites) ----
// glyph per arm: 斩 a blade, 棘 a thorn sprig, 愈 a sprout, 魇 an eye
function sigGlyph(g,i,r,col){g.save();g.lineJoin='round';g.lineCap='round';g.lineWidth=r*.16;g.strokeStyle='#000';g.fillStyle=col;
  const P=pts=>{g.beginPath();pts.forEach(([x,y],k)=>k?g.lineTo(x*r,y*r):g.moveTo(x*r,y*r));g.closePath();g.fill();g.stroke()};
  if(i===0){P([[-.55,.55],[.45,-.6],[.6,-.62],[.58,-.45],[-.45,.62]]);P([[-.62,.3],[-.3,.62],[-.38,.7],[-.7,.38]])}
  else if(i===1){g.beginPath();g.moveTo(-.1*r,.7*r);g.quadraticCurveTo(.25*r,0,-.05*r,-.7*r);g.lineWidth=r*.34;g.stroke();g.lineWidth=r*.16;g.strokeStyle=col;g.stroke();g.strokeStyle='#000';
    for(const[x,y,d]of[[.05,.35,1],[.08,-.05,-1],[.02,-.4,1]])P([[x,y-.1],[x+d*.45,y-.05],[x,y+.1]])}
  else if(i===2){g.beginPath();g.moveTo(0,.7*r);g.lineTo(0,-.1*r);g.lineWidth=r*.3;g.stroke();g.lineWidth=r*.14;g.strokeStyle=col;g.stroke();g.strokeStyle='#000';g.lineWidth=r*.16;
    P([[0,-.05],[-.6,-.35],[-.55,-.72],[-.15,-.55]]);P([[0,-.05],[.6,-.4],[.5,-.75],[.12,-.6]])}
  else{P([[-.72,0],[-.3,-.42],[.3,-.42],[.72,0],[.3,.42],[-.3,.42]]);g.beginPath();g.ellipse(0,0,r*.14,r*.36,0,0,7);g.fillStyle='#000';g.fill()}
  g.restore()}
const SIG={};
function sigil(i,col,st){const key=i+st;if(SIG[key])return SIG[key];const N=96,cv=PF.canvas(N,N),g=cv.getContext('2d'),r=N*.36;g.translate(N/2,N/2);
  const star=(k)=>{g.beginPath();for(let j=0;j<16;j++){const an=-Math.PI/2+j*Math.PI/8,rk=j%2?r*.62*k:r*(j%4?1.02:1.18)*k;g.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}g.closePath()};
  if(st==='on'){star(1);g.fillStyle=col;g.fill();
    g.save();star(1);g.clip();g.fillStyle='#0b0708';g.beginPath();g.moveTo(r*.15,-r*1.3);g.lineTo(r*.3,-r*.2);g.lineTo(r*.05,r*.1);g.lineTo(r*.35,r*.35);g.lineTo(-r*.4,r*1.3);g.lineTo(r*1.4,r*1.4);g.lineTo(r*1.4,-r*1.3);g.closePath();g.globalAlpha=.3;g.fill();g.restore();
    star(1);g.lineWidth=N*.05;g.strokeStyle='#000';g.lineJoin='miter';g.stroke();
    g.beginPath();g.arc(0,0,r*.5,0,7);g.fillStyle='#1a1214';g.fill();g.lineWidth=N*.03;g.stroke();sigGlyph(g,i,r*.46,'#efe3c4')}
  else{for(let j=0;j<10;j++){const an=j/10*Math.PI*2;g.save();g.rotate(an);g.beginPath();g.moveTo(-r*.12,-r*.78);g.lineTo(0,-r*1.2);g.lineTo(r*.12,-r*.78);g.closePath();g.fillStyle='#000';g.fill();g.restore()}
    g.beginPath();g.arc(0,0,r*.82,0,7);g.fillStyle='#1e181a';g.fill();g.lineWidth=N*.07;g.strokeStyle='#000';g.stroke();g.lineWidth=N*.035;g.strokeStyle=col;g.stroke();
    g.globalAlpha=.75;sigGlyph(g,i,r*.5,col)}
  return SIG[key]=cv}
// the tree's heart: a bone moon with a hard black crescent shadow inside a ring of thorns
function moonSeal(now){ctx.save();ctx.rotate(now/9000);ctx.beginPath();for(let j=0;j<24;j++){const an=j/24*Math.PI*2,rk=j%2?22:29;ctx.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}ctx.closePath();ctx.fillStyle='#000';ctx.fill();ctx.restore();
  ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.fillStyle='#e8dcc0';ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.clip();ctx.beginPath();ctx.arc(7,-4,17,0,7);ctx.fillStyle='#0b0708';ctx.fill();
  ctx.fillStyle='rgba(120,100,80,.5)';for(const[x,y,r]of[[-9,5,3],[-4,-9,2],[-12,-3,1.6]]){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}ctx.restore();
  ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();
  ctx.beginPath();ctx.moveTo(13,6);ctx.lineTo(17,10);ctx.lineTo(13,14);ctx.lineTo(9,10);ctx.closePath();ctx.fillStyle='#b3261e';ctx.fill();ctx.lineWidth=1.5;ctx.stroke()}
function nodeInfo(x,y,w,h,mode,hint){
  const id=selNode,c=id&&CMAP[id],a=id&&armOf(id),bw=mode==='view'?0:124;
  if(!c)return;
  card(x,y,w-5,h-5,'#2a2124');
  txt(c.n,x+16,y+26,21,a.col,'left',4);
  para(c.d,x+16,y+56,w-32-bw,14,'#efe3c4',17);
  if(mode==='view')return;
  const free=mode==='free',ok=canLight(id)&&(free||pts>0);
  button('light',x+w-bw-8,y+14,bw-8,52,lit.has(id)?'已点亮':!canLight(id)?'未解锁':'点亮',{...(free?BTN.sec:{}),dis:!ok,glow:ok&&!free,size:18,on:()=>{lightNode(id,free);if(lit.has(id)){litFx[id]=performance.now();if(!free)selNode=null}if(!free&&spendDone())setTimeout(()=>{if(ov==='tree')closeOv()},litDur(id)+650)}});
}
function pageBg(now){const g=ctx.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#0a0809');g.addColorStop(1,'#171012');ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);hit('block',0,0,cw,ch,{});
  for(let i=0;i<40;i++){const x=(i*97%cw),y=(i*53%ch);ctx.globalAlpha=.25+.25*Math.sin(now/700+i);ctx.fillStyle='#fff';ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1}
function pill(t,y,hot){ctx.font=F(15);const w=ctx.measureText(t).width+30;rr(cw/2-w/2,y,w,30,15);ctx.fillStyle=hot?'#c8452a':'#2a2427';ctx.fill();txt(t,cw/2,y+16,15,hot?'#000000':'#fff')}
// level-up popup over the game: must spend every point before play resumes
function popBox(pw,ph,now,t0){const e=ease((now-t0)/320),px=(cw-pw)/2,py=(ch-ph)/2+(1-e)*30;ctx.globalAlpha=Math.min(1,e);return{px,py}}
let ovT=0;
function drawTree(now){
  dim(.6);const pw=Math.min(cw-24,400),infoH=104,area=Math.min(pw-20,ch-100-infoH-90),ph=70+area+infoH+16;
  const {px,py}=popBox(pw,ph,now,ovT);panel(px,py,pw,ph);ribbon(cw/2,py-22,Math.min(240,pw-60),'点亮祝福');
  if(!selNode){const f=frontier()[0];if(f)selNode=f.id}   // always have something in the info box
  drawSpiral(cw/2,py+58+area/2,area/464,'spend',now);
  nodeInfo(px+10,py+ph-infoH-10,pw-20,infoH,'spend','');
  ctx.globalAlpha=1;
}
function spendDone(){return pts<1||!frontier().length}
// HUD 祝福 button: a popup to look at companions and blessings, no spending here
function drawCodex(now){
  dim(.6);const pw=Math.min(cw-24,400),ph=Math.min(ch-90,640);
  const {px,py}=popBox(pw,ph,now,ovT);panel(px,py,pw,ph);ribbon(cw/2,py-22,Math.min(240,pw-60),'伙伴与祝福');
  const top=py+86,bot=py+ph-78;
  ctx.fillStyle='#141114';ctx.fillRect(px+12,top,pw-24,bot-top);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeRect(px+12,top,pw-24,bot-top);
  tabs([['pet','我的伙伴'],['bless','祝福树']],codexTab,px+12,top-42,pw-24,'#141114',t=>{codexTab=t;scrollY=0;selNode=null});
  if(codexTab==='pet'){
    const own=PK.filter(pn),bx=px+12,bw=pw-24,bh=bot-top;
    ctx.save();ctx.beginPath();ctx.rect(bx,top+2,bw,bh-4);ctx.clip();hit('scroll',bx,top,bw,bh,{scrollKey:'codex'});CLIP={x:bx,y:top,w:bw,h:bh};
    let y=top+8-scrollY;
    if(!own.length){txt('暂无伙伴',bx+bw/2,y+30,16,'#b8ab90','center',3,'B');y+=60}
    for(const k of own){const d=PETDEF[k],n=pn(k),L=pl(k),tw2=bw-118;
      const lines=[d.add[0],...d.lv.slice(0,L-1).map((t,i)=>'Lv'+(i+2)+'：'+t)],nxt=L<3?'下一级：'+d.lv[L-1]:'已满级';
      let h=0;lines.forEach(t=>h+=paraH(t,tw2,13,16)+4);h+=paraH(nxt,tw2,12,15);
      const ch2=Math.max(96,74+h);card(bx+8,y+4,bw-21,ch2,'#2a2124');
      ctx.fillStyle='#141114';ctx.fillRect(bx+16,y+12,56,56);ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.strokeRect(bx+16,y+12,56,56);critter(ctx,bx+44,y+42,17,k,1);
      txt(d.n,bx+84,y+26,20,'#efe3c4','left',4);txt(`${n}/${d.cap} 只 · Lv${L}`,bx+84,y+48,13,'#e0a63a','left',3,'B');
      let yy=y+70;lines.forEach(t=>{yy+=para(t,bx+84,yy,tw2,13,'#efe3c4',16)+4});para(nxt,bx+84,yy,tw2,12,'#b8ab90',15);
      y+=ch2+14}
    CLIP=null;const contentH=y+scrollY-top;scrollY=Math.max(0,Math.min(scrollY,contentH-bh));scrollHint(bx,top,bw,bh,contentH);ctx.restore();
  }else{
    const infoH=96,area=Math.min(pw-20,bot-top-infoH-26),S=area/464;
    drawSpiral(cw/2,top+26+area/2,S,'view',now);
    nodeInfo(px+10,bot-infoH,pw-20,infoH-6,'view','');
  }
  button('closeX',cw/2-80,py+ph-66,160,54,'返回',{...BTN.ghost,size:20,on:closeOv});
  ctx.globalAlpha=1;
}
// scroll bar + a dark fade and arrow at the edge that still has more content below
function scrollHint(x,y,w,h,content){if(content<=h+2)return;const f=h/content,th=Math.max(30,h*f),ty=y+(h-th)*(scrollY/(content-h));
  rr(x+w-7,y+4,4,h-8,2);ctx.fillStyle='rgba(239,227,196,.12)';ctx.fill();rr(x+w-7,ty+4,4,th-8,2);ctx.fillStyle='rgba(239,227,196,.6)';ctx.fill();
  if(scrollY<content-h-4){const g=ctx.createLinearGradient(0,y+h-46,0,y+h);g.addColorStop(0,'rgba(10,8,9,0)');g.addColorStop(1,'rgba(10,8,9,.95)');ctx.fillStyle=g;ctx.fillRect(x,y+h-46,w,46);
    const ax=x+w/2,ay=y+h-14+2*Math.sin(performance.now()/250);ctx.beginPath();ctx.moveTo(ax-9,ay-5);ctx.lineTo(ax,ay+4);ctx.lineTo(ax+9,ay-5);ctx.lineWidth=3;ctx.strokeStyle='#efe3c4';ctx.stroke()}}
function slider(id,x,y,w,k,mi,ma,st,scrollKey){
  const v=P[k],f=Math.max(0,Math.min(1,(v-mi)/(ma-mi)));   // clamp: a default outside the slider range must not break drawingrr(x,y-4,w,8,4);ctx.fillStyle='#ffffff22';ctx.fill();rr(x,y-4,w*f,8,4);ctx.fillStyle='#c8452a';ctx.fill();
  ctx.beginPath();ctx.arc(x+w*f,y,11,0,7);ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#5e1a10';ctx.stroke();
  hit(id,x-12,y-20,w+24,40,{drag:p=>{const t=Math.max(0,Math.min(1,(p.x-x*T.s-T.ox)/(w*T.s)));P[k]=+(Math.round((mi+t*(ma-mi))/st)*st).toFixed(3);if(k==='charges')charge=Math.min(charge,CAP())},scrollKey})}
function drawTune(now){
  dim(.45);const sh=Math.min(ch*.78,620),sy=ch-sh;panel(0,sy,cw,sh+30,{fill:'#141114'});
  txt('调参（开发）',22,sy+34,22,'#efe3c4','left',4);
  const tw=(cw-44)/2;const tw3=(cw-56)/3;[['num','数值'],['pet','伙伴'],['bless','祝福']].forEach(([t,l],i)=>button('tab'+t,16+i*(tw3+12),sy+52,tw3,44,l,{...(tab===t?{}:BTN.ghost),size:16,on:()=>{tab=t;scrollY=0;selNode=null}}));
  const bx=16,by=sy+106,bw=cw-32,bh=sh-106-80;
  ctx.save();ctx.fillStyle='#0e0b0c';ctx.fillRect(bx,by,bw,bh);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeRect(bx,by,bw,bh);ctx.beginPath();ctx.rect(bx,by,bw,bh);ctx.clip();
  hit('scroll',bx,by,bw,bh,{scrollKey:'tune'});CLIP={x:bx,y:by,w:bw,h:bh};
  let y=by+10-scrollY;
  if(tab==='num'){
    for(const[k,n,mi,ma,st]of SL){txt(n,bx+14,y+20,14,'#efe3c4','left');txt(String(P[k]),bx+bw-14,y+20,14,'#e0a63a','right');
      slider('s'+k,bx+118,y+20,bw-118-64,k,mi,ma,st,'tune');y+=44}
  }else if(tab==='pet'){
    for(const k of PK){const d=PETDEF[k],n=pn(k),L=pl(k),off=state==='menu';
      critter(ctx,bx+34,y+36,14,k,1);
      txt(d.n,bx+66,y+18,15,'#efe3c4','left',3);txt(`${n}/${d.cap} 只 · Lv${L}`,bx+66,y+38,12,'#e0a63a','left');
      const desc=off?'开局时会重置，请在游戏中添加':n?(L<3?'下一级：'+d.lv[L-1]:'已满级'):d.add[0];const dh=para(desc,bx+66,y+58,bw-66-130,11,'#b8ab90',14);
      button('pa'+k,bx+bw-122,y+12,54,42,n?'+1':'召唤',{size:14,dis:n>=d.cap||off,scrollKey:'tune',on:()=>addPet(k)});
      button('pl'+k,bx+bw-62,y+12,54,42,'升级',{...BTN.purple,size:14,dis:!n||L>=3||off,scrollKey:'tune',on:()=>lvPet(k)});
      y+=Math.max(72,58+dh+8)}
  }else if(tab==='bless'){
    const infoH=104,area=Math.min(bw-8,bh-infoH-12),S=area/464;
    drawSpiral(bx+bw/2,by+6+area/2,S,'free',now);
    nodeInfo(bx+4,by+bh-infoH,bw-8,infoH-4,'free','');y=by+bh;
  }
  CLIP=null;const contentH=y+scrollY-by;
scrollY=Math.max(0,Math.min(scrollY,contentH-bh));scrollHint(bx,by,bw,bh,contentH);ctx.restore();
  if(tab!=='bless')button('resetP',16,ch-70,(cw-44)/2,56,tab==='num'?'恢复默认':'清空伙伴',{...BTN.ghost,size:16,on:()=>{if(tab==='num')Object.assign(P,DEF);else{clearPets();hp=Math.min(hp,HPM());charge=Math.min(charge,CAP())}}});
  else button('maxB',16,ch-70,(cw-44)/2,56,'满级',{...BTN.ghost,size:16,on:()=>{for(let n=0;n<7;n++){const av=CARDS.map(c=>c.id).filter(id=>!lit.has(id)&&canLight(id));if(!av.length)break;const id=av[Math.random()*av.length|0];lightNode(id,true);litFx[id]=performance.now()}hp=Math.min(hp,HPM())}});   // tune → blessings: light 7 random open nodes for free (jinhao)
  button('closeP',28+(cw-44)/2,ch-70,(cw-44)/2,56,'关闭',{...BTN.ghost,size:18,on:closeOv});
}
function drawUI(now){
  hits=[];
  if(state!=='menu')drawHUD(now);
  if(state==='menu')drawMenu(now);
  if(state==='pick'&&pick)drawPick(now);
  if(state==='over'&&over)drawOver(now);
  if(ov==='tree')drawTree(now);
  if(ov==='codex')drawCodex(now);
  if(ov==='tune')drawTune(now);
  if(ov==='pause')drawPause(now);
  if(!ov)drawToast(now);
}
// ---------- input routing: UI first, otherwise gameplay strokes ----------
PF.wheel(d=>{if(ov==='tune'||ov==='codex')scrollY+=d});
let tapPt={x:0,y:0};
PF.touch(p=>{SND.unlock();tapPt=p;
  const h=[...hits].reverse().find(h=>inside(h,p));
  if(h){press={...h,inside:true,sx:p.x,sy:p.y,sc:scrollY};if(h.drag&&!h.scrollKey)h.drag(p);return}
  if(state==='play')beginStroke(p);
},p=>{
  if(press){if(press.drag&&press.scrollKey&&!press.mode){const dx=Math.abs(p.x-press.sx),dy=Math.abs(p.y-press.sy);if(Math.max(dx,dy)>6)press.mode=dx>dy?'drag':'scroll'}
    if(press.drag&&(!press.scrollKey||press.mode==='drag')){press.drag(p);return}
    if(press.mode==='scroll'){scrollY=press.sc-(p.y-press.sy);return}
    if(press.scrollKey){if(Math.abs(p.y-press.sy)>8)press.scrolling=true;if(press.scrolling){scrollY=press.sc-(p.y-press.sy);return}}
    press.inside=inside(press,p);return}
  moveStroke(p);
},p=>{
  if(press){const h=press;press=null;if(h.drag&&h.scrollKey&&!h.mode){h.drag(p);return}if(h.inside&&!h.scrolling&&h.on){SND.click();h.on()}return}
  endStroke();
});

PF.onHide(()=>{if(state==='play')openOv('pause')});
requestAnimationFrame(loop);
window.__fc={get state(){return state},xpInfo,get xp(){return xp},set xp(v){xp=v},thornEnergy,get boss(){return boss},startBoss,get fruits(){return fruits},get hp(){return hp},set hp(v){hp=v},get scrollY(){return scrollY},get charge(){return charge},set charge(v){charge=v},get time(){return time},get lvl(){return lvl},get M(){return M},get stage(){return stage},CARDS,get lit(){return lit},get pts(){return pts},get hits(){return hits},addPet,lvPet,lightNode,get pets(){return pets},get pend(){return pend},get pads(){return pads},get merges(){return merges},launch:(t,x,y,vx,vy)=>mkFruit(t,x,y,vx,vy),toS};
