/* Giß-Moe 3.5.1 – Ton-Wächter (wird VOR allen anderen Skripten geladen).
   Jeder Tonstart im ganzen Spiel läuft hier durch (Web-Audio-Quellen + <audio>):
   - gleicher Klang nicht neu starten, solange er noch läuft, und höchstens alle 2 s (im ruhigen Spiel)
   - Wachhund: zu viele Starts pro Sekunde -> alles stoppen, kurz sperren
   - App im Hintergrund -> alles stoppen + AudioContext anhalten; beim Zurückkommen nichts nachholen
   - hängender AudioContext (Uhr bleibt stehen = Android wiederholt den letzten Puffer = „Brummen/Rattern“) -> stoppen, neu starten, notfalls neu anlegen */
(function(){
'use strict';
if(window.GissAudioGuard) return;
/* Achtung: AudioBufferSourceNode hat ein EIGENES start() – beide Prototypen müssen bewacht werden */
const PROTOS=[AudioScheduledSourceNode.prototype]; if(Object.prototype.hasOwnProperty.call(AudioBufferSourceNode.prototype,'start')) PROTOS.push(AudioBufferSourceNode.prototype);
const ORIG=new Map(PROTOS.map(p=>[p,{start:p.start,stop:Object.prototype.hasOwnProperty.call(p,'stop')?p.stop:null}]));
const STOP=function(){ const o=(this instanceof AudioBufferSourceNode&&ORIG.get(AudioBufferSourceNode.prototype)&&ORIG.get(AudioBufferSourceNode.prototype).stop)||ORIG.get(AudioScheduledSourceNode.prototype).stop; return o.apply(this,arguments); };
const START=function(){ const o=(this instanceof AudioBufferSourceNode&&ORIG.get(AudioBufferSourceNode.prototype))?ORIG.get(AudioBufferSourceNode.prototype).start:ORIG.get(AudioScheduledSourceNode.prototype).start; return o.apply(this,arguments); };
const ACTIVE=new Set(), MEDIA=new Set(), PER=new Map(), LOG=[];
let seq=0, blockUntil=0, secN=0, secSynth=0, secT=performance.now(), hot=0, bg=false;
const now=()=>performance.now();
const K=()=>window.GM&&GM.k;
/* „locker“ = Spiel, Moe-Musik, Daumenkino usw.: da sind schnelle Wiederholungen gewollt (Noten, Kugeln) */
const relaxed=()=>{ const k=K(); return !!(k&&k.st&&(k.st.game||k.st.busy||k.st.wimmel)); };
function log(m){ const e=new Date().toISOString().slice(11,19)+' '+m; LOG.push(e); if(LOG.length>30) LOG.shift(); try{ localStorage.setItem('gissmoe_audiolog',JSON.stringify(LOG)); }catch(x){} try{ console.warn('[Ton-Wächter] '+m); }catch(x){} }
function bufId(b){ if(!b) return null; if(!b.__gid) b.__gid='b'+(++seq)+'_'+b.duration.toFixed(2); return b.__gid; }
function stopAll(why){ let n=0; ACTIVE.forEach(s=>{ try{ s.onended=null; STOP.call(s,0); n++; }catch(e){} }); ACTIVE.clear(); MEDIA.forEach(a=>{ try{ if(!a.paused){ a.pause(); n++; } }catch(e){} });
 try{ window.GissFun&&GissFun.stopAll&&GissFun.stopAll(); }catch(e){} try{ window.speechSynthesis&&speechSynthesis.cancel(); }catch(e){} if(why&&n) log('alles gestoppt ('+why+', '+n+')'); return n; }
/* geschluckter Start: so tun, als wäre der Ton sofort zu Ende (sonst zählen Stimmen-Zähler hoch und Moe verstummt) */
function swallow(n){ setTimeout(()=>{ try{ n.dispatchEvent(new Event('ended')); }catch(e){} },0); }
function trip(why,ms){ blockUntil=now()+(ms||1500); log('Wachhund: '+why); stopAll('wachhund'); }
const gStart=function(when,off,dur){
 const t=now(); if(bg||t<blockUntil){ swallow(this); return; } /* still schlucken – nie Fehler werfen */
 const isBuf=this instanceof AudioBufferSourceNode, b=isBuf?this.buffer:null, id=b&&b.duration>0.05&&b!==(K()&&K().V&&K().V.nb)?bufId(b):null;
 if(t-secT>=1000){ secT=t; secN=0; secSynth=0; }
 secN++; if(!id) secSynth++;
 const rx=relaxed();
 if(id){ let r=PER.get(id); if(!r){ r={last:-1e9,end:0,n:0,w:t}; PER.set(id,r); }
  if(t-r.w>1000){ r.w=t; r.n=0; } r.n++;
  if(!rx){ if(t<r.end-30||t-r.last<2000){ swallow(this); return; } } /* ruhiges Spiel: kein Neustart, solange er läuft; min. 2 s Abstand */
  else if(r.n>60){ if(r.n===61) log('Klang '+id+' >60×/s – gesperrt'); r.last=t; r.end=t+3000; swallow(this); return; }
  r.last=t; const rate=(this.playbackRate&&this.playbackRate.value)||1; r.end=this.loop?t+600000:t+((dur!=null?dur:b.duration-(off||0))/Math.max(0.1,rate))*1000; }
 const lim=rx?400:60; if(secN>lim){ hot++; trip(secN+' Starts in 1 s'+(rx?' (Spiel)':''),1500); swallow(this); return; }
 ACTIVE.add(this); const self=this; this.addEventListener('ended',()=>{ ACTIVE.delete(self); if(id){ const r=PER.get(id); if(r&&r.end>now()) r.end=now(); } });
 return START.apply(this,arguments); };
const gStop=function(){ ACTIVE.delete(this); try{ return STOP.apply(this,arguments); }catch(e){} };
PROTOS.forEach(p=>{ p.start=gStart; if(ORIG.get(p).stop) p.stop=gStop; });
/* suspend()/resume() nie überlappend: schnelle Wechsel (Sichtbarkeit + pagehide + App-Pause + Tippen) können auf Android
   den Audio-Ausgang hängen lassen – dann wiederholt das Gerät den letzten Puffer als Rattern. Alles in eine Kette, nur der letzte Wunsch zählt. */
const ACP=(window.AudioContext||window.webkitAudioContext).prototype, SUS=ACP.suspend, RES=ACP.resume;
function ctl(c,want){ c.__want=want; const run=()=>{ if(c.state==='closed') return Promise.resolve(); const w=c.__want; if(w==='run'&&c.state==='running') return Promise.resolve(); if(w==='sus'&&c.state==='suspended') return Promise.resolve();
  return (w==='run'?RES:SUS).call(c).catch(()=>{}); };
 c.__q=(c.__q||Promise.resolve()).then(()=>new Promise(r=>setTimeout(r,60))).then(run); return c.__q; }
ACP.suspend=function(){ return ctl(this,'sus'); };
ACP.resume=function(){ if(bg) return Promise.resolve(); return ctl(this,'run'); };
/* <audio>-Elemente */
const MP=HTMLMediaElement.prototype, PLAY=MP.play;
MP.play=function(){ const t=now(); MEDIA.add(this); const src=this.currentSrc||this.src||'';
 if(bg||t<blockUntil) return Promise.resolve();
 let r=PER.get(src); if(!r){ r={last:-1e9,n:0,w:t}; PER.set(src,r); } if(t-r.w>1000){ r.w=t; r.n=0; } r.n++;
 if(r.n>4){ if(r.n===5) log('<audio> '+src.split('/').pop()+' >4×/s – gesperrt'); try{ this.pause(); }catch(e){} return Promise.resolve(); }
 if(!this.loop&&!relaxed()&&t-r.last<2000&&MEDIA_PLAYING(src)) return Promise.resolve();
 r.last=t; return PLAY.apply(this,arguments); };
function MEDIA_PLAYING(src){ for(const a of MEDIA){ if(!a.paused&&!a.ended&&(a.currentSrc||a.src)===src) return true; } return false; }
/* Hintergrund / Vordergrund */
function goBg(){ if(bg) return; bg=true; stopAll('hintergrund'); try{ window.Giss33&&Giss33.pause&&Giss33.pause(); }catch(e){} const k=K(); try{ k&&k.V&&k.V.ctx&&k.V.ctx.state==='running'&&k.V.ctx.suspend(); }catch(e){} }
function goFg(){ if(!bg) return; bg=false; blockUntil=now()+400; /* geplante Alt-Töne verfallen */ PER.forEach(r=>{ r.end=0; }); try{ window.Giss33&&Giss33.resume&&Giss33.resume(); }catch(e){} stall.n=0; stall.ct=-1; }
document.addEventListener('visibilitychange',()=>{ document.hidden?goBg():goFg(); });
addEventListener('pagehide',goBg); addEventListener('freeze',goBg); addEventListener('pageshow',()=>{ if(!document.hidden) goFg(); }); addEventListener('resume',()=>{ if(!document.hidden) goFg(); });
/* hängender AudioContext: Uhr steht, obwohl „running“ */
const stall={ct:-1,n:0,fix:0};
setInterval(()=>{ const k=K(), V=k&&k.V, c=V&&V.ctx; if(!c||bg||document.hidden) return;
 if(secN===0&&now()-secT>1000){ secT=now(); secSynth=0; }
 if(c.state!=='running'){ stall.ct=-1; stall.n=0; return; }
 const ct=c.currentTime; if(stall.ct>=0&&ct-stall.ct<0.25){ stall.n++; } else stall.n=0; stall.ct=ct;
 if(stall.n===2){ stall.fix++; log('AudioContext hängt (Uhr steht) – Neustart '+stall.fix); stopAll('hänger'); try{ c.suspend().then(()=>setTimeout(()=>{ if(!bg) c.resume().catch(()=>{}); },300)).catch(()=>{}); }catch(e){} }
 if(stall.n>=5){ log('AudioContext neu angelegt'); stall.n=0; stopAll('hänger'); try{ c.close(); }catch(e){} V.ctx=null; V.out=null; V.comp=null; try{ V.unlock(); }catch(e){} }
},1000);
/* Moe-Laute (Synth): jeder Laut höchstens alle 2 s im ruhigen Spiel, im Spiel min. 150 ms */
function wrapVoice(V){ if(!V||V.__g351) return; V.__g351=1; const last={}, dummy={dur:0.3,mouth:[]};
 const SLOW=['whine','snore','purr','sneeze','burp','yawn','giggle','panic','sing','chime'], FAST=['chomp','pop','clap'];
 SLOW.concat(FAST).forEach(n=>{ const f=V[n]; if(typeof f!=='function') return; V[n]=function(){ const t=now(), min=relaxed()?150:(FAST.includes(n)?150:2000); if(bg||t<blockUntil||(last[n]&&t-last[n]<min)) return dummy; last[n]=t; return f.apply(this,arguments)||dummy; }; }); }
window.GissAudioGuard={stopAll,trip,log:()=>LOG.slice(),wrapVoice,stats:()=>({active:ACTIVE.size,media:[...MEDIA].filter(a=>!a.paused).length,secN,blockUntil,bg,stall:Object.assign({},stall)}),_bg:goBg,_fg:goFg};
})();
