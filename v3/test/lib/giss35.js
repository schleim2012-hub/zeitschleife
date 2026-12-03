/* Giß-Moe 3.5 (Wunschliste 19.11.2026): neue Kleidung + Outfit-Sets, Leerlauf-Ton-Wächter (kein hängendes Stöhnen mehr),
   Filme dauerhaft speichern (IndexedDB, unbegrenzt viele Bilder), Film aufs Handy (GIF in die Galerie), Kinosaal mit Film-Player. */
(function(){
const X={}; let K=null; const wait=ms=>new Promise(r=>setTimeout(r,ms)); const $=id=>document.getElementById(id);
function clipW(text,extra){ const GF=window.GissFun; const c=GF&&GF.clip&&GF.clip(text); if(c){ K.bubble(text,c.dur); K.mouthPlay(c); return wait(c.dur*1000+(extra==null?250:extra)); } return wait(K.say(text)*1000+(extra==null?250:extra)); }
X.clipW=clipW;

/* =====================================================================================
   1) Kleidung – registriert VOR GissWear.init (Skript lädt vor dem Haupt-Skript)
   ===================================================================================== */
function wearItems(){ const WL=window.GissWear&&GissWear.lib; if(!WL) return; const {ITEMS,SLOTS,std,tex,shell,ptAt,FUR,onHead,stick}=WL; const T=(window.AFRAME&&AFRAME.THREE)||window.THREE; if(!T) return; const KK=()=>K||(window.GM&&GM.k); const PI=Math.PI;
 const add=(slot,it)=>{ ITEMS[slot]=ITEMS[slot]||[]; if(!ITEMS[slot].some(x=>x.id===it.id)) ITEMS[slot].push(it); };
 const knit=(base,draw,w,h)=>tex((x,W,H)=>{ x.fillStyle=base; x.fillRect(0,0,W,H); if(draw) draw(x,W,H); const im=x.getImageData(0,0,W,H), d=im.data; for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++){ const i=(yy*W+xx)*4, k=((xx%6<3)^((yy>>2)%2))?9:-9, n=(Math.random()-0.5)*12; d[i]+=k+n; d[i+1]+=k+n; d[i+2]+=k+n; } x.putImageData(im,0,0); },w||512,h||256);
 const gloss=(c,o)=>std(c,Object.assign({roughness:0.28,clearcoat:1,clearcoatRoughness:0.12},o||{}));
 const soft=(c,o)=>new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:0.9,sheen:0.8,sheenColor:new T.Color(0xffffff),sheenRoughness:0.5},o||{}));
 /* Kopf-Grundform in Hut-Koordinaten (wie Bommelmütze): Kuppel r≈0.16 */
 const dome=(m,r,sy)=>{ const d=new T.Mesh(new T.SphereGeometry(r||0.162,40,18,0,PI*2,0,PI/2),m); d.scale.y=sy||0.85; return d; };

 /* ---------- Hüte ---------- */
 add('hat',{id:'suedwester',e:'🌧️',n:'Regenhut',say:'Jetzt kann ich in Pfützen springen!',make(){ const g=new T.Group(), m=gloss(0xffcf1f,{side:T.DoubleSide});
   g.add(dome(m,0.165,0.8));
   const pts=[]; for(let i=0;i<=10;i++){ const v=i/10; pts.push(new T.Vector2(0.158+v*0.13,-v*0.035-v*v*0.03)); } const brim=new T.Mesh(new T.LatheGeometry(pts,48),m);
   const P=brim.geometry.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i), z=P.getZ(i), r=Math.hypot(x,z); if(z<0){ const k=Math.max(0,r-0.158)/0.13; P.setY(i,P.getY(i)-(-z/r)*k*0.05); } } brim.geometry.computeVertexNormals(); g.add(brim);
   const seam=new T.Mesh(new T.TorusGeometry(0.162,0.006,8,48),gloss(0xf0b400)); seam.rotation.x=PI/2; seam.position.y=0.004; g.add(seam);
   g.position.y=-0.01; return g; }});
 add('hat',{id:'baskenmuetze',e:'🍂',n:'Herbstmütze',say:'Kuschelig warm für den Herbst!',make(){ const g=new T.Group(); const t=knit('#c8642a',(x,W,H)=>{ x.fillStyle='rgba(120,50,20,.25)'; for(let i=0;i<W;i+=16) x.fillRect(i,0,6,H); },128,128);
   const m=new T.MeshPhysicalMaterial({map:t,roughness:1,sheen:0.7,sheenColor:new T.Color(0xffd0a0),sheenRoughness:0.6});
   const top=new T.Mesh(new T.SphereGeometry(0.2,40,20),m); top.scale.set(1,0.32,1); top.position.set(0.02,0.07,0); top.rotation.z=-0.12; g.add(top);
   const band=new T.Mesh(new T.TorusGeometry(0.155,0.022,12,48),new T.MeshPhysicalMaterial({color:0x8a3c18,roughness:1,sheen:0.5})); band.rotation.x=PI/2; band.position.y=0.012; g.add(band);
   const st=new T.Mesh(new T.CylinderGeometry(0.008,0.012,0.04,10),new T.MeshPhysicalMaterial({color:0x7a3414,roughness:1})); st.position.set(0.0,0.14,0); g.add(st);
   /* kleines Ahornblatt als Anstecker */
   const leaf=new T.Shape(); const L=[[0,0.05],[0.012,0.022],[0.04,0.03],[0.028,0.008],[0.045,-0.008],[0.015,-0.012],[0.01,-0.04],[0,-0.025],[-0.01,-0.04],[-0.015,-0.012],[-0.045,-0.008],[-0.028,0.008],[-0.04,0.03],[-0.012,0.022]]; L.forEach((p,i)=>i?leaf.lineTo(p[0],p[1]):leaf.moveTo(p[0],p[1]));
   const lf=new T.Mesh(new T.ExtrudeGeometry(leaf,{depth:0.004,bevelEnabled:true,bevelSize:0.002,bevelThickness:0.002,bevelSegments:1}),std(0xe8a020,{roughness:0.5,clearcoat:0.6})); lf.position.set(0.1,0.03,0.12); lf.rotation.set(-0.2,0.6,0.3); g.add(lf);
   return g; }});
 add('hat',{id:'kappy',e:'🧢',n:'Kappy',say:'Mit Kappy bin ich voll cool!',make(){ const g=new T.Group(); const t=tex((x,W,H)=>{ x.fillStyle='#e63946'; x.fillRect(0,0,W,H); x.fillStyle='#ffffff'; x.fillRect(W*0.40,0,W*0.2,H); x.strokeStyle='rgba(0,0,0,.18)'; x.lineWidth=2; for(let i=0;i<6;i++){ x.beginPath(); x.moveTo(i*W/6,0); x.lineTo(i*W/6,H); x.stroke(); }
     x.fillStyle='#ffd23f'; x.font='bold 46px system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('★',W*0.5,H*0.58); },256,128);
   const m=std(0xffffff,{map:t,roughness:0.75,clearcoat:0.1}); const d=dome(m,0.166,0.74); d.rotation.y=PI/2; g.add(d);
   const brim=new T.Mesh(new T.CylinderGeometry(0.17,0.17,0.012,40,1,false,-1.05,2.1),std(0xc1121f,{roughness:0.6,clearcoat:0.2})); brim.position.set(0,0.006,0.075); brim.scale.set(0.95,1,1.05); brim.rotation.x=0.12; g.add(brim);
   const b=new T.Mesh(new T.SphereGeometry(0.018,12,8),std(0xc1121f)); b.position.y=0.123; g.add(b); return g; }});
 add('hat',{id:'froschmuetze',e:'🐸',n:'Froschmütze',say:'Quak, quak! Ich bin ein Frosch!',make(){ const g=new T.Group(); const t=knit('#4caf50',null,128,128);
   const m=new T.MeshPhysicalMaterial({map:t,roughness:1,sheen:0.8,sheenColor:new T.Color(0xd0ffd0),sheenRoughness:0.5}); g.add(dome(m,0.168,0.88));
   const rim=new T.Mesh(new T.TorusGeometry(0.163,0.026,12,48),new T.MeshPhysicalMaterial({color:0x2e8b3a,roughness:1,sheen:0.6})); rim.rotation.x=PI/2; rim.position.y=0.01; g.add(rim);
   const white=std(0xffffff,{roughness:0.25,clearcoat:1}), black=std(0x111111,{roughness:0.1,clearcoat:1});
   [-1,1].forEach(s=>{ const lid=new T.Mesh(new T.SphereGeometry(0.06,20,14),m); lid.position.set(s*0.075,0.125,0.035); g.add(lid); const e=new T.Mesh(new T.SphereGeometry(0.046,20,14),white); e.position.set(s*0.075,0.135,0.065); g.add(e);
     const p=new T.Mesh(new T.SphereGeometry(0.022,14,10),black); p.position.set(s*0.075,0.14,0.105); g.add(p); const hl=new T.Mesh(new T.SphereGeometry(0.007,8,6),white); hl.position.set(s*0.075+0.008,0.152,0.124); g.add(hl); });
   const smile=new T.Mesh(new T.TorusGeometry(0.06,0.007,8,24,PI*0.8),std(0x1b5e20,{roughness:0.6})); smile.position.set(0,0.085,0.135); smile.rotation.set(0.5,0,PI+PI*0.1); g.add(smile);
   [-1,1].forEach(s=>{ const ch=new T.Mesh(new T.SphereGeometry(0.018,12,8),std(0xff8fab,{roughness:0.8,clearcoat:0})); ch.scale.set(1,0.6,0.4); ch.position.set(s*0.1,0.07,0.125); g.add(ch); });
   return g; }});

 /* ---------- Gesicht: Schnurrbart (neuer Platz) ---------- */
 SLOTS.face={n:'Gesicht',parent:'head',pos:()=>{ const B=KK().G.LM.beak; return [B[0],B[1]+0.034,B[2]+0.004]; },rot:[0,0,0]};
 add('face',{id:'schnurrbart',e:'🥸',n:'Schnurrbart',say:'Oh là là! Mein schicker Schnurrbart!',make(){ const g=new T.Group(); const m=soft(0x4a2c18,{roughness:0.85,sheenColor:new T.Color(0xc89060)});
   [-1,1].forEach(s=>{ const pts=[]; for(let i=0;i<=8;i++){ const v=i/8; pts.push(new T.Vector3(s*(0.008+v*0.085),-0.004-Math.sin(v*PI)*0.012+Math.pow(v,3)*0.032,-v*v*0.03)); }
     const curve=new T.CatmullRomCurve3(pts); const n=14; for(let i=0;i<n;i++){ const v=i/(n-1), p=curve.getPoint(v); const r=0.021*(1-0.72*v)+0.004; const b=new T.Mesh(new T.SphereGeometry(r,14,10),m); b.position.copy(p); b.scale.set(1.25,0.8,0.7); g.add(b); }
     const tip=new T.Mesh(new T.SphereGeometry(0.008,10,8),m); tip.position.copy(curve.getPoint(1)).add(new T.Vector3(s*0.004,0.008,-0.002)); g.add(tip); });
   return g; }});

 /* ---------- Brille: Taucherbrille ---------- */
 add('glasses',{id:'taucher',e:'🥽',n:'Taucherbrille',make(){ const g=new T.Group(); const E=KK().G.LM.eyeL, dx=Math.abs(E[0])*1.06; const fm=gloss(0x00a8e8), lm=new T.MeshPhysicalMaterial({color:0xbfefff,transparent:true,opacity:0.35,roughness:0.02,clearcoat:1});
   [-1,1].forEach(s=>{ const l=new T.Mesh(new T.CircleGeometry(0.07,32),lm); l.scale.set(1.15,0.88,1); l.position.set(s*dx,0,0.006); g.add(l); const f=new T.Mesh(new T.TorusGeometry(0.072,0.014,10,40),fm); f.scale.set(1.15,0.88,1); f.position.set(s*dx,0,0.006); g.add(f);
     const arm=new T.Mesh(new T.BoxGeometry(0.014,0.03,0.17),new T.MeshPhysicalMaterial({color:0x1d3557,roughness:0.7})); arm.position.set(s*(dx+0.085),0,-0.075); arm.rotation.y=-s*0.25; g.add(arm); });
   const br=new T.Mesh(new T.BoxGeometry(0.05,0.014,0.014),fm); br.position.set(0,0,0.01); g.add(br); return g; }});

 /* ---------- Körper ---------- */
 add('body',{id:'regenjacke',e:'🧥',n:'Regenjacke',say:'Jetzt kann ich in Pfützen springen!',make(){ const g=new T.Group(); const m=gloss(0xffcf1f,{side:T.DoubleSide});
   const y0=0.1, y1=0.47, off=(y,th,v)=>FUR+0.008+Math.sin(v*PI)*0.012+Math.max(0,0.18-y)*0.12; g.add(new T.Mesh(shell(y0,y1,0,PI*2,off,28,96),m));
   const dark=gloss(0xf0b400,{side:T.DoubleSide}); g.add(new T.Mesh(shell(y0-0.012,y0+0.02,0,PI*2,(y,th,v)=>off(y0,th,0)+0.006,3,96),dark));
   g.add(new T.Mesh(shell(y1-0.015,y1+0.045,0.25,PI*2-0.25,(y,th,v)=>FUR+0.014+v*0.035,4,80),dark));
   const refl=std(0xdfe6ee,{metalness:0.7,roughness:0.25,side:T.DoubleSide}); g.add(new T.Mesh(shell(0.2,0.222,0,PI*2,(y,th,v)=>off(0.21,th,(0.21-y0)/(y1-y0))+0.004,2,96),refl));
   const tg=std(0x6b4423,{roughness:0.5,clearcoat:0.5}); [0.4,0.33,0.26,0.17].forEach(y=>{ const b=new T.Mesh(new T.CapsuleGeometry(0.008,0.03,4,8),tg); b.rotation.z=PI/2; b.position.copy(ptAt(y,0,off(y,0,(y-y0)/(y1-y0))+0.012)); g.add(b); });
   [-1,1].forEach(s=>{ const pk=new T.Mesh(shell(0.16,0.25,s*0.7-0.28,s*0.7+0.28,(y,th,v)=>off(y,th,(y-y0)/(y1-y0))+0.006,4,12),dark); g.add(pk); });
   return g; }});
 add('body',{id:'herbstpulli',e:'🍁',n:'Herbstpulli',say:'Kuschelig warm für den Herbst!',make(){ const g=new T.Group();
   const t=knit('#d9822b',(x,W,H)=>{ const band=y=>{ x.fillStyle='#7b3f16'; x.fillRect(0,y,W,16); x.fillStyle='#f3d9a8'; for(let i=0;i<W/16;i++){ x.fillRect(i*16+6,y+5,5,5); } }; band(H*0.08); band(H*0.8);
     for(let i=0;i<7;i++){ const cx=(i+0.5)*W/7, cy=H*0.47; x.save(); x.translate(cx,cy); x.rotate((i%2?0.3:-0.3)); x.fillStyle=i%2?'#a33a12':'#f2b134'; x.beginPath(); for(let k=0;k<10;k++){ const a=-PI/2+k*PI/5, r=k%2?11:26; x.lineTo(Math.cos(a)*r,Math.sin(a)*r); } x.closePath(); x.fill(); x.fillStyle='#6b3410'; x.fillRect(-2,10,4,16); x.restore(); } });
   const m=new T.MeshPhysicalMaterial({map:t,roughness:1,sheen:0.7,sheenColor:new T.Color(0xffd8b0),sheenRoughness:0.6,side:T.DoubleSide});
   const y0=0.12, y1=0.47, off=(y,th,v)=>FUR+0.01+Math.sin(v*PI)*0.012; g.add(new T.Mesh(shell(y0,y1,0,PI*2,off,28,96),m));
   const rib=new T.MeshPhysicalMaterial({color:0x8a4518,roughness:1,sheen:0.5,side:T.DoubleSide});
   g.add(new T.Mesh(shell(y0-0.012,y0+0.025,0,PI*2,(y,th)=>FUR+0.016+Math.sin(th*60)*0.002,3,160),rib));
   g.add(new T.Mesh(shell(y1-0.01,y1+0.04,0,PI*2,(y,th,v)=>FUR+0.014+v*0.012+Math.sin(th*60)*0.002,4,160),rib));
   return g; }});
 add('body',{id:'badehose',e:'🩳',n:'Badehose',say:'Ab ins Wasser! Platsch!',make(){ const g=new T.Group();
   const t=tex((x,W,H)=>{ x.fillStyle='#1e88e5'; x.fillRect(0,0,W,H); x.fillStyle='#ffffff'; for(let i=0;i<W;i+=48) x.fillRect(i,0,14,H); x.fillStyle='rgba(255,210,63,.95)'; for(let i=24;i<W;i+=48){ x.beginPath(); x.arc(i+7,H*0.55,6,0,7); x.fill(); } },512,64);
   const m=std(0xffffff,{map:t,roughness:0.5,clearcoat:0.4,side:T.DoubleSide}); const y0=0.025, y1=0.16, off=(y,th,v)=>FUR+0.006+Math.sin(v*PI)*0.008;
   g.add(new T.Mesh(shell(y0,y1,0,PI*2,off,10,96),m)); const wb=std(0x0d47a1,{roughness:0.5,clearcoat:0.3,side:T.DoubleSide}); g.add(new T.Mesh(shell(y1-0.012,y1+0.012,0,PI*2,()=>FUR+0.012,2,96),wb));
   const cord=std(0xffffff,{roughness:0.7,clearcoat:0}); [-1,1].forEach(s=>{ const p=ptAt(y1-0.006,s*0.06,FUR+0.02); const pts=[p,p.clone().add(new T.Vector3(s*0.012,-0.03,0.012)),p.clone().add(new T.Vector3(s*0.008,-0.055,0.01))]; g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,0.004,6),cord)); });
   return g; }});
 add('body',{id:'badeanzug',e:'🩱',n:'Badeanzug',say:'Ab ins Wasser! Platsch!',make(){ const g=new T.Group();
   const t=tex((x,W,H)=>{ x.fillStyle='#ff5d8f'; x.fillRect(0,0,W,H); x.fillStyle='rgba(255,255,255,.95)'; for(let i=0;i<20;i++) for(let j=0;j<6;j++){ x.beginPath(); x.arc((i+(j%2)*0.5)*W/20,(j+0.5)*H/6,6,0,7); x.fill(); } },512,192);
   const m=std(0xffffff,{map:t,roughness:0.4,clearcoat:0.6,sheen:0.4,side:T.DoubleSide}); const y0=0.03, y1=0.41, off=(y,th,v)=>FUR+0.005+Math.sin(v*PI)*0.01;
   g.add(new T.Mesh(shell(y0,y1,0,PI*2,off,26,96),m));
   const fr=std(0x5ed6ff,{roughness:0.5,clearcoat:0.5,side:T.DoubleSide}); g.add(new T.Mesh(shell(y0-0.03,y0+0.005,0,PI*2,(y,th,v)=>FUR+0.012+Math.sin(th*24)*0.008+(1-v)*0.02,4,160),fr));
   [-1,1].forEach(s=>{ const pts=[ptAt(0.4,s*0.5,FUR*0.75),ptAt(0.46,s*0.8,FUR*0.5),ptAt(0.48,s*1.57,FUR*0.4),ptAt(0.46,s*2.35,FUR*0.5),ptAt(0.4,s*2.6,FUR*0.75)]; g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,0.011,8),fr)); });
   const bow=new T.Group(); [-1,1].forEach(s=>{ const l=new T.Mesh(new T.ConeGeometry(0.035,0.065,4),fr); l.rotation.z=s*PI/2; l.position.x=s*0.032; l.scale.z=0.4; bow.add(l); }); bow.add(new T.Mesh(new T.SphereGeometry(0.014,10,8),fr)); bow.position.copy(ptAt(0.39,0,FUR+0.022)); g.add(bow);
   return g; }});
 add('body',{id:'ballkleid',e:'👸',n:'Ballkleid',say:'Darf ich bitten? Wir tanzen!',make(){ const g=new T.Group();
   const t=tex((x,W,H)=>{ const gr=x.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#b07cff'); gr.addColorStop(1,'#e9d4ff'); x.fillStyle=gr; x.fillRect(0,0,W,H); for(let i=0;i<260;i++){ x.fillStyle='rgba(255,255,255,'+(0.4+Math.random()*0.6)+')'; x.beginPath(); x.arc(Math.random()*W,Math.random()*H,Math.random()*1.8+0.4,0,7); x.fill(); } },512,256);
   const m=std(0xffffff,{map:t,roughness:0.35,clearcoat:0.5,sheen:1,sheenColor:new T.Color(0xf3e0ff),sheenRoughness:0.35,iridescence:0.25,side:T.DoubleSide});
   const y0=0.0, y1=0.44, fl=y=>Math.max(0,0.3-y)*0.95; const off=(y,th,v)=>FUR+0.004+fl(y)+(y<0.3?Math.sin(th*12)*0.01*(0.3-y)/0.3:0);
   g.add(new T.Mesh(shell(y0,y1,0,PI*2,off,34,128),m));
   const tulle=new T.MeshPhysicalMaterial({color:0xfff0ff,transparent:true,opacity:0.45,roughness:0.6,sheen:1,sheenColor:new T.Color(0xffffff),side:T.DoubleSide,depthWrite:false});
   g.add(new T.Mesh(shell(0.0,0.28,0,PI*2,(y,th,v)=>off(y,th,v)+0.012+Math.sin(th*18+y*20)*0.008,20,160),tulle));
   const sat=std(0x8a4fe0,{roughness:0.25,clearcoat:1,side:T.DoubleSide}); g.add(new T.Mesh(shell(0.29,0.315,0,PI*2,()=>FUR+0.012,2,128),sat));
   const gold=std(0xf2c14e,{metalness:0.9,roughness:0.2}); for(let i=0;i<18;i++){ const th=-1.1+2.2*i/17; const p=new T.Mesh(new T.SphereGeometry(0.008,8,6),gold); p.position.copy(ptAt(0.43-Math.cos((i/17-0.5)*PI)*0.02,th,FUR+0.012)); g.add(p); }
   [-1,1].forEach(s=>{ const pts=[ptAt(0.42,s*0.55,FUR*0.7),ptAt(0.47,s*0.8,FUR*0.45),ptAt(0.485,s*1.57,FUR*0.35),ptAt(0.47,s*2.35,FUR*0.45),ptAt(0.42,s*2.6,FUR*0.7)]; g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,0.01,8),sat)); });
   const bow=new T.Group(); [-1,1].forEach(s=>{ const l=new T.Mesh(new T.ConeGeometry(0.05,0.1,4),sat); l.rotation.z=s*PI/2; l.position.x=s*0.05; l.scale.z=0.4; bow.add(l); }); bow.add(new T.Mesh(new T.SphereGeometry(0.02,12,8),sat)); bow.position.copy(ptAt(0.305,PI,FUR+0.03)); bow.rotation.y=PI; g.add(bow);
   return g; }});

 /* ---------- Schuhe: Gummistiefel ---------- */
 add('feet',{id:'gummistiefel',e:'🥾',n:'Gummistiefel',make(){ const g=new T.Group(); const up=gloss(0xffcf1f), sole=std(0x5d4037,{roughness:0.8}), rim=gloss(0xf0b400);
   [-1,1].forEach(s=>{ const f=new T.Group();
     const so=new T.Mesh(new T.CapsuleGeometry(0.075,0.1,8,20),sole); so.rotation.x=PI/2; so.scale.set(1.12,1,0.36); so.position.y=0.012; f.add(so);
     const u=new T.Mesh(new T.SphereGeometry(0.1,28,18,0,PI*2,0,PI*0.55),up); u.scale.set(0.88,0.66,1.2); u.position.y=0.022; f.add(u);
     const sh=new T.Mesh(new T.CylinderGeometry(0.072,0.07,0.1,28,1,true),up); sh.material.side=T.DoubleSide; sh.position.set(0,0.085,-0.025); f.add(sh);
     const r=new T.Mesh(new T.TorusGeometry(0.072,0.009,8,28),rim); r.rotation.x=PI/2; r.position.set(0,0.135,-0.025); f.add(r);
     const dot=new T.Mesh(new T.SphereGeometry(0.014,10,8),std(0xffffff,{roughness:0.3,clearcoat:1})); dot.position.set(s*0.07,0.08,-0.02); dot.scale.set(0.4,1,1); f.add(dot);
     f.position.set(s*0.13,0,0.215); f.rotation.y=s*0.12; g.add(f); });
   return g; }});
}
try{ wearItems(); }catch(e){ console.error('v35 wear',e); }

/* Outfit-Sets: ganzes Outfit auf einmal (jedes Teil gibt es auch einzeln im Schrank) */
const SETS=[
 {id:'regen',e:'🌧️',n:'Regen',w:{hat:'suedwester',body:'regenjacke',feet:'gummistiefel'}},
 {id:'herbst',e:'🍂',n:'Herbst',w:{hat:'baskenmuetze',body:'herbstpulli',neck:'schal'}},
 {id:'badehose',e:'🩳',n:'Badehose',w:{body:'badehose',glasses:'taucher'}},
 {id:'badeanzug',e:'🩱',n:'Badeanzug',w:{body:'badeanzug',glasses:'taucher'}},
 {id:'ball',e:'👸',n:'Ballkleid',w:{body:'ballkleid',hat:'krone'}},
 {id:'frosch',e:'🐸',n:'Frosch',w:{hat:'froschmuetze',feet:'gummistiefel'}},
 {id:'cool',e:'🧢',n:'Sportlich',w:{hat:'kappy',glasses:'sonne',feet:'sneaker'}},
 {id:'gentle',e:'🥸',n:'Gentleman',w:{hat:'zylinder',face:'schnurrbart',neck:'fliege'}}];
const SLOTL=['hat','glasses','neck','body','feet','back','ears','costume','face'];
X.wearSet=function(id){ const S=SETS.find(s=>s.id===id); if(!S) return; const W=window.GissWear;
 SLOTL.forEach(sl=>{ if(!(sl in S.w)&&K.M.wear&&K.M.wear[sl]) W._wear(sl,null,true); });
 let first=true; Object.entries(S.w).forEach(([sl,it])=>{ if(W.isLocked(it)) return; W._wear(sl,it,!first); first=false; });
 W.mark(); try{ K.V.chime&&K.V.chime(); }catch(e){} K.fx('✨','',5);
 (async()=>{ const k=K; if(k.st.mode==='sleep') await k.wake(); const t=k.begin(); k.rest(); k.A.low=0.6; k.A.lid=0.35; k.A.blush=0.9; k.A.earWig=1.2; k.A.hop=0.6; k.st.spinV=7; await wait(450); await clipW('Ein ganzes Outfit! Wie sehe ich aus?',300); if(k.alive(t)) k.rest(); })(); };
function setsUI(){ const pan=$('wardrobe'); if(!pan||pan.querySelector('.srow')) return; const ph=pan.querySelector('.ph');
 const h=document.createElement('div'); h.className='wsl'; h.textContent='✨ Ganze Outfits'; const row=document.createElement('div'); row.className='srow wrow35';
 row.innerHTML=SETS.map(s=>'<button class="wi" data-set="'+s.id+'"><i>'+s.e+'</i><span>'+s.n+'</span></button>').join('')+'<button class="wi" data-set="__off"><i>🚫</i><span>Alles aus</span></button>';
 ph.after(h); h.after(row);
 row.querySelectorAll('[data-set]').forEach(b=>b.addEventListener('pointerup',e=>{ e.stopPropagation(); K.V.unlock(); if(b.dataset.set==='__off'){ SLOTL.forEach(sl=>{ if(K.M.wear&&K.M.wear[sl]) GissWear._wear(sl,null,true); }); GissWear.mark(); GissWear.react(null); return; } X.wearSet(b.dataset.set); }));
 const st=document.createElement('style'); st.textContent='#wardrobe .srow{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}#wardrobe .srow .wi{flex:none;background:linear-gradient(180deg,#fff6d8,#ffe2a8)}'; document.head.appendChild(st); }

/* =====================================================================================
   2) Leerlauf-Ton-Wächter: nichts darf endlos laufen, Leerlauf-Geräusche werden mit der Zeit leiser/seltener
   ===================================================================================== */
const LOOPSRC=new Set();
(function patchSources(){ try{ const P=AudioBufferSourceNode.prototype, o=P.start; P.start=function(){ if(this.loop){ const s=this; s.__t0=performance.now(); LOOPSRC.add(s); const prev=s.onended; s.addEventListener('ended',()=>LOOPSRC.delete(s)); } return o.apply(this,arguments); }; }catch(e){} })();
function quiet(){ return K?performance.now()-K.st.lastInt:0; }
X.quiet=quiet;
function audioGuard(){ /* jede Sekunde */
 const now=performance.now(), K_=K; if(!K_) return; const play=!!(K_.st.game||K_.st.busy||K_.st.wimmel);
 LOOPSRC.forEach(s=>{ const age=now-(s.__t0||now); if(age>(play?600000:45000)){ try{ s.stop(); }catch(e){} LOOPSRC.delete(s); } });
 /* lange nicht angefasst: Summlied abbrechen */
 if(!play&&quiet()>120000&&window.Giss33&&Giss33._hum&&Giss33._hum()){ try{ K_.begin(); }catch(e){} } }
function voiceFix(){ const V=K.V;
 /* Hunger-Jammern: statt langem „üüü“-Stöhnen ein kurzes, süßes „Mi-mi?“ + leises Bauchgrummeln */
 V.whine=function(){ if(!this.ctx) return {dur:0.7,mouth:[[0,0.25],[0.3,0.65]]}; const t=this.t()+0.02;
  this.syl(t,0.17,880,1060,'i',{amp:0.34,vib:6,vd:0.02}); this.syl(t+0.27,0.26,940,1380,'i',{amp:0.36,vib:6,vd:0.02});
  const a=this.noise(t+0.62,0.45,'lowpass',180,0.18,1.5); return {dur:1.0,mouth:[[0,0.17],[0.27,0.53]]}; };
 /* Schnarchen: sanftes Atmen + leises Pfeifchen, kein Brummen */
 V.snore=function(){ if(!this.ctx) return; const t=this.t()+0.02; this.noise(t,1.1,'bandpass',650,0.07,0.9);
  const c=this.ctx, o=c.createOscillator(), g=c.createGain(); o.type='sine'; o.frequency.setValueAtTime(1500,t+1.25); o.frequency.exponentialRampToValueAtTime(1900,t+1.75);
  g.gain.setValueAtTime(0.0001,t+1.25); g.gain.exponentialRampToValueAtTime(0.03,t+1.35); g.gain.exponentialRampToValueAtTime(0.0001,t+1.8); o.connect(g).connect(this.out); o.start(t+1.25); o.stop(t+1.85); this._track&&this._track(o); return {dur:1.9,mouth:[]}; };
 /* gespeicherte „whine“-Clips (klangen wie Stöhnen) nicht mehr verwenden */
 const GF=window.GissFun; if(GF&&GF.sfx){ const o=GF.sfx; GF.sfx=function(kind){ if(kind==='whine') return null; return o.apply(this,arguments); }; } }
X._loops=()=>LOOPSRC.size;

/* =====================================================================================
   3) Filme: IndexedDB (unbegrenzt), Aufs-Handy-Export (GIF), Liste „Meine Filme“
   ===================================================================================== */
let dbP=null;
function db(){ if(dbP) return dbP; dbP=new Promise((res,rej)=>{ const r=indexedDB.open('gissmoe35',1); r.onupgradeneeded=()=>{ const d=r.result; if(!d.objectStoreNames.contains('films')) d.createObjectStore('films',{keyPath:'id',autoIncrement:true}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); return dbP; }
function tx(mode,fn){ return db().then(d=>new Promise((res,rej)=>{ const t=d.transaction('films',mode), s=t.objectStore('films'); let out; const r=fn(s); if(r) r.onsuccess=()=>{ out=r.result; }; t.oncomplete=()=>res(out); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); })); }
X.films=()=>tx('readonly',s=>s.getAll()).then(L=>(L||[]).map(f=>({id:f.id,name:f.name,n:f.n,fps:f.fps,thumb:f.thumb,w:f.w,h:f.h,t:f.t,music:f.music?f.music.name||'Lied':null})).sort((a,b)=>b.t-a.t));
X.getFilm=id=>tx('readonly',s=>s.get(id));
X.putFilm=f=>tx('readwrite',s=>s.put(f));
X.delFilm=id=>tx('readwrite',s=>s.delete(id));
X.nextName=async()=>{ const L=await X.films(); let n=L.length+1; const names=new Set(L.map(f=>f.name)); while(names.has('Film '+n)) n++; return 'Film '+n; };
/* alte Speicherplätze ①②③ aus 3.3/3.4 einmalig übernehmen (die alten Daten bleiben unangetastet liegen) */
async function migrate(){ try{ if(localStorage.getItem('gissmoe_35_mig')) return; const old=JSON.parse(localStorage.getItem('gissmoe_33_films')||'[]')||[]; let i=0;
  for(const s of old){ i++; if(!s||!s.f||!s.f.length) continue; const frames=await Promise.all(s.f.map(u=>fetch(u).then(r=>r.blob()).catch(()=>null))); const fr=frames.filter(Boolean); if(!fr.length) continue;
   await X.putFilm({name:'Film '+i,t:Date.now()-i*1000,fps:s.fps||6,bg:s.bg||'weiss',w:s.w||640,h:s.h||480,half:1,n:fr.length,thumb:s.f[0],frames:fr}); }
  localStorage.setItem('gissmoe_35_mig','1'); }catch(e){ console.warn('mig',e); } }
X.migrate=migrate;

/* ---------- GIF-Encoder (eigene Umsetzung: Median-Cut-Palette, LZW) ---------- */
function medianCut(px,n){ /* px: Uint8Array rgb rgb ... (Stichprobe) */
 const cnt=px.length/3; let boxes=[{s:0,e:cnt,idx:null}]; const ids=new Uint32Array(cnt); for(let i=0;i<cnt;i++) ids[i]=i;
 const rng=(b)=>{ let mn=[255,255,255], mx=[0,0,0]; for(let i=b.s;i<b.e;i++){ const k=ids[i]*3; for(let c=0;c<3;c++){ const v=px[k+c]; if(v<mn[c]) mn[c]=v; if(v>mx[c]) mx[c]=v; } } b.mn=mn; b.mx=mx; b.r=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]); };
 rng(boxes[0]);
 while(boxes.length<n){ let bi=-1, br=-1; for(let i=0;i<boxes.length;i++){ const b=boxes[i]; if(b.e-b.s>1&&b.r*Math.sqrt(b.e-b.s)>br){ br=b.r*Math.sqrt(b.e-b.s); bi=i; } } if(bi<0||br<=0) break;
  const b=boxes[bi]; const c=[b.mx[0]-b.mn[0],b.mx[1]-b.mn[1],b.mx[2]-b.mn[2]]; const ch=c[0]>=c[1]&&c[0]>=c[2]?0:c[1]>=c[2]?1:2;
  const sub=Array.from(ids.subarray(b.s,b.e)).sort((a,z)=>px[a*3+ch]-px[z*3+ch]); ids.set(sub,b.s); const m=b.s+((b.e-b.s)>>1);
  const b1={s:b.s,e:m}, b2={s:m,e:b.e}; rng(b1); rng(b2); boxes.splice(bi,1,b1,b2); }
 return boxes.map(b=>{ let r=0,g=0,bl=0; for(let i=b.s;i<b.e;i++){ const k=ids[i]*3; r+=px[k]; g+=px[k+1]; bl+=px[k+2]; } const q=Math.max(1,b.e-b.s); return [Math.round(r/q),Math.round(g/q),Math.round(bl/q)]; }); }
function lzw(idx,minCode,out){ const clear=1<<minCode, eoi=clear+1; let size=minCode+1, next=eoi+1; const dict=new Map(); let cur=0, bits=0; const sub=[]; let block=[];
 const put=code=>{ cur|=code<<bits; bits+=size; while(bits>=8){ block.push(cur&255); cur>>>=8; bits-=8; if(block.length===255){ out.push(255,...block); block=[]; } } };
 put(clear); let prefix=idx[0];
 for(let i=1;i<idx.length;i++){ const k=idx[i], key=prefix*4096+k; const v=dict.get(key); if(v!==undefined){ prefix=v; continue; } put(prefix); if(next<4096){ dict.set(key,next++); if(next>(1<<size)&&size<12) size++; } else { put(clear); dict.clear(); size=minCode+1; next=eoi+1; } prefix=k; }
 put(prefix); put(eoi); if(bits>0) block.push(cur&255); if(block.length) out.push(block.length,...block); out.push(0); }
async function encodeGif(frames,W,H,fps,onProg){ /* frames: Array von Funktionen, die je ein fertiges (W×H) ImageData liefern */
 /* Palette aus Stichproben mehrerer Bilder */
 const samp=[]; const stepF=Math.max(1,Math.floor(frames.length/8)); for(let f=0;f<frames.length;f+=stepF){ const d=(await frames[f]()).data; for(let i=0;i<d.length;i+=4*37){ samp.push(d[i],d[i+1],d[i+2]); } }
 const pal=medianCut(new Uint8Array(samp),256); while(pal.length<256) pal.push([0,0,0]);
 const cache=new Int16Array(32768).fill(-1); const near=(r,g,b)=>{ const key=((r>>3)<<10)|((g>>3)<<5)|(b>>3); let v=cache[key]; if(v>=0) return v; let bd=1e9; for(let i=0;i<256;i++){ const p=pal[i], dr=p[0]-r, dg=p[1]-g, db=p[2]-b, d=dr*dr*2+dg*dg*4+db*db*3; if(d<bd){ bd=d; v=i; } } cache[key]=v; return v; };
 const parts=[]; const head=[]; const str=s=>{ for(const ch of s) head.push(ch.charCodeAt(0)); }; const w16=v=>head.push(v&255,(v>>8)&255);
 str('GIF89a'); w16(W); w16(H); head.push(0xF7,0,0); pal.forEach(p=>head.push(p[0],p[1],p[2]));
 head.push(0x21,0xFF,11); str('NETSCAPE2.0'); head.push(3,1,0,0,0); parts.push(new Uint8Array(head));
 const delay=Math.max(2,Math.round(100/(fps||6)));
 for(let f=0;f<frames.length;f++){ const d=(await frames[f]()).data; const idx=new Uint8Array(W*H); for(let i=0,j=0;i<idx.length;i++,j+=4) idx[i]=near(d[j],d[j+1],d[j+2]);
  const o=[0x21,0xF9,4,0x04,delay&255,(delay>>8)&255,0,0, 0x2C,0,0,0,0,W&255,(W>>8)&255,H&255,(H>>8)&255,0, 8]; lzw(idx,8,o); parts.push(new Uint8Array(o)); if(onProg) onProg((f+1)/frames.length); await wait(0); }
 parts.push(new Uint8Array([0x3B])); return new Blob(parts,{type:'image/gif'}); }
X._encodeGif=encodeGif;
function blobB64(b){ return new Promise(res=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(',')[1]||''); r.readAsDataURL(b); }); }
/* Film (Datensatz aus IndexedDB oder aktueller Film {frames:[Blob|Canvas],bg,w,h,fps,name}) aufs Handy speichern */
X.saveFile=async function(blob,name,mime){ name=String(name).replace(/[^A-Za-z0-9_\-. ]/g,'_'); const A=window.GissAndroid;
 if(A&&A.saveBegin){ A.saveBegin(name,mime); const b64=await blobB64(blob); const CH=512*1024; for(let i=0;i<b64.length;i+=CH){ if(!A.saveChunk(b64.slice(i,i+CH))) return {ok:false,err:'chunk'}; await wait(0); } const r=String(A.saveEnd()); if(r==='ok') return {ok:true,share:!!(A.canShare&&A.canShare()),size:blob.size}; return {ok:false,err:r}; }
 const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000); return {ok:true,web:true,size:blob.size}; };
const fname=(f,ext)=>('Giss-Moe '+(f.name||'Film')+' '+new Date().toISOString().slice(0,16).replace(/[T:]/g,'-')+'.'+ext).replace(/[^A-Za-z0-9_\-. ]/g,'_');
/* GIF (ohne Ton) – jedes Bild mit seinem eigenen Hintergrund */
X.exportFilm=async function(f,prog){ const G=window.Giss33; const sc=Math.min(1,480/Math.max(f.w,f.h)); const W=Math.round(f.w*sc), H=Math.round(f.h*sc);
 const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d',{willReadFrequently:true});
 const fns=f.frames.map((fr,i)=>async()=>{ x.clearRect(0,0,W,H); if(G&&G._bgCanvas) x.drawImage(G._bgCanvas(G.filmBg(f,i),W,H),0,0); else { x.fillStyle='#fff'; x.fillRect(0,0,W,H); } let img=fr; if(fr instanceof Blob) img=await createImageBitmap(fr); x.drawImage(img,0,0,W,H); if(img.close&&img!==fr) img.close(); return x.getImageData(0,0,W,H); });
 const gif=await encodeGif(fns,W,H,f.fps||6,prog); return X.saveFile(gif,fname(f,'gif'),'image/gif'); };
/* 3.6: Video mit Musik – wird live aufgenommen (Bild + Lied), dauert so lang wie das Video */
X.exportVideo=async function(f,prog){ const G=window.Giss33; if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream) return {ok:false,err:'norec'};
 const types=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']; const mt=types.find(t=>{ try{ return MediaRecorder.isTypeSupported(t); }catch(e){ return false; } }); if(!mt) return {ok:false,err:'norec'};
 const sc=Math.min(1,640/Math.max(f.w,f.h)); const W=Math.round(f.w*sc/2)*2, H=Math.round(f.h*sc/2)*2; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
 let stream=cv.captureStream(0); let vt=stream.getVideoTracks()[0]; const manual=!!(vt&&vt.requestFrame); if(!manual){ stream=cv.captureStream(30); vt=stream.getVideoTracks()[0]; }
 const m=f.music, n=f.frames.length, fps=f.fps||6; const secs=m&&(m.mode||'film')==='song'?Math.max(G.songDur(m),n/fps):n/fps; let song=null;
 if(m){ const c=K.V.ctx; K.V.unlock(); if(!c||c.state!=='running') return {ok:false,err:'noctx'}; const md=c.createMediaStreamDestination(); song=G.songStart(m,{loop:true,dest:md,gain:0.75}); if(!song) return {ok:false,err:'noctx'}; md.stream.getAudioTracks().forEach(t=>stream.addTrack(t)); }
 const chunks=[]; const rec=new MediaRecorder(stream,{mimeType:mt,videoBitsPerSecond:2500000,audioBitsPerSecond:128000}); rec.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
 const done=new Promise(res=>{ rec.onstop=res; });
 const drawF=async k=>{ const j=k%n; x.clearRect(0,0,W,H); x.drawImage(G._bgCanvas(G.filmBg(f,j),W,H),0,0); const fr=f.frames[j]; if(fr){ let img=fr; if(fr instanceof Blob) img=await createImageBitmap(fr); x.drawImage(img,0,0,W,H); if(img.close&&img!==fr) img.close(); } if(manual) vt.requestFrame(); };
 try{ rec.start(500); const t0=performance.now(); let k=0; await drawF(0);
  while(true){ const el=(performance.now()-t0)/1000; if(prog) prog(Math.min(1,el/(secs+0.5))); if(el>=secs+0.4) break; const want=Math.floor(el*fps); if(want>=k){ k=want; await drawF(k); k++; } if(document.hidden){ throw new Error('hidden'); } await wait(Math.max(5,Math.min(80,(k/fps-(performance.now()-t0)/1000)*1000))); }
  await drawF(k); await wait(150); } catch(e){ try{ rec.stop(); }catch(_){} if(song) song.stop(); return {ok:false,err:String(e&&e.message||e)}; }
 if(song) song.stop(); rec.stop(); await done; stream.getTracks().forEach(t=>t.stop()); const blob=new Blob(chunks,{type:mt.split(';')[0]}); if(blob.size<2000) return {ok:false,err:'empty'};
 return X.saveFile(blob,fname(f,mt.indexOf('mp4')>=0?'mp4':'webm'),mt.split(';')[0]); };
/* Fortschritts-Fenster + Ergebnis für Kinder */
X.exportUI=async function(f,mode){ const G=window.Giss33; const ov=document.createElement('div'); ov.className='ex35'; document.body.appendChild(ov); ['pointerdown','pointerup','click'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation())); const close=()=>ov.remove();
 if(f.music&&!mode){ ov.innerHTML='<div class="exb"><b>📲 Was soll aufs Handy?</b><p class="msg">Dein Film hat Musik 🎵</p><div class="btns" style="flex-direction:column"></div></div>'; const bt=ov.querySelector('.btns');
  [['🎬 Video mit Musik','video'],['🖼️ GIF ohne Musik','gif'],['🎧 Nur das Lied','wav']].forEach(([t,m])=>{ const b=document.createElement('button'); b.textContent=t; b.onclick=()=>{ close(); X.exportUI(f,m); }; bt.appendChild(b); }); const c=document.createElement('button'); c.textContent='Abbrechen'; c.onclick=close; bt.appendChild(c); return; }
 mode=mode||'gif'; ov.innerHTML='<div class="exb"><b>'+(mode==='video'?'🎬 Dein Video wird aufgenommen …':mode==='wav'?'🎧 Dein Lied wird gespeichert …':'📲 Film kommt aufs Handy …')+'</b><div class="pb"><div></div></div><p class="msg">'+(mode==='video'?'Bitte warten, das dauert so lang wie das Video. Nicht wegwischen!':'Einen Moment bitte!')+'</p><div class="btns"></div></div>';
 const bar=ov.querySelector('.pb div'), msg=ov.querySelector('.msg'), btns=ov.querySelector('.btns');
 let r; try{ const pr=p=>{ bar.style.width=Math.round(p*100)+'%'; };
  if(mode==='video'){ K.st.busy=true; r=await X.exportVideo(f,pr); }
  else if(mode==='wav'){ K.V.unlock(); const m=f.music, secs=Math.min(600,Math.max(G.songDur(m),(m.mode||'film')==='film'?f.n/(f.fps||6):0)+1.2); const blob=await G.songWav(m,secs); r=await X.saveFile(blob,fname({name:m.name||f.name},'wav'),'audio/wav'); }
  else r=await X.exportFilm(f,pr); }catch(e){ console.error(e); r={ok:false,err:String(e)}; }
 bar.style.width='100%';
 if(r.ok){ const what=mode==='wav'?'Das Lied':mode==='video'?'Dein Video':'Dein Film'; ov.querySelector('b').textContent='✅ Gespeichert!'; msg.innerHTML=r.web?what+' wurde heruntergeladen.':what+' ist jetzt '+(mode==='wav'?'auf dem Handy im Ordner <b>Musik › Giss-Moe</b>.':mode==='video'?'in der <b>Galerie</b> im Ordner <b>„Giss-Moe“</b> (Filme).':'in der <b>Galerie</b> im Ordner <b>„Giss-Moe“</b>.'); clipW('Dein Film ist jetzt auf dem Handy!'); try{ K.V.chime(); }catch(e){}
  if(r.share){ const s=document.createElement('button'); s.textContent='📤 Teilen'; s.onclick=()=>{ try{ GissAndroid.shareLast(); }catch(e){} }; btns.appendChild(s); } }
 else if(r.err==='perm'){ ov.querySelector('b').textContent='🔓 Bitte erlauben'; msg.textContent='Erlaube Giß-Moe das Speichern und tippe dann nochmal auf „Aufs Handy“.'; }
 else if(r.err==='norec'||r.err==='noctx'||r.err==='empty'){ ov.querySelector('b').textContent='😕 Video geht hier nicht'; msg.textContent=r.err==='norec'?'Dieses Handy kann leider kein Video mit Ton aufnehmen. Du kannst das GIF ohne Musik oder nur das Lied speichern.':'Der Ton war gerade nicht bereit. Tippe nochmal auf „Aufs Handy“.'; if(r.err==='norec'){ const g=document.createElement('button'); g.textContent='🖼️ GIF'; g.onclick=()=>{ close(); X.exportUI(f,'gif'); }; btns.appendChild(g); const w=document.createElement('button'); w.textContent='🎧 Lied'; w.onclick=()=>{ close(); X.exportUI(f,'wav'); }; btns.appendChild(w); } }
 else { ov.querySelector('b').textContent='😕 Hat nicht geklappt'; msg.textContent='Bitte nochmal versuchen.'; }
 if(mode==='video'){ K.st.busy=false; }
 const ok=document.createElement('button'); ok.textContent='OK'; ok.className='ok'; ok.onclick=close; btns.appendChild(ok); };

/* ---------- Liste „Meine Filme“ ---------- */
X.openList=async function(opts){ opts=opts||{}; await migrate(); const L=await X.films(); const ov=document.createElement('div'); ov.className='fl35'; ['pointerdown','pointerup','click'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation()));
 ov.innerHTML='<div class="hd"><b>📂 Meine Filme</b><button class="x">✕</button></div><div class="lst"></div>'; document.body.appendChild(ov); const lst=ov.querySelector('.lst');
 ov.querySelector('.x').onclick=()=>ov.remove();
 if(!L.length){ lst.innerHTML='<p class="empty">Noch keine Filme gespeichert.<br>Mal einen Film und tippe auf <b>💾 Speichern</b>!</p>'; return; }
 L.forEach(f=>{ const c=document.createElement('div'); c.className='card'; c.innerHTML='<img alt=""><div class="inf"><b></b><small>'+f.n+' Bilder'+(f.music?' · 🎵':'')+' · '+new Date(f.t).toLocaleDateString('de-DE')+'</small></div><div class="act"><button class="op">✏️ Öffnen</button><button class="ki">🍿 Kino</button><button class="ph">📲 Aufs Handy</button><button class="de">🗑️</button></div>';
  c.querySelector('img').src=f.thumb||''; c.querySelector('b').textContent=f.name; lst.appendChild(c);
  c.querySelector('.op').onclick=()=>{ ov.remove(); if(opts.onOpen) opts.onOpen(f.id); else Giss33.openFilm(f.id); };
  c.querySelector('.ki').onclick=()=>{ ov.remove(); X.openKino(f.id); };
  c.querySelector('.ph').onclick=async()=>{ const full=await X.getFilm(f.id); if(full) X.exportUI(full); };
  c.querySelector('.de').onclick=()=>{ if(c.classList.contains('ask')){ X.delFilm(f.id).then(()=>{ c.remove(); if(opts.onDel) opts.onDel(f.id); }); return; } c.classList.add('ask'); c.querySelector('.de').textContent='Wirklich löschen?'; setTimeout(()=>{ if(c.isConnected){ c.classList.remove('ask'); c.querySelector('.de').textContent='🗑️'; } },3500); }; }); };

/* =====================================================================================
   4) Kinosaal: Hintergrundbild + Film-Player auf der Leinwand
   ===================================================================================== */
const SCR={W:720,H:1280,x0:176,y0:345,x1:554,y1:698}; /* Leinwand im Bild (Pixel) */
let kino=null;
function kinoLayout(){ if(!kino) return; const o=kino.o, img=kino.img; const cw=o.clientWidth, ch=o.clientHeight; const s=Math.max(cw/SCR.W,ch/SCR.H); const ox=(cw-SCR.W*s)/2, oy=Math.min(0,(ch-SCR.H*s)/2);
 img.style.width=SCR.W*s+'px'; img.style.height=SCR.H*s+'px'; img.style.left=ox+'px'; img.style.top=oy+'px';
 const sx=ox+SCR.x0*s, sy=oy+SCR.y0*s, sw=(SCR.x1-SCR.x0)*s, sh=(SCR.y1-SCR.y0)*s; Object.assign(kino.scr.style,{left:sx+'px',top:sy+'px',width:sw+'px',height:sh+'px'});
 kino.cv.width=Math.round(sw*Math.min(2,devicePixelRatio||1)); kino.cv.height=Math.round(sh*Math.min(2,devicePixelRatio||1)); draw(); }
function draw(){ if(!kino) return; const x=kino.cv.getContext('2d'), W=kino.cv.width, H=kino.cv.height; x.fillStyle='#111'; x.fillRect(0,0,W,H); const f=kino.film; if(!f){ x.fillStyle='rgba(255,240,210,.85)'; x.font='bold '+Math.round(H*0.08)+'px system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(kino.list&&kino.list.length?'Wähle einen Film 🎬':'Noch keine Filme 🎬',W/2,H/2); return; }
 const s=Math.min(W/f.w,H/f.h), dw=f.w*s, dh=f.h*s, dx=(W-dw)/2, dy=(H-dh)/2; x.drawImage(window.Giss33._bgCanvas(Giss33.filmBg(f,kino.i),f.w,f.h),dx,dy,dw,dh); const im=kino.cache.get(kino.i); if(im) x.drawImage(im,dx,dy,dw,dh);
 /* sanfter Leinwand-Schimmer */ const gr=x.createRadialGradient(W/2,H/2,H*0.2,W/2,H/2,H*0.8); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(0,0,0,.25)'); x.fillStyle=gr; x.fillRect(0,0,W,H);
 const p=kino.o.querySelector('.prog div'); if(p) p.style.width=((kino.i+1)/f.n*100)+'%'; }
async function frameImg(i){ const f=kino&&kino.film; if(!f) return null; if(kino.cache.has(i)) return kino.cache.get(i); const b=f.frames[i]; if(!b) return null; try{ const im=await createImageBitmap(b); if(kino&&kino.film===f){ kino.cache.set(i,im); if(kino.cache.size>14){ for(const k of kino.cache.keys()){ if(Math.abs(k-i)>5&&k!==0){ const v=kino.cache.get(k); v&&v.close&&v.close(); kino.cache.delete(k); if(kino.cache.size<=12) break; } } } } return im; }catch(e){ return null; } }
async function loadFilm(id){ if(!kino) return; stopPlay(); kino.cache.forEach(v=>v&&v.close&&v.close()); kino.cache.clear(); const f=await X.getFilm(id); if(!f||!kino) return; kino.film=f; kino.id=id; kino.i=0;
  kino.o.querySelector('.ttl').textContent=f.name; kino.o.querySelectorAll('.chips button').forEach(b=>b.classList.toggle('on',+b.dataset.id===id)); await frameImg(0); draw(); }
function stopPlay(){ if(!kino) return; kino.play=false; clearTimeout(kino.timer); if(kino.song){ kino.song.stop(); kino.song=null; } const b=kino.o.querySelector('.pp'); if(b) b.textContent='▶️'; }
async function startPlay(){ if(!kino||!kino.film) return; if(kino.film.n<1) return; kino.play=true; kino.o.querySelector('.pp').textContent='⏸️'; curtains(true); const f=kino.film; const mus=f.music; const songGo=()=>{ if(kino.song){ kino.song.stop(); kino.song=null; } if(mus&&kino.play){ try{ K.V.unlock(); }catch(e){} kino.song=Giss33.songStart(mus,{loop:true}); } }; songGo();
 const step=async()=>{ if(!kino||!kino.play||kino.film!==f) return; if(document.hidden||(window.Giss33&&Giss33.isPaused&&Giss33.isPaused())){ stopPlay(); return; } const t0=performance.now(); await frameImg(kino.i); draw(); frameImg((kino.i+1)%f.n); frameImg((kino.i+2)%f.n);
  const last=kino.i===f.n-1; kino.i=(kino.i+1)%f.n; if(last){ kino.loops=(kino.loops||0)+1; if(mus&&(mus.mode||'film')==='film') songGo(); } kino.timer=setTimeout(step,Math.max(10,1000/(f.fps||6)-(performance.now()-t0))); }; step(); }
function curtains(open){ if(!kino) return; kino.o.classList.toggle('open',!!open); }
function nav(d){ if(!kino||!kino.list.length) return; let j=kino.list.findIndex(f=>f.id===kino.id); j=(j+d+kino.list.length)%kino.list.length; const wasPlay=kino.play; loadFilm(kino.list[j].id).then(()=>{ if(wasPlay) startPlay(); }); }
X.openKino=async function(id){ await migrate(); if(!kino){ const o=document.createElement('div'); o.id='kino35'; ['pointerdown','pointerup','click'].forEach(ev=>o.addEventListener(ev,e=>e.stopPropagation()));
  o.innerHTML='<img class="bg" alt="" src="'+K.base+'v35/kino.webp"><div class="scr"><canvas></canvas><div class="cur l"></div><div class="cur r"></div></div><img class="moe" alt="">'+
   '<div class="top"><button class="x" aria-label="Schließen">✕</button><b class="ttl">🍿 Kino</b><button class="lst">📂</button></div>'+
   '<div class="ctl"><div class="prog"><div></div></div><div class="row"><button class="pv">⏮️</button><button class="pp">▶️</button><button class="nx">⏭️</button></div><div class="chips"></div></div>';
  document.body.appendChild(o); kino={o,img:o.querySelector('.bg'),scr:o.querySelector('.scr'),cv:o.querySelector('canvas'),cache:new Map(),list:[],film:null,i:0,play:false};
  kino.img.addEventListener('load',kinoLayout); addEventListener('resize',()=>{ if(o.classList.contains('show')) kinoLayout(); });
  o.querySelector('.x').onclick=X.closeKino; o.querySelector('.pp').onclick=()=>{ K.V.unlock(); kino.play?stopPlay():startPlay(); };
  o.querySelector('.pv').onclick=()=>nav(-1); o.querySelector('.nx').onclick=()=>nav(1); o.querySelector('.lst').onclick=()=>X.openList({onDel:()=>refreshList()});
  kino.scr.onclick=()=>{ kino.play?stopPlay():startPlay(); }; }
 const o=kino.o; o.classList.add('show'); o.classList.remove('open'); K.st.busy=true; try{ window.Giss33&&Giss33.homeMusic&&Giss33.homeMusic(false); }catch(e){}
 try{ o.querySelector('.moe').src=GissWear.snap().toDataURL(); }catch(e){}
 requestAnimationFrame(kinoLayout); await refreshList();
 if(kino.list.length){ await loadFilm(id||kino.list[0].id); setTimeout(()=>{ if(kino&&o.classList.contains('show')){ clipW('Willkommen im Kino! Film ab!'); startPlay(); } },600); }
 else { draw(); setTimeout(()=>clipW('Noch keine Filme da. Mal einen im Daumenkino!'),500); } };
async function refreshList(){ if(!kino) return; kino.list=await X.films(); const ch=kino.o.querySelector('.chips'); ch.innerHTML='';
 if(!kino.list.length){ const b=document.createElement('button'); b.className='mk'; b.textContent='🎬 Film malen'; b.onclick=()=>{ X.closeKino(); Giss33.openFilm(); }; ch.appendChild(b); }
 kino.list.forEach(f=>{ const b=document.createElement('button'); b.dataset.id=f.id; b.innerHTML='<img alt=""><span></span>'; b.querySelector('img').src=f.thumb||''; b.querySelector('span').textContent=f.name; if(f.id===kino.id) b.classList.add('on'); b.onclick=()=>{ loadFilm(f.id).then(startPlay); }; ch.appendChild(b); });
 if(kino.film&&!kino.list.some(f=>f.id===kino.id)){ kino.film=null; kino.id=null; stopPlay(); draw(); } }
X.closeKino=function(){ if(!kino) return; stopPlay(); curtains(false); kino.o.classList.remove('show'); kino.cache.forEach(v=>v&&v.close&&v.close()); kino.cache.clear(); kino.film=null; K.st.busy=false; K.interact(); if(kino.loops) clipW('Das war ein toller Film!'); kino.loops=0; try{ if(Giss33.isHome&&Giss33.isHome()) Giss33.homeMusic(true); }catch(e){} };
X._kino=()=>kino&&{show:kino.o.classList.contains('show'),film:kino.film&&kino.film.name,n:kino.film&&kino.film.n,i:kino.i,play:kino.play,list:kino.list.length,scr:kino.scr.getBoundingClientRect().toJSON()};

const CSS=`#kino35{position:fixed;inset:0;z-index:40;display:none;overflow:hidden;background:#0d0a12;touch-action:manipulation;color:#fff;font:15px system-ui}
#kino35.show{display:block}#kino35 img.bg{position:absolute;max-width:none;user-select:none;pointer-events:none}
#kino35 .scr{position:absolute;overflow:hidden;border-radius:3px;box-shadow:0 0 40px rgba(255,240,200,.18)}#kino35 .scr canvas{width:100%;height:100%;display:block}
#kino35 .cur{position:absolute;top:0;bottom:0;width:51%;background:repeating-linear-gradient(90deg,#7a0d18 0 14px,#a3162a 14px 26px,#6a0a14 26px 34px);box-shadow:inset 0 -30px 40px rgba(0,0,0,.35);transition:transform 1.4s cubic-bezier(.6,.05,.3,1)}
#kino35 .cur.l{left:0}#kino35 .cur.r{right:0}#kino35.open .cur.l{transform:translateX(-102%)}#kino35.open .cur.r{transform:translateX(102%)}
#kino35 .moe{position:absolute;left:4%;bottom:118px;height:20vh;max-height:180px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));pointer-events:none}
#kino35 .top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent)}
#kino35 .top b{flex:1;font:700 20px "Kalam",system-ui;text-shadow:0 2px 6px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#kino35 button{font:700 16px system-ui;border-radius:16px;border:2px solid rgba(255,220,160,.5);background:rgba(40,20,10,.7);color:#fff;min-height:48px;min-width:48px;padding:6px 12px}
#kino35 button.on{background:rgba(255,190,90,.9);color:#3a2212;border-color:#ffd38a}
#kino35 .ctl{position:absolute;left:0;right:0;bottom:0;padding:8px 10px 12px;background:linear-gradient(0deg,rgba(0,0,0,.75),rgba(0,0,0,.35) 70%,transparent)}
#kino35 .prog{height:6px;border-radius:4px;background:rgba(255,255,255,.2);margin:0 4px 8px}#kino35 .prog div{height:100%;width:0;border-radius:4px;background:#ffb84a}
#kino35 .row{display:flex;justify-content:center;gap:16px;margin-bottom:8px}#kino35 .row button{font-size:26px;min-width:70px;min-height:56px;border-radius:999px}
#kino35 .chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}#kino35 .chips button{flex:none;display:flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;font-size:14px}#kino35 .chips img{width:44px;height:34px;object-fit:cover;border-radius:10px;background:#fff}
.fl35{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;background:#fff7ec;color:#3a2212;font:15px system-ui}
.fl35 .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(180deg,#f2c27c,#d89a5a);box-shadow:0 2px 8px rgba(0,0,0,.2)}.fl35 .hd b{flex:1;font:700 22px "Kalam",system-ui}
.fl35 button{font:700 15px system-ui;border-radius:14px;border:2px solid #e0c3a0;background:#fff;color:#3a2212;padding:8px 10px;min-height:46px}.fl35 .x{border-radius:50%;width:46px;padding:0;font-size:20px}
.fl35 .lst{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:10px}.fl35 .empty{text-align:center;font:600 18px system-ui;margin-top:30%;line-height:1.5}
.fl35 .card{width:auto;height:auto;flex:none;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#fff;border-radius:18px;padding:8px;box-shadow:0 3px 10px rgba(120,70,20,.15)}
.fl35 .card img{width:84px;height:64px;object-fit:cover;border-radius:12px;background:#f3e3cc}.fl35 .inf{flex:1;min-width:120px}.fl35 .inf b{display:block;font-size:18px}.fl35 .inf small{opacity:.7}
.fl35 .act{display:flex;gap:6px;flex-wrap:wrap;width:100%}.fl35 .act button{flex:1}.fl35 .card.ask .de{background:#ffdddd;border-color:#e57373}
.ex35{position:fixed;inset:0;z-index:70;background:rgba(20,10,5,.6);display:flex;align-items:center;justify-content:center}
.ex35 .exb{background:#fff7ec;color:#3a2212;border-radius:22px;padding:18px;width:min(86vw,360px);text-align:center;font:16px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.4)}.ex35 b{font:700 20px system-ui}
.ex35 .pb{height:14px;border-radius:8px;background:#f0dcc0;margin:14px 0;overflow:hidden}.ex35 .pb div{height:100%;width:0;background:linear-gradient(90deg,#7fe0c8,#2fa58a);transition:width .2s}
.ex35 .btns{display:flex;gap:8px;justify-content:center}.ex35 button{font:700 17px system-ui;border-radius:14px;border:2px solid #e0c3a0;background:#fff;color:#3a2212;padding:10px 18px;min-height:50px}.ex35 button.ok{background:#ffe0a8}`;

X.init=function(k){ K=k; const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
 try{ voiceFix(); }catch(e){ console.error('v35 voice',e); } setInterval(audioGuard,1000);
 try{ setsUI(); }catch(e){ console.error('v35 sets',e); }
 const hb=$('h35Kino'); if(hb){ hb.addEventListener('pointerdown',e=>e.stopPropagation()); hb.addEventListener('pointerup',e=>{ e.preventDefault(); e.stopPropagation(); K.V.unlock(); X.openKino(); }); }
 const G=window.GissGames; if(G){ const prev=G.menuHook; G.menuHook=menu=>{ if(prev) prev(menu); const gt=menu.querySelector('.gt'); if(!gt||menu.querySelector('.gb[data-g=kino35]')) return; const b=document.createElement('button'); b.className='gb'; b.dataset.g='kino35'; b.style.background='linear-gradient(180deg,#ff8a8a,#b8344a)'; b.innerHTML='<i>🍿</i>Kino<small>deine Filme schauen</small>'; b.addEventListener('pointerup',ev=>{ ev.stopPropagation(); menu.classList.remove('show'); X.openKino(); }); gt.appendChild(b); }; }
 setTimeout(migrate,3000);
 if(!K.M.v35Seen) setTimeout(()=>{ if(K.st.busy||K.st.game||K.M.v35Seen) return; K.M.v35Seen=1; K.save(); K.toast('✨ Neu: Outfits, Frisuren und das 🍿 Kino!'); },12000);
 X.ready=true; };
window.Giss35=X;
})();
