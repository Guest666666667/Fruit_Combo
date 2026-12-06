// 夜魇防线 · Home page with the how-to-play cards: three hand-drawn gothic cards with sticker-style pictures, scattered on the
// home page around a centred start button (jinhao 2026-12-05: no paging). Loads after ui.js and replaces drawMenu.
const GD={open:false,page:0,t0:0,then:null,stk:{},dir:1};
function guideOpen(then){GD.open=true;GD.page=0;GD.t0=performance.now();GD.then=then||null;GD.dir=1}
function guideClose(done){GD.open=false;if(done)PF.set('fc-guide','1');const f=GD.then;GD.then=null;if(done&&f)f()}
function guideGo(d){const n=GD.page+d;if(n<0)return;if(n>2){guideClose(true);return}GD.page=n;GD.t0=performance.now();GD.dir=d}

// ---- stickers: any drawing gets a thick bone die-cut border and a hard black drop shadow, cached ----
function gSticker(key,w,h,draw){let s=GD.stk[key];if(s)return s;const pad=10,d=2,cv=PF.canvas((w+pad*2)*d,(h+pad*2)*d),g=cv.getContext('2d');
  const art=PF.canvas((w+pad*2)*d,(h+pad*2)*d),a=art.getContext('2d');a.setTransform(d,0,0,d,pad*d,pad*d);draw(a,w,h);
  const sil=PF.canvas(art.width,art.height),sc=sil.getContext('2d');sc.drawImage(art,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle='#e6d8b4';sc.fillRect(0,0,sil.width,sil.height);
  const sh=PF.canvas(art.width,art.height),hc=sh.getContext('2d');hc.drawImage(art,0,0);hc.globalCompositeOperation='source-in';hc.fillStyle='#000';hc.fillRect(0,0,sh.width,sh.height);
  for(let i=0;i<12;i++){const an=i/12*Math.PI*2;g.drawImage(sh,Math.cos(an)*7*d+5*d,Math.sin(an)*7*d+6*d)}
  for(let i=0;i<12;i++){const an=i/12*Math.PI*2;g.drawImage(sil,Math.cos(an)*6*d,Math.sin(an)*6*d)}
  g.drawImage(art,0,0);s=GD.stk[key]={cv,w:w+pad*2,h:h+pad*2};return s}
function gPut(s,x,y,sc,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);const w=s.w*(sc||1),h=s.h*(sc||1);ctx.drawImage(s.cv,-w/2,-h/2,w,h);ctx.restore()}
const gMon=(t,R,k)=>gSticker('m'+t+(k||0),R*4.4,R*4.4,(a,w,h)=>{mnFrame(t,k||0);const src=MN.frames[t+':'+(k||0)];const S=src.width;a.drawImage(src,S*.18,S*.16,S*.64,S*.64,0,0,w,h)});
const gPet=(k,s)=>gSticker('p'+k,s*3.2,s*3.2,(a,w,h)=>{a.translate(w/2,h/2);critter(a,0,0,s,k,1,{t:1.1,mv:0,act:0,ph:0})});
function gKing(R){return gSticker('king',R*5.4,R*5,(a,w,h)=>{if(typeof bossDraw!=='function')return;bossSetup();const keep={vul:BV.vul,wind:BV.wind,dive:BV.dive,open:BV.open,t:BV.t,plates:BV.plates};
  Object.assign(BV,{vul:0,wind:1,dive:0,open:.85,t:1.3,plates:null});bossDraw(BV.c.getContext('2d'),{bhp:24,bmax:24,ph:'wind',skill:'summon',wt:.2,w0:.9,flash:0,vx:0},1000);a.drawImage(BV.c,-w*.05,-h*.1,w*1.1,w*1.1);Object.assign(BV,keep)})}
// small hand-drawn marks
function gArrow(x0,y0,x1,y1,col){const an=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0);ctx.save();ctx.translate(x0,y0);ctx.rotate(an);
  ctx.beginPath();ctx.moveTo(0,-4);ctx.quadraticCurveTo(l*.5,-9,l-14,-5);ctx.lineTo(l-16,-13);ctx.lineTo(l,0);ctx.lineTo(l-16,13);ctx.lineTo(l-14,5);ctx.quadraticCurveTo(l*.5,7,0,4);ctx.closePath();
  ctx.fillStyle=col||'#b3261e';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
function gFinger(x,y,s,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||-.5);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(-6,-26);ctx.arc(0,-26,6,Math.PI,0);ctx.lineTo(6,-6);ctx.lineTo(16,-8);ctx.arc(17,0,8,-Math.PI/2,Math.PI/2);ctx.lineTo(-2,16);ctx.quadraticCurveTo(-10,12,-6,0);ctx.closePath();
  ctx.fillStyle='#e6d8b4';ctx.fill();ctx.lineWidth=3/s;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
function gSlash(x0,y0,x1,y1,w){const an=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0);ctx.save();ctx.translate(x0,y0);ctx.rotate(an);
  for(const[c,k]of[['#000',1.6],['#efe3c4',1]]){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(l*.5,-w*k,l,0);ctx.quadraticCurveTo(l*.5,w*k*.35,0,0);ctx.fillStyle=c;ctx.fill()}ctx.restore()}
function gStar(x,y,r,col){ctx.beginPath();for(let k=0;k<10;k++){const an=-Math.PI/2+k*Math.PI/5,rk=k%2?r*.42:r;ctx.lineTo(x+Math.cos(an)*rk,y+Math.sin(an)*rk)}ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke()}
function gWall(x,y,w,s){ctx.fillStyle='#2e3d3e';ctx.fillRect(x,y,w,s*.9);ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.strokeRect(x,y,w,s*.9);
  for(let mx=x+4;mx<x+w-s*.5;mx+=s*.9){ctx.fillStyle='#a39a82';ctx.fillRect(mx,y-s*.62,s*.55,s*.14);ctx.fillStyle='#2e3d3e';ctx.fillRect(mx,y-s*.48,s*.55,s*.48);ctx.strokeRect(mx,y-s*.62,s*.55,s*.62)}
  ctx.fillStyle='#1c2526';for(let r=0;r<2;r++)for(let bx=x+(r%2)*s*.4;bx<x+w-6;bx+=s*.8){ctx.fillRect(bx+2,y+s*.08+r*s*.4,s*.74,s*.32)}}

// ---- the three cards ----
const GPAGES=[
  {title:'吞噬 · 进化',cap:'吞两只同类就进化',art(x,y,w,h,now){const R=Math.min(w,h)/7,b=Math.sin(now/400)*2,k=Math.floor(now/90)%8;
    // row 1: one wraith gulps another
    gPut(gMon(0,R),x+w*.14,y+h*.28+b,.72,-.1);gArrow(x+w*.27,y+h*.28,x+w*.4,y+h*.28,'#efe3c4');
    gPut(gMon(0,R,'g3'),x+w*.58,y+h*.28-b,.78,0);gPut(gMon(0,R),x+w*.84,y+h*.24,.34,.6);
    // row 2: fed and bigger, gulps the second, bursts into the next creature
    gPut(gMon(0,R,'g'+(k<4?6:7)),x+w*.16,y+h*.74+b,.86,0);
    gArrow(x+w*.33,y+h*.74,x+w*.47,y+h*.74,'#e0a63a');
    const cx=x+w*.68,cy=y+h*.72,p=(now%1400)/1400;ctx.save();ctx.translate(cx,cy);ctx.rotate(p*.8);ctx.beginPath();for(let i=0;i<16;i++){const an=i*Math.PI/8,rk=i%2?R*.75:R*1.4;ctx.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}ctx.closePath();ctx.fillStyle='#b3261e';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke();ctx.restore();
    gPut(gMon(1,R*1.1),cx,cy-b,.8,.04)}},
  {title:'斩杀 · 升级',cap:'击杀升级，选伙伴和祝福',art(x,y,w,h,now){const R=Math.min(w,h)/12,k=(now%1800)/1800,b=Math.sin(now/350)*2;
    // a monster split by the blade
    const m=gMon(2,R);ctx.save();ctx.beginPath();ctx.rect(x,y,w,h*.52);ctx.clip();
    const sp=Math.min(1,k*2.2)*10;ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h*.16);ctx.lineTo(x,y+h*.34);ctx.closePath();ctx.clip();gPut(m,x+w*.3-sp,y+h*.24-sp,1,-.1);ctx.restore();
    ctx.save();ctx.beginPath();ctx.moveTo(x,y+h*.34);ctx.lineTo(x+w,y+h*.16);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath();ctx.clip();gPut(m,x+w*.3+sp,y+h*.24+sp,1,.1);ctx.restore();ctx.restore();
    gSlash(x+w*.04,y+h*.36,x+w*.6,y+h*.14,12);
    // experience flows into a bar; it fills and reads Lv+1
    const bx=x+w*.08,by=y+h*.6,bw=w*.5,f=Math.min(1,k*1.5);ctx.fillStyle='#000';ctx.fillRect(bx-3,by-3,bw+6,14);ctx.fillStyle='#2b2410';ctx.fillRect(bx,by,bw,8);ctx.fillStyle='#e8c547';ctx.fillRect(bx,by,bw*f,8);
    for(let i=0;i<3;i++){const t=(k*1.5+i*.25)%1;if(t<1){ctx.fillStyle='#e8c547';ctx.beginPath();ctx.arc(x+w*.3+(bx+bw*f-x-w*.3)*t,y+h*.3+(by-y-h*.3)*t,3,0,7);ctx.fill()}}
    if(f>=1)txt('Lv+1',bx+bw/2,by+22,14,'#e8c547','center',3,'B');
    // the reward: a companion and a blessing seal
    gArrow(x+w*.6,y+h*.64,x+w*.7,y+h*.56,'#e0a63a');gPut(gPet('cat',R*1.1),x+w*.8,y+h*.42+b,.72,-.05);
    {const D=R*3.4;ctx.drawImage(sigil(0,ARMS[0].col,'on'),x+w*.82-D/2,y+h*.78-D/2-b,D,D)}}},
  {title:'荆棘 · 自生',cap:'荆棘自己长，帮你挡怪',art(x,y,w,h,now){const R=Math.min(w,h)/12,k=(now%2000)/2000;
    gWall(x+w*.04,y+h*.42,w*.92,h*.1);
    // a vine grows by itself under the wall, a 荆魂 ember at its tip
    const vy=y+h*.8,xe=x+w*.1+w*.8*Math.min(1,k*1.6);ctx.beginPath();for(let xx=x+w*.1;xx<=xe;xx+=4)ctx.lineTo(xx,vy+Math.sin((xx-x)/18)*6);ctx.lineWidth=10;ctx.strokeStyle='#000';ctx.stroke();ctx.lineWidth=6;ctx.strokeStyle='#3e5226';ctx.stroke();
    for(let xx=x+w*.14;xx<xe;xx+=16){const yy=vy+Math.sin((xx-x)/18)*6,s=(xx/16|0)%2?-1:1;ctx.beginPath();ctx.moveTo(xx-4,yy);ctx.lineTo(xx+2,yy+s*11);ctx.lineTo(xx+4,yy);ctx.closePath();ctx.fillStyle='#cdbf9e';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#000';ctx.stroke()}
    {const yy=vy+Math.sin((xe-x)/18)*6,fl=4+Math.abs(Math.sin(now/90))*3;ctx.beginPath();ctx.moveTo(xe,yy-fl*2.6);ctx.quadraticCurveTo(xe+fl*1.4,yy-fl*.3,xe,yy+fl*.8);ctx.quadraticCurveTo(xe-fl*1.4,yy-fl*.3,xe,yy-fl*2.6);ctx.fillStyle='#e0832a';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke()}
    // a monster falls onto the thorns and bounces back up
    const mx=x+w*.5,ph=k<.55?k/.55:1-(k-.55)/.45,my=y+h*.1+(vy-R*1.6-y-h*.1)*(k<.55?ph*ph:ph);gPut(gMon(1,R),mx,my,1,k<.55?0:.3);
    if(k>.5&&k<.75){const e=(k-.5)/.25;ctx.save();ctx.globalAlpha=1-e;ctx.translate(mx,vy-R*.4);ctx.beginPath();for(let i=0;i<14;i++){const an=i*Math.PI/7,rk=i%2?R*.5:R*(1+e);ctx.lineTo(Math.cos(an)*rk,Math.sin(an)*rk*.6)}ctx.closePath();ctx.fillStyle='#efe3c4';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
    if(k>.55)gArrow(mx+R*1.4,my+R*1.2,mx+R*1.4,my-R*.6,'#efe3c4')}},
  {title:'斩杀 · 胜利',cap:'斩杀夜魇王，赢下这一夜',art(x,y,w,h,now){const R=Math.min(w,h)/12,b=Math.sin(now/380)*3,p=(now%1800)/1800;
    gPut(gKing(R*1.2),x+w*.5,y+h*.52+b,1.55,-.04);
    if(p>.25){const e=Math.min(1,(p-.25)/.12);gSlash(x+w*.1,y+h*.18,x+w*.1+w*.8*e,y+h*.18+h*.66*e,16);
      if(e>=1){ctx.fillStyle='#b3261e';for(let i=0;i<7;i++){const an=i*.9+1,d=(p-.37)*w*.5;ctx.beginPath();ctx.arc(x+w*.5+Math.cos(an)*d,y+h*.5+Math.sin(an)*d*.7,4-i*.3,0,7);ctx.fill()}}}
    gFinger(x+w*.1+w*.8*Math.min(1,Math.max(0,(p-.25)/.12)),y+h*.22+h*.66*Math.min(1,Math.max(0,(p-.25)/.12)),1,-.4)}},
];

// one card, centred at cx,cy, tilted by rot: torn parchment, red ribbon title, a night-scene picture window, a short caption, a wax seal
function gCard(i,cx,cy,w,h,rot,now){const pg=GPAGES[i],k=w/300;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);ctx.translate(-w/2,-h/2);
  ctx.fillStyle='#000';ctx.fillRect(8,9,w,h);
  ctx.beginPath();ctx.moveTo(0,0);for(let j=1;j<=10;j++)ctx.lineTo(w*j/10,(j%2?4:0));for(let j=1;j<=12;j++)ctx.lineTo(w-(j%2?4:0),h*j/12);for(let j=1;j<=10;j++)ctx.lineTo(w-w*j/10,h-(j%2?4:0));for(let j=1;j<12;j++)ctx.lineTo((j%2?4:0),h-h*j/12);ctx.closePath();
  ctx.fillStyle='#d8c9a3';ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#000';ctx.stroke();
  ctx.save();ctx.clip();ctx.strokeStyle='rgba(60,40,30,.18)';ctx.lineWidth=1.2;for(let j=0;j<24;j++){const yy=(j*37+i*13)%h,xx=(j*91+i*29)%w;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+12,yy-7);ctx.stroke()}
  ctx.fillStyle='rgba(90,40,20,.12)';ctx.beginPath();ctx.arc(w*(.2+i*.3),h*.92,w*.18,0,7);ctx.fill();ctx.restore();
  const rh=Math.round(34*k+6),ax=12,ay=rh+20,aw=w-24,ah=h-ay-Math.round(54*k+8);
  ctx.fillStyle='#1a2627';ctx.fillRect(ax,ay,aw,ah);ctx.fillStyle='#22393a';ctx.fillRect(ax,ay,aw,ah*.55);
  ctx.fillStyle='#e8dcc0';ctx.beginPath();ctx.arc(ax+aw*.86,ay+ah*.13,ah*.09,0,7);ctx.fill();ctx.fillStyle='#000';ctx.beginPath();ctx.arc(ax+aw*.86+ah*.03,ay+ah*.13,ah*.085,0,7);ctx.fill();
  ctx.save();ctx.beginPath();ctx.rect(ax,ay,aw,ah);ctx.clip();pg.art(ax,ay,aw,ah,now);ctx.restore();
  ctx.lineWidth=3.5;ctx.strokeStyle='#000';ctx.strokeRect(ax,ay,aw,ah);
  ctx.fillStyle='#000';ctx.fillRect(14,14,w-24,rh);ctx.fillStyle='#a8231a';ctx.fillRect(10,10,w-24,rh);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeRect(10,10,w-24,rh);
  txt(pg.title,w/2-14,10+rh/2+1,Math.round(19*k+2),'#efe3c4','center',4,'T');
  para(pg.cap,16,ay+ah+Math.round(14*k+6),w-30,Math.max(12,Math.round(14*k)),'#1a1214',Math.max(16,Math.round(19*k)),'left');
  ctx.save();ctx.translate(w-30,10+rh/2);ctx.rotate(-.2);ctx.scale(.8,.8);ctx.beginPath();for(let j=0;j<14;j++){const an=j/14*Math.PI*2,r=j%2?15:18;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.closePath();ctx.fillStyle='#8a1a14';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke();
  txt((isEN()?['I','II','III','IV']:'一二三四')[i],0,1,15,'#efe3c4','center',3,'T');ctx.restore();
  ctx.restore()}
// home page: title, the three cards scattered around, 开始游戏 in the middle
function drawMenu(now){
  dim(.35);const st=PF.safeTop(),sb=PF.safeBottom(),H=ch-st-sb,bob=Math.sin(now/600)*4,top=st;
  // title: one brush line in Chinese; two stacked caps lines in English
  ctx.save();const TL=isEN()?['NIGHTMARE','RAMPART']:['夜魇防线'];let fs=Math.min(58,cw/6.6,H*.07);ctx.font=F(fs);
  if(isEN()){fs=Math.min(44,fs*(cw-140)/Math.max(...TL.map(l=>ctx.measureText(l).width)));ctx.font=F(fs)}ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  const ty=top+H*.085+bob,lh=fs*.98;ctx.lineWidth=Math.min(13,fs*.24);
  TL.forEach((l,i)=>{const y=ty+(i-(TL.length-1)/2)*lh;ctx.strokeStyle='#000';ctx.strokeText(l,cw/2,y);ctx.fillStyle='#b3261e';ctx.fillText(l,cw/2+3,y+4);ctx.fillStyle='#efe3c4';ctx.fillText(l,cw/2,y)});ctx.restore();
  txt('喂大最强的夜魇，再亲手斩了它',cw/2,ty+(TL.length-1)/2*lh+fs*.75,14,'#cdbf9f','center',4);
  const w=Math.min(cw*.5,H*.255,250),h=w*.98,sw=Math.sin(now/1300),dx=w*.47;
  gCard(0,cw*.5-dx,top+H*.29,w,h,-.07+sw*.004,now);
  gCard(1,cw*.5+dx,top+H*.405,w,h,.06-sw*.004,now);
  const bw=Math.min(240,cw*.62),by=top+H*.565-33;
  button('start',cw/2-bw/2,by,bw,66,'开始游戏',{glow:true,size:24,on:start});
  gCard(2,cw*.5-dx,top+H*.735,w,h,.05+sw*.004,now);
  gCard(3,cw*.5+dx,top+H*.85,w,h,-.06-sw*.004,now);
  langButton('lang',12,10+st,56,50);
  button('snd',cw-12-52,10+st,52,50,'',{...BTN.ghost,icon:(x,y)=>icoSound(x,y,SND.on),on:()=>SND.toggle()});
  if(best)txt('最快 '+fmt(best),cw*.25,top+H*.975,13,'#c8bca0','center',4);
}
