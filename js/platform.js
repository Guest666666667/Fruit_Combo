// 夜魇防线 · Platform layer: the only browser-touching code. A WeChat mini-game build swaps this file for wx.* equivalents.
// All game files share one global scope and load in order: data, platform, audio, render, game, ui.
// ---------- platform layer: the only code that touches the browser. A WeChat mini-game build swaps these for wx.* APIs ----------
const PF={
  screen:document.getElementById('gl'),                                     // wx: the first wx.createCanvas() is the on-screen canvas
  canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c},   // wx: wx.createCanvas() (off-screen)
  size(){const r=this.screen.getBoundingClientRect();return{w:r.width,h:r.height,dpr:Math.min(2,devicePixelRatio||1)}}, // wx: wx.getSystemInfoSync()
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},        // wx: wx.getStorageSync
  set(k,v){try{localStorage.setItem(k,v)}catch(e){}},                      // wx: wx.setStorageSync
  touch(down,move,up){const c=this.screen,pt=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};  // wx: wx.onTouchStart/Move/End, touches[0].clientX/Y
    c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch(_){}down(pt(e))});
    c.addEventListener('pointermove',e=>move(pt(e)));c.addEventListener('pointerup',e=>up(pt(e)));c.addEventListener('pointercancel',e=>up(pt(e)))},
  onResize(f){new ResizeObserver(f).observe(this.screen)},                 // wx: wx.onWindowResize
  audio(){const A=window.AudioContext||window.webkitAudioContext;return A?new A():null},   // wx: wx.createWebAudioContext()
  wheel(f){this.screen.addEventListener('wheel',e=>{e.preventDefault();f(e.deltaY)},{passive:false})},   // wx: none needed (touch only)
  onHide(f){document.addEventListener('visibilitychange',()=>{if(document.hidden)f()})},  // wx: wx.onHide
  font:'"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif',          // body text: system sans (wx: system font)
  fontTitle:'"Ma Shan Zheng","ZCOOL QingKe HuangYou","PingFang SC",serif',      // titles, buttons, big numbers (OFL; wx: wx.loadFont('fonts/MaShanZheng.ttf'))
  // safe area: wx.getSystemInfoSync().safeArea / wx.getMenuButtonBoundingClientRect(); the browser frame has none
  safeTop(){return 0},                       // wx: Math.max(safeArea.top, menuButton.bottom) + 6, so the HUD sits below the capsule
  safeBottom(){return 0}                     // wx: screenHeight - safeArea.bottom
};
try{document.fonts&&(document.fonts.load('20px "ZCOOL QingKe HuangYou"'),document.fonts.load('20px "Ma Shan Zheng"'))}catch(e){}
const ui=PF.canvas(2,2),ctx=ui.getContext('2d');
const hex=c=>'#'+c.toString(16).padStart(6,'0');
