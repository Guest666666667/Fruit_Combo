// 夜魇防线 · companion art + animation (bold redesign: temple cat, plague crow, stone toad idol, hooded rogue squirrel, hornet knight, undertaker spider, lantern moth). Mignola-style: thick ink, flat muted colour, big angular spot-black shadow masses, no gloss.
// critter(c,x,y,s,k,face,A): c = 2D context, s = body radius in px, face = 1 right / -1 left,
// A = animation state {t:seconds, mv:0..1 moving, st:'idle'|..., act:0..1 action progress, rot, ph}. A number (old icon calls) = idle.
// drawPets(now) draws every companion on the field; it only reads pet state (updatePets in data.js owns the behaviour).
const PET_INK='#000000',PET_BONE='#efe3c4';
let PET_GLOW=1;   // 0 while drawing in-game companions: canvas blur is costly on phones and they are a muted layer anyway
function pInk(c,s){c.lineWidth=Math.max(1.6,s*.12);c.strokeStyle=PET_INK;c.lineJoin='round';c.lineCap='round'}
function pFill(c,col){c.fillStyle=col;c.fill();c.stroke()}
function pShade(c,path,s,a){c.save();path();c.clip();c.fillStyle='#0b0708';c.beginPath();   // Mignola-style spot black: a hard, angular shadow mass, no soft shading
  for(const[x,y]of[[.35,-1.6],[.22,-.6],[.5,-.3],[.12,.15],[.38,.35],[-.3,.62],[-.1,.78],[-1.6,.9],[-1.6,1.8],[1.8,1.8],[1.8,-1.6]])c.lineTo(s*x,s*y);c.closePath();c.fill();c.restore();path();c.stroke()}
function pRim(){}   // no rim light in the Mignola look: shapes are carved by black alone
// eye; shut = 0 open .. 1 closed (blink / squint)
function pEye(c,x,y,r,iris,slit,s,shut){shut=shut||0;
  if(shut>.85){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+r*.5,x+r,y);c.lineWidth=Math.max(1.4,s*.08);c.stroke();return}
  c.save();c.translate(x,y);c.scale(1,1-shut*.8);
  c.beginPath();c.ellipse(0,0,r,r*.9,0,0,7);c.fillStyle=iris;c.fill();
  c.beginPath();c.ellipse(0,0,r,r*.9,0,0,7);c.lineWidth=Math.max(1.1,s*.065);c.stroke();
  c.fillStyle=PET_INK;c.beginPath();slit==='v'?c.ellipse(r*.1,0,r*.22,r*.78,0,0,7):slit==='h'?c.ellipse(0,0,r*.75,r*.25,0,0,7):c.arc(r*.15,0,r*.55,0,7);c.fill();
  c.restore()}
function pLimb(c,pts,w,col){c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=PET_INK;c.lineWidth=w+Math.max(2.6,w*.55);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore()}
// blink: closed for ~0.13 s every few seconds, offset per pet
const pBlink=A=>{const p=(A.t+A.ph*1.7)%3.4;return p<.13?1:0};

const PET_ART={
  // 功夫猫: a lean black temple cat, bone muzzle mask, red sash and headband, wrapped fists. A.act strike 0..1, A.kind 'punch'|'kick', A.ready crouch
  cat(c,s,A){const K='#141012',FUR='#2a2226',BONE='#e6d8b4',RED='#b3261e',w=A.p,act=A.act,str=act>0&&act<.62?Math.sin(Math.min(1,act/.62)*Math.PI):0,wind=act>=.62?Math.sin((act-.62)/.38*Math.PI):0,kick=A.kind==='kick',idle=!A.mv&&!act;
    const hop=str*s*.5+Math.abs(Math.sin(w))*s*.1*A.mv,crouch=(A.ready||0)*s*.14*(1-str)+wind*s*.16+(idle?(1-Math.cos(w))*s*.025:0);c.translate(0,-hop+crouch);c.rotate(-wind*.14+(A.mv?Math.sin(w)*.04:0));
    // long red sash tails whipping behind
    const fl=Math.sin(A.p*2)*.35+(A.mv?.35:0)+str*.5;
    for(const[dy,l]of[[0,1.15],[s*.14,.85]]){c.beginPath();c.moveTo(-s*.3,-s*.98+dy);c.lineTo(-s*(.9*l+.3),-s*(1.05-fl*.4)+dy);c.lineTo(-s*(1.25*l+.3),-s*(.8-fl*.7)+dy);c.lineTo(-s*(.95*l+.3),-s*(.78-fl*.4)+dy);c.lineTo(-s*.3,-s*.84+dy);c.closePath();pFill(c,RED)}
    // whip tail: a sharp S
    c.save();c.translate(-s*.35,s*.4);c.rotate(Math.sin(A.p)*.3-str*.4+wind*.3);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-s*.8,s*.15,-s*.95,-s*.7,-s*.5,-s*1.0);c.lineTo(-s*.62,-s*.78);c.bezierCurveTo(-s*.78,-s*.5,-s*.55,s*.0,s*.02,s*.14);c.closePath();pFill(c,FUR);c.restore();
    // legs: wide angular stance; kick swings the front leg high
    const st=A.mv?Math.sin(w)*.6:0,leg=(x0,x1)=>{pLimb(c,[[s*x0,s*.5],[s*(x0+x1)*.6,s*.8],[s*x1,s*1.12]],s*.22,FUR);c.beginPath();c.moveTo(s*(x1-.2),s*1.18);c.lineTo(s*(x1+.22),s*1.18);c.lineTo(s*(x1+.1),s*1.05);c.closePath();pFill(c,BONE)};
    leg(-.18,-.55-st*.55);
    if(kick&&str>0){const ka=-.15-1.0*str;c.rotate(-str*.18);pLimb(c,[[s*.2,s*.5],[s*.2+Math.cos(ka+.6)*s*.5,s*.5+Math.sin(ka+.6)*s*.5],[s*.2+Math.cos(ka)*s*1.1,s*.5+Math.sin(ka)*s*1.1]],s*.22,FUR);
      const fx=s*.2+Math.cos(ka)*s*1.15,fy=s*.5+Math.sin(ka)*s*1.15;c.save();c.translate(fx,fy);c.rotate(ka);c.fillStyle=BONE;c.fillRect(-s*.12,-s*.12,s*.3,s*.24);c.strokeRect(-s*.12,-s*.12,s*.3,s*.24);c.restore()}
    else leg(.2,.55+st*.55);
    // torso: an inverted triangle, chest bone patch, red sash knot
    const body=()=>{c.beginPath();c.moveTo(-s*.55,-s*.15);c.lineTo(s*.55,-s*.15);c.lineTo(s*.3,s*.6);c.lineTo(-s*.3,s*.6);c.closePath()};
    body();pFill(c,FUR);c.save();body();c.clip();c.fillStyle=BONE;c.beginPath();c.moveTo(-s*.05,-s*.15);c.lineTo(s*.3,-s*.15);c.lineTo(s*.12,s*.3);c.closePath();c.fill();c.fillStyle=RED;c.fillRect(-s*.6,s*.34,s*1.2,s*.14);c.restore();pShade(c,body,s);
    c.beginPath();c.moveTo(s*.0,s*.42);c.lineTo(-s*.18,s*.75);c.lineTo(-s*.04,s*.72);c.lineTo(s*.06,s*.44);c.lineTo(s*.16,s*.74);c.lineTo(s*.26,s*.66);c.closePath();pFill(c,RED);
    // back arm guard with wrapped fist
    pLimb(c,[[-s*.35,-s*.05],[-s*.1,s*.15],[s*.2,s*.02]],s*.18,FUR);c.fillStyle=BONE;c.fillRect(s*.12,-s*.1,s*.24,s*.22);c.strokeRect(s*.12,-s*.1,s*.24,s*.22);
    // head: angular, tall pointed ears, bone mask over the muzzle
    const hx=s*.1,hy=-s*.62;
    for(const e of[-1,1]){c.beginPath();c.moveTo(hx+e*s*.12,hy-s*.25);c.lineTo(hx+e*s*.42,hy-s*1.05);c.lineTo(hx+e*s*.5,hy-s*.12);c.closePath();pFill(c,FUR);c.beginPath();c.moveTo(hx+e*s*.24,hy-s*.3);c.lineTo(hx+e*s*.4,hy-s*.78);c.lineTo(hx+e*s*.42,hy-s*.28);c.closePath();c.fillStyle=RED;c.fill()}
    const head=()=>{c.beginPath();c.moveTo(hx-s*.5,hy-s*.25);c.lineTo(hx+s*.5,hy-s*.3);c.lineTo(hx+s*.56,hy+s*.12);c.lineTo(hx+s*.2,hy+s*.45);c.lineTo(hx-s*.2,hy+s*.42);c.lineTo(hx-s*.5,hy+s*.1);c.closePath()};
    head();pFill(c,FUR);c.save();head();c.clip();c.fillStyle=BONE;c.beginPath();c.moveTo(hx-s*.1,hy+s*.05);c.lineTo(hx+s*.5,hy+s*.0);c.lineTo(hx+s*.4,hy+s*.4);c.lineTo(hx,hy+s*.45);c.closePath();c.fill();
    c.fillStyle=RED;c.fillRect(hx-s*.6,hy-s*.3,s*1.2,s*.14);c.restore();pShade(c,head,s);head();c.stroke();
    const sq=str>.3||wind>.5?.7:pBlink(A);for(const ex of[-.18,.26])pEye(c,hx+s*ex,hy-s*.05,s*.12,'#f2d873','v',s,sq);
    c.beginPath();c.moveTo(hx+s*.16,hy+s*.16);c.lineTo(hx+s*.28,hy+s*.16);c.lineTo(hx+s*.22,hy+s*.23);c.closePath();c.fillStyle='#000';c.fill();
    if(str>.3){c.beginPath();c.moveTo(hx+s*.08,hy+s*.3);c.lineTo(hx+s*.36,hy+s*.3);c.lineTo(hx+s*.22,hy+s*.42);c.closePath();pFill(c,'#5a0c10')}
    // front arm: uppercut, or guard
    if(!kick&&str>0){const ang=-Math.PI/2+.25-(1-str)*.9,ex=s*.3+Math.cos(ang)*s*1.05,ey=Math.sin(ang)*s*1.05;pLimb(c,[[s*.3,0],[(s*.3+ex)/2+s*.1,ey/2],[ex,ey]],s*.2,FUR);
      c.save();c.translate(ex,ey);c.fillStyle=BONE;c.fillRect(-s*.16,-s*.16,s*.32,s*.32);c.strokeRect(-s*.16,-s*.16,s*.32,s*.32);c.restore()}
    else{pLimb(c,[[s*.35,s*.02],[s*.62,s*.12],[s*.68,-s*.14]],s*.2,FUR);c.fillStyle=BONE;c.fillRect(s*.56,-s*.3,s*.26,s*.26);c.strokeRect(s*.56,-s*.3,s*.26,s*.26)}},

  // 青鸟: a plague crow, black and teal, long bone beak like a plague-doctor mask. A.st 'fly'|'hold'|'dive'
  bird(c,s,A){const T='#3e6e74',K='#141012',BONE='#e6d8b4',st=A.st;
    const fl=st==='dive'?0:A.p*(st==='hold'?2:1)+.4,bob=st==='dive'?Math.sin(A.p*2)*s*.03:Math.sin(A.p)*s*.08;c.translate(0,bob);
    c.save();c.translate(-s*.6,s*.05);c.rotate(Math.sin(A.p)*.12);c.beginPath();c.moveTo(0,-s*.12);for(const[x,y]of[[-1.1,-.4],[-.75,-.12],[-1.2,.05],[-.75,.15],[-1.05,.45]])c.lineTo(s*x,s*y);c.lineTo(s*.05,s*.25);c.closePath();pFill(c,K);c.restore();
    c.save();c.strokeStyle=PET_INK;c.lineWidth=Math.max(1.6,s*.1);const lg=st==='hold'?.45:st==='dive'?.05:.2;for(const x of[-.1,.25]){c.beginPath();c.moveTo(s*x,s*.6);c.lineTo(s*x,s*(.72+lg));c.moveTo(s*(x-.16),s*(.84+lg));c.lineTo(s*x,s*(.7+lg));c.lineTo(s*(x+.18),s*(.84+lg));c.stroke()}c.restore();
    const wing=(a,sc,col)=>{c.save();c.translate(-s*.1,-s*.1);c.rotate(a);c.scale(1,sc);c.beginPath();c.moveTo(s*.25,0);for(const[x,y]of[[-.1,-.7],[-1.15,-.55],[-.85,-.32],[-1.2,-.12],[-.85,.02],[-1.05,.22],[-.6,.18]])c.lineTo(s*x,s*y);c.closePath();pFill(c,col);c.restore()};
    const wa=st==='dive'?-.05+Math.sin(A.p*2)*.06:-.3+Math.sin(fl)*.85,ws=st==='dive'?.55+(A.k%2)*.06:Math.cos(fl)>0?1:.75;
    if(st==='dive'){c.save();c.strokeStyle='rgba(239,227,196,.55)';c.lineWidth=Math.max(1,s*.06);for(let i=0;i<3;i++){const x0=-s*(1.0+((A.k+i*3)%8)*.12);c.beginPath();c.moveTo(x0,-s*(.4-i*.35));c.lineTo(x0-s*.7,-s*(.4-i*.35));c.stroke()}c.restore()}wing(wa-.35,ws*.85,K);
    // crest of spikes
    c.beginPath();for(const[x,y]of[[-.2,-.6],[-.55,-1.15],[-.1,-.82],[-.12,-1.3],[.15,-.82],[.2,-1.1],[.38,-.66]])c.lineTo(s*x,s*y);c.closePath();pFill(c,K);
    const body=()=>{c.beginPath();c.moveTo(-s*.9,-s*.1);c.lineTo(-s*.2,-s*.72);c.lineTo(s*.65,-s*.55);c.lineTo(s*.8,s*.15);c.lineTo(s*.2,s*.68);c.lineTo(-s*.6,s*.45);c.closePath()};
    body();pFill(c,T);pShade(c,body,s);
    // bone beak mask: long curved spike
    const op=st==='hold'?.1+Math.max(0,Math.sin(A.p*2))*.1:0;
    c.beginPath();c.moveTo(s*.4,-s*.55);c.lineTo(s*.85,-s*.45);c.quadraticCurveTo(s*1.4,-s*.25-op*s,s*1.75,s*.05);c.quadraticCurveTo(s*1.3,-s*.05,s*.85,s*.05);c.lineTo(s*.5,-s*.05);c.closePath();pFill(c,BONE);
    c.beginPath();c.moveTo(s*.85,s*.05);c.quadraticCurveTo(s*1.25,s*.05+op*s,s*1.5,s*.15+op*s);c.lineTo(s*.75,s*.2);c.closePath();pFill(c,'#b8ab90');
    c.beginPath();c.arc(s*.62,-s*.3,s*.16,0,7);pFill(c,K);pEye(c,s*.62,-s*.3,s*.11,'#e8442a','o',s,pBlink(A));
    wing(wa,ws,T)},

  // 蛙: a squat stone-idol toad, trapezoid body, cracked moss-green stone, gold crown. A.st 'idle'|'grab'|'eat', A.act spit
  frog(c,s,A){const G='#5e7a3e',D='#2c3a1c',st=A.st,sh=pBlink(A),eat=st==='eat',grab=st==='grab',spit=A.act>0,br=Math.sin(A.p);
    c.scale(1+(eat?.16:0)+(spit?.08*A.act:0)+br*.02,1-(eat?.06:0)-(spit?.12*A.act:0)-br*.02+(grab?.06:0));
    for(const e of[-1,1]){c.beginPath();c.moveTo(e*s*.55,s*.2);c.lineTo(e*s*1.15,s*.45);c.lineTo(e*s*1.05,s*.8);c.lineTo(e*s*.5,s*.72);c.closePath();pFill(c,G)}
    const body=()=>{c.beginPath();c.moveTo(-s*.6,-s*.6);c.lineTo(s*.6,-s*.6);c.lineTo(s*1.0,s*.3);c.lineTo(s*.8,s*.78);c.lineTo(-s*.8,s*.78);c.lineTo(-s*1.0,s*.3);c.closePath()};
    body();pFill(c,G);c.save();body();c.clip();c.fillStyle='#b8ab90';c.beginPath();c.moveTo(-s*.5,s*.4);c.lineTo(s*.5,s*.4);c.lineTo(s*.4,s*.8);c.lineTo(-s*.4,s*.8);c.closePath();c.fill();
    c.strokeStyle=D;c.lineWidth=Math.max(1.2,s*.06);c.beginPath();c.moveTo(-s*.4,-s*.6);c.lineTo(-s*.5,-s*.3);c.lineTo(-s*.35,-s*.15);c.moveTo(s*.7,-s*.1);c.lineTo(s*.5,s*.05);c.stroke();c.restore();pShade(c,body,s);
    // mouth across the whole face
    if(grab||spit){const o=grab?.34+Math.sin(A.p*2)*.04:.26*A.act;c.beginPath();c.moveTo(-s*.78,s*.1);c.lineTo(s*.78,s*.1);c.lineTo(s*.5,s*(.1+o*1.6));c.lineTo(-s*.5,s*(.1+o*1.6));c.closePath();pFill(c,'#3a0a0c');c.beginPath();c.ellipse(0,s*(.12+o),s*.2,s*.07,0,0,7);c.fillStyle='#b3261e';c.fill()}
    else{const ch=eat?Math.sin(A.p*2)*s*.06:0;c.beginPath();c.moveTo(-s*.78,s*.1);c.lineTo(-s*.2,s*.2+ch);c.lineTo(s*.2,s*.2+ch);c.lineTo(s*.78,s*.1);c.lineWidth=Math.max(2,s*.1);c.stroke()}
    if(!grab&&!spit&&!eat){const p=Math.max(0,Math.sin(A.p));if(p>.4){const r=(p-.4)/.6;c.beginPath();c.ellipse(0,s*.45,s*.3*r,s*.2*r,0,0,7);pFill(c,'#c9a27a')}}
    if(eat)for(const e of[-1,1]){c.beginPath();c.arc(e*s*.7,s*.15,s*.24,0,7);pFill(c,G)}
    // eye turrets on top, heavy stone lids
    for(const e of[-1,1]){const ey=-s*.66-(grab?s*.08:0);c.beginPath();c.rect(e*s*.42-s*.26,ey-s*.24,s*.52,s*.44);pFill(c,G);pEye(c,e*s*.42,ey,s*.17,'#f2d873','h',s,eat?.6:sh);c.fillStyle=D;c.fillRect(e*s*.42-s*.28,ey-s*.26,s*.56,s*.14);c.strokeRect(e*s*.42-s*.28,ey-s*.26,s*.56,s*.14)}
    c.save();c.translate(0,-s*.9+br*s*.02);c.beginPath();for(const[x,y]of[[-.26,0],[-.3,-.32],[-.13,-.15],[0,-.4],[.13,-.15],[.3,-.32],[.26,0]])c.lineTo(s*x,s*y);c.closePath();pFill(c,'#c9a23f');c.beginPath();c.arc(0,-s*.1,s*.06,0,7);c.fillStyle='#b3261e';c.fill();c.restore()},

  // 松鼠: a hooded rogue squirrel, huge tail like a black flame, brass goggles, throws acorns. A.act throw
  squirrel(c,s,A){const R='#8a4a22',K='#141012',th=A.act;
    const lean=th>0?(th<.4?-th/.4*.18:(-.18+(th-.4)/.6*.3)):Math.sin(A.p)*.04;c.rotate(lean);
    c.save();c.translate(-s*.5,s*.4);c.rotate(Math.sin(A.p)*.16+(th>0?Math.sin(th*Math.PI)*.25:0));
    c.beginPath();c.moveTo(0,0);for(const[x,y]of[[-.7,-.1],[-.55,-.45],[-1.05,-.6],[-.7,-.85],[-1.0,-1.3],[-.45,-1.15],[-.4,-1.6],[-.1,-1.1],[.15,-1.35],[.05,-.6]])c.lineTo(s*x,s*y);c.closePath();pFill(c,R);
    c.save();c.clip();c.fillStyle=K;c.beginPath();c.moveTo(-.2*s,0);c.lineTo(-1.2*s,-.5*s);c.lineTo(-1.2*s,.5*s);c.closePath();c.fill();c.restore();c.restore();
    pInk(c,s);
    const body=()=>{c.beginPath();c.moveTo(-s*.5,-s*.25);c.lineTo(s*.45,-s*.3);c.lineTo(s*.6,s*.55);c.lineTo(s*.2,s*.9);c.lineTo(-s*.45,s*.85);c.lineTo(-s*.65,s*.3);c.closePath()};
    body();pFill(c,R);c.save();body();c.clip();c.fillStyle='#d9c49a';c.beginPath();c.moveTo(s*.15,-s*.1);c.lineTo(s*.55,s*.1);c.lineTo(s*.4,s*.8);c.lineTo(s*.1,s*.7);c.closePath();c.fill();c.restore();pShade(c,body,s);
    // hood over the head, ears poking through
    const head=()=>{c.beginPath();c.moveTo(-s*.15,-s*.35);c.lineTo(-s*.05,-s*.95);c.lineTo(s*.55,-s*1.0);c.lineTo(s*.95,-s*.55);c.lineTo(s*.6,-s*.2);c.closePath()};
    for(const x of[.05,.38]){c.beginPath();c.moveTo(s*x,-s*.92);c.lineTo(s*(x+.1),-s*1.35);c.lineTo(s*(x+.22),-s*.95);c.closePath();pFill(c,R)}
    head();pFill(c,'#2a2226');c.save();head();c.clip();c.fillStyle=R;c.beginPath();c.moveTo(s*.2,-s*.75);c.lineTo(s*.9,-s*.6);c.lineTo(s*.6,-s*.25);c.lineTo(s*.25,-s*.35);c.closePath();c.fill();c.restore();pShade(c,head,s);
    for(const gx of[.4,.66]){c.beginPath();c.arc(s*gx,-s*.62,s*.13,0,7);pFill(c,'#c9a23f');c.beginPath();c.arc(s*gx,-s*.62,s*.08,0,7);c.fillStyle=pBlink(A)?'#000':'#e8442a';c.fill()}
    c.beginPath();c.arc(s*.9,-s*.44,s*.06,0,7);c.fillStyle='#000';c.fill();
    const nib=th===0&&A.k<4,nb=nib?(A.k%2?1:-1)*s*.035:0;c.fillStyle='#e6d8b4';c.fillRect(s*.74,-s*.36+nb,s*.09,s*.13);c.strokeRect(s*.74,-s*.36+nb,s*.09,s*.13);
    if(th===0||th<.35){c.beginPath();c.moveTo(s*.45,s*.05+nb);c.lineTo(s*.8,s*.05+nb);c.lineTo(s*.62,s*.42+nb);c.closePath();pFill(c,'#a8682a');c.beginPath();c.rect(s*.42,-s*.06+nb,s*.42,s*.12);pFill(c,K)}
    else{const a=-1.6+(th-.35)/.65*2.2;pLimb(c,[[s*.2,-s*.05],[s*.2+Math.cos(a)*s*.55,-s*.05+Math.sin(a)*s*.55]],s*.16,R)}},

  // 蜂: an armoured hornet knight, visored helm, spear-like stinger that glows red when busy. A.st 'busy'
  bee(c,s,A){const Y='#c9a23f',K='#141012',busy=A.st==='busy';
    c.translate(0,Math.sin(A.p)*s*.12);c.rotate(A.rot||0);
    for(const g of[0,1]){const w=Math.sin(A.p*3+.8+g*1.6)*.5;c.save();c.globalAlpha=g?.4:.8;c.translate(0,-s*.35);c.rotate(-.8+w);c.beginPath();c.moveTo(0,0);c.lineTo(-s*1.2,-s*.35);c.lineTo(-s*1.05,s*.1);c.closePath();c.fillStyle='rgba(230,216,180,.45)';c.fill();c.lineWidth=Math.max(1,s*.06);c.stroke();c.restore()}
    c.beginPath();c.moveTo(-s*1.05,s*.05);c.lineTo(-s*(1.7+(busy?Math.sin(A.p*3+.8)*.06:0)),s*.22);c.lineTo(-s*1.02,s*.32);c.closePath();pFill(c,busy?'#e8442a':'#e6d8b4');
    const ab=()=>{c.beginPath();c.moveTo(-s*1.1,s*.18);c.lineTo(-s*.6,-s*.42);c.lineTo(s*.05,-s*.3);c.lineTo(s*.1,s*.5);c.lineTo(-s*.6,s*.62);c.closePath()};
    c.save();c.scale(1+(busy?Math.sin(A.p*2+.5)*.05:0),1);ab();pFill(c,Y);c.save();ab();c.clip();c.fillStyle=K;for(const x of[-.85,-.5,-.15])c.fillRect(s*x,-s,s*.16,s*2);c.restore();pShade(c,ab,s);c.restore();
    c.beginPath();c.moveTo(s*.05,-s*.35);c.lineTo(s*.45,-s*.35);c.lineTo(s*.5,s*.35);c.lineTo(s*.08,s*.45);c.closePath();pFill(c,'#3a2e22');
    // helm with a visor slit
    c.beginPath();c.moveTo(s*.45,-s*.55);c.lineTo(s*1.0,-s*.45);c.lineTo(s*1.15,s*.05);c.lineTo(s*.95,s*.35);c.lineTo(s*.48,s*.3);c.closePath();pFill(c,'#5a5048');
    c.save();c.beginPath();c.moveTo(s*.45,-s*.55);c.lineTo(s*1.0,-s*.45);c.lineTo(s*1.15,s*.05);c.lineTo(s*.95,s*.35);c.lineTo(s*.48,s*.3);c.closePath();c.clip();c.fillStyle='#0b0708';c.fillRect(s*.75,-s*.6,s*.5,s*1.0);c.restore();
    c.fillStyle='#000';c.fillRect(s*.55,-s*.18,s*.58,s*.12);c.fillStyle=busy?'#ff4a2a':pBlink(A)?'#000':'#e8442a';c.fillRect(s*.7,-s*.16,s*.3,s*.08);
    c.save();c.strokeStyle=PET_INK;c.lineWidth=Math.max(1.3,s*.07);for(const d of[0,1]){const sw=Math.sin(A.p+d)*s*.06;c.beginPath();c.moveTo(s*(.7+d*.15),-s*.5);c.lineTo(s*(.85+d*.2),-s*.95+sw);c.lineTo(s*(1.1+d*.15),-s*1.0+sw);c.stroke()}c.restore()},

  // 蜘蛛: an undertaker spider, angular legs, a pale skull mark on the abdomen, tall top hat. A.act weave, A.mv walk
  spider(c,s,A){const P='#3e3448',w=A.p,weave=A.act;
    if(weave>0)c.rotate(-Math.sin(weave*Math.PI)*.25);
    for(let i=0;i<4;i++){const lw=Math.max(1.6,s*.1),g1=Math.sin(w+i*Math.PI/2)*A.mv,g2=Math.sin(w+i*Math.PI/2+Math.PI)*A.mv,br=Math.sin(A.p+i)*s*.02;
      pLimb(c,[[s*.25,s*.05],[s*(.45+i*.22)+g1*s*.1,-s*(.95-i*.12)-Math.max(0,g1)*s*.18+br],[s*(.8+i*.28)+g1*s*.14,s*.75-Math.max(0,g1)*s*.12]],lw,'#2a2230');
      pLimb(c,[[s*.05,s*.05],[-s*(.25+i*.28)+g2*s*.1,-s*(1.05-i*.12)-Math.max(0,g2)*s*.18+br],[-s*(.6+i*.32)+g2*s*.14,s*.75-Math.max(0,g2)*s*.12]],lw,'#2a2230')}
    const pb=1+Math.sin(A.p)*.03,ab=()=>{c.beginPath();c.moveTo(-s*1.1*pb,-s*.05);c.lineTo(-s*.7,-s*.62*pb);c.lineTo(-s*.05,-s*.5*pb);c.lineTo(s*.12,s*.05);c.lineTo(-s*.15,s*.55*pb);c.lineTo(-s*.75,s*.55*pb);c.closePath()};
    if(weave>0){c.save();c.strokeStyle='rgba(230,216,180,.9)';c.lineWidth=Math.max(1,s*.05);c.beginPath();c.moveTo(-s*1.05,s*.05);c.lineTo(-s*1.1-weave*s*.6,s*.9);c.stroke();c.restore()}
    ab();pFill(c,P);c.save();ab();c.clip();c.fillStyle='#e6d8b4';c.beginPath();c.arc(-s*.5,-s*.08,s*.2,0,7);c.fill();c.fillRect(-s*.62,s*.05,s*.24,s*.12);c.fillStyle='#000';c.beginPath();c.arc(-s*.57,-s*.1,s*.06,0,7);c.arc(-s*.43,-s*.1,s*.06,0,7);c.fill();c.restore();pShade(c,ab,s);
    const hd=()=>{c.beginPath();c.moveTo(s*.1,-s*.25);c.lineTo(s*.75,-s*.28);c.lineTo(s*.9,s*.12);c.lineTo(s*.55,s*.38);c.lineTo(s*.15,s*.3);c.closePath()};hd();pFill(c,'#2a2230');pShade(c,hd,s);
    if(!pBlink(A)){c.fillStyle='#e8442a';for(const[x,y,r]of[[.6,-.04,.1],[.78,0,.09],[.48,-.14,.06],[.68,-.16,.05],[.85,-.12,.05]]){c.beginPath();c.arc(s*x,s*y,s*r,0,7);c.fill()}}
    const fg=Math.sin(A.p*(weave>0?3:1))*.12;for(const[x,d]of[[.6,-1],[.78,1]]){c.save();c.translate(s*x,s*.3);c.rotate(fg*d);c.beginPath();c.moveTo(0,0);c.lineTo(s*.06,s*.28);c.lineTo(-s*.06,s*.04);c.closePath();pFill(c,'#e6d8b4');c.restore()}
    c.save();c.translate(s*.48,-s*.3);c.rotate(.12+Math.sin(A.p)*.05);c.beginPath();c.rect(-s*.42,-s*.06,s*.84,s*.1);pFill(c,'#0b0708');c.beginPath();c.rect(-s*.25,-s*.7,s*.5,s*.66);pFill(c,'#0b0708');c.fillStyle='#b3261e';c.fillRect(-s*.25,-s*.2,s*.5,s*.1);c.strokeRect(-s*.25,-s*.2,s*.5,s*.1);c.restore()},

  // 萤火虫: a lantern moth, feathered antennae, the abdomen is a glowing paper lantern
  firefly(c,s,A){const K='#2a2226',pulse=.6+.4*Math.sin(A.p);
    c.translate(0,Math.sin(A.p)*s*.15);
    const w=Math.sin(A.p*3+.8)*.45;for(const d of[-1,1]){c.save();c.translate(0,-s*.25);c.rotate(d<0?-.9+w:-.2-w*.6);c.beginPath();c.moveTo(0,0);c.lineTo(-s*.4,-s*.7);c.lineTo(-s*1.1,-s*.5);c.lineTo(-s*.8,s*.05);c.closePath();pFill(c,d<0?'#3a3236':'#4a4044');c.restore()}
    const lt=()=>{c.beginPath();c.moveTo(-s*.25,-s*.2);c.lineTo(-s*1.0,-s*.12);c.lineTo(-s*1.1,s*.35);c.lineTo(-s*.25,s*.5);c.closePath()};
    lt();c.fillStyle=`rgb(${Math.round(200+55*pulse)},${Math.round(170+60*pulse)},70)`;c.fill();c.stroke();c.save();lt();c.clip();c.strokeStyle='rgba(60,30,0,.7)';c.lineWidth=Math.max(1,s*.06);for(const x of[-.85,-.6,-.4]){c.beginPath();c.moveTo(s*x,-s*.3);c.lineTo(s*x,s*.7);c.stroke()}c.restore();
    c.fillStyle='#000';c.fillRect(-s*1.12,-s*.18,s*.12,s*.6);
    const body=()=>{c.beginPath();c.moveTo(-s*.25,-s*.3);c.lineTo(s*.45,-s*.35);c.lineTo(s*.55,s*.25);c.lineTo(-s*.25,s*.45);c.closePath()};body();pFill(c,K);pShade(c,body,s);
    c.save();c.strokeStyle=PET_INK;c.lineWidth=Math.max(1,s*.07);for(const d of[0,1]){const ex=s*(1.05+d*.12),ey=-s*(.8-d*.15)+Math.sin(A.p+d)*s*.05;c.beginPath();c.moveTo(s*.5,-s*.25);c.lineTo(ex,ey);c.stroke();for(let k=1;k<4;k++){const px=s*.5+(ex-s*.5)*k/4,py=-s*.25+(ey+s*.25)*k/4;c.beginPath();c.moveTo(px,py);c.lineTo(px+s*.1,py-s*.12);c.stroke()}}c.restore();
    c.beginPath();c.arc(s*.62,s*.0,s*.26,0,7);pFill(c,'#141012');pEye(c,s*.7,-s*.04,s*.12,'#f2d873','o',s,pBlink(A))}
};
// 8-frame animation (jinhao): every action is an 8-pose cycle. Loops (walk/patrol, idle, hover, flap, chew) step A.k 0..7 at a per-action
// frame time and A.p = k/8 of a turn drives every oscillator, so each loop has exactly 8 poses; one-shot actions (strike, kick, throw,
// spit, weave) snap A.act to 8 steps. Blinks stay on real time, as an extra pose, like the minions.
const PET_FD={cat:{walk:85,idle:130},bird:{fly:60,hold:45,dive:60},frog:{idle:140,eat:60,grab:70},squirrel:{idle:120},bee:{idle:45,busy:35},spider:{walk:70,idle:130},firefly:{idle:70}};
function petFrame(k,A){const fd=PET_FD[k]||{},st=(k==='cat'||k==='spider')?(A.mv>.15?'walk':'idle'):A.st,ms=fd[st]||fd.idle||fd.fly||100;
  A.k=Math.floor(A.t*1000/ms+A.ph*3)%8;A.p=A.k/8*Math.PI*2;
  if(A.act>0)A.act=Math.min(7,Math.floor(A.act*8))/8+1/16;
  if(k==='cat'&&A.mv<=.15)A.mv=0}
function critter(c,x,y,s,k,face,A){
  if(!A||typeof A!=='object')A={t:performance.now()/1000,mv:0,st:'idle',act:0,ph:k.length};
  if(A.ph==null)A.ph=0;if(A.mv==null)A.mv=0;if(A.act==null)A.act=0;
  petFrame(k,A);
  face=face||1;c.save();c.translate(x,y);c.scale(face,1);pInk(c,s);
  const f=PET_ART[k];if(f)f(c,s,A);
  c.restore();
}
// soft bone backlight + ground shadow so companions read against the dark field
function petHalo(x,y,r,ground){if(ground!=null){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,ground,r*.5,r*.1,0,0,7);ctx.fill()}}
// per-pet animation bookkeeping (smoothed screen velocity, action timers); reads pet state only
function petAnim(e,q,now){const t=now/1000,a=e._a||(e._a={lx:q.x,ly:q.y,lt:t,vx:0,vy:0,act:-9,ph:e.ph||0});const dt=Math.max(1e-3,t-a.lt);
  a.vx+=((q.x-a.lx)/dt-a.vx)*Math.min(1,dt*10);a.vy+=((q.y-a.ly)/dt-a.vy)*Math.min(1,dt*10);a.lx=q.x;a.ly=q.y;a.lt=t;return a}
// companions keep their full colour (jinhao 2026-12-05: 伙伴无需失色). Drawn offscreen, then stamped with a thin black ink rim.
// perf: a companion sticker is re-rendered only when its pose changes (8-frame animation = few distinct poses), and the ink rim is
// baked into the same canvas, so a steady frame costs one drawImage per companion.
const STK={};
function poseKey(k,A,face,extra){const B=Object.assign({},A);if(B.mv==null)B.mv=0;if(B.act==null)B.act=0;if(B.ph==null)B.ph=0;petFrame(k,B);return k+'|'+B.k+'|'+B.act+'|'+(B.mv>.15?Math.round(B.mv*4):0)+'|'+(B.st||'')+'|'+(B.kind||'')+'|'+(B.ready||0)+'|'+face+'|'+pBlink(B)+'|'+(extra||'')}
function sticker(key,x,y,R,draw,pk){const S=Math.ceil(R*2+10),d=dpr||1,W=Math.ceil(S*d);let k=STK[key];
  if(!k||k.a.width<W){k=STK[key]={a:PF.canvas(W,W),b:PF.canvas(W,W),c:PF.canvas(W,W),pk:null}}
  if(pk==null||k.pk!==pk||k.S!==S){k.pk=pk;k.S=S;const A=k.a.getContext('2d'),B=k.b.getContext('2d'),C=k.c.getContext('2d');
    A.setTransform(1,0,0,1,0,0);A.globalCompositeOperation='source-over';A.clearRect(0,0,k.a.width,k.a.height);A.setTransform(d,0,0,d,S/2*d,S/2*d);draw(A);A.setTransform(1,0,0,1,0,0);
    B.setTransform(1,0,0,1,0,0);B.globalCompositeOperation='source-over';B.clearRect(0,0,k.b.width,k.b.height);B.drawImage(k.a,0,0);B.globalCompositeOperation='source-in';B.fillStyle='#000';B.fillRect(0,0,k.b.width,k.b.height);B.globalCompositeOperation='source-over';
    C.setTransform(1,0,0,1,0,0);C.clearRect(0,0,k.c.width,k.c.height);const o=1.4*d;for(let i=0;i<4;i++){const an=i*Math.PI/2+Math.PI/4;C.drawImage(k.b,Math.cos(an)*o,Math.sin(an)*o)}C.drawImage(k.a,0,0)}
  ctx.drawImage(k.c,0,0,W,W,x-S/2,y-S/2,S,S)}
function impact(x,y,p){const r=7+12*p;ctx.save();ctx.globalAlpha=(1-p)*.6;ctx.translate(x,y);ctx.rotate(p*.6);ctx.beginPath();for(let i=0;i<16;i++){const an=i*Math.PI/8,rk=i%2?r*.45:r;ctx.lineTo(Math.cos(an)*rk,Math.sin(an)*rk)}ctx.closePath();
  ctx.fillStyle='#8a9a9a';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
function drawPets(now){PET_GLOW=0;try{drawPets0(now)}finally{PET_GLOW=1}}
function drawPets0(now){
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
      const sa=t-A.act<.5?(t-A.act)/.5:0,mv=Math.min(1,Math.abs(A.vx)/(u*1.2));
      let ready=0;for(const f of fruits){if(f.dead||f.held||f.vy>=0)continue;const dy=f.y-p.pts[0].y;if(dy>0&&dy<2.6&&f.x>p.pts[0].x-.6&&f.x<p.pts[1].x+.6){ready=1;break}}
      const cy=a.y+s*1.75;petHalo(cx,cy,s*2.6,cy+s*1.22);
      {const cA={t,mv:sa?0:mv,act:sa,kind:A.kind,ready,ph:A.ph};sticker('cat'+e.i,cx,cy,s*2.5,g=>critter(g,0,0,s,'cat',e.dir,cA),poseKey('cat',cA,e.dir,s.toFixed(1)))}
      if(sa>0&&sa<.7)impact(cx+e.dir*s*.2,a.y,sa/.7)}
    else if(e.k==='bird'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.42;let rot=0;
      if(e.st==='dive')rot=Math.atan2(A.vy,Math.abs(A.vx)+1)*.8;
      petHalo(q.x,q.y,s*2);{const bA={t,st:e.st,ph:A.ph};sticker('bird'+e.i,q.x,q.y,s*2,g=>{g.rotate(rot*e.face);critter(g,0,0,s,'bird',e.face,bA)},poseKey('bird',bA,e.face,s.toFixed(1)+(rot*10|0)))}}
    else if(e.k==='frog'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.55;
      if(e.st==='grab'&&e.f){const tg=toS(e.f.x,e.f.y),mx=q.x-e.side*s*.1,my=q.y+s*.25;ctx.lineCap='round';
        ctx.strokeStyle='#000';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(tg.x,tg.y);ctx.stroke();ctx.strokeStyle='#d84a5a';ctx.lineWidth=6;ctx.stroke();
        ctx.beginPath();ctx.arc(tg.x,tg.y,8,0,7);ctx.fillStyle='#d84a5a';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke()}
      petHalo(q.x,q.y,s*2,q.y+s*.85);
      {const fA={t,st:e.st,act:e.spit?e.spit/.3:0,ph:A.ph};sticker('frog'+e.i,q.x,q.y,s*1.7,g=>critter(g,0,0,s,'frog',-e.side,fA),poseKey('frog',fA,-e.side,s.toFixed(1)))}
      if(e.spit){ctx.fillStyle='#efe3c4';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(q.x-e.side*(s*.5+i*9),q.y-s*.2-i*8,3.5-i*.8,0,7);ctx.fill()}}}
    else if(e.k==='squirrel'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.48;
      if(A.pcd!=null&&e.cd>A.pcd+.5)A.act=t;A.pcd=e.cd;const th=t-A.act<.45?(t-A.act)/.45:0;
      petHalo(q.x,q.y,s*2,q.y+s*.95);{const qA={t,act:th,ph:A.ph};sticker('sq'+e.i,q.x,q.y,s*2,g=>critter(g,0,0,s,'squirrel',-e.side,qA),poseKey('squirrel',qA,-e.side,s.toFixed(1)))}}
    else if(e.k==='bee'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.28;
      petHalo(q.x,q.y,s*2.4);{const eA={t,st:e.busy?'busy':'idle',rot:Math.round(Math.max(-.35,Math.min(.35,A.vy/(u*8)))*10)/10,ph:A.ph};sticker('bee'+e.i,q.x,q.y,s*2,g=>critter(g,0,0,s,'bee',e.face,eA),poseKey('bee',eA,e.face,s.toFixed(1)+eA.rot))}
      if(e.busy){ctx.save();ctx.strokeStyle='#e8b23288';ctx.setLineDash([4,5]);ctx.lineDashOffset=-now/30;ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,u*.5,0,7);ctx.stroke();ctx.restore()}}
    else if(e.k==='spider'){const q=toS(e.x,e.y),A=petAnim(e,q,now),s=u*.38,mv=Math.min(1,Math.hypot(A.vx,A.vy)/(u*.8));
      const nw=webs.filter(w=>w.o===e).length;if(nw>(A.nw||0))A.act=t;A.nw=nw;const wv=t-A.act<.6?(t-A.act)/.6:0;
      for(const w of webs)if(w.o===e&&w.g<1){const wq=toS(w.x,w.y);ctx.strokeStyle='rgba(239,227,196,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(wq.x,wq.y);ctx.stroke()}
      petHalo(q.x,q.y,s*2.3);{const pA={t,mv,act:wv,ph:A.ph};sticker('sp'+e.i,q.x,q.y,s*2.1,g=>critter(g,0,0,s,'spider',e.face,pA),poseKey('spider',pA,e.face,s.toFixed(1)))}}
  }
  for(const n of nuts){const q=toS(n.x,n.y);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(n.a);ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.fillStyle='#c4802e';ctx.beginPath();ctx.ellipse(0,2,7,9,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#5e2a0e';ctx.beginPath();ctx.ellipse(0,-5,9,5,0,0,7);ctx.fill();ctx.stroke();ctx.restore()}
}
