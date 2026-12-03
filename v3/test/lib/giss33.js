/* Giß-Moe 3.3/3.4 – Startbildschirm + einmaliges Schlüpf-Intro, Einstellungen (Grafik/Mikro/Lautstärke), Ton-Verwaltung
   (kein Doppelstart, Pause im Hintergrund, keine gestapelten Loops), Summlieder, neue kindgerechte Essens-Effekte,
   Moe-Musik (Noten-Raster) und Daumenkino (Bild-für-Bild-Film). Alles offline, eigene Umsetzung. */
(function(){
const X={}; let K=null, THREE=null; const $=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const LS='gissmoe_33';
const DEF={gfx:'auto',mic:true,vol:1,mus:0.8,intro:0,autoLv:null};
/* 3.4: In der App werden Spielstand (gissmoe_v1) und Einstellungen (gissmoe_33) zusätzlich nativ gespeichert
   (Android SharedPreferences, sofort geschrieben). Falls der WebView-Speicher leer ist (z. B. App wurde direkt nach
   dem Intro beendet, bevor der WebView-Speicher auf die Platte kam), wird er beim Start daraus wiederhergestellt. */
const NAT=(()=>{ try{ const g=window.GissAndroid; return g&&typeof g.getPref==='function'&&typeof g.setPref==='function'?g:null; }catch(e){ return null; } })();
const MIRROR={gissmoe_v1:'state_v1',gissmoe_33:'cfg_33'};
if(NAT){ try{ Object.keys(MIRROR).forEach(k=>{ if(!localStorage.getItem(k)){ const v=NAT.getPref(MIRROR[k]); if(v) localStorage.setItem(k,v); } });
  const SI=Storage.prototype.setItem, RI=Storage.prototype.removeItem;
  Storage.prototype.setItem=function(k,v){ SI.call(this,k,v); if(this===localStorage&&MIRROR[k]) try{ NAT.setPref(MIRROR[k],String(v)); }catch(e){} };
  Storage.prototype.removeItem=function(k){ RI.call(this,k); if(this===localStorage&&MIRROR[k]) try{ NAT.setPref(MIRROR[k],''); }catch(e){} };
 }catch(e){} }
/* Gab es schon einen Giß-Moe, als die Seite geladen wurde? Dann ist er längst geschlüpft → kein Intro. */
let HAD_MOE=false; try{ HAD_MOE=!!localStorage.getItem('gissmoe_v1'); }catch(e){}
function natIntro(){ try{ return NAT?NAT.getPref('intro_done'):''; }catch(e){ return ''; } }
function loadCfg(){ let c={}; try{ c=JSON.parse(localStorage.getItem(LS)||'{}')||{}; }catch(e){} c=Object.assign({},DEF,c);
 if(!c.intro&&(HAD_MOE||natIntro())) c.intro=+natIntro()||1; return c; }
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
const NAMES34=['inst_xylo','inst_toypiano','inst_glocken','inst_uke','inst_flute','drum_kick','perc_clap','perc_tamb','fun_quack','fun_boing','fun_meow'];
function loadBufs(){ if(loading||!K) return; loading=true; NAMES34.forEach(n=>fetch(K.base+'v34/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>{ if(b){ RAW[n]=b; decode(); } }).catch(()=>{})); NAMES.forEach(n=>fetch(K.base+'v33/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>{ if(b){ RAW[n]=b; decode(); } }).catch(()=>{})); }
function decode(){ const c=K&&K.V.ctx; if(!c) return; Object.keys(RAW).forEach(n=>{ const b=RAW[n]; delete RAW[n]; c.decodeAudioData(b).then(ab=>{ BUF[n]=ab; }).catch(()=>{}); }); }
const lastS={}; const LOOPS=new Map(); let paused=false;
X.sfx=function(n,gain,o){ o=o||{}; const c=K&&K.V.ctx, b=BUF[n]; if(!c||!b||paused||document.hidden||c.state!=='running') return null; const now=performance.now(); if(lastS[n]&&now-lastS[n]<60&&!o.multi) return null; lastS[n]=now;
 try{ const s=c.createBufferSource(); s.buffer=b; if(o.rate) s.playbackRate.value=o.rate; const g=c.createGain(); g.gain.value=gain==null?0.8:gain; s.connect(g).connect(K.V.out); s.start(c.currentTime+(o.at||0)+0.01, o.off||0, o.dur||undefined); s.onended=()=>{ try{ g.disconnect(); }catch(e){} }; return {s,g,dur:(o.dur||b.duration)/(o.rate||1)}; }catch(e){ return null; } };
/* ein Loop pro Name – nie gestapelt; nach Pause/Resume neu angelegt */
X.loop=function(n,gain){ const old=LOOPS.get(n); if(old){ old.gain=gain; return old.h; } const rec={n,gain,src:null}; const h={stop(){ if(LOOPS.get(n)===rec) LOOPS.delete(n); try{ rec.src&&rec.src.s.stop(); }catch(e){} rec.src=null; }}; rec.h=h; LOOPS.set(n,rec); startLoop(rec); return h; };
function startLoop(rec){ const c=K&&K.V.ctx, b=BUF[rec.n]; if(!c||!b||paused){ if(!b&&!paused) setTimeout(()=>{ if(LOOPS.get(rec.n)===rec&&!rec.src) startLoop(rec); },400); return; }
 try{ const s=c.createBufferSource(); s.buffer=b; s.loop=true; const g=c.createGain(); g.gain.value=rec.gain; s.connect(g).connect(K.V.out); s.start(c.currentTime+0.02); rec.src={s,g}; }catch(e){} }
X.loops=()=>[...LOOPS.keys()];
/* Pause/Fortsetzen: im Hintergrund ALLES stumm; beim Zurückkommen werden liegengebliebene (geplante) Töne verworfen statt nachgeholt */
X.pause=function(){ if(paused) return; paused=true; const V=K&&K.V; if(!V) return; V.hold=1; try{ window.GissFun&&GissFun.stopAll&&GissFun.stopAll(); }catch(e){} try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(e){}
 LOOPS.forEach(r=>{ try{ r.src&&r.src.s.stop(); }catch(e){} r.src=null; }); LOOPS.clear(); /* 3.5.1: Loops kommen nach dem Zurückkehren NICHT von selbst wieder */ hum.stop(true); try{ V.ctx&&V.ctx.state==='running'&&V.ctx.suspend(); }catch(e){} musApply(); };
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
#set33{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(10,6,4,.6)}
#set33.show{display:flex}
#set33 .c{background:#fff7ec;color:#3a2212;border-radius:22px;padding:18px 20px;width:min(92vw,420px);max-height:88vh;overflow:auto;font:15px system-ui;box-shadow:0 12px 40px rgba(0,0,0,.4)}
#set33 h2{margin:0 0 10px;font:700 24px "Kalam",system-ui}
#set33 .r{margin:12px 0}#set33 .r b{display:block;margin-bottom:6px}
#set33 .seg{display:flex;gap:6px;flex-wrap:wrap}#set33 .seg button{flex:1;padding:10px 6px;border-radius:12px;border:2px solid #e0c3a0;background:#fff;font:700 14px system-ui;color:#3a2212;min-width:70px}
#set33 .seg button.on{background:#f2c27c;border-color:#c98a4b}
#set33 input[type=range]{width:100%;height:32px}
#set33 small{opacity:.7;display:block;margin-top:4px}
#set33 .steu{background:#fff;border:2px solid #f0dcc0;border-radius:14px;padding:8px 12px;font:14px/1.45 system-ui}#set33 .steu div{margin:3px 0}#set33 .steu b{display:inline;margin:0}
body.home33 #bar,body.home33 #bub,body.home33 #cupHud,body.home33 #drag,body.home33 .xchip,body.home33 #xsilC,body.home33 #xcalC,body.home33 #top a.chip,body.home33 #vrBtn{visibility:hidden!important;pointer-events:none!important}
body.home33 #top{z-index:32}body.home33 #sheet{z-index:33}
#vrBtn{display:none!important}
#start .home-back{position:absolute;top:66px;left:14px;z-index:2;padding:8px 14px;border-radius:999px;background:rgba(0,0,0,.35);color:#fbeedd;text-decoration:none;font:600 15px system-ui}
body.home33 #top{pointer-events:none}body.home33 #top .chip{pointer-events:auto}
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
#mm33 .cell{width:var(--cs,40px);height:var(--cs,40px);border-radius:9px;background:#f3e3cc;display:flex;align-items:center;justify-content:center;font-size:22px;user-select:none}
#mm33 .cell.b4{background:#ead2b2}
#mm33 .cell.ph{outline:3px solid #ff9f2e}
#mm33 .cell.lab{background:none;font:700 12px system-ui;width:30px;opacity:.6}
#mm33 .sc{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}#mm33 .sc button{flex:none}
#mm33 .inst button{display:flex;flex-direction:column;align-items:center;min-width:64px;padding:4px 6px;font-size:12px}#mm33 .inst button i{font-style:normal;font-size:24px;line-height:1.1}
#mm33 .gridw{border-radius:16px;margin:0 8px;transition:background .3s}
#mm33[data-bg=buehne] .gridw{background:linear-gradient(180deg,#7a1f2b,#b8344a 60%,#5a1420)}
#mm33[data-bg=wiese] .gridw{background:linear-gradient(180deg,#9fdcff 0,#d8f3ff 55%,#8fd16a 55%,#5fae45)}
#mm33[data-bg=nacht] .gridw{background:radial-gradient(circle at 85% 15%,#fff7c2 0 18px,transparent 20px),radial-gradient(#ffffff 1px,transparent 1.5px) 0 0/34px 34px,linear-gradient(180deg,#0b1240,#28306e)}
#mm33[data-bg=meer] .gridw{background:radial-gradient(rgba(255,255,255,.5) 2px,transparent 3px) 0 0/46px 52px,linear-gradient(180deg,#5fd0f0,#1d79c2 70%,#e9d49a 70%,#d9b977)}
#mm33[data-bg=schnee] .gridw{background:radial-gradient(#fff 2px,transparent 2.5px) 0 0/28px 30px,linear-gradient(180deg,#a9c9ea,#e6f1fb 70%,#ffffff 70%)}
#mm33 .grid{gap:6px}#mm33 .cell{background:rgba(255,248,236,.5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}#mm33 .cell.b4{background:rgba(255,236,206,.62)}#mm33 .cell.lab{color:#fff;text-shadow:0 1px 2px #000;opacity:.95}
#mm33 .moe{position:absolute;right:8px;bottom:118px;width:70px;pointer-events:none;transition:transform .08s}
#fb33 .stage{flex:1;display:flex;align-items:center;justify-content:center;padding:4px;min-height:0;position:relative;background:#efe2cf}
#fb33 .hd{padding:6px 10px}#fb33 .hd b{font-size:20px}#fb33 .fc{font:700 13px system-ui;opacity:.75}
#fb33 .tabs{display:flex;gap:4px;padding:6px 8px 0}#fb33 .tabs button{flex:1;min-height:38px;padding:4px;border-radius:12px 12px 0 0;font-size:14px}
#fb33 .sc{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:6px 8px;background:#fff1dc}#fb33 .sc>*{flex:none}
#fb33 [hidden]{display:none!important}#fb33 .sep{width:10px}#fb33 .st{font-size:24px;min-width:48px;padding:2px 6px}#fb33 .st.on{background:#ffe0a8}
#fb33 .col{width:38px;height:38px;min-height:38px;border-radius:50%;padding:0;border:3px solid #fff;box-shadow:0 0 0 2px #e0c3a0}#fb33 .col.on{box-shadow:0 0 0 3px #3a2212}
#fb33 .ctl button{min-height:40px;padding:6px 10px}
#fb33 canvas.draw{background:#fff;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.18);touch-action:none;max-width:100%;max-height:100%}
#fb33 .strip{display:flex;gap:6px;overflow-x:auto;padding:4px 8px;min-height:60px;align-items:center}
#fb33 .strip canvas{border-radius:8px;border:3px solid #e0c3a0;background:#fff;flex:none}
#fb33 .strip canvas.on{border-color:#ff9f2e}
#fb33 .cnt{font:700 14px system-ui;opacity:.7}
`;
/* ---------- Einstellungen ---------- */
let setEl=null;
const STEU=['👆 <b>Antippen</b> = wecken','🤗 <b>Bauch reiben</b> = kitzeln','😊 <b>Kopf oder Rücken streicheln</b> = schnurren','🥰 <b>Kopf antippen</b> = freuen','✋ <b>Lange drücken</b> = hochheben','🔄 <b>Daneben wischen</b> = umdrehen','👏 <b>3× im Takt klatschen</b> = tanzen',
 '🗣️ Giß-Moe spricht erst Moe-Sprache und lernt jeden Tag mehr echte Wörter, merkt sich deinen Namen und lernt Kunststücke, wenn du etwas oft mit ihm machst.'].map(t=>'<div>'+t+'</div>').join('');
function buildSettings(){ setEl=document.createElement('div'); setEl.id='set33';
 setEl.innerHTML='<div class="c"><h2>⚙️ Einstellungen</h2>'+
 '<div class="r"><b>🎨 Grafik</b><div class="seg" id="s33g"><button data-v="auto">Automatisch</button><button data-v="low">Niedrig</button><button data-v="mid">Mittel</button><button data-v="high">Hoch</button></div><small id="s33gi"></small></div>'+
 '<div class="r"><b>🎤 Mikrofon</b><div class="seg" id="s33m"><button data-v="1">An</button><button data-v="0">Aus</button></div><small>Aus = Giß-Moe hört nie zu, du kannst trotzdem schreiben.</small></div>'+
 '<div class="r"><b>🔊 Lautstärke Giß-Moe</b><input type="range" id="s33v" min="0" max="100" step="5"></div>'+
 '<div class="r"><b>🎵 Lautstärke Musik</b><input type="range" id="s33mu" min="0" max="100" step="5"></div>'+
 '<div class="r"><b>❄️ Winterzauber-Lied im Startbildschirm</b><div class="seg" id="s33h"><button data-v="1">An</button><button data-v="0">Aus</button></div></div>'+
 '<div class="r"><b>🕹️ Steuerung</b><div class="steu">'+STEU+'</div></div>'+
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
 /* Startbildschirm: Spiel-Leiste und Spiel-Knöpfe ausblenden (nichts scheint durch); Alter/Wörter oben bleiben sichtbar */
 const hc=()=>document.body.classList.toggle('home33',isHome()); hc(); new MutationObserver(hc).observe(s,{attributes:true,attributeFilter:['style','class']});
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
function markIntro(){ if(!CFG.intro) CFG.intro=Date.now(); saveCfg(); try{ NAT&&NAT.setPref('intro_done',String(CFG.intro)); }catch(e){} }
/* nur „Zurücksetzen“ (neuer Giß-Moe) zeigt das Schlüpfen wieder */
X.resetIntro=function(){ CFG.intro=0; saveCfg(); try{ NAT&&NAT.setPref('intro_done',''); }catch(e){} };
async function runIntro(again){ if(introOn) return; introOn=true; markIntro(); /* sofort dauerhaft merken – auch wenn die App mitten im Intro beendet wird */ const k=K, A=k.A, G=k.G;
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
 removeEventListener('resize',rs); ov.remove(); introOn=false; introThis=true; markIntro(); if(isHome()) homeMusic(true); }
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
const ROWS=[1046.5,987.8,880,784,698.5,659.3,587.3,523.3], RN=['C','H','A','G','F','E','D','C'], COLS=32;
/* 3.4: echte Instrumenten-Töne (ElevenLabs-Einzeltöne, per Tonhöhe verschoben) – Grundton in Hz aus der Analyse */
const INST=[{id:'moe',e:'🐾',n:'Moe',s:'note_moe',root:1108.7,len:0.5},{id:'xylo',e:'🪵',n:'Xylofon',s:'inst_xylo',root:526,len:0.9},{id:'piano',e:'🎹',n:'Klavier',s:'inst_toypiano',root:553,len:0.9},
 {id:'bell',e:'🔔',n:'Glöckchen',s:'inst_glocken',root:4233/8,len:1.1},{id:'uke',e:'🎸',n:'Ukulele',s:'inst_uke',root:524,len:0.9},{id:'flute',e:'🪈',n:'Flöte',s:'inst_flute',root:531,len:0.7},
 {id:'drum',e:'🥁',n:'Bum',s:'drum_kick',perc:1,len:0.45},{id:'clap',e:'👏',n:'Klatschen',s:'perc_clap',perc:1,len:0.4},{id:'tamb',e:'🪇',n:'Tamburin',s:'perc_tamb',perc:1,len:0.45},
 {id:'quack',e:'🦆',n:'Ente',s:'fun_quack',fun:1,len:0.48},{id:'boing',e:'🌀',n:'Boing',s:'fun_boing',fun:1,len:0.6},{id:'meow',e:'🐱',n:'Miau',s:'fun_meow',fun:1,len:0.6}];
const MMBG=[{id:'buehne',e:'🎪',n:'Bühne'},{id:'wiese',e:'🌼',n:'Wiese'},{id:'nacht',e:'🌙',n:'Nacht'},{id:'meer',e:'🐠',n:'Meer'},{id:'schnee',e:'❄️',n:'Schnee'}];
const DEMO={bpm:110,bg:'wiese',g:[[0,7,'xylo'],[1,6,'xylo'],[2,5,'xylo'],[3,4,'xylo'],[4,3,'xylo'],[6,3,'xylo'],[8,2,'bell'],[9,2,'bell'],[10,2,'bell'],[11,2,'bell'],[12,3,'moe'],[14,3,'moe'],
 [16,4,'uke'],[17,4,'uke'],[18,4,'uke'],[19,4,'uke'],[20,5,'piano'],[22,5,'piano'],[24,6,'flute'],[25,6,'flute'],[26,6,'flute'],[27,6,'flute'],[28,7,'xylo'],[30,7,'meow'],
 ...[4,8,12,16,20,24].map(c=>[c,7,'drum']),...[2,6,10,14,18,22,26].map(c=>[c,0,'clap']),[30,0,'quack'],...[1,5,9,13,17,21,25,29].map(c=>[c,1,'tamb'])]};
let mm=null; const PAGE=32;
/* 3.6: note() kann auch in eine eigene Ausgabe (dest) und einen Offline-Kontext (cx) spielen – für Film-Musik, Video-Export und WAV */
function note(inst,row,when,vel,dest,cx){ const c=cx||K.V.ctx; if(!c||(!cx&&c.state!=='running')) return; const f=ROWS[row], out=dest||K.V.out; vel=vel||1;
 const I=INST.find(x=>x.id===inst)||INST[0]; const b=BUF[I.s];
 if(b){ const s=c.createBufferSource(); s.buffer=b; let rate=1, gv=0.8;
  if(I.perc){ rate=0.86+(7-row)*0.045; gv=0.85; } else if(I.fun){ rate=0.8+(7-row)*0.08; gv=0.7; } else rate=f/I.root;
  if(inst==='moe') gv=0.7; s.playbackRate.value=rate; const g=c.createGain(); const L=Math.min(b.duration/rate,I.len);
  g.gain.setValueAtTime(gv*vel,when); g.gain.setValueAtTime(gv*vel,when+L*0.75); g.gain.linearRampToValueAtTime(0.0001,when+L); s.connect(g).connect(out); s.start(when,0,L*rate+0.02); s.stop(when+L+0.03); return; }
 /* Reserve, falls ein Ton (noch) nicht geladen ist: kleiner Synth */
 if(I.perc){ if(!cx) K.V.noise&&K.V.noise(when,0.09,'bandpass',inst==='drum'?180:1400+row*120,0.5*vel,1.2); return; }
 const o=c.createOscillator(), g=c.createGain(); o.frequency.value=f; o.type=inst==='bell'?'sine':'triangle'; g.gain.setValueAtTime(0.0001,when); g.gain.exponentialRampToValueAtTime(0.3*vel,when+0.01); g.gain.exponentialRampToValueAtTime(0.0001,when+0.7); o.connect(g).connect(out); o.start(when); o.stop(when+0.75); }
/* ---------- 3.6: Lieder ohne Längenbegrenzung (Seiten à 32 Spalten) ---------- */
function songTrim(s){ let mx=-1; (s.g||[]).forEach(a=>{ if(a[0]>mx) mx=a[0]; }); const pages=Math.max(1,Math.ceil((mx+1)/PAGE)); return {bpm:s.bpm||110,bg:s.bg||'buehne',g:(s.g||[]).map(a=>[a[0],a[1],a[2]]),pages,name:s.name||'',mode:s.mode||'film'}; }
const songTotal=s=>Math.max(1,s.pages||1)*PAGE;
const songDur=s=>songTotal(s)*60/(s.bpm||110)/2;
/* spielt ein Lied; loop=true wiederholt es; dest = andere Ausgabe (Aufnahme); gibt {stop()} zurück */
function songStart(song,o){ o=o||{}; const c=K.V.ctx; if(!c||c.state!=='running'||paused||!song||!song.g||!song.g.length) return null;
 const bus=c.createGain(); bus.gain.value=o.gain==null?1:o.gain; bus.connect(o.dest||K.V.out);
 const by=new Map(); song.g.forEach(([cc,r,i])=>{ let a=by.get(cc); if(!a){ a=[]; by.set(cc,a); } a.push([r,i]); });
 const total=songTotal(song), sp=60/(song.bpm||110)/2; let step=0, next=c.currentTime+0.08;
 const h={dead:0,t:0,bus,stop(){ if(h.dead) return; h.dead=1; clearTimeout(h.t); try{ bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setValueAtTime(bus.gain.value,c.currentTime); bus.gain.linearRampToValueAtTime(0,c.currentTime+0.05); }catch(e){} setTimeout(()=>{ try{ bus.disconnect(); }catch(e){} },400); }};
 const tick=()=>{ if(h.dead) return; if(document.hidden||paused){ h.stop(); return; }
  while(next<c.currentTime+0.2){ if(!o.loop&&step>=total){ h.stop(); if(o.onEnd) o.onEnd(); return; } const col=step%total; const a=by.get(col); if(a) a.forEach(([r,i])=>note(i,r,next,1,bus)); next+=sp; step++; }
  h.t=setTimeout(tick,40); }; tick(); return h; }
/* Lied als WAV-Datei rendern (offline, ohne Lautsprecher) – secs Sekunden, Lied wiederholt sich */
async function songWav(song,secs){ const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!OC) throw new Error('nooffline'); const sr=32000; const oc=new OC(2,Math.ceil(secs*sr),sr);
 const bus=oc.createGain(); bus.gain.value=0.9; bus.connect(oc.destination); const total=songTotal(song), sp=60/(song.bpm||110)/2; const by=new Map(); song.g.forEach(([cc,r,i])=>{ let a=by.get(cc); if(!a){ a=[]; by.set(cc,a); } a.push([r,i]); });
 for(let step=0;step*sp<secs;step++){ const a=by.get(step%total); if(a) a.forEach(([r,i])=>note(i,r,step*sp+0.02,1,bus,oc)); }
 const buf=await oc.startRendering(); const n=buf.length, ch0=buf.getChannelData(0), ch1=buf.numberOfChannels>1?buf.getChannelData(1):ch0; const fade=Math.min(n,Math.floor(sr*0.25));
 const out=new DataView(new ArrayBuffer(44+n*4)); const ws=(o,s)=>{ for(let i=0;i<s.length;i++) out.setUint8(o+i,s.charCodeAt(i)); };
 ws(0,'RIFF'); out.setUint32(4,36+n*4,true); ws(8,'WAVE'); ws(12,'fmt '); out.setUint32(16,16,true); out.setUint16(20,1,true); out.setUint16(22,2,true); out.setUint32(24,sr,true); out.setUint32(28,sr*4,true); out.setUint16(32,4,true); out.setUint16(34,16,true); ws(36,'data'); out.setUint32(40,n*4,true);
 for(let i=0;i<n;i++){ const k=i>n-fade?(n-i)/fade:1; const a=Math.max(-1,Math.min(1,ch0[i]*k)), b=Math.max(-1,Math.min(1,ch1[i]*k)); out.setInt16(44+i*4,a<0?a*32768:a*32767,true); out.setInt16(46+i*4,b<0?b*32768:b*32767,true); }
 return new Blob([out],{type:'audio/wav'}); }
X.songStart=songStart; X.songDur=songDur; X.songWav=songWav; X.songTrim=songTrim;
/* 3.5: Lieder ohne Plätze-Limit, mit Namen; alte ①②③-Plätze werden einmalig übernommen (alte Daten bleiben liegen) */
function mmSongs(){ try{ let S=JSON.parse(localStorage.getItem('gissmoe_35_songs')||'null'); if(!S){ S=[]; let old=[]; try{ old=JSON.parse(localStorage.getItem('gissmoe_33_songs')||'[]')||[]; }catch(e){} old.forEach((o,i)=>{ if(o&&o.g) S.push(Object.assign({id:Date.now()-100+i,name:'Lied '+(S.length+1),t:Date.now()},o)); }); localStorage.setItem('gissmoe_35_songs',JSON.stringify(S)); } return S; }catch(e){ return []; } }
X.songs=mmSongs;
const fmtT=s=>{ s=Math.round(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
function mmList(){ const ov=document.createElement('div'); ov.className='fl35'; ['pointerdown','pointerup','click'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation()));
 ov.innerHTML='<div class="hd"><b>📂 Meine Lieder</b><button class="x">✕</button></div><div class="lst"></div>'; document.body.appendChild(ov); const lst=ov.querySelector('.lst'); ov.querySelector('.x').onclick=()=>ov.remove();
 const S=mmSongs(); if(!S.length){ lst.innerHTML='<p class="empty">Noch keine Lieder gespeichert.<br>Bau ein Lied und tippe auf <b>💾 Speichern</b>!</p>'; return; }
 S.slice().reverse().forEach(z=>{ const c=document.createElement('div'); c.className='card'; const tr=songTrim(z); c.innerHTML='<div style="font-size:40px;width:64px;text-align:center">🎵</div><div class="inf"><b></b><small>'+(z.g?z.g.length:0)+' Töne · '+fmtT(songDur(tr))+(z.t?' · '+new Date(z.t).toLocaleDateString('de-DE'):'')+'</small></div><div class="act"><button class="op">▶ Öffnen</button><button class="de">🗑️</button></div>'; c.querySelector('b').textContent=z.name; lst.appendChild(c);
  c.querySelector('.op').onclick=()=>{ ov.remove(); mm.sid=z.id; mmLoad(z); mm.nameUI&&mm.nameUI(); };
  c.querySelector('.de').onclick=()=>{ if(c.classList.contains('ask')){ const L=mmSongs().filter(q=>q.id!==z.id); try{ localStorage.setItem('gissmoe_35_songs',JSON.stringify(L)); }catch(e){} if(mm.sid===z.id){ mm.sid=null; mm.nameUI&&mm.nameUI(); } c.remove(); return; } c.classList.add('ask'); c.querySelector('.de').textContent='Wirklich löschen?'; setTimeout(()=>{ if(c.isConnected){ c.classList.remove('ask'); c.querySelector('.de').textContent='🗑️'; } },3500); }; }); }
function mmSnap(){ return songTrim({bpm:mm.bpm,bg:mm.bg,g:[...mm.g].map(([k,i])=>{ const [cc,r]=k.split(':').map(Number); return [cc,r,i]; })}); }
function mmSaveSong(quiet){ const S=mmSongs(); let c=S.find(z=>z.id===mm.sid); if(!c){ let n=S.length+1; const names=new Set(S.map(z=>z.name)); while(names.has('Lied '+n)) n++; c={id:Date.now(),name:'Lied '+n}; S.push(c); mm.sid=c.id; }
 const sn=mmSnap(); Object.assign(c,{t:Date.now(),bpm:sn.bpm,bg:sn.bg,pages:sn.pages,g:sn.g});
 try{ localStorage.setItem('gissmoe_35_songs',JSON.stringify(S)); mm.nameUI(); if(!quiet){ K.toast('💾 „'+c.name+'“ gespeichert!<br>Zu finden unter 📂 Meine Lieder'); clipW('Dein Lied ist gespeichert!'); } return c; }catch(e){ K.toast('😕 Speichern hat nicht geklappt'); return null; } }
function buildMM(){ const o=document.createElement('div'); o.id='mm33'; o.className='o33';
 o.innerHTML='<div class="hd"><b>🎹 Moe-Musik</b><button class="forfilm" hidden>🎬 Fürs Video nehmen</button><button class="x" aria-label="Schließen">✕</button></div>'+
 '<div class="bar inst sc">'+INST.map((i,n)=>'<button data-i="'+i.id+'"'+(n?'':' class="on"')+'><i>'+i.e+'</i>'+i.n+'</button>').join('')+'</div>'+
 '<div class="bar bgs sc"><span class="cnt">🖼️</span>'+MMBG.map((b,n)=>'<button data-bg="'+b.id+'"'+(n?'':' class="on"')+'>'+b.e+' '+b.n+'</button>').join('')+'</div>'+
 '<div class="bar pg sc"><button class="pprev" aria-label="Seite zurück">◀</button><span class="pchips"></span><button class="pnext" aria-label="Seite weiter">▶</button><button class="padd">➕ Seite</button><span class="cnt plen"></span></div>'+
 '<div class="gridw"><div class="grid"></div></div>'+
 '<div class="bar sc"><button class="play">▶ Abspielen</button><button class="tempo">🐢 Langsam</button><button class="demo">🎼 Beispiel</button><button class="clr">🗑️ Leeren</button></div>'+
 '<div class="bar slots sc"><button class="ssave" style="background:linear-gradient(180deg,#9be7c4,#3fb68b);border-color:#2f9a72;color:#0f3d2c;min-width:140px">💾 Speichern</button><button class="slist">📂 Meine Lieder</button><button class="snew">🆕 Neu</button><button class="swav">📲 Aufs Handy</button><span class="cnt sname"></span></div><img class="moe" alt="">';
 document.body.appendChild(o); ['pointerdown','pointerup','click'].forEach(ev=>o.addEventListener(ev,e=>e.stopPropagation()));
 const grid=o.querySelector('.grid'); const fitG=()=>{ const w=o.querySelector('.gridw'); const cs=Math.max(36,Math.min(64,Math.floor((w.clientHeight-16)/8)-3)); o.style.setProperty('--cs',cs+'px'); grid.style.gridTemplateColumns='30px repeat('+PAGE+','+cs+'px)'; }; o._fit=fitG; addEventListener('resize',()=>{ if(o.classList.contains('show')) fitG(); });
 const cells=[]; for(let r=0;r<8;r++){ const l=document.createElement('div'); l.className='cell lab'; l.textContent=RN[r]+(r===0?'²':''); grid.appendChild(l); cells[r]=[]; for(let c=0;c<PAGE;c++){ const d=document.createElement('div'); d.className='cell'+((c>>2)%2?' b4':''); d.dataset.r=r; d.dataset.c=c; grid.appendChild(d); cells[r][c]=d; } }
 mm={o,cells,g:new Map(),inst:'moe',bpm:110,play:false,step:0,next:0,timer:0,moe:o.querySelector('.moe'),bg:'buehne',pages:1,page:0,forFilm:false};
 const setBg=id=>{ mm.bg=id; o.dataset.bg=id; o.querySelectorAll('.bgs button').forEach(z=>z.classList.toggle('on',z.dataset.bg===id)); }; mm.setBg=setBg; setBg('buehne');
 o.querySelectorAll('.bgs button').forEach(b=>b.addEventListener('click',()=>{ setBg(b.dataset.bg); X.sfx('star_magic',0.25,{rate:1.4}); if(!mm.saidBg){ mm.saidBg=1; clipW('Hör mal, wie schön das klingt!'); } }));
 const key=(c,r)=>c+':'+r;
 const pageHas=p=>{ for(const k of mm.g.keys()){ if(Math.floor(+k.split(':')[0]/PAGE)===p) return true; } return false; };
 const maxPages=()=>{ let mx=-1; for(const k of mm.g.keys()){ const c=+k.split(':')[0]; if(c>mx) mx=c; } return Math.max(1,Math.ceil((mx+1)/PAGE)); };
 /* Seite neu zeichnen (Kästchen + Seiten-Chips + Länge) */
 const renderPage=()=>{ const base=mm.page*PAGE; for(let r=0;r<8;r++) for(let c=0;c<PAGE;c++){ const i=mm.g.get(key(base+c,r)); cells[r][c].textContent=i?INST.find(x=>x.id===i).e:''; }
  const ch=o.querySelector('.pchips'); const want=mm.pages; while(ch.children.length<want){ const b=document.createElement('button'); b.className='pgc'; b.dataset.p=ch.children.length; b.textContent=ch.children.length+1; ch.appendChild(b); } while(ch.children.length>want) ch.lastChild.remove();
  [...ch.children].forEach((b,i)=>{ b.classList.toggle('on',i===mm.page); b.classList.toggle('has',pageHas(i)); });
  o.querySelector('.pprev').disabled=mm.page<=0; o.querySelector('.pnext').disabled=mm.page>=mm.pages-1;
  const on=ch.children[mm.page]; if(on&&on.scrollIntoView) on.scrollIntoView({inline:'nearest',block:'nearest'});
  o.querySelector('.plen').textContent='⏱ '+fmtT(songDur({pages:Math.max(maxPages(),1),bpm:mm.bpm}))+' · '+mm.g.size+' Töne'; };
 mm.render=renderPage;
 const gotoPage=p=>{ mm.page=Math.max(0,Math.min(mm.pages-1,p)); renderPage(); o.querySelector('.gridw').scrollLeft=0; };
 const addPage=go=>{ mm.pages++; if(go) mm.page=mm.pages-1; renderPage(); if(go) o.querySelector('.gridw').scrollLeft=0; };
 mm.gotoPage=gotoPage; mm.addPage=addPage;
 o.querySelector('.pprev').addEventListener('click',()=>gotoPage(mm.page-1)); o.querySelector('.pnext').addEventListener('click',()=>gotoPage(mm.page+1)); o.querySelector('.padd').addEventListener('click',()=>{ addPage(true); X.sfx('page_flip',0.3,{dur:0.25}); });
 o.querySelector('.pchips').addEventListener('click',e=>{ const b=e.target.closest('.pgc'); if(b) gotoPage(+b.dataset.p); });
 /* c ist die Spalte im ganzen Lied */
 const setCell=(c,r,i)=>{ const k=key(c,r); if(i) mm.g.set(k,i); else mm.g.delete(k); if(Math.floor(c/PAGE)===mm.page) cells[r][c%PAGE].textContent=i?INST.find(x=>x.id===i).e:''; if(i&&c>=mm.pages*PAGE-4) { mm.pages=Math.floor(c/PAGE)+2; } renderPage(); };
 mm.set=setCell; mm.key=key;
 grid.addEventListener('pointerdown',e=>{ const d=e.target.closest('.cell'); if(!d||d.classList.contains('lab')) return; K.V.unlock(); decode(); const c=mm.page*PAGE+(+d.dataset.c), r=+d.dataset.r; const cur=mm.g.get(key(c,r)); if(cur===mm.inst) setCell(c,r,null); else { setCell(c,r,mm.inst); note(mm.inst,r,K.V.ctx?K.V.ctx.currentTime+0.01:0); } });
 o.querySelectorAll('.inst button').forEach(b=>b.addEventListener('click',()=>{ mm.inst=b.dataset.i; o.querySelectorAll('.inst button').forEach(x=>x.classList.toggle('on',x===b)); K.V.unlock(); note(mm.inst,3,K.V.ctx?K.V.ctx.currentTime+0.01:0); }));
 o.querySelector('.play').addEventListener('click',()=>{ K.V.unlock(); mm.play?mmStop():mmPlay(); });
 const tempoTxt=()=>{ const t=o.querySelector('.tempo'); t.textContent=mm.bpm<=90?'🐢 Langsam':mm.bpm>=140?'🐇 Schnell':'🚶 Normal'; }; mm.tempoTxt=tempoTxt;
 o.querySelector('.tempo').addEventListener('click',()=>{ mm.bpm=mm.bpm===110?150:mm.bpm===150?80:110; tempoTxt(); renderPage(); });
 tempoTxt();
 o.querySelector('.demo').addEventListener('click',()=>{ mmLoad(DEMO); });
 o.querySelector('.clr').addEventListener('click',()=>{ mmStop(); mm.g.clear(); mm.pages=1; mm.page=0; renderPage(); });
 const sname=o.querySelector('.sname'); mm.nameUI=()=>{ const S=mmSongs(); const c=S.find(z=>z.id===mm.sid); sname.textContent=c?'🎵 '+c.name:''; };
 o.querySelector('.ssave').addEventListener('click',()=>mmSaveSong(false));
 o.querySelector('.snew').addEventListener('click',()=>{ mmStop(); mm.sid=null; mmLoad({bpm:mm.bpm,bg:mm.bg,g:[]}); mm.nameUI(); });
 o.querySelector('.slist').addEventListener('click',()=>mmList());
 o.querySelector('.swav').addEventListener('click',async()=>{ mmStop(); const sn=mmSnap(); if(!sn.g.length){ K.toast('Mach erst ein paar Töne! 🎶'); return; } K.V.unlock(); decode(); K.toast('🎧 Dein Lied wird gespeichert …');
  try{ const secs=Math.min(600,songDur(sn)+1.2); const blob=await songWav(sn,secs); const nm=((mmSongs().find(z=>z.id===mm.sid)||{}).name||'Lied')+' '+new Date().toISOString().slice(0,16).replace(/[T:]/g,'-'); const r=await Giss35.saveFile(blob,'Giss-Moe '+nm+'.wav','audio/wav');
   if(r&&r.ok) { K.toast(r.web?'📲 Das Lied wurde heruntergeladen.':'📲 Dein Lied ist jetzt auf dem Handy im Ordner <b>Musik › Giss-Moe</b>!'); clipW('Dein Lied ist jetzt auf dem Handy!'); } else K.toast('😕 Das hat nicht geklappt'+(r&&r.err==='perm'?' – bitte Speichern erlauben und nochmal tippen':'')); }catch(e){ console.error(e); K.toast('😕 Das hat nicht geklappt'); } });
 o.querySelector('.forfilm').addEventListener('click',()=>{ const sn=mmSnap(); if(!sn.g.length){ K.toast('Mach erst ein paar Töne! 🎶'); return; } mmStop(); const c=mmSaveSong(true); sn.name=c?c.name:'Lied'; sn.mode=(fb&&fb.music&&fb.music.mode)||'film'; if(fb){ fb.music=sn; fb.changed=true; nameUI(); } X.closeMusic(); K.toast('🎵 Das Lied „'+sn.name+'“ ist jetzt im Film!'); });
 o.querySelector('.x').addEventListener('click',()=>X.closeMusic()); }
function mmLoad(s){ mmStop(); if(s.bg&&mm.setBg) mm.setBg(s.bg); mm.g.clear(); let mx=-1; (s.g||[]).forEach(([c,r,i])=>{ if(r<8&&c>=0){ mm.g.set(mm.key(c,r),i); if(c>mx) mx=c; } }); mm.pages=Math.max(1,s.pages||1,Math.ceil((mx+1)/PAGE)); mm.page=0; if(s.bpm) mm.bpm=s.bpm; if(mm.tempoTxt) mm.tempoTxt(); mm.render(); mm.o.querySelector('.gridw').scrollLeft=0; }
function mmPlay(){ const c=K.V.ctx; if(!c) return; mm.play=true; mm.step=0; mm.total=0; mm.next=c.currentTime+0.08; mm.o.querySelector('.play').textContent='⏹ Stopp';
 const tick=()=>{ if(!mm.play) return; if(document.hidden||paused){ mmStop(); return; } const sp=60/mm.bpm/2;
  while(mm.next<c.currentTime+0.15){ if(!mm.total||mm.step%mm.total===0){ let mx=-1; for(const k of mm.g.keys()){ const cc=+k.split(':')[0]; if(cc>mx) mx=cc; } mm.total=Math.max(1,Math.ceil((mx+1)/PAGE))*PAGE; if(mm.pages<mm.total/PAGE) mm.pages=mm.total/PAGE; mm.step=mm.step%mm.total; }
   const gc=mm.step%mm.total, when=mm.next, col=gc%PAGE, pg=Math.floor(gc/PAGE); let any=false;
   for(let r=0;r<8;r++){ const i=mm.g.get(gc+':'+r); if(i){ note(i,r,when); any=true; } }
   const dl=Math.max(0,(when-c.currentTime)*1000); setTimeout(()=>{ if(!mm.play) return; if(pg!==mm.page){ mm.page=pg; mm.render(); mm.o.querySelector('.gridw').scrollLeft=0; } mm.o.querySelectorAll('.cell.ph').forEach(x=>x.classList.remove('ph')); for(let r=0;r<8;r++) mm.cells[r][col].classList.add('ph'); if(any){ mm.moe.style.transform='translateY(-10px) rotate('+(col%2?6:-6)+'deg)'; setTimeout(()=>mm.moe.style.transform='',90); }
     const w=mm.o.querySelector('.gridw'), cel=mm.cells[0][col]; if(cel.offsetLeft<w.scrollLeft||cel.offsetLeft+cel.offsetWidth>w.scrollLeft+w.clientWidth) w.scrollLeft=cel.offsetLeft-30; },dl);
   mm.next+=sp; mm.step++; } mm.timer=setTimeout(tick,30); }; tick(); }
function mmStop(){ if(!mm) return; mm.play=false; clearTimeout(mm.timer); mm.o.querySelector('.play').textContent='▶ Abspielen'; mm.o.querySelectorAll('.cell.ph').forEach(x=>x.classList.remove('ph')); }
X.openMusic=function(opt){ opt=(opt&&opt.film)?opt:null; if(!mm) buildMM(); homeMusic(false); document.body.appendChild(mm.o); mm.forFilm=!!opt; mm.o.querySelector('.forfilm').hidden=!opt;
 if(opt&&fb&&fb.music&&opt.edit){ mm.sid=(mmSongs().find(z=>z.name===fb.music.name)||{}).id||null; mmLoad(fb.music); mm.nameUI(); }
 try{ mm.moe.src=GissWear.snap().toDataURL(); }catch(e){} mm.o.classList.add('show'); requestAnimationFrame(()=>{ mm.o._fit&&mm.o._fit(); mm.render(); }); K.st.busy=true; K.V.unlock(); setTimeout(()=>clipW(opt?'Bau ein Lied für deinen Film!':'Juhu, wir machen Musik!').then(()=>{ if(mm.o.classList.contains('show')&&!mm.g.size) clipW('Tipp auf die Kästchen, dann spiel ich dein Lied!'); }),300); };
X.closeMusic=function(){ if(!mm) return; mmStop(); mm.o.classList.remove('show'); const film=fb&&fb.o.classList.contains('show'); mm.forFilm=false; if(!film){ K.st.busy=false; K.interact(); if(isHome()) homeMusic(true); } };
X._mm=()=>mm&&{n:mm.g.size,play:mm.play,bpm:mm.bpm,bg:mm.bg,inst:INST.map(i=>i.id+':'+(BUF[i.s]?1:0)).join(','),cols:PAGE,pages:mm.pages,page:mm.page};
/* ---------- Daumenkino (Bild für Bild) – 3.4: große Malfläche, Hintergründe, viele Stempel, Rückgängig ---------- */
const FCOL=['#2b1a0e','#ffffff','#e53935','#fb8c00','#fdd835','#43a047','#00acc1','#1e88e5','#8e24aa','#ff80ab','#8d6e63','#9e9e9e'];
const STAMPS=['moe','⭐','❤️','🍪','🌈','🌸','🌻','🌳','🏠','🚗','🚀','🎈','🎁','🍎','🍦','⚽','🐶','🐱','🐰','🐻','🦋','🐞','🐟','🦄','🐥','☀️','🌙','☁️','⛄','🎄','🦕','👑'];
const FBG=[{id:'weiss',e:'⬜',n:'Weiß'},{id:'papier',e:'📜',n:'Papier'},{id:'himmel',e:'☁️',n:'Himmel'},{id:'wiese',e:'🌼',n:'Wiese'},{id:'nacht',e:'🌙',n:'Nacht'},{id:'meer',e:'🐠',n:'Meer'},{id:'weltall',e:'🪐',n:'Weltall'},{id:'zimmer',e:'🛋️',n:'Kinderzimmer'},{id:'schnee',e:'⛄',n:'Schnee'},{id:'buehne',e:'🎪',n:'Bühne'}];
if(window.Giss36) FBG.push(...Giss36.BGS);
let fb=null;
function fbFilms(){ try{ return JSON.parse(localStorage.getItem('gissmoe_33_films')||'[]')||[]; }catch(e){ return []; } }
function rnd(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function bgPaint(x,id,W,H){ const R=rnd(7), g=(a,b,c,d)=>x.createLinearGradient(a,b,c,d); let gr;
 x.save(); x.globalAlpha=1; x.globalCompositeOperation='source-over';
 const cloud=(cx,cy,s)=>{ x.fillStyle='rgba(255,255,255,.95)'; [[0,0,1],[-.9,.2,.7],[.9,.2,.75],[.4,-.4,.7],[-.4,-.35,.6]].forEach(([dx,dy,r])=>{ x.beginPath(); x.arc(cx+dx*s,cy+dy*s,r*s,0,7); x.fill(); }); };
 if(id==='papier'){ x.fillStyle='#fbf3df'; x.fillRect(0,0,W,H); x.strokeStyle='rgba(80,140,220,.25)'; x.lineWidth=2; for(let y=H*0.08;y<H;y+=H*0.06){ x.beginPath(); x.moveTo(0,y); x.lineTo(W,y); x.stroke(); } x.strokeStyle='rgba(230,80,80,.35)'; x.beginPath(); x.moveTo(W*0.1,0); x.lineTo(W*0.1,H); x.stroke(); }
 else if(id==='himmel'){ gr=g(0,0,0,H); gr.addColorStop(0,'#6ec6ff'); gr.addColorStop(1,'#e3f4ff'); x.fillStyle=gr; x.fillRect(0,0,W,H); for(let i=0;i<5;i++) cloud(W*(0.12+R()*0.8),H*(0.1+R()*0.6),W*(0.05+R()*0.04)); }
 else if(id==='wiese'){ gr=g(0,0,0,H); gr.addColorStop(0,'#8fd3ff'); gr.addColorStop(.62,'#dff3ff'); x.fillStyle=gr; x.fillRect(0,0,W,H); x.fillStyle='#ffd84d'; x.beginPath(); x.arc(W*0.84,H*0.12,W*0.08,0,7); x.fill(); cloud(W*0.25,H*0.15,W*0.05);
  x.fillStyle='#7cc85a'; x.beginPath(); x.moveTo(0,H*0.66); x.quadraticCurveTo(W*0.3,H*0.58,W*0.6,H*0.66); x.quadraticCurveTo(W*0.85,H*0.72,W,H*0.64); x.lineTo(W,H); x.lineTo(0,H); x.fill(); x.fillStyle='#5fae45'; x.fillRect(0,H*0.82,W,H*0.18);
  for(let i=0;i<22;i++){ const fx=R()*W, fy=H*(0.7+R()*0.28); x.fillStyle=['#fff','#ff80ab','#ffe14d','#b39ddb'][i%4]; x.beginPath(); x.arc(fx,fy,W*0.008,0,7); x.fill(); } }
 else if(id==='nacht'){ gr=g(0,0,0,H); gr.addColorStop(0,'#0b1240'); gr.addColorStop(1,'#2d3a7a'); x.fillStyle=gr; x.fillRect(0,0,W,H); for(let i=0;i<70;i++){ x.fillStyle='rgba(255,255,255,'+(0.4+R()*0.6)+')'; x.beginPath(); x.arc(R()*W,R()*H*0.8,1+R()*2.2,0,7); x.fill(); }
  x.fillStyle='#fff6c2'; x.beginPath(); x.arc(W*0.8,H*0.15,W*0.07,0,7); x.fill(); x.fillStyle='#0f1850'; x.beginPath(); x.arc(W*0.83,H*0.13,W*0.06,0,7); x.fill(); x.fillStyle='#1a2350'; x.fillRect(0,H*0.88,W,H*0.12); }
 else if(id==='meer'){ gr=g(0,0,0,H); gr.addColorStop(0,'#5fd0f0'); gr.addColorStop(.8,'#1565c0'); x.fillStyle=gr; x.fillRect(0,0,W,H); x.fillStyle='#e9d49a'; x.beginPath(); x.moveTo(0,H*0.88); x.quadraticCurveTo(W*0.5,H*0.82,W,H*0.9); x.lineTo(W,H); x.lineTo(0,H); x.fill();
  for(let i=0;i<4;i++){ const sx=W*(0.1+i*0.27); x.strokeStyle='#2e7d32'; x.lineWidth=W*0.012; x.beginPath(); x.moveTo(sx,H*0.9); x.bezierCurveTo(sx-W*0.04,H*0.8,sx+W*0.04,H*0.75,sx,H*0.66); x.stroke(); }
  for(let i=0;i<18;i++){ x.strokeStyle='rgba(255,255,255,.6)'; x.lineWidth=2; x.beginPath(); x.arc(R()*W,R()*H*0.8,3+R()*9,0,7); x.stroke(); } }
 else if(id==='weltall'){ x.fillStyle='#090a1f'; x.fillRect(0,0,W,H); for(let i=0;i<120;i++){ x.fillStyle='rgba(255,255,255,'+(0.3+R()*0.7)+')'; x.fillRect(R()*W,R()*H,1.5+R()*2,1.5+R()*2); }
  gr=x.createRadialGradient(W*0.25,H*0.75,W*0.02,W*0.25,H*0.75,W*0.16); gr.addColorStop(0,'#ffb74d'); gr.addColorStop(1,'#e65100'); x.fillStyle=gr; x.beginPath(); x.arc(W*0.25,H*0.75,W*0.14,0,7); x.fill();
  x.strokeStyle='rgba(255,224,178,.8)'; x.lineWidth=W*0.012; x.beginPath(); x.ellipse(W*0.25,H*0.75,W*0.24,W*0.05,-0.3,0,7); x.stroke(); x.fillStyle='#90caf9'; x.beginPath(); x.arc(W*0.8,H*0.2,W*0.06,0,7); x.fill(); }
 else if(id==='zimmer'){ x.fillStyle='#ffe9c9'; x.fillRect(0,0,W,H*0.72); x.fillStyle='rgba(255,170,120,.35)'; for(let i=0;i<W;i+=W*0.08) x.fillRect(i,0,W*0.04,H*0.72); x.fillStyle='#b07a4f'; x.fillRect(0,H*0.72,W,H*0.28); x.fillStyle='#8d5a35'; for(let i=0;i<6;i++) x.fillRect(0,H*(0.76+i*0.045),W,2);
  x.fillStyle='#8fd3ff'; x.fillRect(W*0.62,H*0.1,W*0.26,H*0.26); x.strokeStyle='#fff'; x.lineWidth=W*0.012; x.strokeRect(W*0.62,H*0.1,W*0.26,H*0.26); x.beginPath(); x.moveTo(W*0.75,H*0.1); x.lineTo(W*0.75,H*0.36); x.moveTo(W*0.62,H*0.23); x.lineTo(W*0.88,H*0.23); x.stroke(); }
 else if(id==='schnee'){ gr=g(0,0,0,H); gr.addColorStop(0,'#9cc3e8'); gr.addColorStop(1,'#e8f2fb'); x.fillStyle=gr; x.fillRect(0,0,W,H); x.fillStyle='#fff'; x.beginPath(); x.moveTo(0,H*0.75); x.quadraticCurveTo(W*0.4,H*0.66,W,H*0.76); x.lineTo(W,H); x.lineTo(0,H); x.fill(); for(let i=0;i<60;i++){ x.beginPath(); x.arc(R()*W,R()*H*0.75,1.5+R()*3,0,7); x.fill(); } }
 else if(id==='buehne'){ gr=g(0,0,0,H); gr.addColorStop(0,'#5a1420'); gr.addColorStop(1,'#b8344a'); x.fillStyle=gr; x.fillRect(0,0,W,H); x.fillStyle='rgba(0,0,0,.18)'; for(let i=0;i<W;i+=W*0.07) x.fillRect(i,0,W*0.03,H*0.8); x.fillStyle='#6d4426'; x.fillRect(0,H*0.8,W,H*0.2);
  gr=x.createRadialGradient(W/2,H*0.55,W*0.05,W/2,H*0.55,W*0.45); gr.addColorStop(0,'rgba(255,240,180,.45)'); gr.addColorStop(1,'rgba(255,240,180,0)'); x.fillStyle=gr; x.fillRect(0,0,W,H); }
 else if(window.Giss36&&Giss36.bgs[id]){ Giss36.bgs[id](x,W,H,R); }
 else { x.fillStyle='#ffffff'; x.fillRect(0,0,W,H); }
 x.restore(); }
function fbSize(){ return innerHeight>innerWidth*1.05?[600,800]:[800,600]; }
/* 3.6: jedes Bild hat seinen eigenen Hintergrund (F.bg); gemalte Hintergründe werden zwischengespeichert (schwache Geräte) */
const BGC=new Map(), BGT=new Map();
function bgCanvas(id,W,H){ const k=id+'|'+W+'x'+H; let c=BGC.get(k); if(c){ BGC.delete(k); BGC.set(k,c); return c; } c=document.createElement('canvas'); c.width=W; c.height=H; try{ bgPaint(c.getContext('2d'),id,W,H); }catch(e){ console.error(e); } BGC.set(k,c); while(BGC.size>6){ const f=BGC.keys().next().value; const o=BGC.get(f); BGC.delete(f); if(o){ o.width=1; o.height=1; } } return c; }
function bgThumbUrl(id,land){ const k=id+(land?'l':'p'); let u=BGT.get(k); if(u) return u; const w=land?96:72, h=land?72:96; const t=document.createElement('canvas'); t.width=w; t.height=h; try{ bgPaint(t.getContext('2d'),id,w,h); }catch(e){} u='url('+t.toDataURL('image/jpeg',0.72)+')'; BGT.set(k,u); return u; }
const bgInfo=id=>FBG.find(b=>b.id===id)||FBG[0];
const bgOf=(s,i)=>(s.bgs&&s.bgs[i])||s.bg||'weiss';
X._bgCanvas=bgCanvas; X.filmBg=bgOf; X.bgInfo=bgInfo;
function stampRow(cat){ const row=fb.o.querySelector('.sti'); row.replaceChildren(); const C=window.Giss36&&Giss36.CATS.find(c=>c.id===cat); const items=C?C.items:STAMPS;
 items.forEach(t=>{ const b=document.createElement('button'); b.className='st'+(fb.stamp===t?' on':''); b.dataset.st=t; if(t==='moe') b.textContent='🐾 Moe'; else if(t.slice(0,2)==='v:'&&window.Giss36){ b.appendChild(Giss36.icon(t.slice(2),40)); b.title=Giss36.NAMES[t.slice(2)]||''; } else b.textContent=t; row.appendChild(b); }); fb.cat=cat; fb.o.querySelectorAll('.cats button').forEach(z=>z.classList.toggle('on',z.dataset.cat===cat)); }
function buildFB(){ const o=document.createElement('div'); o.id='fb33'; o.className='o33';
 const CATS=window.Giss36?Giss36.CATS:[{id:'alle',e:'⭐',n:'Alle',items:STAMPS}];
 o.innerHTML='<div class="hd"><b>🎬 Daumenkino</b><span class="cnt fc"></span><button class="x" aria-label="Schließen">✕</button></div>'+
 '<div class="tabs"><button data-tab="draw" class="on">✏️ Malen</button><button data-tab="stamp">🌟 Stempel</button><button data-tab="bg">🖼️ Hintergrund</button><button data-tab="film">🎞️ Film</button></div>'+
 '<div class="bar sc tb" data-p="draw">'+FCOL.map((c,i)=>'<button class="col'+(i?'':' on')+'" data-c="'+c+'" style="background:'+c+'"></button>').join('')+'<span class="sep"></span><button data-t="s">✏️</button><button data-t="m" class="on">🖍️</button><button data-t="l">🖌️</button><button data-t="e">🧽</button></div>'+
 '<div class="bar sc tb" data-p="stamp" hidden><button data-z="0">S</button><button data-z="1" class="on">M</button><button data-z="2">L</button><span class="sep"></span><span class="cats">'+CATS.map(c=>'<button class="cat" data-cat="'+c.id+'">'+c.e+' '+c.n+'</button>').join('')+'</span></div>'+
 '<div class="bar sc tb" data-p="stamp" hidden><span class="sti"></span></div>'+
 '<div class="bar sc tb" data-p="bg" hidden><button class="bgm on" data-m="from">⏩ Ab diesem Bild</button><button class="bgm" data-m="one">☝️ Nur dieses Bild</button><span class="sep"></span><span class="bgl"></span></div>'+
 '<div class="bar sc tb" data-p="film" hidden><button class="new">🆕 Neuer Film</button><button class="list">📂 Meine Filme</button><button class="mus">🎵 Musik</button><button class="phone">📲 Aufs Handy</button><button class="kino">🍿 Im Kino zeigen</button></div>'+
 '<div class="bar sv"><button class="save">💾 Speichern</button><button class="list">📂 Meine Filme</button><span class="fname"></span></div>'+
 '<div class="stage"><canvas class="draw"></canvas></div>'+
 '<div class="strip"></div>'+
 '<div class="bar sc ctl"><button class="add">➕ Bild</button><button class="dup">📄 Kopie</button><button class="undo">↶</button><button class="del">🗑️</button><button class="play">▶ Abspielen</button><button class="spd">🚶 Normal</button></div>';
 document.body.appendChild(o); ['pointerdown','pointerup','click'].forEach(ev=>o.addEventListener(ev,e=>e.stopPropagation()));
 const st35=document.createElement('style'); st35.textContent='#fb33 .sv{padding:4px 10px;gap:8px}#fb33 .sv .save{background:linear-gradient(180deg,#9be7c4,#3fb68b);border-color:#2f9a72;color:#0f3d2c;font-size:17px;min-width:150px}#fb33 .sv .fname{font:700 15px system-ui;opacity:.75;flex:1;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fb33 .strip canvas{background-size:cover;background-position:center}'+
  '#fb33 .cats,#fb33 .sti,#fb33 .bgl{display:inline-flex;gap:6px;align-items:center}#fb33 .cat{min-height:40px;padding:4px 10px}#fb33 .st canvas{display:block;pointer-events:none}#fb33 .st{min-width:50px;min-height:48px}'+
  '#fb33 .bgb{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:84px;padding:3px 3px 2px;font-size:12px;min-height:0}#fb33 .bgb i{display:block;width:78px;height:58px;border-radius:9px;background-size:cover;background-position:center;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}#fb33 .bgb.on{background:#ffe0a8}#fb33 .bgm{font-size:13px;padding:6px 8px}'+
  '#mm33 .pg .pchips{display:inline-flex;flex-wrap:nowrap;flex:none;gap:5px}#mm33 .pg .plen{white-space:nowrap}#mm33 .pgc{min-width:44px;padding:4px 6px;position:relative}#mm33 .pgc.has::after{content:"";position:absolute;right:5px;top:5px;width:8px;height:8px;border-radius:50%;background:#ff9f2e}#mm33 .pgc.on{background:#ffe0a8}#mm33 .pg button:disabled{opacity:.35}#mm33 .padd{background:#e6f8ef;border-color:#8fd1b4}#mm33 .forfilm{background:linear-gradient(180deg,#9be7c4,#3fb68b);border-color:#2f9a72;color:#0f3d2c;font-size:14px;padding:6px 10px}'+
  '@media (max-height:520px){#fb33 .hd{padding:2px 10px}#fb33 .hd b{font-size:17px}#fb33 .hd .x{width:36px;min-height:36px;height:36px}#fb33 .tabs{padding-top:3px}#fb33 .tabs button{min-height:30px;font-size:13px}#fb33 .bar{padding:3px 8px}#fb33 button{min-height:36px;padding:3px 8px}#fb33 .col{width:32px;height:32px;min-height:32px}#fb33 .st{min-height:40px;min-width:44px}#fb33 .cat{min-height:34px}#fb33 .bgb i{width:60px;height:44px}#fb33 .bgb{min-width:66px}#fb33 .strip{min-height:50px;padding:2px 8px}#fb33 .sv{position:absolute;top:3px;right:56px;z-index:4;padding:0;min-height:0}#fb33 .sv .list,#fb33 .sv .fname{display:none}#fb33 .sv .save{min-height:34px;min-width:0;font-size:15px;padding:3px 12px}#mm33 .hd{padding:2px 10px}#mm33 .bar{padding:3px 8px}#mm33 button{min-height:36px;padding:3px 8px}#mm33 .inst button{padding:2px 5px}#mm33 .moe{display:none}}'+
  '.fm36 .card.now36{outline:3px solid #3fb68b}.fm36 h4{margin:6px 2px 0;font:700 16px system-ui}.fm36 .row{display:flex;gap:8px;flex-wrap:wrap}.fm36 .row button{flex:1;min-width:130px}.fm36 .row button.on{background:#ffe0a8;border-color:#c98a4b}'; document.head.appendChild(st35);
 const cv=o.querySelector('canvas.draw'), x=cv.getContext('2d');
 fb={o,cv,x,frames:[],undo:[],cur:0,col:FCOL[0],tool:'m',stamp:null,sz:1,bg:'weiss',lastBg:'weiss',bgMode:'from',play:false,fps:6,moe:null,timer:0,W:800,H:600,id:null,name:'',changed:false,lru:[],music:null,song:null,cat:'fantasie'};
 const fit=()=>{ const st=o.querySelector('.stage'); const W=st.clientWidth-8, H=st.clientHeight-8; const s=Math.max(0.2,Math.min(W/fb.W,H/fb.H)); cv.style.width=Math.floor(fb.W*s)+'px'; cv.style.height=Math.floor(fb.H*s)+'px'; }; fb.fit=fit; addEventListener('resize',()=>{ if(o.classList.contains('show')) fit(); });
 const bgBuild=()=>{ if(fb.bgBuilt) return; fb.bgBuilt=1; const land=fb.W>fb.H; const bl=o.querySelector('.bgl'); FBG.forEach(b=>{ const z=document.createElement('button'); z.className='bgb'; z.dataset.bg=b.id; z.innerHTML='<i></i><span>'+b.e+' '+b.n+'</span>'; z.querySelector('i').style.backgroundImage=bgThumbUrl(b.id,land); bl.appendChild(z); }); syncBg(); };
  fb.bgBuild=bgBuild;
 o.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{ o.querySelectorAll('.tabs button').forEach(z=>z.classList.toggle('on',z===b)); o.querySelectorAll('.tb').forEach(p=>p.hidden=p.dataset.p!==b.dataset.tab); requestAnimationFrame(fit); if(b.dataset.tab==='draw'&&fb.tool==='stamp') setTool('m');
  if(b.dataset.tab==='stamp'&&!fb.stRow){ fb.stRow=1; stampRow(fb.cat); }
  if(b.dataset.tab==='bg'){ bgBuild(); if(!fb.saidBg){ fb.saidBg=1; clipW('Such dir einen Hintergrund aus!'); } } }));
 const setTool=t=>{ fb.tool=t; fb.stamp=null; o.querySelectorAll('[data-t]').forEach(z=>z.classList.toggle('on',z.dataset.t===t)); o.querySelectorAll('.st').forEach(z=>z.classList.remove('on')); };
 o.querySelectorAll('.col').forEach(b=>b.addEventListener('click',()=>{ fb.col=b.dataset.c; if(fb.tool==='e'||fb.stamp) setTool('m'); o.querySelectorAll('.col').forEach(z=>z.classList.toggle('on',z===b)); }));
 o.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.t)));
 o.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{ fb.sz=+b.dataset.z; o.querySelectorAll('[data-z]').forEach(z=>z.classList.toggle('on',z===b)); }));
 o.querySelector('.cats').addEventListener('click',e=>{ const b=e.target.closest('.cat'); if(b) stampRow(b.dataset.cat); });
 o.querySelector('.sti').addEventListener('click',e=>{ const b=e.target.closest('.st'); if(!b) return; fb.stamp=b.dataset.st; fb.tool='stamp'; o.querySelectorAll('[data-t]').forEach(z=>z.classList.remove('on')); o.querySelectorAll('.st').forEach(z=>z.classList.toggle('on',z===b)); });
 o.querySelectorAll('.bgm').forEach(b=>b.addEventListener('click',()=>{ fb.bgMode=b.dataset.m; o.querySelectorAll('.bgm').forEach(z=>z.classList.toggle('on',z===b)); }));
 o.querySelector('.bgl').addEventListener('click',e=>{ const b=e.target.closest('.bgb'); if(!b) return; setBg(b.dataset.bg); fb.changed=true; nameUI(); X.sfx('page_flip',0.3,{dur:0.25}); });
 let dr=null; const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*fb.W/r.width,(e.clientY-r.top)*fb.H/r.height]; };
 cv.addEventListener('pointerdown',e=>{ e.preventDefault(); if(fb.play||dr||!curF().c) return; cv.setPointerCapture(e.pointerId); const p=pos(e); pushUndo(); dirty();
  if(fb.tool==='stamp'&&fb.stamp){ stamp(fb.stamp,p); commit(); return; }
  const t=fb.tool, f=curF().c.getContext('2d'); dr={p,id:e.pointerId,f}; f.lineCap='round'; f.lineJoin='round'; f.globalCompositeOperation=t==='e'?'destination-out':'source-over'; f.strokeStyle=fb.col; f.lineWidth=t==='s'?5:t==='l'?30:t==='e'?44:13; f.beginPath(); f.moveTo(p[0],p[1]); f.lineTo(p[0]+0.1,p[1]); f.stroke(); render(); });
 cv.addEventListener('pointermove',e=>{ if(!dr||dr.id!==e.pointerId) return; const p=pos(e), f=dr.f; f.beginPath(); f.moveTo(dr.p[0],dr.p[1]); f.lineTo(p[0],p[1]); f.stroke(); dr.p=p; if(!fb.rq){ fb.rq=1; requestAnimationFrame(()=>{ fb.rq=0; render(); }); } });
 const up=e=>{ if(!dr||dr.id!==e.pointerId) return; dr.f.globalCompositeOperation='source-over'; dr=null; commit(); }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
 /* 3.5: beliebig viele Bilder – nur die zuletzt benutzten liegen ungepackt im Speicher, der Rest als PNG. 3.6: neues Bild erbt den Hintergrund */
 o.querySelector('.add').addEventListener('click',()=>{ if(fb.play) return; fb.frames.splice(fb.cur+1,0,mkF(blank(),null,curF().bg)); fb.cur++; fb.undo=[]; dirty(); touch(fb.cur); show(); X.sfx('page_flip',0.35,{dur:0.3}); });
 o.querySelector('.dup').addEventListener('click',()=>{ if(fb.play||!curF().c) return; const c=blank(); c.getContext('2d').drawImage(curF().c,0,0); fb.frames.splice(fb.cur+1,0,mkF(c,null,curF().bg)); fb.cur++; fb.undo=[]; dirty(); touch(fb.cur); show(); X.sfx('page_flip',0.35,{dur:0.3}); });
 o.querySelector('.del').addEventListener('click',async()=>{ if(fb.play) return; if(fb.frames.length<=1){ fb.frames[0]=mkF(blank(),null,fb.frames[0].bg); } else { fb.frames.splice(fb.cur,1); fb.cur=Math.max(0,fb.cur-1); } fb.undo=[]; dirty(); await ensure(fb.cur); show(); });
 o.querySelector('.undo').addEventListener('click',()=>{ const u=fb.undo.pop(); if(!u||u.F!==curF()||!u.F.c) return; const f=u.F.c.getContext('2d'); f.clearRect(0,0,fb.W,fb.H); f.drawImage(u.c,0,0); u.F.b=null; thumb(u.F); show(); });
 o.querySelector('.play').addEventListener('click',()=>{ K.V.unlock(); fb.play?fbStop():fbPlay(); });
 o.querySelector('.spd').addEventListener('click',e=>{ fb.fps=fb.fps===6?10:fb.fps===10?3:6; e.target.textContent=fb.fps===3?'🐢 Langsam':fb.fps===10?'🐇 Schnell':'🚶 Normal'; fb.changed=true; });
 o.querySelector('.new').addEventListener('click',async()=>{ fbStop(); if(fb.changed) await fbSave(true); newFilm(); });
 o.querySelectorAll('.list').forEach(b=>b.addEventListener('click',async()=>{ fbStop(); if(fb.changed) await fbSave(true); window.Giss35&&Giss35.openList({onOpen:id=>fbLoad(id),onDel:id=>{ if(id===fb.id){ fb.id=null; fb.name=''; fb.changed=true; nameUI(); } }}); }));
 o.querySelector('.save').addEventListener('click',()=>{ fbStop(); fbSave(false); });
 o.querySelector('.mus').addEventListener('click',()=>{ fbStop(); filmMusicUI(); });
 o.querySelector('.phone').addEventListener('click',async()=>{ fbStop(); await fbSave(true); const f=fb.id&&await Giss35.getFilm(fb.id); if(f) Giss35.exportUI(f); });
 o.querySelector('.kino').addEventListener('click',async()=>{ fbStop(); await fbSave(true); const id=fb.id; X.closeFilm(); if(id) Giss35.openKino(id); });
 o.querySelector('.x').addEventListener('click',X.closeFilm);
 /* Hintergrund für das aktuelle Bild setzen: „ab diesem Bild“ = auch alle folgenden Bilder derselben Szene, „nur dieses Bild“ = nur eins */
 function setBg(id,quiet){ const F=curF(); fb.lastBg=id; if(!F){ fb.bg=id; return; } const old=F.bg;
  if(fb.bgMode==='one') F.bg=id; else for(let j=fb.cur;j<fb.frames.length;j++){ const G=fb.frames[j]; if(j===fb.cur||G.bg===old) G.bg=id; else break; }
  syncBg(); if(!quiet) show(); }
 function syncBg(){ const F=curF(); fb.bg=F?F.bg:'weiss'; o.querySelectorAll('.bgb').forEach(z=>z.classList.toggle('on',z.dataset.bg===fb.bg)); const land=fb.W>fb.H; fb.frames.forEach(G=>{ if(G.t) G.t.style.backgroundImage=bgThumbUrl(G.bg,land); }); }
 fb.setBg=setBg; fb.syncBg=syncBg;
 function newFilm(){ const [W,H]=fbSize(); fb.W=W; fb.H=H; cv.width=W; cv.height=H; fb.bgBuilt=0; o.querySelector('.bgl').replaceChildren(); fb.frames=[]; fb.frames=[mkF(blank(),null,fb.lastBg||'weiss')]; fb.cur=0; fb.undo=[]; fb.lru=[0]; fb.id=null; fb.name=''; fb.changed=false; fb.fps=6; fb.music=null; o.querySelector('.spd').textContent='🚶 Normal'; if(!o.querySelector('[data-p=bg]').hidden) bgBuild(); syncBg(); nameUI(); fit(); show(); }
 fb.newFilm=newFilm; newFilm(); }
function nameUI(){ const n=fb.o.querySelector('.fname'); if(n) n.textContent=fb.name?('🎞️ '+fb.name+(fb.changed?' *':'')+(fb.music?' 🎵':'')):('🎞️ neuer Film'+(fb.music?' 🎵':'')); }
function curF(){ return fb.frames[fb.cur]; }
function dirty(){ const F=curF(); if(F) F.b=null; fb.changed=true; nameUI(); }
function blank(){ const c=document.createElement('canvas'); c.width=fb.W; c.height=fb.H; return c; }
function mkF(c,b,bg){ const F={c:c||null,b:b||null,t:null,bg:bg||'weiss'}; const tw=fb.W>fb.H?72:48, th=fb.W>fb.H?54:64; const t=document.createElement('canvas'); t.width=tw*2; t.height=th*2; t.style.width=tw+'px'; t.style.height=th+'px'; t.style.backgroundImage=bgThumbUrl(F.bg,fb.W>fb.H); F.t=t;
 t.addEventListener('click',async()=>{ if(fb.play) return; const i=fb.frames.indexOf(F); if(i<0) return; await ensure(i); fb.cur=i; fb.undo=[]; show(); }); if(c) thumb(F); return F; }
function thumb(F,src){ const s=src||F.c; if(!s) return; const x=F.t.getContext('2d'); x.clearRect(0,0,F.t.width,F.t.height); x.drawImage(s,0,0,F.t.width,F.t.height); }
function toBlob(c){ return new Promise(r=>c.toBlob(b=>r(b),'image/png')); }
async function ensure(i){ const F=fb.frames[i]; if(!F) return; if(!F.c&&F.b){ const im=await createImageBitmap(F.b); const c=blank(); c.getContext('2d').drawImage(im,0,0,fb.W,fb.H); im.close&&im.close(); F.c=c; } else if(!F.c) F.c=blank(); touch(i); }
function touch(i){ const F=fb.frames[i]; fb.lru=fb.lru.filter(f=>f!==F&&fb.frames.includes(f)); fb.lru.push(F); const MAX=12;
 while(fb.lru.length>MAX){ const old=fb.lru.shift(); if(old===curF()||!old.c) continue; (async()=>{ if(!old.b){ const c=old.c; const b=await toBlob(c); if(old.c!==c) return; old.b=b; } if(old!==curF()&&!fb.lru.includes(old)) old.c=null; })(); } }
function pushUndo(){ const F=curF(); if(!F||!F.c) return; const c=blank(); c.getContext('2d').drawImage(F.c,0,0); fb.undo.push({F,c}); if(fb.undo.length>10) fb.undo.shift(); }
function stamp(t,p){ const x=curF().c.getContext('2d'); const S=[60,110,180][fb.sz];
 if(t==='moe'){ if(fb.moe){ const h=S*1.6, w=h*fb.moe.width/fb.moe.height; x.drawImage(fb.moe,p[0]-w/2,p[1]-h/2,w,h); } }
 else if(t.slice(0,2)==='v:'&&window.Giss36){ Giss36.stamp(x,t.slice(2),p[0],p[1],S); }
 else { x.save(); x.font=S+'px system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t,p[0],p[1]); x.restore(); }
 X.sfx(['fun_boing','note_moe','fun_quack'][(Math.random()*3)|0]==='fun_boing'?'fun_boing':'note_moe',0.35,{rate:1.1+Math.random()*0.4}); if(!fb.saidSt){ fb.saidSt=1; clipW('Ein Stempel! Toll!'); } }
function commit(){ const F=curF(); if(F) thumb(F); render(); stripMark(); }
function render(){ const x=fb.x, F=curF(); x.globalCompositeOperation='source-over'; x.clearRect(0,0,fb.W,fb.H); x.drawImage(bgCanvas(F?F.bg:'weiss',fb.W,fb.H),0,0);
 if(!fb.play&&fb.cur>0){ const P=fb.frames[fb.cur-1]; x.globalAlpha=0.25; x.drawImage(P.c||P.t,0,0,fb.W,fb.H); x.globalAlpha=1; } if(F&&F.c) x.drawImage(F.c,0,0);
 const fc=fb.o.querySelector('.fc'); if(fc) fc.textContent='Bild '+(fb.cur+1)+' von '+fb.frames.length+(F&&F.bg!=='weiss'?' · '+bgInfo(F.bg).e:''); }
function strip(){ const s=fb.o.querySelector('.strip'); const want=fb.frames.map(F=>F.t); const have=[...s.children]; if(have.length!==want.length||have.some((c,i)=>c!==want[i])){ s.replaceChildren(...want); } stripMark(); }
function stripMark(){ fb.frames.forEach((F,i)=>F.t.className=i===fb.cur?'on':''); const on=curF()&&curF().t; if(on&&on.isConnected) on.scrollIntoView({inline:'nearest',block:'nearest'}); }
function show(){ if(fb.syncBg) fb.syncBg(); render(); strip(); nameUI(); }
/* ---------- 3.6: Musik fürs Video wählen ---------- */
function filmMusicUI(){ const ov=document.createElement('div'); ov.className='fl35 fm36'; ['pointerdown','pointerup','click'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation()));
 ov.innerHTML='<div class="hd"><b>🎵 Musik fürs Video</b><button class="x">✕</button></div><div class="lst"></div>'; document.body.appendChild(ov); const lst=ov.querySelector('.lst'); let hear=null; const stopHear=()=>{ if(hear){ hear.stop(); hear=null; } };
 const close=()=>{ stopHear(); ov.remove(); nameUI(); }; ov.querySelector('.x').onclick=close;
 const hearBtn=(btn,song)=>{ btn.onclick=()=>{ if(hear){ stopHear(); document.querySelectorAll('.fm36 .hr').forEach(b=>b.textContent='▶ Hören'); return; } K.V.unlock(); decode(); hear=songStart(songTrim(song),{loop:false,onEnd:()=>{ hear=null; btn.textContent='▶ Hören'; }}); if(hear) btn.textContent='⏹ Stopp'; else K.toast('Das Lied ist noch leer 🎶'); }; };
 const draw=()=>{ stopHear(); lst.replaceChildren(); const m=fb.music;
  const cur=document.createElement('div'); cur.className='card'+(m?' now36':''); cur.innerHTML=m?'<div style="font-size:40px;width:64px;text-align:center">🎵</div><div class="inf"><b></b><small></small></div><div class="act"><button class="hr">▶ Hören</button><button class="ed">✏️ Ändern</button><button class="no">🚫 Ohne Musik</button></div>':'<div style="font-size:40px;width:64px;text-align:center">🔇</div><div class="inf"><b>Noch keine Musik</b><small>Such dir unten ein Lied aus oder bau ein neues.</small></div>';
  lst.appendChild(cur);
  if(m){ cur.querySelector('b').textContent=m.name||'Lied'; cur.querySelector('small').textContent='Lied: '+fmtT(songDur(m))+' · Film: '+fmtT(fb.frames.length/fb.fps); hearBtn(cur.querySelector('.hr'),m);
   cur.querySelector('.no').onclick=()=>{ fb.music=null; fb.changed=true; draw(); nameUI(); }; cur.querySelector('.ed').onclick=()=>{ ov.remove(); X.openMusic({film:true,edit:true}); };
   const h=document.createElement('h4'); h.textContent='Wie lang soll das Video sein?'; lst.appendChild(h); const r=document.createElement('div'); r.className='row'; r.innerHTML='<button data-m="film">🎞️ So lang wie der Film<br><small>Das Lied wiederholt sich</small></button><button data-m="song">🎵 So lang wie das Lied<br><small>Der Film wiederholt sich</small></button>'; lst.appendChild(r);
   r.querySelectorAll('button').forEach(b=>{ b.classList.toggle('on',(m.mode||'film')===b.dataset.m); b.onclick=()=>{ m.mode=b.dataset.m; fb.changed=true; r.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b)); }; }); }
  const h2=document.createElement('h4'); h2.textContent='Neu'; lst.appendChild(h2); const r2=document.createElement('div'); r2.className='row'; r2.innerHTML='<button class="nw">🆕 Neues Lied bauen</button><button class="dm">🎼 Beispiel-Lied</button>'; lst.appendChild(r2);
  r2.querySelector('.nw').onclick=()=>{ ov.remove(); X.openMusic({film:true}); }; r2.querySelector('.dm').onclick=()=>{ fb.music=Object.assign(songTrim(DEMO),{name:'Beispiel-Lied',mode:(m&&m.mode)||'film'}); fb.changed=true; draw(); };
  const S=mmSongs(); const h3=document.createElement('h4'); h3.textContent='📂 Meine Lieder'; lst.appendChild(h3); if(!S.length){ const p=document.createElement('p'); p.className='empty'; p.style.margin='10px 0'; p.textContent='Noch keine Lieder gespeichert.'; lst.appendChild(p); }
  S.slice().reverse().forEach(z=>{ const tr=songTrim(z), c=document.createElement('div'); c.className='card'; c.innerHTML='<div style="font-size:34px;width:64px;text-align:center">🎶</div><div class="inf"><b></b><small>'+(z.g?z.g.length:0)+' Töne · '+fmtT(songDur(tr))+'</small></div><div class="act"><button class="hr">▶ Hören</button><button class="nm">✅ Nehmen</button></div>'; c.querySelector('b').textContent=z.name; lst.appendChild(c);
   hearBtn(c.querySelector('.hr'),z); c.querySelector('.nm').onclick=()=>{ if(!tr.g.length){ K.toast('Das Lied ist noch leer 🎶'); return; } fb.music=Object.assign(tr,{name:z.name,mode:(fb.music&&fb.music.mode)||'film'}); fb.changed=true; draw(); nameUI(); K.toast('🎵 „'+z.name+'“ ist jetzt im Film!'); }; }); };
 draw(); }
async function fbSave(quiet){ if(!window.Giss35) return; if(fb.saving) return fb.saving; const run=(async()=>{ const blobs=[]; for(const F of fb.frames){ if(!F.b&&F.c) F.b=await toBlob(F.c); if(!F.b) F.b=await toBlob(blank()); blobs.push(F.b); }
  const t=document.createElement('canvas'); t.width=160; t.height=Math.round(160*fb.H/fb.W); const tx=t.getContext('2d'); tx.drawImage(bgCanvas(fb.frames[0].bg,fb.W,fb.H),0,0,t.width,t.height); const F0=fb.frames[0]; if(F0.c) tx.drawImage(F0.c,0,0,t.width,t.height); else { const im=await createImageBitmap(F0.b); tx.drawImage(im,0,0,t.width,t.height); im.close&&im.close(); }
  if(!fb.name) fb.name=await Giss35.nextName();
  const rec={name:fb.name,t:Date.now(),fps:fb.fps,bg:fb.frames[0].bg,bgs:fb.frames.map(F=>F.bg),w:fb.W,h:fb.H,n:blobs.length,thumb:t.toDataURL('image/jpeg',0.75),frames:blobs,music:fb.music?Object.assign(songTrim(fb.music),{name:fb.music.name||'Lied',mode:fb.music.mode||'film'}):null}; if(fb.id) rec.id=fb.id;
  try{ const id=await Giss35.putFilm(rec); if(!fb.id) fb.id=id; fb.changed=false; nameUI(); if(!quiet){ K.toast('💾 „'+fb.name+'“ gespeichert! ('+blobs.length+' Bilder'+(fb.music?', mit Musik 🎵':'')+')<br>Zu finden unter 📂 Meine Filme'); clipW('Gespeichert! Super!'); } else if(quiet==='close') K.toast('💾 Dein Film „'+fb.name+'“ ist gespeichert.'); return true; }
  catch(e){ console.error(e); K.toast('😕 Speichern hat nicht geklappt – ist das Handy voll?'); return false; } })(); fb.saving=run; try{ return await run; } finally{ fb.saving=null; } }
async function fbLoad(id){ const s=await Giss35.getFilm(id); if(!s) return; fbStop(); fb.W=s.w||640; fb.H=s.h||480; fb.cv.width=fb.W; fb.cv.height=fb.H; fb.bgBuilt=0; fb.o.querySelector('.bgl').replaceChildren(); fb.frames=[];
 fb.frames=s.frames.map((b,i)=>mkF(null,b,bgOf(s,i))); fb.cur=0; fb.undo=[]; fb.lru=[]; fb.fps=s.fps||6; fb.o.querySelector('.spd').textContent=fb.fps===3?'🐢 Langsam':fb.fps===10?'🐇 Schnell':'🚶 Normal';
 fb.id=s.id; fb.name=s.name; fb.changed=false; fb.music=s.music||null; fb.lastBg=fb.frames[0]?fb.frames[0].bg:'weiss'; if(!fb.o.querySelector('[data-p=bg]').hidden) fb.bgBuild();
 await ensure(0); fb.fit(); show();
 for(let i=0;i<fb.frames.length;i++){ const F=fb.frames[i]; if(F.c) continue; try{ const im=await createImageBitmap(F.b); thumb(F,im); im.close&&im.close(); }catch(e){} if(i%4===3) await new Promise(r=>setTimeout(r,0)); } }
function fbPlay(){ if(fb.frames.length<2){ K.toast('Mal mindestens 2 Bilder! ➕'); return; } fb.play=true; fb.o.querySelector('.play').textContent='⏹ Stopp'; X.sfx('page_flip',0.5); let i=0; const x=fb.x; const pc=new Map();
 const get=async j=>{ const F=fb.frames[j]; if(!F) return null; if(F.c) return F.c; if(pc.has(j)) return pc.get(j); const im=await createImageBitmap(F.b); pc.set(j,im); if(pc.size>10){ for(const k of pc.keys()){ if(k!==j&&Math.abs(k-j)>3){ const v=pc.get(k); v.close&&v.close(); pc.delete(k); break; } } } return im; };
 const m=fb.music; const songGo=()=>{ if(fb.song){ fb.song.stop(); fb.song=null; } if(m&&fb.play){ K.V.unlock(); fb.song=songStart(m,{loop:true}); } }; songGo();
 const st=async()=>{ if(!fb.play){ pc.forEach(v=>v.close&&v.close()); return; } if(document.hidden||paused){ fbStop(); return; } const n=fb.frames.length, j=i%n, t0=performance.now(); const im=await get(j); if(!fb.play) return; if(j===0&&i>0&&m&&(m.mode||'film')==='film') songGo(); x.clearRect(0,0,fb.W,fb.H); x.drawImage(bgCanvas(fb.frames[j].bg,fb.W,fb.H),0,0); if(im) x.drawImage(im,0,0,fb.W,fb.H); get((j+1)%n); get((j+2)%n); i++; fb.timer=setTimeout(st,Math.max(5,1000/fb.fps-(performance.now()-t0))); }; st();
 if(!fb.said){ fb.said=1; clipW('Toll gemalt! Jetzt spielen wir ihn ab!'); } else if(Math.random()<0.4) clipW('Das ist ja ein richtiges Kunstwerk!'); }
function fbStop(){ if(!fb) return; fb.play=false; clearTimeout(fb.timer); if(fb.song){ fb.song.stop(); fb.song=null; } fb.o.querySelector('.play').textContent='▶ Abspielen'; render(); }
X.openFilm=function(id){ if(!fb) buildFB(); homeMusic(false); try{ fb.moe=GissWear.snap(); }catch(e){} fb.o.classList.add('show'); K.st.busy=true; K.V.unlock(); requestAnimationFrame(()=>{ fb.fit(); show(); }); if(typeof id==='number') fbLoad(id); setTimeout(()=>clipW('Wir malen einen Film! Bild für Bild!'),300); };
X.closeFilm=async function(){ if(!fb) return; fbStop(); /* 3.5: nichts geht verloren – beim Schließen automatisch speichern */ const ink=fb.frames.length>1||fb.changed; if(fb.changed&&ink) await fbSave('close'); fb.o.classList.remove('show'); K.st.busy=false; K.interact(); if(isHome()) homeMusic(true); };
X._bgPaint=bgPaint; X.homeMusic=homeMusic;
X._fb=()=>fb&&{n:fb.frames.length,cur:fb.cur,play:fb.play,bg:fb.bg,bgs:fb.frames.map(F=>F.bg),music:fb.music&&{name:fb.music.name,pages:fb.music.pages,mode:fb.music.mode},W:fb.W,H:fb.H,id:fb.id,name:fb.name,changed:fb.changed,loaded:fb.frames.filter(F=>F.c).length,cssW:fb.cv.clientWidth,cssH:fb.cv.clientHeight,vw:innerWidth,vh:innerHeight,ink:(()=>{ const c=fb.frames[fb.cur].c; if(!c) return -1; const d=c.getContext('2d').getImageData(0,0,fb.W,fb.H).data; let n=0; for(let i=3;i<d.length;i+=16) if(d[i]>0) n++; return n; })()};
X._fbSave=q=>fbSave(q); X._fbLoad=id=>fbLoad(id); X._fbSet=o=>{ if(!fb) return; Object.assign(fb,o); };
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
