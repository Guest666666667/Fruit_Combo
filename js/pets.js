// 夜魇防线 · companion art + animation. Gothic comic style: thick ink outline, flat colour, one hard shadow, bone highlights.
// critter(c,x,y,s,k,face,A): c = 2D context, s = body radius in px, face = 1 right / -1 left,
// A = animation state {t:seconds, mv:0..1 moving, st:'idle'|..., act:0..1 action progress, rot, ph}. A number (old icon calls) = idle.
// drawPets(now) draws every companion on the field; it only reads pet state (updatePets in data.js owns the behaviour).
const PET_INK='#000000',PET_BONE='#efe3c4';
function pInk(c,s){c.lineWidth=Math.max(1.6,s*.12);c.strokeStyle=PET_INK;c.lineJoin='round';c.lineCap='round'}
function pFill(c,col){c.fillStyle=col;c.fill();c.stroke()}
function pShade(c,path,s,a){c.save();path();c.clip();c.fillStyle=`rgba(0,0,0,${a||.5})`;c.beginPath();c.ellipse(s*.55,s*.6,s*1.2,s*.85,-.5,0,7);c.fill();c.restore();path();c.stroke()}
function pRim(c,x,y,r,s){c.save();c.strokeStyle='rgba(239,227,196,.7)';c.lineWidth=Math.max(1.2,s*.08);c.beginPath();c.arc(x,y,r*.72,Math.PI*1.08,Math.PI*1.45);c.stroke();c.restore()}
// eye; shut = 0 open .. 1 closed (blink / squint)
function pEye(c,x,y,r,iris,slit,s,shut){shut=shut||0;
  if(shut>.85){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+r*.5,x+r,y);c.lineWidth=Math.max(1.4,s*.08);c.stroke();return}
  c.save();c.translate(x,y);c.scale(1,1-shut*.8);
  c.save();c.shadowColor=iris;c.shadowBlur=r*2.4;c.beginPath();c.ellipse(0,0,r,r*.9,0,0,7);c.fillStyle=iris;c.fill();c.restore();
  c.beginPath();c.ellipse(0,0,r,r*.9,0,0,7);c.lineWidth=Math.max(1.1,s*.065);c.stroke();
  c.fillStyle=PET_INK;c.beginPath();slit==='v'?c.ellipse(r*.1,0,r*.22,r*.78,0,0,7):slit==='h'?c.ellipse(0,0,r*.75,r*.25,0,0,7):c.arc(r*.15,0,r*.55,0,7);c.fill();
  c.fillStyle=PET_BONE;c.beginPath();c.arc(-r*.3,-r*.35,r*.24,0,7);c.fill();c.restore()}
function pLimb(c,pts,w,col){c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=PET_INK;c.lineWidth=w+Math.max(2.6,w*.55);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore()}
// blink: closed for ~0.13 s every few seconds, offset per pet
const pBlink=A=>{const p=(A.t+A.ph*1.7)%3.4;return p<.13?1:0};

const PET_ART={
  // kung-fu cat, standing upright. A.act = strike progress 0..1, A.kind 'punch'|'kick', A.ready = 0..1 crouch when a monster is coming
  cat(c,s,A){const O='#e8742e',D='#8a3412',CR='#f6d9b0',RED='#c8241a',w=A.t*12*A.mv,act=A.act,str=act>0?Math.sin(Math.min(1,act)*Math.PI):0,kick=A.kind==='kick';
    const hop=str*s*.55+Math.abs(Math.sin(w))*s*.08*A.mv,crouch=(A.ready||0)*s*.12*(1-str);
    c.translate(0,-hop+crouch);
    // headband tails flutter behind
    const fl=Math.sin(A.t*9)*.3+(A.mv?.3:0)+str*.4;
    for(const[dy,l]of[[0,1],[s*.12,.8]]){c.beginPath();c.moveTo(-s*.35,-s*.95+dy);c.quadraticCurveTo(-s*(.8+.2*l),-s*(1.05-fl*.3)+dy,-s*(1.15*l+.2),-s*(.85-fl*.5)+dy);c.lineTo(-s*(1.05*l+.2),-s*(.72-fl*.5)+dy);c.quadraticCurveTo(-s*.75,-s*(.88-fl*.2)+dy,-s*.35,-s*.82+dy);c.closePath();pFill(c,RED)}
    // tail
    c.save();c.translate(-s*.4,s*.35);c.rotate(Math.sin(A.t*3+A.ph)*.25-str*.4);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-s*.7,s*.1,-s*.8,-s*.7,-s*.45,-s*.85);
    c.strokeStyle=PET_INK;c.lineWidth=s*.36;c.stroke();c.strokeStyle=O;c.lineWidth=s*.22;c.stroke();c.beginPath();c.arc(-s*.45,-s*.85,s*.12,0,7);c.fillStyle=D;c.fill();c.restore();
    // legs: wide horse stance, shuffle when moving; kick swings the front leg up
    const st=A.mv?Math.sin(w)*.35:0;
    pLimb(c,[[-s*.2,s*.5],[-s*(.45+st*.3),s*.82],[-s*(.5+st*.3),s*1.12]],s*.24,O);
    c.beginPath();c.ellipse(-s*(.5+st*.3),s*1.14,s*.2,s*.11,0,0,7);pFill(c,CR);
    if(kick&&str>0){const ka=-1.9*str;pLimb(c,[[s*.2,s*.5],[s*.2+Math.cos(ka+.6)*s*.5,s*.5+Math.sin(ka+.6)*s*.5],[s*.2+Math.cos(ka)*s*1.05,s*.5+Math.sin(ka)*s*1.05]],s*.24,O);
      const fx=s*.2+Math.cos(ka)*s*1.1,fy=s*.5+Math.sin(ka)*s*1.1;c.beginPath();c.ellipse(fx,fy,s*.2,s*.12,ka,0,7);pFill(c,CR)}
    else{pLimb(c,[[s*.2,s*.5],[s*(.45-st*.3),s*.82],[s*(.5-st*.3),s*1.12]],s*.24,O);c.beginPath();c.ellipse(s*(.5-st*.3),s*1.14,s*.2,s*.11,0,0,7);pFill(c,CR)}
    // body + belly + black belt with knot
    const body=()=>{c.beginPath();c.ellipse(0,s*.2,s*.5,s*.5,0,0,7)};
    body();pFill(c,O);c.save();body();c.clip();c.fillStyle=CR;c.beginPath();c.ellipse(s*.12,s*.3,s*.3,s*.36,0,0,7);c.fill();c.fillStyle='#1a1416';c.fillRect(-s*.6,s*.36,s*1.2,s*.14);c.restore();pShade(c,body,s,.35);
    c.beginPath();c.moveTo(-s*.05,s*.43);c.lineTo(-s*.2,s*.68);c.lineTo(-s*.08,s*.66);c.lineTo(s*.02,s*.45);c.lineTo(s*.12,s*.68);c.lineTo(s*.22,s*.62);c.lineTo(s*.06,s*.42);c.closePath();pFill(c,'#1a1416');
    // back arm (guard)
    pLimb(c,[[-s*.25,s*.0],[-s*.05,s*.15],[s*.22,s*.02]],s*.2,'#c9601f');c.beginPath();c.arc(s*.25,s*.0,s*.14,0,7);pFill(c,CR);
    // head (big, cute)
    const hx=s*.08,hy=-s*.62,hr=s*.56;
    for(const e of[-1,1]){const bx=hx+e*s*.3;c.beginPath();c.moveTo(bx-s*.2,hy-s*.3);c.lineTo(bx+e*s*.05,hy-s*.82);c.lineTo(bx+s*.2,hy-s*.32);c.closePath();pFill(c,O);c.beginPath();c.moveTo(bx-s*.1,hy-s*.38);c.lineTo(bx+e*s*.04,hy-s*.66);c.lineTo(bx+s*.1,hy-s*.38);c.closePath();c.fillStyle='#f0a090';c.fill()}
    const head=()=>{c.beginPath();c.ellipse(hx,hy,hr,hr*.92,0,0,7)};
    head();pFill(c,O);c.save();head();c.clip();c.fillStyle=CR;c.beginPath();c.ellipse(hx+s*.12,hy+s*.3,s*.36,s*.24,0,0,7);c.fill();c.restore();pShade(c,head,s,.3);pRim(c,hx,hy,hr,s);
    // red headband
    c.save();head();c.clip();c.fillStyle=RED;c.fillRect(hx-hr,hy-s*.38,hr*2,s*.16);c.strokeStyle=PET_INK;c.lineWidth=Math.max(1.4,s*.07);c.strokeRect(hx-hr-2,hy-s*.38,hr*2+4,s*.16);c.restore();head();c.stroke();
    // big determined eyes + brows; squint on impact
    const sq=str>.3?.7:pBlink(A);
    for(const ex of[-.12,.3]){pEye(c,hx+s*ex,hy+s*.02,s*.15,'#ffd84a','o',s,sq)}
    c.lineWidth=Math.max(1.6,s*.09);c.beginPath();c.moveTo(hx-s*.28,hy-s*.2);c.lineTo(hx-s*.0,hy-s*.13);c.moveTo(hx+s*.16,hy-s*.13);c.lineTo(hx+s*.44,hy-s*.2);c.stroke();
    c.beginPath();c.moveTo(hx+s*.1,hy+s*.18);c.lineTo(hx+s*.2,hy+s*.18);c.lineTo(hx+s*.15,hy+s*.24);c.closePath();c.fillStyle='#d8505a';c.fill();
    if(str>.3){c.beginPath();c.ellipse(hx+s*.16,hy+s*.36,s*.09,s*.08,0,0,7);pFill(c,'#5a0c10')}
    else{c.beginPath();c.moveTo(hx+s*.04,hy+s*.3);c.quadraticCurveTo(hx+s*.1,hy+s*.36,hx+s*.15,hy+s*.27);c.quadraticCurveTo(hx+s*.2,hy+s*.36,hx+s*.27,hy+s*.3);c.lineWidth=Math.max(1.1,s*.06);c.stroke()}
    c.fillStyle='#f0a090';c.globalAlpha=.8;for(const ex of[-.3,.48]){c.beginPath();c.ellipse(hx+s*ex,hy+s*.22,s*.08,s*.05,0,0,7);c.fill()}c.globalAlpha=1;
    // front arm: guard, or uppercut straight up on a punch
    if(!kick&&str>0){const ang=-Math.PI/2+.25-(1-str)*.9;const ex=s*.25+Math.cos(ang)*s*1.05,ey=s*.0+Math.sin(ang)*s*1.05;
      pLimb(c,[[s*.25,s*.0],[(s*.25+ex)/2+s*.08,(ey)/2],[ex,ey]],s*.22,O);c.beginPath();c.arc(ex,ey,s*.2,0,7);pFill(c,CR);
      c.lineWidth=Math.max(1,s*.05);c.beginPath();c.moveTo(ex-s*.1,ey-s*.04);c.lineTo(ex+s*.1,ey-s*.04);c.stroke()}
    else{pLimb(c,[[s*.25,s*.05],[s*.55,s*.12],[s*.62,-s*.12]],s*.22,O);c.beginPath();c.arc(s*.64,-s*.16,s*.16,0,7);pFill(c,CR)}},

  bird(c,s,A){const B='#5fb0ba',D='#2f5d62',st=A.st;
    const fl=st==='dive'?0:A.t*(st==='hold'?26:15),bob=st==='dive'?0:Math.sin(A.t*7+A.ph)*s*.08;c.translate(0,bob);
    // tail fans while flying
    c.save();c.translate(-s*.7,0);c.rotate(Math.sin(A.t*5)*.12);c.beginPath();c.moveTo(0,-s*.15);c.lineTo(-s*.9,-s*.45);c.lineTo(-s*.6,-s*.15);c.lineTo(-s*1.0,0);c.lineTo(-s*.6,s*.12);c.lineTo(-s*.85,s*.4);c.lineTo(s*.05,s*.3);c.closePath();pFill(c,D);c.restore();
    // talons: tucked when flying, open when holding
    c.save();c.strokeStyle=PET_INK;c.lineWidth=Math.max(1.6,s*.1);const lg=st==='hold'?.45:st==='dive'?.05:.2;for(const x of[-.1,.25]){c.beginPath();c.moveTo(s*x,s*.7);c.lineTo(s*x,s*(.78+lg));c.moveTo(s*(x-.14),s*(.86+lg));c.lineTo(s*x,s*(.76+lg));c.lineTo(s*(x+.16),s*(.86+lg));c.stroke()}c.restore();
    const wing=(a,sc,col)=>{c.save();c.translate(-s*.1,-s*.1);c.rotate(a);c.scale(1,sc);c.beginPath();c.moveTo(s*.25,0);c.quadraticCurveTo(-s*.2,-s*.85,-s*1.05,-s*.5);c.lineTo(-s*.82,-s*.28);c.lineTo(-s*1.05,-s*.1);c.lineTo(-s*.78,s*.04);c.lineTo(-s*.92,s*.22);c.quadraticCurveTo(-s*.3,s*.35,s*.25,0);c.closePath();pFill(c,col);
      c.strokeStyle='rgba(239,227,196,.5)';c.lineWidth=Math.max(.9,s*.045);c.beginPath();c.moveTo(s*.05,0);c.lineTo(-s*.75,-s*.32);c.moveTo(s*.05,0);c.lineTo(-s*.72,0);c.stroke();c.restore()};
    const wa=st==='dive'?-.05:-.3+Math.sin(fl)*.85,ws=st==='dive'?.55:Math.cos(fl)>0?1:.75;
    wing(wa-.35,ws*.85,'#1e3b3e');   // far wing, behind the body
    c.beginPath();c.moveTo(-s*.25,-s*.65);c.lineTo(-s*.55,-s*1.18);c.lineTo(-s*.15,-s*.88);c.lineTo(-s*.2,-s*1.35);c.lineTo(s*.12,-s*.85);c.lineTo(s*.15,-s*1.15);c.lineTo(s*.35,-s*.72);c.closePath();pFill(c,D);
    const body=()=>{c.beginPath();c.ellipse(0,0,s,s*.82,0,0,7)};
    body();pFill(c,B);c.save();body();c.clip();c.fillStyle=PET_BONE;c.beginPath();c.ellipse(s*.45,s*.55,s*.7,s*.5,-.3,0,7);c.fill();
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=s*.05;for(let i=0;i<3;i++){c.beginPath();c.arc(s*(.25+i*.2),s*(.45+i*.05),s*.12,0,Math.PI);c.stroke()}c.restore();pShade(c,body,s,.42);pRim(c,0,0,s,s);
    {const fw=Math.sin(A.t*10+A.ph)*s*.12;c.beginPath();c.moveTo(s*.2,s*.0);c.quadraticCurveTo(-s*.5,-s*.1+fw,-s*1.25,s*.05+fw*1.6);c.lineTo(-s*1.1,s*.25+fw*1.2);c.quadraticCurveTo(-s*.5,s*.2+fw*.5,s*.15,s*.3);c.closePath();pFill(c,'#c8241a');
     c.beginPath();c.moveTo(s*.15,-s*.05);c.quadraticCurveTo(s*.55,s*.3,s*.85,s*.1);c.lineTo(s*.8,s*.32);c.quadraticCurveTo(s*.5,s*.5,s*.12,s*.3);c.closePath();pFill(c,'#c8241a')}
    pEye(c,s*.45,-s*.28,s*.19,PET_BONE,'o',s,pBlink(A));c.beginPath();c.moveTo(s*.2,-s*.58);c.lineTo(s*.7,st==='dive'?-s*.38:-s*.46);c.lineWidth=Math.max(1.6,s*.11);c.stroke();
    // beak opens with a cry while holding
    const op=st==='hold'?.12+Math.max(0,Math.sin(A.t*8))*.1:0;
    c.beginPath();c.moveTo(s*.85,-s*.2);c.lineTo(s*1.5,-s*.02-op*s);c.lineTo(s*.9,0);c.closePath();pFill(c,'#d9542a');
    c.beginPath();c.moveTo(s*.9,0);c.lineTo(s*1.42,s*.04+op*s);c.lineTo(s*.86,s*.18);c.closePath();pFill(c,'#a8381e');
    wing(wa,ws,D)},

  frog(c,s,A){const G='#86ab3e',D='#45591c',st=A.st,sh=pBlink(A);
    const br=Math.sin(A.t*2.6+A.ph),eat=st==='eat',grab=st==='grab',spit=A.act>0;
    const sx=1+(eat?.18:0)+(spit?.08*A.act:0)+br*.02,sy=1-(eat?.06:0)-(spit?.12*A.act:0)-br*.02+(grab?.06:0);
    c.scale(sx,sy);
    for(const e of[-1,1]){c.beginPath();c.ellipse(e*s*.8,s*.38,s*.4,s*.3,e*.4,0,7);pFill(c,G)}
    const body=()=>{c.beginPath();c.ellipse(0,s*.05,s,s*.72,0,0,7)};
    body();pFill(c,G);c.save();body();c.clip();
    c.fillStyle=PET_BONE;c.beginPath();c.ellipse(0,s*.62,s*.62,s*.42,0,0,7);c.fill();
    c.fillStyle=D;for(const[x,y,r]of[[-.55,-.2,.12],[-.3,-.42,.08],[.5,-.25,.1],[.2,-.4,.07],[-.75,.12,.09],[.72,.1,.11]]){c.beginPath();c.arc(s*x,s*y,s*r,0,7);c.fill()}
    c.restore();pShade(c,body,s,.4);pRim(c,0,0,s,s);
    // mouth: grin when idle, open maw when grabbing / spitting, chewing when full
    if(grab||spit){const o=grab?.32:.26*A.act;c.beginPath();c.moveTo(-s*.62,s*.12);c.quadraticCurveTo(0,s*(.12+o*2.2),s*.62,s*.12);c.quadraticCurveTo(0,s*(.2-o*.2),-s*.62,s*.12);c.closePath();pFill(c,'#5a0c10');
      c.beginPath();c.ellipse(0,s*(.2+o*1.2),s*.22,s*.08,0,0,7);c.fillStyle='#d84a5a';c.fill()}
    else{const ch=eat?Math.sin(A.t*18)*s*.05:0;c.beginPath();c.moveTo(-s*.62,s*.12);c.quadraticCurveTo(0,s*.42+ch,s*.62,s*.12);c.lineWidth=Math.max(1.6,s*.09);c.stroke()}
    c.fillStyle='#000';for(const e of[-1,1]){c.beginPath();c.arc(e*s*.12,-s*.02,s*.045,0,7);c.fill()}
    // throat sac pulses when idle
    if(!grab&&!spit&&!eat){const p=Math.max(0,Math.sin(A.t*1.6+A.ph));if(p>.4){const r=(p-.4)/.6;c.beginPath();c.ellipse(0,s*.48,s*.32*r,s*.22*r,0,0,7);pFill(c,'#e8c9a8')}}
    if(eat)for(const e of[-1,1]){c.beginPath();c.arc(e*s*.62,s*.15,s*.24,0,7);pFill(c,G)}
    for(const e of[-1,1]){c.save();c.translate(e*s*.42,s*.72);for(const a of[-.5,0,.5]){c.beginPath();c.ellipse(Math.sin(a)*s*.2,s*.06,s*.08,s*.14,a,0,7);pFill(c,G)}c.restore()}
    for(const e of[-1,1]){const ey=-s*.62-(grab?s*.08:0);c.beginPath();c.arc(e*s*.45,ey,s*.32,0,7);pFill(c,G);pEye(c,e*s*.45,ey-s*.02,s*.21,'#f0b23a','h',s,eat?.6:sh);
      c.beginPath();c.arc(e*s*.45,ey-s*.02,s*.28,Math.PI*1.1,Math.PI*1.9);c.lineWidth=Math.max(1.3,s*.08);c.stroke()}
    c.save();c.translate(0,-s*.78+Math.sin(A.t*2.6+A.ph)*s*.02);c.rotate(.12);c.beginPath();c.moveTo(-s*.24,0);c.lineTo(-s*.28,-s*.3);c.lineTo(-s*.12,-s*.14);c.lineTo(0,-s*.36);c.lineTo(s*.12,-s*.14);c.lineTo(s*.28,-s*.3);c.lineTo(s*.24,0);c.closePath();pFill(c,'#f2c230');
    c.beginPath();c.arc(0,-s*.1,s*.06,0,7);c.fillStyle='#c8241a';c.fill();c.restore()},

  squirrel(c,s,A){const R='#b45a24',D='#5e2a0e',th=A.act;   // th: throw progress 0..1
    const lean=th>0?(th<.4?-th/.4*.18:(-.18+(th-.4)/.6*.3)):Math.sin(A.t*1.4+A.ph)*.03;c.rotate(lean);
    c.save();c.translate(-s*.6,s*.3);c.rotate(Math.sin(A.t*2.1+A.ph)*.12+(th>0?Math.sin(th*Math.PI)*.25:0));c.translate(s*.6,-s*.3);
    c.beginPath();const N=26;for(let i=0;i<=N;i++){const t=i/N,a=-Math.PI*.15+t*Math.PI*1.35,r=s*(.95+(i%2?.2:0)),cx=-s*.85,cy=-s*.55;const x=cx+Math.cos(a+Math.PI*.5)*r*.55,y=cy+Math.sin(a+Math.PI*.5)*r*.95;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();pFill(c,R);
    c.strokeStyle=D;c.lineWidth=s*.1;c.beginPath();c.moveTo(-s*.75,s*.2);c.quadraticCurveTo(-s*1.25,-s*.4,-s*.9,-s*1.2);c.stroke();c.restore();
    pInk(c,s);
    const body=()=>{c.beginPath();c.ellipse(0,s*.15,s*.72,s*.75,0,0,7)};
    body();pFill(c,R);c.save();body();c.clip();c.fillStyle=PET_BONE;c.beginPath();c.ellipse(s*.35,s*.4,s*.38,s*.55,0,0,7);c.fill();c.restore();pShade(c,body,s,.42);pRim(c,0,s*.15,s*.72,s);
    for(const x of[-.3,.25]){c.beginPath();c.ellipse(s*x,s*.85,s*.22,s*.1,0,0,7);pFill(c,R)}
    const head=()=>{c.beginPath();c.ellipse(s*.35,-s*.55,s*.5,s*.44,0,0,7)};
    const tw=Math.sin(A.t*.7+A.ph*2)>.96?.3:0;
    for(const[x,r]of[[.05,0],[.42,tw]]){c.save();c.translate(s*(x+.13),-s*.85);c.rotate(r);c.translate(-s*(x+.13),s*.85);c.beginPath();c.moveTo(s*x,-s*.8);c.lineTo(s*(x+.08),-s*1.3);c.lineTo(s*(x+.04),-s*1.16);c.lineTo(s*(x+.2),-s*1.27);c.lineTo(s*(x+.26),-s*.82);c.closePath();pFill(c,R);c.restore()}
    head();pFill(c,R);pShade(c,head,s,.33);pRim(c,s*.35,-s*.55,s*.5,s);
    pEye(c,s*.48,-s*.62,s*.14,'#1a1416','o',s,pBlink(A));
    c.save();c.beginPath();c.moveTo(-s*.12,-s*.82);c.quadraticCurveTo(s*.3,-s*1.0,s*.8,-s*.8);c.strokeStyle=PET_INK;c.lineWidth=s*.16;c.stroke();c.strokeStyle='#5a3a1a';c.lineWidth=s*.09;c.stroke();c.restore();pInk(c,s);
    for(const gx of[.3,.6]){c.beginPath();c.arc(s*gx,-s*.9,s*.15,0,7);pFill(c,'#b8ab90');c.beginPath();c.arc(s*gx,-s*.9,s*.09,0,7);c.fillStyle='#4fb0c0';c.fill();c.fillStyle=PET_BONE;c.fillRect(s*(gx-.05),-s*.95,s*.04,s*.04)}
    c.beginPath();c.arc(s*.83,-s*.5,s*.075,0,7);c.fillStyle='#000';c.fill();
    // nibbling: teeth chatter + acorn bob when idle
    const nib=th===0&&Math.sin(A.t*.9+A.ph)>.2,nb=nib?Math.sin(A.t*20)*s*.035:0;
    c.fillStyle=PET_BONE;c.fillRect(s*.68,-s*.38+nb,s*.1,s*.14);c.strokeRect(s*.68,-s*.38+nb,s*.1,s*.14);
    if(th===0||th<.35){const ay=nb;c.beginPath();c.ellipse(s*.62,s*.05+ay,s*.2,s*.24,0,0,7);pFill(c,'#c4802e');c.beginPath();c.ellipse(s*.62,-s*.12+ay,s*.23,s*.11,0,0,7);pFill(c,D);
      for(const y of[-.05,.18]){c.beginPath();c.ellipse(s*.42,s*y+ay,s*.12,s*.08,0,0,7);pFill(c,R)}}
    else{const a=-1.6+(th-.35)/.65*2.2;pLimb(c,[[s*.2,-s*.05],[s*.2+Math.cos(a)*s*.55,-s*.05+Math.sin(a)*s*.55]],s*.16,R)}},

  bee(c,s,A){const Y='#e8b232',busy=A.st==='busy';
    c.translate(0,Math.sin(A.t*8+A.ph)*s*.12);c.rotate(A.rot||0);
    // wings: fast flutter drawn as 2 ghost frames
    for(const g of[0,1]){const w=Math.sin(A.t*70+g*1.6)*.5;c.save();c.globalAlpha=g?.45:.85;for(const[a,l]of[[-.9+w,1],[-.4+w*.7,.8]]){c.save();c.translate(0,-s*.35);c.rotate(a);c.beginPath();c.ellipse(-s*.55*l,0,s*.62*l,s*.3*l,0,0,7);c.fillStyle='rgba(239,227,196,.5)';c.fill();c.lineWidth=Math.max(1,s*.07);c.stroke();
      c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=Math.max(.7,s*.035);c.beginPath();c.moveTo(0,0);c.lineTo(-s*1.0*l,-s*.05);c.moveTo(-s*.45*l,0);c.lineTo(-s*.8*l,s*.18*l);c.stroke();c.restore()}c.restore()}
    c.save();if(busy){c.shadowColor='#ff3b2a';c.shadowBlur=s*.8}c.beginPath();c.moveTo(-s*1.05,s*.1);c.lineTo(-s*(1.45+(busy?Math.sin(A.t*30)*.06:0)),s*.2);c.lineTo(-s*1.02,s*.28);c.closePath();pFill(c,busy?'#b3261e':'#1a1416');c.restore();
    const ab=()=>{c.beginPath();c.ellipse(-s*.4,s*.12,s*.72,s*.58,-.1,0,7)};
    c.save();c.translate(-s*.4,s*.12);c.scale(1+(busy?Math.sin(A.t*16)*.05:0),1);c.translate(s*.4,-s*.12);
    ab();pFill(c,Y);c.save();ab();c.clip();c.fillStyle='#000';for(const x of[-.85,-.48,-.12])c.fillRect(s*x,-s,s*.17,s*2);c.restore();pShade(c,ab,s,.38);pRim(c,-s*.4,s*.12,s*.65,s);c.restore();
    c.beginPath();for(let i=0;i<=18;i++){const a=i/18*Math.PI*2,r=s*(.38+(i%2?.05:0));const x=s*.35+Math.cos(a)*r,y=Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();pFill(c,'#4a3612');
    c.save();c.strokeStyle=PET_INK;c.lineWidth=Math.max(1.3,s*.07);for(const d of[0,1]){const sw=Math.sin(A.t*4+d)*s*.06;c.beginPath();c.moveTo(s*(.85+d*.1),-s*.3);c.quadraticCurveTo(s*(1.0+d*.2),-s*.9,s*(1.25+d*.15),-s*.85+sw);c.stroke();c.beginPath();c.arc(s*(1.25+d*.15),-s*.85+sw,s*.1,0,7);c.fillStyle='#f2c230';c.fill();c.stroke()}c.restore();
    c.beginPath();c.arc(s*.88,-s*.05,s*.36,0,7);pFill(c,'#1a1416');pEye(c,s*.96,-s*.12,s*.17,'#e8342a','o',s,busy?.35:pBlink(A));c.beginPath();c.ellipse(s*.78,s*.12,s*.09,s*.06,0,0,7);c.fillStyle='#f08a9a';c.fill();
    if(busy){c.beginPath();c.moveTo(s*.78,-s*.35);c.lineTo(s*1.15,-s*.24);c.lineWidth=Math.max(1.4,s*.08);c.stroke()}
    c.save();c.strokeStyle=PET_BONE;c.lineWidth=Math.max(1.1,s*.06);c.beginPath();c.moveTo(s*1.08,s*.15);c.lineTo(s*1.2,s*.25);c.stroke();c.restore()},

  spider(c,s,A){const P='#7a6a8e',w=A.t*13*A.mv,weave=A.act;
    if(weave>0)c.rotate(-Math.sin(weave*Math.PI)*.25);
    for(let i=0;i<4;i++){const lw=Math.max(1.6,s*.1),g1=Math.sin(w+i*Math.PI/2)*A.mv,g2=Math.sin(w+i*Math.PI/2+Math.PI)*A.mv,br=Math.sin(A.t*2+i)*s*.02;
      pLimb(c,[[s*.25,s*.05],[s*(.45+i*.22)+g1*s*.1,-s*(.85-i*.12)-Math.max(0,g1)*s*.18+br],[s*(.75+i*.28)+g1*s*.14,s*.72-Math.max(0,g1)*s*.12]],lw,'#9a88ae');
      pLimb(c,[[s*.05,s*.05],[-s*(.25+i*.28)+g2*s*.1,-s*(.95-i*.12)-Math.max(0,g2)*s*.18+br],[-s*(.55+i*.32)+g2*s*.14,s*.72-Math.max(0,g2)*s*.12]],lw,'#9a88ae')}
    const pb=1+Math.sin(A.t*2.2+A.ph)*.03;
    const ab=()=>{c.beginPath();c.ellipse(-s*.4,-s*.05,s*.72*pb,s*.62*pb,0,0,7)};
    if(weave>0){c.save();c.strokeStyle='rgba(239,227,196,.9)';c.lineWidth=Math.max(1,s*.05);c.beginPath();c.moveTo(-s*1.05,s*.05);c.lineTo(-s*1.1-weave*s*.6,s*.9);c.stroke();c.restore()}
    ab();pFill(c,P);c.save();ab();c.clip();c.fillStyle='#c8302a';c.beginPath();c.moveTo(-s*.62,-s*.4);c.lineTo(-s*.18,-s*.4);c.lineTo(-s*.4,-s*.05);c.lineTo(-s*.18,s*.3);c.lineTo(-s*.62,s*.3);c.lineTo(-s*.4,-s*.05);c.closePath();c.fill();c.stroke();
    c.fillStyle=PET_BONE;for(const[x,y]of[[-.85,-.25],[-.85,.12],[.0,-.3],[.02,.12]]){c.beginPath();c.arc(s*x,s*y,s*.065,0,7);c.fill()}c.restore();pShade(c,ab,s,.42);pRim(c,-s*.4,-s*.05,s*.7,s);
    const hd=()=>{c.beginPath();c.ellipse(s*.48,s*.06,s*.42,s*.36,0,0,7)};hd();pFill(c,'#56486a');pShade(c,hd,s,.38);
    const fl=pBlink(A)?.2:1;c.save();c.globalAlpha=fl;c.fillStyle='#ff3b2a';c.shadowColor='#ff3b2a';c.shadowBlur=s*.6;for(const[x,y,r]of[[.6,-.06,.11],[.78,-.02,.1],[.48,-.16,.065],[.68,-.2,.055],[.85,-.14,.055]]){c.beginPath();c.arc(s*x,s*y,s*r,0,7);c.fill()}c.restore();
    const fg=Math.sin(A.t*(weave>0?14:3))*.12;for(const[x,d]of[[.62,-1],[.8,1]]){c.save();c.translate(s*x,s*.3);c.rotate(fg*d);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.08,s*.15,-s*.02,s*.25);c.lineTo(-s*.06,s*.02);c.closePath();pFill(c,PET_BONE);c.restore()}
    c.save();c.translate(s*.5,-s*.24);c.rotate(.15+Math.sin(A.t*2+A.ph)*.05);c.beginPath();c.ellipse(0,0,s*.36,s*.08,0,0,7);pFill(c,'#141114');c.beginPath();c.rect(-s*.22,-s*.48,s*.44,s*.46);pFill(c,'#141114');c.fillStyle='#c8241a';c.fillRect(-s*.22,-s*.14,s*.44,s*.1);c.strokeRect(-s*.22,-s*.14,s*.44,s*.1);c.restore()},

  firefly(c,s,A){const K='#5a5a6c',pulse=.6+.4*Math.sin(A.t*4+A.ph*3);
    c.translate(0,Math.sin(A.t*3+A.ph)*s*.15);
    const w=Math.sin(A.t*40+A.ph)*.5;c.save();c.translate(0,-s*.3);c.rotate(-.7+w);c.beginPath();c.ellipse(-s*.5,0,s*.6,s*.26,0,0,7);c.fillStyle='rgba(239,227,196,.45)';c.fill();c.lineWidth=Math.max(1,s*.07);c.stroke();c.restore();
    const lt=()=>{c.beginPath();c.ellipse(-s*.62,s*.2,s*.48,s*.4,-.2,0,7)};
    c.save();c.shadowColor='#fff27a';c.shadowBlur=s*2.2*pulse;lt();c.fillStyle=`rgba(255,242,122,${.55+.45*pulse})`;c.fill();c.restore();lt();c.stroke();
    c.save();lt();c.clip();c.strokeStyle='rgba(120,90,0,.6)';c.lineWidth=Math.max(.8,s*.06);for(const x of[-.85,-.6,-.35]){c.beginPath();c.moveTo(s*x,-s*.3);c.lineTo(s*(x-.05),s*.7);c.stroke()}c.restore();
    const body=()=>{c.beginPath();c.ellipse(s*.1,0,s*.55,s*.45,0,0,7)};body();pFill(c,K);pShade(c,body,s,.42);pRim(c,s*.1,0,s*.5,s);
    c.beginPath();c.ellipse(s*.1,-s*.1,s*.38,s*.1,0,0,7);c.fillStyle='#b3261e';c.fill();
    c.save();c.strokeStyle=PET_INK;c.lineWidth=Math.max(1,s*.07);for(const d of[0,1]){c.beginPath();c.moveTo(s*.62,-s*.25);c.quadraticCurveTo(s*(.9+d*.1),-s*(.85-d*.1),s*(1.15+d*.1),-s*(.7-d*.15)+Math.sin(A.t*5+d)*s*.05);c.stroke()}c.restore();
    c.beginPath();c.arc(s*.68,s*.02,s*.3,0,7);pFill(c,'#2a2427');pEye(c,s*.76,-s*.04,s*.13,'#fff27a','o',s,pBlink(A))}
};
function critter(c,x,y,s,k,face,A){
  if(!A||typeof A!=='object')A={t:performance.now()/1000,mv:0,st:'idle',act:0,ph:k.length};
  if(A.ph==null)A.ph=0;if(A.mv==null)A.mv=0;if(A.act==null)A.act=0;
  face=face||1;c.save();c.translate(x,y);c.scale(face,1);pInk(c,s);
  const f=PET_ART[k];if(f)f(c,s,A);
  c.restore();
}
// soft bone backlight + ground shadow so companions read against the dark field
function petHalo(x,y,r,ground){if(ground!=null){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,ground,r*.5,r*.1,0,0,7);ctx.fill()}}
// per-pet animation bookkeeping (smoothed screen velocity, action timers); reads pet state only
function petAnim(e,q,now){const t=now/1000,a=e._a||(e._a={lx:q.x,ly:q.y,lt:t,vx:0,vy:0,act:-9,ph:e.ph||0});const dt=Math.max(1e-3,t-a.lt);
  a.vx+=((q.x-a.lx)/dt-a.vx)*Math.min(1,dt*10);a.vy+=((q.y-a.ly)/dt-a.vy)*Math.min(1,dt*10);a.lx=q.x;a.ly=q.y;a.lt=t;return a}
// background-layer look (jinhao): companions are muted so the player's monsters stay the focus.
// Draw offscreen, wash it with dusk ink (desaturated, darker), add a thin cold rim, and draw slightly see-through.
const STK={};
function sticker(key,x,y,R,draw){const S=Math.ceil(R*2+10),d=dpr||1,W=Math.ceil(S*d);let k=STK[key];
  if(!k||k.a.width<W){k=STK[key]={a:PF.canvas(W,W),b:PF.canvas(W,W)}}const A=k.a.getContext('2d'),B=k.b.getContext('2d');
  A.setTransform(1,0,0,1,0,0);A.globalCompositeOperation='source-over';A.clearRect(0,0,k.a.width,k.a.height);A.setTransform(d,0,0,d,S/2*d,S/2*d);draw(A);
  A.setTransform(1,0,0,1,0,0);A.globalCompositeOperation='source-atop';A.fillStyle='rgba(28,34,40,.58)';A.fillRect(0,0,k.a.width,k.a.height);A.globalCompositeOperation='source-over';
  B.setTransform(1,0,0,1,0,0);B.globalCompositeOperation='source-over';B.clearRect(0,0,k.b.width,k.b.height);B.drawImage(k.a,0,0);B.globalCompositeOperation='source-in';B.fillStyle='#4a5a5e';B.fillRect(0,0,k.b.width,k.b.height);B.globalCompositeOperation='source-over';
  ctx.save();ctx.globalAlpha=.88;for(let i=0;i<4;i++){const an=i*Math.PI/2+Math.PI/4;ctx.drawImage(k.b,0,0,W,W,x-S/2+Math.cos(an)*1.4,y-S/2+Math.sin(an)*1.4,S,S)}
  ctx.drawImage(k.a,0,0,W,W,x-S/2,y-S/2,S,S);ctx.restore()}
function impact(x,y,p){const r=7+12*p;ctx.save();ctx.globalAlpha=(1-p)*.6;ctx.translate(x,y);ctx.rotate(p*.6);ctx.beginPath();for(let i=0;i<16;i++){const an=i*Math.PI/8,rk=i%2?r*.45:r;ctx.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}ctx.closePath();
  ctx.fillStyle='#8a9a9a';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
function drawPets(now){
  const u=ch/VH,t=now/1000;
  for(const w of webs){const q=toS(w.x,w.y),R2=w.r*u*w.g;ctx.globalAlpha=Math.min(1,w.life/1.5);
    const web=()=>{ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+Math.cos(a)*R2,q.y+Math.sin(a)*R2)}
      for(const rr of[.35,.7,1]){for(let i=0;i<=8;i++){const a=i*Math.PI/4,k=i%2?.92:1,X=q.x+Math.cos(a)*R2*rr*k,Y=q.y+Math.sin(a)*R2*rr*k;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}}};
    ctx.strokeStyle='#000';ctx.lineWidth=3.2;web();ctx.stroke();ctx.strokeStyle='#efe3c4';ctx.lineWidth=1.4;web();ctx.stroke();ctx.globalAlpha=1}
  if(pn('firefly')){for(let i=0;i<pn('firefly')*3;i++){const q=toS(Math.sin(now/1700+i*1.9)*(vw/2-.5),zoneTop()-.4-(Math.sin(now/1100+i*2.7)+1)*VH*P.zone*.4);
    critter(ctx,q.x,q.y,u*.22,'firefly',Math.cos(now/1700+i*1.9)>0?1:-1,{t,ph:i,mv:1})}}
  for(const e of pets){
    if(e.k==='cat'){const p=e.pad,a=toS(p.pts[0].x,p.pts[0].y),b=toS(p.pts[1].x,p.pts[1].y),cx=(a.x+b.x)/2,s=u*.42,A=petAnim(e,{x:cx,y:a.y},now);
      // every bounce off this cat's strike line triggers a punch (every 3rd one a flying kick)
      let lh=-9;for(const v of p.hit.values())if(v>lh)lh=v;if(A.lh==null)A.lh=lh;if(lh>A.lh){A.lh=lh;A.act=t;A.n=(A.n||0)+1;A.kind=A.n%3===0?'kick':'punch'}
      const sa=t-A.act<.5?(t-A.act)/.5:0,mv=Math.max(.3,Math.min(1,Math.abs(A.vx)/(u*1.2)));
      let ready=0;for(const f of fruits){if(f.dead||f.held||f.vy>=0)continue;const dy=f.y-p.pts[0].y;if(dy>0&&dy<2.6&&f.x>p.pts[0].x-.6&&f.x<p.pts[1].x+.6){ready=1;break}}
      const cy=a.y+s*1.75;petHalo(cx,cy,s*2.6,cy+s*1.22);
      sticker('cat'+e.i,cx,cy,s*2.5,g=>critter(g,0,0,s,'cat',e.dir,{t,mv:sa?0:mv,act:sa,kind:A.kind,ready,ph:A.ph}));
      if(sa>0&&sa<.7)impact(cx+e.dir*s*.2,a.y,sa/.7)}
    else if(e.k==='bird'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.42;let rot=0;
      if(e.st==='dive')rot=Math.atan2(A.vy,Math.abs(A.vx)+1)*.8;
      petHalo(q.x,q.y,s*2);sticker('bird'+e.i,q.x,q.y,s*2,g=>{g.rotate(rot*e.face);critter(g,0,0,s,'bird',e.face,{t,st:e.st,ph:A.ph})})}
    else if(e.k==='frog'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.55;
      if(e.st==='grab'&&e.f){const tg=toS(e.f.x,e.f.y),mx=q.x-e.side*s*.1,my=q.y+s*.25;ctx.lineCap='round';
        ctx.strokeStyle='#000';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(tg.x,tg.y);ctx.stroke();ctx.strokeStyle='#d84a5a';ctx.lineWidth=6;ctx.stroke();
        ctx.beginPath();ctx.arc(tg.x,tg.y,8,0,7);ctx.fillStyle='#d84a5a';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke()}
      petHalo(q.x,q.y,s*2,q.y+s*.85);
      sticker('frog'+e.i,q.x,q.y,s*1.7,g=>critter(g,0,0,s,'frog',-e.side,{t,st:e.st,act:e.spit?e.spit/.3:0,ph:A.ph}));
      if(e.spit){ctx.fillStyle='#efe3c4';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(q.x-e.side*(s*.5+i*9),q.y-s*.2-i*8,3.5-i*.8,0,7);ctx.fill()}}}
    else if(e.k==='squirrel'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.48;
      if(A.pcd!=null&&e.cd>A.pcd+.5)A.act=t;A.pcd=e.cd;const th=t-A.act<.45?(t-A.act)/.45:0;
      petHalo(q.x,q.y,s*2,q.y+s*.95);sticker('sq'+e.i,q.x,q.y,s*2,g=>critter(g,0,0,s,'squirrel',-e.side,{t,act:th,ph:A.ph}))}
    else if(e.k==='bee'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.28;
      petHalo(q.x,q.y,s*2.4);sticker('bee'+e.i,q.x,q.y,s*2,g=>critter(g,0,0,s,'bee',e.face,{t,st:e.busy?'busy':'idle',rot:Math.max(-.35,Math.min(.35,A.vy/(u*8))),ph:A.ph}));
      if(e.busy){ctx.save();ctx.strokeStyle='#e8b23288';ctx.setLineDash([4,5]);ctx.lineDashOffset=-now/30;ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,u*.5,0,7);ctx.stroke();ctx.restore()}}
    else if(e.k==='spider'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.38,mv=Math.min(1,Math.hypot(A.vx,A.vy)/(u*.8));
      const nw=webs.filter(w=>w.o===e).length;if(nw>(A.nw||0))A.act=t;A.nw=nw;const wv=t-A.act<.6?(t-A.act)/.6:0;
      for(const w of webs)if(w.o===e&&w.g<1){const wq=toS(w.x,w.y);ctx.strokeStyle='rgba(239,227,196,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(wq.x,wq.y);ctx.stroke()}
      petHalo(q.x,q.y,s*2.3);sticker('sp'+e.i,q.x,q.y,s*2.1,g=>critter(g,0,0,s,'spider',e.face,{t,mv,act:wv,ph:A.ph}))}
  }
  for(const n of nuts){const q=toS(n.x,n.y);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(n.a);ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.fillStyle='#c4802e';ctx.beginPath();ctx.ellipse(0,2,7,9,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#5e2a0e';ctx.beginPath();ctx.ellipse(0,-5,9,5,0,0,7);ctx.fill();ctx.stroke();ctx.restore()}
}
