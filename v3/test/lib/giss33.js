/* Giß-Moe 3.3 – Startbildschirm + einmaliges Schlüpf-Intro, Einstellungen (Grafik/Mikro/Lautstärke), Ton-Verwaltung
   (kein Doppelstart, Pause im Hintergrund, keine gestapelten Loops), Summlieder, neue kindgerechte Essens-Effekte,
   Moe-Musik (Noten-Raster) und Daumenkino (Bild-für-Bild-Film). Alles offline, eigene Umsetzung. */
(function(){
const X={}; let K=null, THREE=null; const $=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const LS='gissmoe_33';
const DEF={gfx:'auto',mic:true,vol:1,mus:0.8,intro:0,autoLv:null};
function loadCfg(){ let c={}; try{ c=JSON.parse(localStorage.getItem(LS)||'{}')||{}; }catch(e){} c=Object.assign({},DEF,c);
 /* frischer (oder zurückgesetzter) Giß-Moe → Intro einmal zeigen */
 try{ if(!localStorage.getItem('gissmoe_v1')) c.intro=0; }catch(e){} return c; }
const CFG=loadCfg();
function saveCfg(){ try{ localStorage.setItem(LS,JSON.stringify(CFG)); }catch(e){} }
X.cfg=CFG; X.saveCfg=saveCfg;
const APP=/[?&]app=1/.test(location.search)||/GissMoeApp/.test(navigator.userAgent);
/* ---------- Grafikstufe ---------- */
const LV={low:{shells:10,pr:1,fps:30,n:'Niedrig'},mid:{shells:14,pr:1.25,fps:60,n:'Mittel'},high:{shells:20,pr:1.75,fps:60,n:'Hoch'}};
function weakDevice(){ const m=navigator.deviceMemory||4, c=navigator.hardwareConcurrency||4; let gpu='';
 try{ const gl=document.createElement('canvas').getContext('webgl'); const e=gl&&gl.getExtension('WEBGL_debug_renderer_info'); gpu=e?String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)):''; const l=gl&&gl.getExtension('WEBGL_lose_context'); l&&l.loseContext(); }catch(e){}
 X._gpu=gpu; return m<=3||c<=4||/Mali-(4|T|G3|G5[12])|Adreno \(TM\) [3-5]\d\d|PowerVR|SwiftShader|llvmpipe|Software/i.test(gpu); }
let WEAK=null;
X.level=function(){ if(CFG.gfx!=='auto') return CFG.gfx; if(CFG.autoLv) return CFG.autoLv; if(WEAK==null) WEAK=weakDevice(); return WEAK?'low':'high'; };
X.antialias=()=>X.level()!=='low';
X.pixelRatio=()=>Math.min(devicePixelRatio||1,LV[X.level()].pr);
function applyGfx(){ if(!K) return; const L=LV[X.level()]; try{ K.G.setShells&&K.G.setShells(L.shells); K.R.setPixelRatio(X.pixelRatio()); K.R.setSize(innerWidth,innerHeight,false); }catch(e){} document.body.dataset.gfx=X.level(); }
let lastF=0, fpsAcc=0, fpsN=0, fpsT=0;
X.skipFrame=function(now){ const L=LV[X.level()]; if(L.fps<60){ if(now-lastF<1000/L.fps-4) return true; } lastF=now;
 /* Auto: dauerhaft ruckelig → eine Stufe runter (spart Strom und hält den Ton flüssig) */
 if(CFG.gfx==='auto'&&!document.hidden){ if(fpsT){ const d=now-fpsT; if(d<250){ fpsAcc+=d; fpsN++; } } fpsT=now; if(fpsN>=240){ const avg=fpsAcc/fpsN; fpsAcc=0; fpsN=0; const cur=X.level(); if(avg>40&&cur!=='low'){ CFG.autoLv=cur==='high'?'mid':'low'; saveCfg(); applyGfx(); } } }
 return false; };
/* ---------- Ton ---------- */
X.micOn=()=>CFG.mic!==false;
X.musVol=()=>CFG.mus==null?0.8:CFG.mus;
const BUF={}, RAW={}, NAMES=['egg_wobble','egg_crack','egg_hatch','moe_coo','knack','bubble_pop','star_magic','moth_flutter','inflate','deflate','ball_roll','float_whoosh','note_moe','note_drum','page_flip','summlied_froh','summlied_schlaf'];
let loading=false;
function loadBufs(){ if(loading||!K) return; loading=true; NAMES.forEach(n=>fetch(K.base+'v33/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>{ if(b){ RAW[n]=b; decode(); } }).catch(()=>{})); }
function decode(){ const c=K&&K.V.ctx; if(!c) return; Object.keys(RAW).forEach(n=>{ const b=RAW[n]; delete RAW[n]; c.decodeAudioData(b).then(ab=>{ BUF[n]=ab; }).catch(()=>{}); }); }
const lastS={}; const LOOPS=new Map(); let paused=false;
X.sfx=function(n,gain,o){ o=o||{}; const c=K&&K.V.ctx, b=BUF[n]; if(!c||!b||paused||document.hidden||c.state!=='running') return null; const now=performance.now(); if(lastS[n]&&now-lastS[n]<60&&!o.multi) return null; lastS[n]=now;
 try{ const s=c.createBufferSource(); s.buffer=b; if(o.rate) s.playbackRate.value=o.rate; const g=c.createGain(); g.gain.value=gain==null?0.8:gain; s.connect(g).connect(K.V.out); s.start(c.currentTime+(o.at||0)+0.01, o.off||0, o.dur||undefined); s.onended=()=>{ try{ g.disconnect(); }catch(e){} }; return {s,g,dur:(o.dur||b.duration)/(o.rate||1)}; }catch(e){ return null; } };
/* ein Loop pro Name – nie gestapelt; nach Pause/Resume neu angelegt */
X.loop=function(n,gain){ const old=LOOPS.get(n); if(old){ old.gain=gain; return old.h; } const rec={n,gain,src:null}; const h={stop(){ LOOPS.delete(n); try{ rec.src&&rec.src.s.stop(); }catch(e){} rec.src=null; }}; rec.h=h; LOOPS.set(n,rec); startLoop(rec); return h; };
function startLoop(rec){ const c=K&&K.V.ctx, b=BUF[rec.n]; if(!c||!b||paused){ if(!b&&!paused) setTimeout(()=>{ if(LOOPS.get(rec.n)===rec&&!rec.src) startLoop(rec); },400); return; }
 try{ const s=c.createBufferSource(); s.buffer=b; s.loop=true; const g=c.createGain(); g.gain.value=rec.gain; s.connect(g).connect(K.V.out); s.start(c.currentTime+0.02); rec.src={s,g}; }catch(e){} }
X.loops=()=>[...LOOPS.keys()];
/* Pause/Fortsetzen: im Hintergrund ALLES stumm; beim Zurückkommen werden liegengebliebene (geplante) Töne verworfen statt nachgeholt */
X.pause=function(){ if(paused) return; paused=true; const V=K&&K.V; if(!V) return; V.hold=1; try{ window.GissFun&&GissFun.stopAll&&GissFun.stopAll(); }catch(e){} try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(e){}
 LOOPS.forEach(r=>{ try{ r.src&&r.src.s.stop(); }catch(e){} r.src=null; }); hum.stop(true); try{ V.ctx&&V.ctx.state==='running'&&V.ctx.suspend(); }catch(e){} musApply(); };
X.resume=function(){ if(!paused) return; paused=false; const V=K&&K.V; if(!V) return; V.hold=0;
 if(V.ctx&&V.comp){ try{ const o=V.out; V.out=V.ctx.createGain(); V.out.gain.value=0.9*(V.vol==null?1:V.vol); V.out.connect(V.comp); o.disconnect(); }catch(e){} }
 setTimeout(()=>{ if(paused) return; try{ V.ctx&&V.ctx.state!=='running'&&V.ctx.resume(); }catch(e){} LOOPS.forEach(r=>{ if(!r.src) startLoop(r); }); musApply(); },250); };
X.isPaused=()=>paused;
document.addEventListener('visibilitychange',()=>{ if(document.hidden) X.pause(); else X.resume(); });
addEventListener('pagehide',()=>X.pause()); addEventListener('pageshow',()=>{ if(!document.hidden) X.resume(); });
function setVol(v){ CFG.vol=v; saveCfg(); K&&K.V.setVol&&K.V.setVol(v); }
/* ---------- Musik (Winterzauber) – eine einzige Audio-Instanz, verwaltet in gissxmas.js ---------- */
function mus(){ return window.GissXmas&&GissXmas.mus; }
function musApply(){ const m=mus(); if(m) m.apply(); }
function homeMusic(on){ const m=mus(); if(!m) return; if(on&&CFG.homeMus!==false) m.on('home'); else m.off('home'); }
X.homeMusic=homeMusic;
/* ---------- Summlieder (ElevenLabs) ---------- */
const hum={src:null,g:null,stop(fast){ if(!this.src) return; const c=K.V.ctx, s=this.src, g=this.g; this.src=null; try{ if(fast) s.stop(); else { g.gain.setTargetAtTime(0,c.currentTime,0.25); s.stop(c.currentTime+1.2); } }catch(e){} }};
X.humSong=function(isHum,aliveFn){ const c=K.V.ctx; if(!c||c.state!=='running') return null;
 const night=K.st.light==='dark'||new Date().getHours()>=19||new Date().getHours()<7; const n=night?'summlied_schlaf':'summlied_froh'; if(!BUF[n]) return null;
 if(isHum&&Math.random()<0.4) return null; if(!isHum&&Math.random()<0.45) return null;
 hum.stop(true); const intro=!isHum?(window.GissFun&&GissFun.clip(Math.random()<0.5?'Ich summ dir was vor!':'Ich summ dir was vor!')):null; const off=intro?intro.dur+0.2:0;
 const len=isHum?14:30; const s=c.createBufferSource(); s.buffer=BUF[n]; const g=c.createGain(); g.gain.value=0; s.connect(g).connect(K.V.out);
 const t0=c.currentTime+0.03+off; g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(0.75,t0+0.6); g.gain.setValueAtTime(0.75,t0+len-1.6); g.gain.linearRampToValueAtTime(0,t0+len); s.start(t0,0,len+0.1); hum.src=s; hum.g=g;
 s.onended=()=>{ if(hum.src===s) hum.src=null; };
 const iv=setInterval(()=>{ if(hum.src!==s){ clearInterval(iv); return; } if(aliveFn&&!aliveFn()){ clearInterval(iv); hum.stop(); } },250);
 if(!isHum&&Math.random()<0.5) setTimeout(()=>{ if(hum.src===s&&(!aliveFn||aliveFn())) K.bubble('♪ Mm-hm-hm ♪',2); },off*1000+3000);
 return {dur:off+len,mouth:intro?intro.mouth:[]}; };
X._hum=()=>!!hum.src;
/* ---------- CSS ---------- */
const CSS=`html #start{background:linear-gradient(to bottom,rgba(15,9,6,.55),rgba(15,9,6,.82) 55%,rgba(12,7,4,.97));z-index:30}

#start .go{min-width:220px}
#start .hrow{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#start .hb{font:700 16px system-ui;padding:12px 18px;border-radius:999px;border:1px solid rgba(255,230,200,.25);background:rgba(255,240,220,.12);color:#fbeedd;min-width:150px}
#start .ver{font:600 12px system-ui;opacity:.55;margin-top:4px}
#start .home-back{position:absolute;bottom:14px;left:14px;color:#fbeedd;text-decoration:none;font:600 15px system-ui;opacity:.75}
#set33{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(10,6,4,.6)}
#set33.show{display:flex}
#set33 .c{background:#fff7ec;color:#3a2212;border-radius:22px;padding:18px 20px;width:min(92vw,420px);max-height:88vh;overflow:auto;font:15px system-ui;box-shadow:0 12px 40px rgba(0,0,0,.4)}
#set33 h2{margin:0 0 10px;font:700 24px "Kalam",system-ui}
#set33 .r{margin:12px 0}#set33 .r b{display:block;margin-bottom:6px}
#set33 .seg{display:flex;gap:6px;flex-wrap:wrap}#set33 .seg button{flex:1;padding:10px 6px;border-radius:12px;border:2px solid #e0c3a0;background:#fff;font:700 14px system-ui;color:#3a2212;min-width:70px}
#set33 .seg button.on{background:#f2c27c;border-color:#c98a4b}
#set33 input[type=range]{width:100%;height:32px}
#set33 small{opacity:.7;display:block;margin-top:4px}
#set33 .ok{margin-top:10px;width:100%;padding:12px;border-radius:999px;border:0;background:linear-gradient(180deg,#f2c27c,#c98a4b);font:700 17px system-ui;color:#3a2212}
#intro33{position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at 50% 60%,#4a3322 0%,#20140d 70%,#120b07 100%);touch-action:none}
#intro33 canvas{position:absolute;inset:0;width:100%;height:100%}
#intro33 .skip{position:absolute;right:14px;bottom:18px;padding:10px 16px;border-radius:999px;border:1px solid rgba(255,230,200,.3);background:rgba(0,0,0,.35);color:#fbeedd;font:600 15px system-ui}
#intro33 .snd{position:absolute;left:50%;top:18px;transform:translateX(-50%);padding:8px 14px;border-radius:999px;background:rgba(255,240,220,.15);color:#fbeedd;font:600 14px system-ui;display:none}
.xerbse{position:fixed;z-index:30;width:9px;height:9px;margin:-4px 0 0 -4px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#e8dcc8 60%,#b8a48a);box-shadow:0 1px 2px rgba(0,0,0,.4);pointer-events:none}
.o33{position:fixed;inset:0;z-index:35;display:none;flex-direction:column;background:#fff7ec;color:#3a2212;font:15px system-ui;touch-action:manipulation}
.o33.show{display:flex}
.o33 .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(180deg,#f2c27c,#d89a5a);box-shadow:0 2px 8px rgba(0,0,0,.2)}
.o33 .hd b{font:700 22px "Kalam",system-ui;flex:1}
.o33 button{font:700 15px system-ui;border-radius:14px;border:2px solid #e0c3a0;background:#fff;color:#3a2212;padding:8px 10px;min-height:44px}
.o33 button.on{background:#ffe0a8;border-color:#c98a4b;box-shadow:inset 0 0 0 2px #c98a4b}
.o33 .x{border-radius:50%;width:44px;padding:0;font-size:20px}
.o33 .bar{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px;align-items:center}
#mm33 .gridw{flex:1;overflow:auto;padding:6px 10px;-webkit-overflow-scrolling:touch}
#mm33 .grid{display:grid;gap:3px;width:max-content}
#mm33 .cell{width:40px;height:40px;border-radius:9px;background:#f3e3cc;display:flex;align-items:center;justify-content:center;font-size:22px;user-select:none}
#mm33 .cell.b4{background:#ead2b2}
#mm33 .cell.ph{outline:3px solid #ff9f2e}
#mm33 .cell.lab{background:none;font:700 12px system-ui;width:30px;opacity:.6}
#mm33 .moe{position:absolute;right:10px;bottom:10px;width:90px;pointer-events:none;transition:transform .08s}
#fb33 .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:6px;min-height:0;position:relative}
#fb33 canvas.draw{background:#fff;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.18);touch-action:none;max-width:100%;max-height:100%}
#fb33 .cols button{width:40px;height:40px;border-radius:50%;padding:0;border:3px solid #fff;box-shadow:0 0 0 2px #e0c3a0}
#fb33 .cols button.on{box-shadow:0 0 0 3px #3a2212}
#fb33 .strip{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;min-height:66px;align-items:center}
#fb33 .strip canvas{width:72px;height:54px;border-radius:8px;border:3px solid #e0c3a0;background:#fff;flex:none}
#fb33 .strip canvas.on{border-color:#ff9f2e}
#fb33 .cnt{font:700 14px system-ui;opacity:.7}
`;
/* ---------- Einstellungen ---------- */
let setEl=null;
function buildSettings(){ setEl=document.createElement('div'); setEl.id='set33';
 setEl.innerHTML='<div class="c"><h2>⚙️ Einstellungen</h2>'+
 '<div class="r"><b>🎨 Grafik</b><div class="seg" id="s33g"><button data-v="auto">Automatisch</button><button data-v="low">Niedrig</button><button data-v="mid">Mittel</button><button data-v="high">Hoch</button></div><small id="s33gi"></small></div>'+
 '<div class="r"><b>🎤 Mikrofon</b><div class="seg" id="s33m"><button data-v="1">An</button><button data-v="0">Aus</button></div><small>Aus = Giß-Moe hört nie zu, du kannst trotzdem schreiben.</small></div>'+
 '<div class="r"><b>🔊 Lautstärke Giß-Moe</b><input type="range" id="s33v" min="0" max="100" step="5"></div>'+
 '<div class="r"><b>🎵 Lautstärke Musik</b><input type="range" id="s33mu" min="0" max="100" step="5"></div>'+
 '<div class="r"><b>❄️ Winterzauber-Lied im Startbildschirm</b><div class="seg" id="s33h"><button data-v="1">An</button><button data-v="0">Aus</button></div></div>'+
 '<div class="r"><b>🐣 Intro</b><div class="seg"><button id="s33i">Schlüpf-Intro nochmal ansehen</button></div></div>'+
 '<button class="ok" id="s33ok">Fertig</button></div>';
 document.body.appendChild(setEl); ['pointerdown','pointerup','click'].forEach(ev=>setEl.addEventListener(ev,e=>e.stopPropagation()));
 const seg=(id,get,set)=>{ const w=$(id); const upd=()=>w.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===String(get()))); w.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ set(b.dataset.v); upd(); })); upd(); return upd; };
 const gi=()=>{ $('s33gi').textContent=CFG.gfx==='auto'?('Jetzt: '+LV[X.level()].n+(X.level()==='low'?' (Stromsparen: weniger Fell, 30 Bilder/s)':'')):(CFG.gfx==='low'?'Stromsparen: weniger Fell-Schichten, 30 Bilder pro Sekunde – für schwache Geräte.':''); };
 seg('s33g',()=>CFG.gfx,v=>{ CFG.gfx=v; if(v!=='auto') CFG.autoLv=null; saveCfg(); applyGfx(); gi(); }); gi();
 seg('s33m',()=>CFG.mic===false?'0':'1',v=>{ CFG.mic=v==='1'; saveCfg(); });
 seg('s33h',()=>CFG.homeMus===false?'0':'1',v=>{ CFG.homeMus=v==='1'; saveCfg(); homeMusic(isHome()); });
 const sv=$('s33v'), sm=$('s33mu'); sv.value=Math.round((CFG.vol==null?1:CFG.vol)*100); sm.value=Math.round(X.musVol()*100);
 sv.addEventListener('input',()=>{ setVol(sv.value/100); }); sv.addEventListener('change',()=>{ K.V.unlock(); K.V.chime&&K.V.chime(); });
 sm.addEventListener('input',()=>{ CFG.mus=sm.value/100; saveCfg(); musApply(); });
 $('s33ok').addEventListener('click',()=>setEl.classList.remove('show'));
 $('s33i').addEventListener('click',()=>{ setEl.classList.remove('show'); runIntro(true); }); }
X.openSettings=()=>{ if(!setEl) buildSettings(); setEl.classList.add('show'); };
/* ---------- Startbildschirm ---------- */
function isHome(){ const s=$('start'); return s&&s.style.display!=='none'; }
X.isHome=isHome;
X.showHome=function(){ const s=$('start'); if(!s) return; document.querySelectorAll('.panel.show').forEach(p=>p.classList.remove('show')); s.style.display='flex'; $('go').textContent=K.st.mode==='sleep'?'▶ Spielen':'▶ Weiterspielen'; homeMusic(true); };
function initHome(){ const s=$('start'); if(!s) return;
 s.addEventListener('pointerdown',e=>{ const t=e.target.closest('#go'); if(t){ K.V.unlock(); homeMusic(false); if(K.st.mode!=='sleep'){ e.stopImmediatePropagation(); e.preventDefault(); s.style.display='none'; return; } welcome(); } },true);
 const B=(id,fn)=>{ const b=$(id); if(b) b.addEventListener('pointerup',e=>{ e.preventDefault(); e.stopPropagation(); K.V.unlock(); fn(); }); if(b) b.addEventListener('pointerdown',e=>e.stopPropagation()); };
 B('h33Set',X.openSettings); B('h33Mm',()=>X.openMusic()); B('h33Fb',()=>X.openFilm());
 const back=document.querySelector('#top a.chip'); if(back){ back.addEventListener('click',e=>{ e.preventDefault(); X.showHome(); }); back.setAttribute('aria-label','Startbildschirm'); back.setAttribute('href','#'); }
 if(!APP){ const a=document.createElement('a'); a.className='home-back'; a.href='../start.html'; a.textContent='⟵ Zurück'; s.appendChild(a); }
 /* Musik startet erst nach der ersten Berührung, falls der Browser Autoplay blockt */
 const kick=()=>{ if(isHome()) homeMusic(true); }; document.addEventListener('pointerdown',kick,{once:true,capture:true}); }
let introThis=false;
function welcome(){ setTimeout(()=>{ if(!K||K.st.mode==='sleep'||K.st.busy||K.st.game||K.st.mouth.length) return; const t=K.begin(); K.rest(); K.A.pup=1.3; K.A.earUp=0.6; K.A.hop=0.4;
 const line=introThis?'Huch! Die Welt ist ja riesig!':(Math.random()<0.5?'Da bist du ja wieder! Komm, wir spielen!':null); introThis=false; if(!line){ K.rest(); return; }
 clipW(line,200).then(()=>{ if(K.alive(t)) K.rest(); }); },2600); }
/* ---------- Schlüpf-Intro (nur beim allerersten Start, ~15 s) ---------- */
let introOn=false;
X.introDone=()=>!!CFG.intro;
async function runIntro(again){ if(introOn) return; introOn=true; const k=K, A=k.A, G=k.G;
 const ov=document.createElement('div'); ov.id='intro33'; ov.innerHTML='<canvas></canvas><button class="snd">🔊 Tippen für Ton</button><button class="skip">Überspringen ⏭</button>'; document.body.appendChild(ov);
 const cv=ov.querySelector('canvas'), x=cv.getContext('2d'); let skip=false; const snd=ov.querySelector('.snd');
 ov.addEventListener('pointerdown',e=>{ e.stopPropagation(); k.V.unlock(); decode(); setTimeout(()=>{ if(k.V.ok()) snd.style.display='none'; },300); });
 ov.querySelector('.skip').addEventListener('pointerup',e=>{ e.stopPropagation(); skip=true; });
 homeMusic(false); setTimeout(()=>{ if(!k.V.ok()&&!skip) snd.style.display='block'; },600);
 /* Moe-Bild mit großen Kulleraugen (ohne Kleidung) */
 const keep=Object.assign({},A); Object.assign(A,{lid:-0.06,low:0,pup:1.7,earUp:0.7,blush:0.5,hx:0,hy:0,hz:0,sq:0,hop:0,lift:0,jaw:0.15}); Object.assign(G.C,A); G.update(0.016,performance.now()/1000);
 let moe=null; try{ moe=window.GissWear&&GissWear.snap(); }catch(e){} Object.assign(A,keep); Object.assign(G.C,keep);
 const d=Math.min(2,devicePixelRatio||1); const rs=()=>{ cv.width=Math.round(innerWidth*d); cv.height=Math.round(innerHeight*d); }; rs(); addEventListener('resize',rs);
 const T0=performance.now(); const ev=new Set(); const at=(s,fn)=>{ if(!ev.has(s)&&el>=s){ ev.add(s); fn(); } }; let el=0;
 const cracks=[]; const rnd=(a,b)=>a+Math.random()*(b-a); const sparks=[];
 const shell=[]; let said=null;
 await new Promise(done=>{ const fr=()=>{ el=(performance.now()-T0)/1000; if(skip||el>15.6){ done(); return; }
  const W=cv.width/d, H=cv.height/d; x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,W,H);
  const cx=W/2, cy=H*0.56, s=Math.min(W,H)*0.0042; const ew=60*s, eh=78*s;
  /* Nest / Decke */
  x.fillStyle='rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(cx,cy+eh*0.95,ew*1.6,eh*0.28,0,0,7); x.fill();
  x.fillStyle='#8a5a36'; x.beginPath(); x.ellipse(cx,cy+eh*0.82,ew*1.45,eh*0.32,0,0,7); x.fill(); x.strokeStyle='#b07a4a'; x.lineWidth=3*s; for(let i=0;i<14;i++){ x.beginPath(); const a=i/14*Math.PI; x.ellipse(cx,cy+eh*0.82,ew*1.45-i*2*s,eh*0.3-i*s,0,a,a+1.2); x.stroke(); }
  /* Licht-Schimmer */
  const gl=x.createRadialGradient(cx,cy,0,cx,cy,eh*2.4); gl.addColorStop(0,'rgba(255,220,150,'+(0.12+0.1*Math.min(1,el/8))+')'); gl.addColorStop(1,'rgba(255,200,120,0)'); x.fillStyle=gl; x.fillRect(0,0,W,H);
  let wob=0; if(el<7.2){ const ph=el<2?0.3:el<4.5?0.7:1; wob=Math.sin(el*(el<4.5?7:11))*0.09*ph*(Math.sin(el*1.7)>-0.3?1:0.2); }
  const open=el>=7.4; const rise=open?Math.min(1,(el-7.6)/1.4):0;
  /* Moe steigt aus dem Ei */
  if(open&&moe){ const mh=eh*2.1*(0.6+0.4*rise), mw=mh*moe.width/moe.height; const sq=1+Math.sin(Math.min(1,rise)*Math.PI)*0.12; const bob=el>9?Math.sin(el*3)*3*s:0;
   x.save(); x.translate(cx,cy+eh*0.55-rise*eh*0.95+bob); x.scale(1/sq,sq); x.drawImage(moe,-mw/2,-mh*0.92,mw,mh); x.restore(); }
  /* Ei (unten immer, oben bis zum Aufplatzen) */
  x.save(); x.translate(cx,cy+eh*0.75); x.rotate(wob); x.translate(0,-eh*0.75);
  const eggPath=()=>{ x.beginPath(); x.moveTo(0,-eh); x.bezierCurveTo(ew*0.95,-eh,ew*1.05,eh*0.35,ew*0.98,eh*0.42); x.bezierCurveTo(ew*0.9,eh*0.95,-ew*0.9,eh*0.95,-ew*0.98,eh*0.42); x.bezierCurveTo(-ew*1.05,eh*0.35,-ew*0.95,-eh,0,-eh); x.closePath(); };
  const eggFill=()=>{ const g=x.createRadialGradient(-ew*0.35,-eh*0.4,ew*0.1,0,0,eh*1.2); g.addColorStop(0,'#fffaf0'); g.addColorStop(0.6,'#f3e2c6'); g.addColorStop(1,'#cfae84'); x.fillStyle=g; x.fill(); x.fillStyle='rgba(176,122,74,.55)'; [[-.4,-.4,.13],[.35,-.15,.1],[-.1,.25,.12],[.45,.4,.08],[-.55,.3,.07],[.1,-.7,.07]].forEach(([a,b,r])=>{ x.beginPath(); x.ellipse(a*ew,b*eh,r*ew*1.2,r*ew,0.4,0,7); x.fill(); }); };
  const zig=(y0)=>{ x.moveTo(-ew*1.2,y0); for(let i=0;i<=8;i++){ x.lineTo(-ew+i*ew/4,y0+(i%2?-10:10)*s); } x.lineTo(ew*1.2,y0); };
  if(!open){ x.save(); eggPath(); eggFill(); x.restore();
   /* Risse */
   const cn=el<4?0:Math.min(6,((el-4)/0.55)|0); while(cracks.length<cn){ const a=rnd(-0.6,0.6), y=rnd(-0.1,0.2)*eh; const pts=[[a*ew,y]]; for(let i=0;i<4;i++){ const p=pts[pts.length-1]; pts.push([p[0]+rnd(-9,9)*s,p[1]+(i%2?-1:1)*rnd(4,9)*s]); } cracks.push(pts); }
   x.save(); eggPath(); x.clip(); x.strokeStyle='#5a3a20'; x.lineWidth=2.2*s; x.lineJoin='round'; cracks.forEach(p=>{ x.beginPath(); p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); }); if(el>6.6){ x.beginPath(); zig(-eh*0.05); x.stroke(); } x.restore();
  } else {
   /* untere Schale vor Moe */
   x.save(); x.beginPath(); zig(-eh*0.05); x.lineTo(ew*1.2,eh*1.2); x.lineTo(-ew*1.2,eh*1.2); x.closePath(); x.clip(); eggPath(); eggFill(); x.restore();
  }
  x.restore();
  /* abfliegende obere Schale */
  if(open){ if(!shell.length){ shell.push({x:cx,y:cy-eh*0.45,vx:(Math.random()<0.5?-1:1)*rnd(260,340)*s,vy:-rnd(520,600)*s,r:0,vr:rnd(4,8)*(Math.random()<0.5?-1:1)}); for(let i=0;i<40;i++) sparks.push({x:cx,y:cy-eh*0.3,vx:rnd(-1,1)*300*s/4,vy:rnd(-1.2,0.2)*300*s/4,l:rnd(0.8,1.8),c:['#ffe9a8','#fff','#ffc6e0','#bfe6ff'][i%4]}); }
   const dt=1/60; shell.forEach(p=>{ p.vy+=700*s*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=p.vr*dt; if(p.y<H+100){ x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.beginPath(); x.ellipse(0,0,ew*0.7,eh*0.42,0,Math.PI,0); x.closePath(); x.fillStyle='#f3e2c6'; x.fill(); x.strokeStyle='#cfae84'; x.lineWidth=2; x.stroke(); x.restore(); } });
   sparks.forEach(p=>{ if(p.l<=0) return; p.l-=dt; p.vy+=120*s/4*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; x.globalAlpha=Math.max(0,Math.min(1,p.l)); x.fillStyle=p.c; x.beginPath(); x.arc(p.x,p.y,3*s,0,7); x.fill(); x.globalAlpha=1; }); }
  /* Herzchen + Name */
  if(el>9.2){ const a=Math.min(1,(el-9.2)/0.8); x.globalAlpha=a; x.font='700 '+Math.round(Math.min(W*0.15,76))+'px Kalam, serif'; x.textAlign='center'; x.fillStyle='#ffe9c9'; x.fillText('Giß-Moe',cx,H*0.13+Math.min(W*0.15,76)*0.5); x.globalAlpha=1;
   if(said){ const fs=Math.round(Math.min(W*0.048,22)); x.font='600 '+fs+'px system-ui'; x.fillStyle='rgba(255,240,220,.92)'; const parts=said.split('! ').map((q,i,a)=>i<a.length-1?q+'!':q); let ln=['',''], li=0; parts.forEach(q=>{ if(x.measureText(ln[li]+' '+q).width>W*0.9&&ln[li]) li=1; ln[li]=(ln[li]?ln[li]+' ':'')+q; }); ln.forEach((q,i)=>q&&x.fillText(q,cx,H*0.13+Math.min(W*0.15,76)*0.5+fs*1.6*(i+1))); } }
  if(el>14.6){ x.fillStyle='rgba(18,11,7,'+Math.min(1,(el-14.6))+')'; x.fillRect(0,0,W,H); }
  /* Ton-Ereignisse */
  at(0.6,()=>X.sfx('egg_wobble',0.8)); at(2.6,()=>X.sfx('egg_wobble',0.9,{rate:1.08})); at(4.1,()=>X.sfx('egg_crack',0.9)); at(5.3,()=>X.sfx('egg_crack',0.9,{rate:1.1})); at(6.6,()=>X.sfx('egg_crack',1,{rate:0.92}));
  at(7.4,()=>X.sfx('egg_hatch',0.9)); at(8.9,()=>X.sfx('moe_coo',0.9));
  at(10.4,()=>{ const c=window.GissFun&&GissFun.clip('Hallo! Ich bin Giß-Moe! Ich bin gerade geschlüpft!'); said='Hallo! Ich bin Giß-Moe! Ich bin gerade geschlüpft!'; if(!c) k.V.say&&k.V.say(said,{pitch:1.15}); });
  requestAnimationFrame(fr); }; requestAnimationFrame(fr); });
 removeEventListener('resize',rs); ov.remove(); introOn=false; introThis=true; if(!CFG.intro){ CFG.intro=Date.now(); saveCfg(); } if(isHome()) homeMusic(true); }
X.runIntro=runIntro;
/* ---------- Neue kindgerechte Essens-Effekte ---------- */
const NEWFOOD=[{id:'sternbonbon',e:'⭐',n:'Sternenstaub-Bonbon',h:'funkel, funkel'},{id:'mondmuffin',e:'🧁',n:'Mondschein-Muffin',h:'flatterig'},{id:'riesenlimo',e:'🧃',n:'Riesen-Limo',h:'kugelrund'},
 {id:'zuckerwatte',e:'☁️',n:'Zuckerwatte',h:'schwebt'},{id:'blaubeere',e:'🫐',n:'Blaubeeren',h:'ganz blau'},{id:'kaugummi',e:'🍬',n:'Kaugummi',h:'Riesenblase'}];
(function reg(){ const GF=window.GissFun; if(!GF||!GF.FOOD) return; NEWFOOD.forEach(f=>{ if(!GF.FOOD.some(x=>x.id===f.id)) GF.FOOD.push(f); }); })();
async function clipW(text,extra){ const GF=window.GissFun; const c=GF&&GF.clip(text); if(c){ K.bubble(text,c.dur); K.mouthPlay(c); await wait(c.dur*1000+(extra==null?250:extra)); } else await wait(K.say(text)*1000+(extra==null?250:extra)); }
const XE={};
XE.sternbonbon=async(t,H)=>{ const A=K.A, al=()=>K.alive(t); X.sfx('star_magic',0.8); H.FX.glow=[0.55,0.45,0.12]; H.FX.tint=[1.18,1.1,0.85]; A.glow=1; A.pup=1.4; A.earUp=0.8; A.blush=0.6;
 const iv=setInterval(()=>{ H.pf(['⭐','✨','🌟'][(Math.random()*3)|0],()=>H.scr([0,0.6,0.1],K.G.root),{n:1,sx:360,sy:200,dy:-60,s0:.4,s1:1.2,fs:22+Math.random()*14,d:1.4}); },140);
 try{ await wait(600); if(!al()) return false; await clipW('Oooh! Ich glitzere wie ein Stern!'); if(!al()) return false; A.hop=0.7; K.st.spinV=8; await clipW('Ich bin ein Sternen-Moe! Funkel, funkel!',600); A.hop=0; } finally { clearInterval(iv); }
 if(!al()) return false; X.sfx('star_magic',0.4,{rate:1.3}); await wait(500); return true; };
let moth=null;
function mothParts(){ if(moth) return moth; const T=THREE; const c=document.createElement('canvas'); c.width=128; c.height=96; const x=c.getContext('2d');
 const g=x.createRadialGradient(40,48,4,64,48,64); g.addColorStop(0,'#f7ecd8'); g.addColorStop(1,'#c9b08e'); x.fillStyle=g; x.beginPath(); x.ellipse(64,48,62,44,0,0,7); x.fill();
 x.fillStyle='rgba(150,110,80,.6)'; x.beginPath(); x.arc(78,40,12,0,7); x.fill(); x.fillStyle='rgba(255,250,240,.9)'; x.beginPath(); x.arc(78,40,6,0,7); x.fill(); x.fillStyle='rgba(150,110,80,.35)'; x.beginPath(); x.arc(40,62,8,0,7); x.fill();
 const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace; const m=new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:0.95});
 const wings=[-1,1].map(s=>{ const p=new T.Group(); const w=new T.Mesh(new T.PlaneGeometry(0.42,0.32),m); w.position.set(s*0.2,0.04,0); if(s<0) w.scale.x=-1; p.add(w); p.position.set(s*0.08,0.62,-0.2); return p; });
 const am=new T.MeshStandardMaterial({color:0x5a3a24,roughness:0.8}), bm=new T.MeshStandardMaterial({color:0xf7ecd8,roughness:0.9});
 const ants=[-1,1].map(s=>{ const g=new T.Group(); const st=new T.Mesh(new T.CylinderGeometry(0.006,0.006,0.17,6),am); st.position.y=0.085; g.add(st); const b=new T.Mesh(new T.SphereGeometry(0.022,10,8),bm); b.position.y=0.175; g.add(b); g.position.set(s*0.075,0.9,0.1); g.rotation.z=-s*0.45; g.rotation.x=-0.25; return g; });
 moth={wings,ants,on:false}; return moth; }
XE.mondmuffin=async(t,H)=>{ const A=K.A, al=()=>K.alive(t); const m=mothParts(); X.sfx('star_magic',0.5,{rate:0.8}); H.pf('✨',()=>H.scr([0,0.6,0],K.G.root),{n:10,gap:40,sx:260,dy:-60}); await wait(500);
 m.wings.forEach(w=>K.G.root.add(w)); m.ants.forEach(a=>K.G.head.add(a)); m.on=true; A.lift=0.18; A.earUp=0.6; A.pup=1.3; let fl=X.loop('moth_flutter',0.35);
 try{ await wait(700); if(!al()) return false; await clipW('Ich bin ein Motten-Moe! Flatter, flatter!'); if(!al()) return false;
  A.lookX=-0.6; A.lookY=0.6; A.hy=-0.3; A.hx=-0.15; H.pf('💡',()=>H.scr([-0.6,1.25,0],K.G.root),{n:1,dy:-10,sx:0,s0:1,s1:1.3,fs:40,d:2.4}); await wait(500); await clipW('Wo ist das Licht? Da will ich hin! Hihi!',500); }
 finally { fl.stop(); m.on=false; m.wings.forEach(w=>w.parent&&w.parent.remove(w)); m.ants.forEach(a=>a.parent&&a.parent.remove(a)); A.lift=0; }
 if(!al()) return false; H.pf('✨',()=>H.scr([0,0.6,-0.1],K.G.root),{n:8,gap:40,sx:260,dy:-40}); await wait(500); return true; };
let roundK=0, roundT=0;
XE.riesenlimo=async(t,H)=>{ const A=K.A, al=()=>K.alive(t); X.sfx('inflate',0.8); roundT=1; A.blush=0.6; A.pup=1.3; A.lid=0.1; H.pf('🫧',H.beakP,{n:6,gap:120,dy:-120,sx:80,fs:22});
 try{ await wait(900); if(!al()) return false; await clipW('Blubb! Ich bin kugelrund!'); if(!al()) return false;
  for(let i=0;i<6;i++){ K.st.spinV=(i%2?-1:1)*3.2; A.hz=(i%2?-1:1)*0.18; await wait(320); if(!al()) return false; } A.hz=0;
  await clipW('Puh! Zu viel Limo! Ich roll gleich weg!',200); if(!al()) return false; }
 finally { if(!al()) roundT=0; }
 X.sfx('deflate',0.8); H.pf('🫧',()=>H.scr([0,0.4,0.3],K.G.root),{n:8,gap:90,dy:-160,sx:160,fs:20}); roundT=0; A.trem=0.5; await wait(1100); A.trem=0; return true; };
XE.zuckerwatte=async(t,H)=>{ const A=K.A, al=()=>K.alive(t); H.FX.tint=[1.12,0.92,1.06]; X.sfx('float_whoosh',0.8); A.lift=0.42; A.lid=0.3; A.low=0.5; A.blush=0.7;
 H.pf('☁️',()=>H.scr([0,0.05,0],K.G.root),{n:6,gap:200,dy:30,sx:220,s0:.6,s1:1.3,fs:34,d:2.4}); await wait(900); if(!al()){ A.lift=0; return false; }
 await clipW('Huiii! Ich schwebe wie eine Wolke!',400); for(let i=0;i<5;i++){ A.hz=Math.sin(i)*0.15; A.hy=Math.cos(i)*0.15; await wait(380); if(!al()){ A.lift=0; return false; } }
 A.lift=0; A.hz=0; A.hy=0; await wait(800); if(!al()) return false; X.sfx('note_drum',0.4,{rate:1.4}); return true; };
XE.blaubeere=async(t,H)=>{ const A=K.A, al=()=>K.alive(t); X.sfx('star_magic',0.45,{rate:0.7}); await wait(300); H.FX.tint=[0.62,0.78,1.38]; A.pup=1.35; A.earUp=0.7; await wait(800); if(!al()) return false;
 A.lookX=0.3; A.lookY=-0.4; await wait(500); A.lookX=0; A.lookY=0; await clipW('Ich bin ein Blaubeer-Moe! Ganz blau!',300); if(!al()) return false; K.mouthPlay(K.V.giggle(3)); A.hop=0.6; await wait(1500); A.hop=0; H.FX.tint=null; await wait(900); return true; };
XE.kaugummi=async(t,H)=>{ const A=K.A, al=()=>K.alive(t); const T=THREE; const b=new T.Mesh(new T.SphereGeometry(1,24,18),new T.MeshStandardMaterial({color:0xff8fc8,roughness:0.35,transparent:true,opacity:0.82}));
 const L=K.G.LM.beak; b.position.set(L[0],L[1]-0.01,L[2]+0.03); b.scale.setScalar(0.01); K.G.head.add(b); A.jaw=0.2; A.pup=1.3;
 try{ for(let i=0;i<20;i++){ b.scale.setScalar(0.01+i*0.006); b.position.z=L[2]+0.03+i*0.005; await wait(60); if(!al()) return false; }
  await clipW('Guck mal, eine Riesenblase!',100); if(!al()) return false; for(let i=0;i<10;i++){ b.scale.setScalar(0.13+i*0.008); b.position.z=L[2]+0.13+i*0.006; await wait(60); }
  X.sfx('bubble_pop',0.9); H.FX.tint=[1.15,0.9,1.02]; H.pf('💗',H.beakP,{n:8,gap:30,sx:260,sy:120,dy:-40,s0:.3,s1:.9,fs:16,d:0.9}); }
 finally { b.parent&&b.parent.remove(b); b.geometry.dispose(); b.material.dispose(); }
 A.trem=0.6; A.lid=0.5; await wait(400); A.trem=0; A.lid=0.1; await clipW('Plopp! Hihi, alles klebt!',300); H.FX.tint=null; await wait(500); return true; };
/* ---------- Tick ---------- */
X.tick=function(dt,t){ if(!K) return; if(K.V.ctx&&Object.keys(RAW).length) decode(); if(!loading) loadBufs();
 roundK+=((roundT?1:0)-roundK)*Math.min(1,dt*4); const g=K.G.group; if(roundK>0.002||g.scale.x!==1){ const k=roundK; g.scale.set(1+0.38*k,1+0.12*k,1+0.38*k); if(k<0.002) g.scale.set(1,1,1); }
 if(moth&&moth.on){ const f=Math.sin(t*22)*0.55; moth.wings[0].rotation.y=0.5+f; moth.wings[1].rotation.y=-0.5-f; moth.ants.forEach((a,i)=>a.rotation.x=-0.25+Math.sin(t*5+i)*0.12); } };
/* ---------- Moe-Musik (Noten-Raster) ---------- */
const ROWS=[1046.5,987.8,880,784,698.5,659.3,587.3,523.3], RN=['C','H','A','G','F','E','D','C'], COLS=16;
const INST=[{id:'moe',e:'🐾',n:'Moe'},{id:'bell',e:'🔔',n:'Glöckchen'},{id:'drum',e:'🥁',n:'Trommel'},{id:'piano',e:'🎹',n:'Klavier'},{id:'clap',e:'👏',n:'Klatschen'}];
const DEMO={bpm:120,g:[[0,7,'moe'],[1,6,'moe'],[2,5,'moe'],[3,4,'moe'],[4,3,'moe'],[6,3,'moe'],[8,2,'bell'],[9,2,'bell'],[10,2,'bell'],[11,2,'bell'],[12,3,'moe'],[0,7,'drum'],[4,7,'drum'],[8,7,'drum'],[12,7,'drum'],[2,0,'clap'],[6,0,'clap'],[10,0,'clap'],[14,0,'clap']]};
let mm=null;
function note(inst,row,when,vel){ const c=K.V.ctx; if(!c||c.state!=='running') return; const f=ROWS[row], out=K.V.out; vel=vel||1;
 if(inst==='moe'||inst==='drum'){ const b=BUF[inst==='moe'?'note_moe':'note_drum']; if(!b) return; const s=c.createBufferSource(); s.buffer=b; s.playbackRate.value=inst==='moe'?f/1108.7:0.75+(7-row)*0.07; const g=c.createGain(); g.gain.value=(inst==='moe'?0.7:0.9)*vel; s.connect(g).connect(out); s.start(when,0,inst==='moe'?0.5:0.4); return; }
 if(inst==='clap'){ K.V.noise&&K.V.noise(when,0.09,'bandpass',1400+row*120,0.5*vel,1.2); K.V.noise&&K.V.noise(when+0.012,0.07,'bandpass',1800,0.35*vel,1.5); return; }
 const o=c.createOscillator(), g=c.createGain(); o.frequency.value=f; if(inst==='bell'){ o.type='sine'; const o2=c.createOscillator(); o2.type='sine'; o2.frequency.value=f*2.76; const g2=c.createGain(); g2.gain.setValueAtTime(0.12*vel,when); g2.gain.exponentialRampToValueAtTime(0.0001,when+0.6); o2.connect(g2).connect(out); o2.start(when); o2.stop(when+0.65);
  g.gain.setValueAtTime(0.0001,when); g.gain.exponentialRampToValueAtTime(0.32*vel,when+0.005); g.gain.exponentialRampToValueAtTime(0.0001,when+1.1); o.connect(g).connect(out); o.start(when); o.stop(when+1.15); return; }
 o.type='triangle'; const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2400; g.gain.setValueAtTime(0.0001,when); g.gain.exponentialRampToValueAtTime(0.35*vel,when+0.01); g.gain.exponentialRampToValueAtTime(0.0001,when+0.7); o.connect(lp).connect(g).connect(out); o.start(when); o.stop(when+0.75); }
function mmSongs(){ try{ return JSON.parse(localStorage.getItem('gissmoe_33_songs')||'[]')||[]; }catch(e){ return []; } }
function buildMM(){ const o=document.createElement('div'); o.id='mm33'; o.className='o33';
 o.innerHTML='<div class="hd"><b>🎹 Moe-Musik</b><button class="x" aria-label="Schließen">✕</button></div>'+
 '<div class="bar inst">'+INST.map((i,n)=>'<button data-i="'+i.id+'"'+(n?'':' class="on"')+'>'+i.e+' '+i.n+'</button>').join('')+'</div>'+
 '<div class="gridw"><div class="grid"></div></div>'+
 '<div class="bar"><button class="play">▶ Abspielen</button><button class="tempo">🐢 Langsam</button><button class="demo">🎼 Beispiel</button><button class="clr">🗑️ Leeren</button></div>'+
 '<div class="bar slots"><span class="cnt">💾 Speichern:</span><button data-s="0">①</button><button data-s="1">②</button><button data-s="2">③</button><span class="cnt">📂 Laden:</span><button data-l="0">①</button><button data-l="1">②</button><button data-l="2">③</button></div><img class="moe" alt="">';
 document.body.appendChild(o); ['pointerdown','pointerup','click'].forEach(ev=>o.addEventListener(ev,e=>e.stopPropagation()));
 const grid=o.querySelector('.grid'); grid.style.gridTemplateColumns='30px repeat('+COLS+',40px)';
 const cells=[]; for(let r=0;r<8;r++){ const l=document.createElement('div'); l.className='cell lab'; l.textContent=RN[r]+(r===0?'²':''); grid.appendChild(l); cells[r]=[]; for(let c=0;c<COLS;c++){ const d=document.createElement('div'); d.className='cell'+((c>>2)%2?' b4':''); d.dataset.r=r; d.dataset.c=c; grid.appendChild(d); cells[r][c]=d; } }
 mm={o,cells,g:new Map(),inst:'moe',bpm:110,play:false,step:0,next:0,timer:0,moe:o.querySelector('.moe')};
 const key=(c,r)=>c+':'+r; const setCell=(c,r,i)=>{ const k=key(c,r); if(i) mm.g.set(k,i); else mm.g.delete(k); cells[r][c].textContent=i?INST.find(x=>x.id===i).e:''; };
 mm.set=setCell; mm.key=key;
 grid.addEventListener('pointerdown',e=>{ const d=e.target.closest('.cell'); if(!d||d.classList.contains('lab')) return; K.V.unlock(); decode(); const c=+d.dataset.c, r=+d.dataset.r; const cur=mm.g.get(key(c,r)); if(cur===mm.inst) setCell(c,r,null); else { setCell(c,r,mm.inst); note(mm.inst,r,K.V.ctx?K.V.ctx.currentTime+0.01:0); } });
 o.querySelectorAll('.inst button').forEach(b=>b.addEventListener('click',()=>{ mm.inst=b.dataset.i; o.querySelectorAll('.inst button').forEach(x=>x.classList.toggle('on',x===b)); K.V.unlock(); note(mm.inst,3,K.V.ctx?K.V.ctx.currentTime+0.01:0); }));
 o.querySelector('.play').addEventListener('click',()=>{ K.V.unlock(); mm.play?mmStop():mmPlay(); });
 o.querySelector('.tempo').addEventListener('click',e=>{ mm.bpm=mm.bpm===110?150:mm.bpm===150?80:110; e.target.textContent=mm.bpm===80?'🐢 Langsam':mm.bpm===150?'🐇 Schnell':'🚶 Normal'; });
 o.querySelector('.tempo').textContent='🚶 Normal';
 o.querySelector('.demo').addEventListener('click',()=>{ mmLoad(DEMO); });
 o.querySelector('.clr').addEventListener('click',()=>{ mmStop(); [...mm.g.keys()].forEach(k=>{ const [c,r]=k.split(':').map(Number); setCell(c,r,null); }); });
 o.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{ const L=mmSongs(); L[+b.dataset.s]={bpm:mm.bpm,g:[...mm.g].map(([k,i])=>{ const [c,r]=k.split(':').map(Number); return [c,r,i]; })}; try{ localStorage.setItem('gissmoe_33_songs',JSON.stringify(L)); K.toast('💾 Lied '+(+b.dataset.s+1)+' gespeichert!'); clipW('Gespeichert! Super!'); }catch(e){ K.toast('Speicher ist voll 😕'); } }));
 o.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{ const s=mmSongs()[+b.dataset.l]; if(s) mmLoad(s); else K.toast('Platz '+(+b.dataset.l+1)+' ist noch leer'); }));
 o.querySelector('.x').addEventListener('click',X.closeMusic); }
function mmLoad(s){ mmStop(); [...mm.g.keys()].forEach(k=>{ const [c,r]=k.split(':').map(Number); mm.set(c,r,null); }); (s.g||[]).forEach(([c,r,i])=>{ if(c<COLS&&r<8) mm.set(c,r,i); }); if(s.bpm) mm.bpm=s.bpm; }
function mmPlay(){ const c=K.V.ctx; if(!c) return; mm.play=true; mm.step=0; mm.next=c.currentTime+0.08; mm.o.querySelector('.play').textContent='⏹ Stopp';
 const tick=()=>{ if(!mm.play) return; if(document.hidden||paused){ mmStop(); return; } const sp=60/mm.bpm/2; while(mm.next<c.currentTime+0.15){ const col=mm.step%COLS, when=mm.next; let any=false;
   for(let r=0;r<8;r++){ const i=mm.g.get(col+':'+r); if(i){ note(i,r,when); any=true; } }
   const dl=Math.max(0,(when-c.currentTime)*1000); setTimeout(()=>{ if(!mm.play) return; mm.o.querySelectorAll('.cell.ph').forEach(x=>x.classList.remove('ph')); for(let r=0;r<8;r++) mm.cells[r][col].classList.add('ph'); if(any){ mm.moe.style.transform='translateY(-10px) rotate('+(col%2?6:-6)+'deg)'; setTimeout(()=>mm.moe.style.transform='',90); }
     const w=mm.o.querySelector('.gridw'), cel=mm.cells[0][col]; if(cel.offsetLeft<w.scrollLeft||cel.offsetLeft+40>w.scrollLeft+w.clientWidth) w.scrollLeft=cel.offsetLeft-30; },dl);
   mm.next+=sp; mm.step++; } mm.timer=setTimeout(tick,30); }; tick(); }
function mmStop(){ if(!mm) return; mm.play=false; clearTimeout(mm.timer); mm.o.querySelector('.play').textContent='▶ Abspielen'; mm.o.querySelectorAll('.cell.ph').forEach(x=>x.classList.remove('ph')); }
X.openMusic=function(){ if(!mm) buildMM(); homeMusic(false); try{ mm.moe.src=GissWear.snap().toDataURL(); }catch(e){} mm.o.classList.add('show'); K.st.busy=true; K.V.unlock(); setTimeout(()=>clipW('Juhu, wir machen Musik!').then(()=>{ if(mm.o.classList.contains('show')&&!mm.g.size) clipW('Tipp auf die Kästchen, dann spiel ich dein Lied!'); }),300); };
X.closeMusic=function(){ if(!mm) return; mmStop(); mm.o.classList.remove('show'); K.st.busy=false; K.interact(); if(isHome()) homeMusic(true); };
X._mm=()=>mm&&{n:mm.g.size,play:mm.play,bpm:mm.bpm};
/* ---------- Daumenkino (Bild für Bild) ---------- */
const FW=640, FH=480, FCOL=['#2b1a0e','#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa','#ff80ab','#8d6e63','#ffffff'];
let fb=null;
function fbFilms(){ try{ return JSON.parse(localStorage.getItem('gissmoe_33_films')||'[]')||[]; }catch(e){ return []; } }
function buildFB(){ const o=document.createElement('div'); o.id='fb33'; o.className='o33';
 o.innerHTML='<div class="hd"><b>🎬 Daumenkino</b><span class="cnt fc"></span><button class="x" aria-label="Schließen">✕</button></div>'+
 '<div class="bar cols">'+FCOL.map((c,i)=>'<button data-c="'+c+'" style="background:'+c+'"'+(i?'':' class="on"')+'></button>').join('')+'</div>'+
 '<div class="bar tools"><button data-t="s">✏️ Dünn</button><button data-t="m" class="on">🖍️ Dick</button><button data-t="e">🧽 Radierer</button><button data-t="moe">🐾 Moe-Sticker</button><button data-t="star">⭐</button><button data-t="heart">❤️</button><button data-t="cookie">🍪</button></div>'+
 '<div class="stage"><canvas class="draw" width="'+FW+'" height="'+FH+'"></canvas></div>'+
 '<div class="strip"></div>'+
 '<div class="bar"><button class="add">➕ Neues Bild</button><button class="dup">📄 Kopie</button><button class="del">🗑️ Bild weg</button><button class="play">▶ Abspielen</button><button class="spd">🚶 Normal</button></div>'+
 '<div class="bar"><span class="cnt">💾 Speichern:</span><button data-s="0">①</button><button data-s="1">②</button><button data-s="2">③</button><span class="cnt">📂 Laden:</span><button data-l="0">①</button><button data-l="1">②</button><button data-l="2">③</button><button class="new">🆕 Neuer Film</button></div>';
 document.body.appendChild(o); ['pointerdown','pointerup','click'].forEach(ev=>o.addEventListener(ev,e=>e.stopPropagation()));
 const cv=o.querySelector('canvas.draw'), x=cv.getContext('2d');
 fb={o,cv,x,frames:[],cur:0,col:FCOL[0],tool:'m',play:false,fps:6,moe:null,timer:0};
 const fit=()=>{ const st=o.querySelector('.stage'); const W=st.clientWidth-12, H=st.clientHeight-12; const s=Math.max(0.2,Math.min(W/FW,H/FH)); cv.style.width=(FW*s)+'px'; cv.style.height=(FH*s)+'px'; }; fb.fit=fit; addEventListener('resize',()=>{ if(o.classList.contains('show')) fit(); });
 o.querySelectorAll('.cols button').forEach(b=>b.addEventListener('click',()=>{ fb.col=b.dataset.c; if(fb.tool!=='s'&&fb.tool!=='m') setTool('m'); o.querySelectorAll('.cols button').forEach(z=>z.classList.toggle('on',z===b)); }));
 const setTool=t=>{ fb.tool=t; o.querySelectorAll('.tools button').forEach(z=>z.classList.toggle('on',z.dataset.t===t)); };
 o.querySelectorAll('.tools button').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.t)));
 let dr=null; const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*FW/r.width,(e.clientY-r.top)*FH/r.height]; };
 cv.addEventListener('pointerdown',e=>{ e.preventDefault(); if(fb.play) return; cv.setPointerCapture(e.pointerId); const p=pos(e); const t=fb.tool;
  if(t==='moe'||t==='star'||t==='heart'||t==='cookie'){ stamp(t,p); commit(); return; }
  const f=fb.frames[fb.cur].getContext('2d'); dr={p,id:e.pointerId,f}; f.lineCap='round'; f.lineJoin='round'; f.globalCompositeOperation=t==='e'?'destination-out':'source-over'; f.strokeStyle=fb.col; f.lineWidth=t==='s'?5:t==='e'?34:13; f.beginPath(); f.moveTo(p[0],p[1]); f.lineTo(p[0]+0.1,p[1]); f.stroke(); render(); });
 cv.addEventListener('pointermove',e=>{ if(!dr||dr.id!==e.pointerId) return; const p=pos(e), f=dr.f; f.beginPath(); f.moveTo(dr.p[0],dr.p[1]); f.lineTo(p[0],p[1]); f.stroke(); dr.p=p; if(!fb.rq){ fb.rq=1; requestAnimationFrame(()=>{ fb.rq=0; render(); }); } });
 const up=e=>{ if(!dr) return; dr.f.globalCompositeOperation='source-over'; dr=null; commit(); }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
 o.querySelector('.add').addEventListener('click',()=>{ if(fb.frames.length>=40){ K.toast('Mehr als 40 Bilder passen nicht 😊'); return; } fb.frames.splice(fb.cur+1,0,blank()); fb.cur++; show(); X.sfx('page_flip',0.35,{dur:0.3}); });
 o.querySelector('.dup').addEventListener('click',()=>{ if(fb.frames.length>=40) return; const c=blank(); c.getContext('2d').drawImage(fb.frames[fb.cur],0,0); fb.frames.splice(fb.cur+1,0,c); fb.cur++; show(); X.sfx('page_flip',0.35,{dur:0.3}); });
 o.querySelector('.del').addEventListener('click',()=>{ if(fb.frames.length<=1){ fb.frames[0]=blank(); } else { fb.frames.splice(fb.cur,1); fb.cur=Math.max(0,fb.cur-1); } show(); });
 o.querySelector('.play').addEventListener('click',()=>{ K.V.unlock(); fb.play?fbStop():fbPlay(); });
 o.querySelector('.spd').addEventListener('click',e=>{ fb.fps=fb.fps===6?10:fb.fps===10?3:6; e.target.textContent=fb.fps===3?'🐢 Langsam':fb.fps===10?'🐇 Schnell':'🚶 Normal'; });
 o.querySelector('.new').addEventListener('click',()=>{ fbStop(); fb.frames=[blank()]; fb.cur=0; show(); });
 o.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{ fbStop(); const L=fbFilms(); L[+b.dataset.s]={fps:fb.fps,f:fb.frames.map(c=>{ const t=document.createElement('canvas'); t.width=320; t.height=240; const tx=t.getContext('2d'); tx.fillStyle='#fff'; tx.fillRect(0,0,320,240); tx.drawImage(c,0,0,320,240); return t.toDataURL('image/jpeg',0.72); })};
   try{ localStorage.setItem('gissmoe_33_films',JSON.stringify(L)); K.toast('💾 Film '+(+b.dataset.s+1)+' gespeichert! ('+fb.frames.length+' Bilder)'); clipW('Gespeichert! Super!'); }catch(e){ K.toast('Speicher ist voll 😕 – lösch einen anderen Film oder nimm weniger Bilder.'); } }));
 o.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',async()=>{ fbStop(); const s=fbFilms()[+b.dataset.l]; if(!s){ K.toast('Platz '+(+b.dataset.l+1)+' ist noch leer'); return; } const L=await Promise.all(s.f.map(u=>new Promise(res=>{ const i=new Image(); i.onload=()=>{ const c=blank(); c.getContext('2d').drawImage(i,0,0,FW,FH); res(c); }; i.onerror=()=>res(blank()); i.src=u; }))); fb.frames=L.length?L:[blank()]; fb.cur=0; fb.fps=s.fps||6; show(); }));
 o.querySelector('.x').addEventListener('click',X.closeFilm); fb.frames=[blank()]; }
function blank(){ const c=document.createElement('canvas'); c.width=FW; c.height=FH; return c; }
function stamp(t,p){ const x=fb.frames[fb.cur].getContext('2d');
 if(t==='moe'&&fb.moe){ const h=170, w=h*fb.moe.width/fb.moe.height; x.drawImage(fb.moe,p[0]-w/2,p[1]-h/2,w,h); }
 else { x.font='64px system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t==='star'?'⭐':t==='heart'?'❤️':t==='cookie'?'🍪':'🐾',p[0],p[1]); }
 X.sfx('note_moe',0.35,{rate:1.3}); }
function commit(){ render(); strip(); }
function render(){ const x=fb.x; x.globalCompositeOperation='source-over'; x.clearRect(0,0,FW,FH);
 if(!fb.play&&fb.cur>0){ x.globalAlpha=0.22; x.drawImage(fb.frames[fb.cur-1],0,0); x.globalAlpha=1; } x.drawImage(fb.frames[fb.cur],0,0); }
function strip(){ const s=fb.o.querySelector('.strip'); s.innerHTML=''; fb.frames.forEach((f,i)=>{ const c=document.createElement('canvas'); c.width=144; c.height=108; const cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,144,108); cx.drawImage(f,0,0,144,108); if(i===fb.cur) c.className='on'; c.addEventListener('click',()=>{ if(fb.play) return; fb.cur=i; show(); }); s.appendChild(c); }); fb.o.querySelector('.fc').textContent='Bild '+(fb.cur+1)+' von '+fb.frames.length; const on=s.children[fb.cur]; on&&on.scrollIntoView&&on.scrollIntoView({inline:'nearest',block:'nearest'}); }
function show(){ render(); strip(); }
function fbPlay(){ if(fb.frames.length<2){ K.toast('Mal mindestens 2 Bilder! ➕'); return; } fb.play=true; fb.o.querySelector('.play').textContent='⏹ Stopp'; X.sfx('page_flip',0.5); let i=0; const x=fb.x;
 const st=()=>{ if(!fb.play) return; if(document.hidden||paused){ fbStop(); return; } x.clearRect(0,0,FW,FH); x.fillStyle='#fff'; x.fillRect(0,0,FW,FH); x.drawImage(fb.frames[i%fb.frames.length],0,0); i++; fb.timer=setTimeout(st,1000/fb.fps); }; st();
 if(!fb.said){ fb.said=1; clipW('Toll gemalt! Jetzt spielen wir ihn ab!'); } }
function fbStop(){ if(!fb) return; fb.play=false; clearTimeout(fb.timer); fb.o.querySelector('.play').textContent='▶ Abspielen'; render(); }
X.openFilm=function(){ if(!fb) buildFB(); homeMusic(false); try{ fb.moe=GissWear.snap(); }catch(e){} fb.o.classList.add('show'); K.st.busy=true; K.V.unlock(); requestAnimationFrame(()=>{ fb.fit(); show(); }); setTimeout(()=>clipW('Wir malen einen Film! Bild für Bild!'),300); };
X.closeFilm=function(){ if(!fb) return; fbStop(); fb.o.classList.remove('show'); K.st.busy=false; K.interact(); if(isHome()) homeMusic(true); };
X._fb=()=>fb&&{n:fb.frames.length,cur:fb.cur,play:fb.play,ink:(()=>{ const d=fb.frames[fb.cur].getContext('2d').getImageData(0,0,FW,FH).data; let n=0; for(let i=3;i<d.length;i+=16) if(d[i]>0) n++; return n; })()};
/* ---------- Init ---------- */
X.init=function(k){ K=k; THREE=k.THREE; const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
 if(CFG.vol!=null&&K.V.setVol) K.V.setVol(CFG.vol); else K.V.vol=CFG.vol;
 const GF=window.GissFun; if(GF) GF.xEat=Object.assign(GF.xEat||{},XE);
 applyGfx(); initHome(); loadBufs();
 const G=window.GissGames; if(G){ const prev=G.menuHook; G.menuHook=menu=>{ if(prev) prev(menu); const gt=menu.querySelector('.gt'); if(!gt) return;
  [['mm33','🎹','Moe-Musik','Lieder bauen','#ffb86b,#f0743a',X.openMusic],['fb33','🎬','Daumenkino','Filme malen','#7fe0c8,#2fa58a',X.openFilm]].forEach(([id,e,n,h,c,fn])=>{ if(menu.querySelector('.gb[data-g='+id+']')) return; const b=document.createElement('button'); b.className='gb'; b.dataset.g=id; b.style.background='linear-gradient(180deg,'+c+')'; b.innerHTML='<i>'+e+'</i>'+n+'<small>'+h+'</small>'; b.addEventListener('pointerup',ev=>{ ev.stopPropagation(); menu.classList.remove('show'); fn(); }); gt.appendChild(b); }); }; }
 if(GF){ const prev=GF.idleHook; const RH=['Eins, zwei, drei, Giß-Moe ist dabei! Vier, fünf, sechs, wir backen einen Keks!','Kribbel, krabbel, Mäuschen, komm in Moes Häuschen!','Rote Nase, runder Bauch, ich hab dich lieb, und du mich auch!','Tadaa!','Uiii!','Oooh!'];
  GF.idleHook=r=>{ if(prev&&prev(r)) return true; if(Math.random()<0.07&&GF.hasClip(RH[0])){ const i=(Math.random()*RH.length)|0, t=K.begin(); K.rest(); K.A.lid=0.3; K.A.earWig=0.6; if(i>=3){ K.A.hop=0.8; K.st.spinV=9; } clipW(RH[i],300).then(()=>{ if(K.alive(t)) K.rest(); }); return true; } return false; }; }
 if(!CFG.intro) setTimeout(()=>runIntro(false),400); else homeMusic(true);
 X.ready=true; };
window.Giss33=X;
})();
