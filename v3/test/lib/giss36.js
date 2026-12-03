/* Giß-Moe 3.6 (Wunsch der Tochter, 03.12.2026): neue Daumenkino-Hintergründe + gemalte Stempel.
   Alles prozedural auf Canvas gemalt (keine Fremd-Assets). Giss33 holt sich BGS/STAMPS und malt über Giss36.bgs[id] / Giss36.stamp(). */
(function(){
const TAU=Math.PI*2;
/* ---------- kleine Mal-Helfer ---------- */
const H={
 lg(x,y0,y1,st){ const g=x.createLinearGradient(0,y0,0,y1); st.forEach(([o,c])=>g.addColorStop(o,c)); return g; },
 rect(x,c,a,b,w,h){ x.fillStyle=c; x.fillRect(a,b,w,h); },
 rr(x,c,a,b,w,h,r){ x.fillStyle=c; x.beginPath(); if(x.roundRect) x.roundRect(a,b,w,h,r); else x.rect(a,b,w,h); x.fill(); },
 circ(x,c,cx,cy,r){ x.fillStyle=c; x.beginPath(); x.arc(cx,cy,Math.max(0.1,r),0,TAU); x.fill(); },
 ell(x,c,cx,cy,rx,ry,rot){ x.fillStyle=c; x.beginPath(); x.ellipse(cx,cy,Math.max(0.1,rx),Math.max(0.1,ry),rot||0,0,TAU); x.fill(); },
 poly(x,c,p){ x.fillStyle=c; x.beginPath(); p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); x.closePath(); x.fill(); },
 line(x,c,w,p){ x.strokeStyle=c; x.lineWidth=w; x.lineCap='round'; x.lineJoin='round'; x.beginPath(); p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); x.stroke(); },
 cloud(x,cx,cy,s,c){ x.fillStyle=c||'rgba(255,255,255,.96)'; [[0,0,1],[-.9,.2,.7],[.9,.2,.75],[.4,-.4,.7],[-.4,-.35,.6]].forEach(([dx,dy,r])=>{ x.beginPath(); x.arc(cx+dx*s,cy+dy*s,r*s,0,TAU); x.fill(); }); },
 stars(x,R,W,H0,n,h){ for(let i=0;i<n;i++){ x.fillStyle='rgba(255,255,255,'+(0.4+R()*0.6)+')'; x.beginPath(); x.arc(R()*W,R()*H0*h,0.8+R()*2,0,TAU); x.fill(); } },
 pine(x,cx,by,s,c1,c2){ H.rect(x,'#6d4426',cx-s*0.07,by-s*0.18,s*0.14,s*0.2); [[0.0,1.0],[0.22,0.78],[0.42,0.56]].forEach(([o,w],i)=>{ H.poly(x,i%2?c2:c1,[[cx,by-s*(0.95-o*0.9)],[cx+s*0.36*w,by-s*(0.18+o*0.5)],[cx-s*0.36*w,by-s*(0.18+o*0.5)]]); }); },
 round(x,cx,by,s,c1,c2){ H.rect(x,'#7a4a28',cx-s*0.06,by-s*0.4,s*0.12,s*0.42); H.circ(x,c1,cx,by-s*0.62,s*0.3); H.circ(x,c2,cx-s*0.17,by-s*0.52,s*0.2); H.circ(x,c2,cx+s*0.18,by-s*0.56,s*0.19); H.circ(x,'rgba(255,255,255,.12)',cx-s*0.08,by-s*0.72,s*0.13); },
 flower(x,cx,cy,r,c){ for(let i=0;i<5;i++){ H.circ(x,c,cx+Math.cos(i*TAU/5)*r,cy+Math.sin(i*TAU/5)*r,r*0.75); } H.circ(x,'#ffd84d',cx,cy,r*0.7); },
 win(x,a,b,w,h,sky,fr){ H.rect(x,fr||'#fff',a-4,b-4,w+8,h+8); H.rect(x,sky||'#9fdcff',a,b,w,h); x.strokeStyle=fr||'#fff'; x.lineWidth=Math.max(3,w*0.05); x.beginPath(); x.moveTo(a+w/2,b); x.lineTo(a+w/2,b+h); x.moveTo(a,b+h/2); x.lineTo(a+w,b+h/2); x.stroke(); },
 tiles(x,a,b,w,h,s,c){ x.strokeStyle=c; x.lineWidth=2; x.beginPath(); for(let i=a;i<=a+w+1;i+=s){ x.moveTo(i,b); x.lineTo(i,b+h); } for(let j=b;j<=b+h+1;j+=s){ x.moveTo(a,j); x.lineTo(a+w,j); } x.stroke(); },
 glow(x,cx,cy,r,c0,c1){ const g=x.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,c0); g.addColorStop(1,c1||'rgba(255,255,255,0)'); x.fillStyle=g; x.beginPath(); x.arc(cx,cy,r,0,TAU); x.fill(); },
 shade(x,W,Hh,a){ const g=x.createLinearGradient(0,Hh*0.7,0,Hh); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,'+(a||0.12)+')'); x.fillStyle=g; x.fillRect(0,Hh*0.7,W,Hh*0.3); }
};
const BGS=[
 {id:'wueste',e:'🏜️',n:'Wüste'},{id:'klasse',e:'🏫',n:'Klassenzimmer'},{id:'kueche',e:'🍳',n:'Küche'},{id:'wohnzimmer',e:'🛋️',n:'Wohnzimmer'},{id:'bad',e:'🛁',n:'Badezimmer'},
 {id:'kirmes',e:'🎡',n:'Kirmes'},{id:'wald',e:'🌲',n:'Wald'},{id:'park',e:'⛲',n:'Park'},{id:'strand',e:'🏖️',n:'Strand'},{id:'spielplatz',e:'🛝',n:'Spielplatz'},
 {id:'bauernhof',e:'🚜',n:'Bauernhof'},{id:'schloss',e:'🏰',n:'Schloss'},{id:'zoo',e:'🦁',n:'Zoo'},{id:'stadt',e:'🌃',n:'Stadt bei Nacht'},{id:'riff',e:'🐙',n:'Unterwasser'},
 {id:'berge',e:'🏔️',n:'Berge'},{id:'party',e:'🎉',n:'Geburtstag'}];
const P={};
/* ===================== Hintergründe (alles in Anteilen von W/H; u = Größeneinheit) ===================== */
P.wueste=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.7,[[0,'#6ec3f2'],[.55,'#bfe6f7'],[1,'#ffe9b5']]); x.fillRect(0,0,W,Hh);
 H.glow(x,W*0.78,Hh*0.17,Hh*0.3,'rgba(255,236,150,.85)'); H.circ(x,'#fff1a8',W*0.78,Hh*0.17,Hh*0.075); H.circ(x,'#ffd84d',W*0.78,Hh*0.17,Hh*0.062);
 H.cloud(x,W*0.2,Hh*0.15,Hh*0.045); H.cloud(x,W*0.5,Hh*0.09,Hh*0.03);
 H.poly(x,'#e9b970',[[W*0.08,Hh*0.56],[W*0.2,Hh*0.4],[W*0.32,Hh*0.56]]); H.poly(x,'#d19a52',[[W*0.2,Hh*0.4],[W*0.32,Hh*0.56],[W*0.22,Hh*0.56]]); H.poly(x,'#e9b970',[[W*0.3,Hh*0.56],[W*0.37,Hh*0.47],[W*0.44,Hh*0.56]]);
 x.fillStyle='#f4cd86'; x.beginPath(); x.moveTo(0,Hh*0.58); x.quadraticCurveTo(W*0.25,Hh*0.5,W*0.5,Hh*0.58); x.quadraticCurveTo(W*0.78,Hh*0.65,W,Hh*0.55); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.fillStyle='#ecb866'; x.beginPath(); x.moveTo(0,Hh*0.74); x.quadraticCurveTo(W*0.35,Hh*0.6,W*0.7,Hh*0.74); x.quadraticCurveTo(W*0.88,Hh*0.8,W,Hh*0.72); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.fillStyle='#e0a552'; x.beginPath(); x.moveTo(0,Hh*0.88); x.quadraticCurveTo(W*0.4,Hh*0.78,W,Hh*0.9); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.strokeStyle='rgba(180,120,50,.28)'; x.lineWidth=2*u; for(let i=0;i<9;i++){ const y=Hh*(0.8+i*0.02); x.beginPath(); x.moveTo(W*(0.05+R()*0.2),y); x.quadraticCurveTo(W*0.5,y-8*u,W*(0.7+R()*0.25),y+2*u); x.stroke(); }
 const cact=(cx,by,s)=>{ const c='#4fae5a', d='#3a8f46'; H.rr(x,c,cx-s*0.09,by-s,s*0.18,s,s*0.09); H.rr(x,c,cx-s*0.32,by-s*0.62,s*0.2,s*0.1,s*0.05); H.rr(x,c,cx-s*0.32,by-s*0.74,s*0.1,s*0.22,s*0.05); H.rr(x,c,cx+s*0.12,by-s*0.5,s*0.2,s*0.1,s*0.05); H.rr(x,c,cx+s*0.22,by-s*0.64,s*0.1,s*0.24,s*0.05); H.rect(x,d,cx+s*0.02,by-s*0.96,s*0.04,s*0.9); H.circ(x,'#ff7aa8',cx,by-s*1.0,s*0.05); };
 cact(W*0.14,Hh*0.93,Hh*0.3); cact(W*0.86,Hh*0.8,Hh*0.2); cact(W*0.63,Hh*0.66,Hh*0.1);
 for(let i=0;i<7;i++){ H.ell(x,'#b98a55',W*(0.1+R()*0.8),Hh*(0.84+R()*0.14),(6+R()*10)*u,(3+R()*4)*u); } };
P.klasse=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600, fl=Hh*0.74;
 H.rect(x,'#fbeccb',0,0,W,fl); H.rect(x,'#9bd0a0',0,fl*0.78,W,fl*0.22); H.rect(x,'#fff',0,fl*0.78-3*u,W,3*u);
 x.fillStyle=H.lg(x,fl,Hh,[[0,'#c68b55'],[1,'#a86e3c']]); x.fillRect(0,fl,W,Hh-fl); x.strokeStyle='rgba(90,50,20,.3)'; x.lineWidth=2; for(let i=0;i<8;i++){ x.beginPath(); x.moveTo(0,fl+(Hh-fl)*i/8); x.lineTo(W,fl+(Hh-fl)*i/8); x.stroke(); }
 const bw=W*0.58, bh=fl*0.42, bx=W*0.21, by=fl*0.12; H.rr(x,'#9a6a3a',bx-10*u,by-10*u,bw+20*u,bh+20*u,8*u); H.rr(x,'#2f5d46',bx,by,bw,bh,4*u); x.fillStyle='rgba(255,255,255,.07)'; x.fillRect(bx+bw*0.1,by+bh*0.1,bw*0.5,bh*0.12);
 H.rect(x,'#c9a46b',bx,by+bh+6*u,bw,8*u); H.rr(x,'#fff',bx+bw*0.1,by+bh+2*u,24*u,8*u,3*u); H.rr(x,'#ff8ab0',bx+bw*0.3,by+bh+2*u,24*u,8*u,3*u);
 x.fillStyle='rgba(255,255,255,.92)'; x.font='700 '+Math.round(bh*0.26)+'px "Kalam",system-ui'; x.textAlign='left'; x.textBaseline='middle'; x.fillText('A B C   1+2=3',bx+bw*0.07,by+bh*0.3); x.fillStyle='#ffe28a'; x.fillText('☺ ★ ♥',bx+bw*0.07,by+bh*0.68);
 H.win(x,W*0.03,fl*0.14,W*0.12,fl*0.34,'#a9defc','#fff'); H.win(x,W*0.85,fl*0.14,W*0.12,fl*0.34,'#a9defc','#fff');
 H.circ(x,'#3a2212',W*0.5,by-22*u,15*u); H.circ(x,'#fff',W*0.5,by-22*u,12*u); H.line(x,'#3a2212',2.5*u,[[W*0.5,by-22*u],[W*0.5,by-30*u]]); H.line(x,'#3a2212',2.5*u,[[W*0.5,by-22*u],[W*0.5+8*u,by-18*u]]);
 const desk=(cx,y,s)=>{ H.rect(x,'#6b4a2e',cx-s*0.36,y,s*0.05,s*0.36); H.rect(x,'#6b4a2e',cx+s*0.31,y,s*0.05,s*0.36); H.rr(x,'#d9a066',cx-s*0.45,y-s*0.06,s*0.9,s*0.1,s*0.03); H.rect(x,'#6b4a2e',cx-s*0.1,y+s*0.3,s*0.2,s*0.04); H.rr(x,'#ff8a65',cx-s*0.3,y+s*0.22,s*0.2,s*0.06,2); };
 desk(W*0.22,Hh*0.84,Hh*0.3); desk(W*0.78,Hh*0.84,Hh*0.3); desk(W*0.5,Hh*0.9,Hh*0.3);
 H.rr(x,'#e0c08a',W*0.04,fl*0.62,W*0.17,fl*0.04,2); [['#e53935',0],['#1e88e5',1],['#43a047',2],['#fdd835',3]].forEach(([c,i])=>H.rr(x,c,W*0.05+i*W*0.035,fl*0.52,W*0.03,fl*0.1,2));
 H.circ(x,'#2f8fd8',W*0.9,fl*0.78,Hh*0.05); H.circ(x,'#5dbb63',W*0.9-Hh*0.012,fl*0.78-Hh*0.01,Hh*0.02); H.rect(x,'#8a6a40',W*0.9-3*u,fl*0.78+Hh*0.05,6*u,Hh*0.05); H.rr(x,'#8a6a40',W*0.9-Hh*0.03,fl*0.78+Hh*0.1,Hh*0.06,5*u,3*u); };
P.kueche=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600, cy=Hh*0.62;
 H.rect(x,'#fff1cf',0,0,W,cy); H.tiles(x,0,Hh*0.3,W,cy-Hh*0.3,36*u,'rgba(190,150,90,.28)');
 for(let j=0;j<8;j++) for(let i=0;i<Math.ceil(W/(72*u))+1;i++){ x.fillStyle=(i+j)%2?'#f6d6a8':'#fff3dc'; x.fillRect(i*72*u,cy+(Hh-cy)*j/8,72*u,(Hh-cy)/8+1); } x.fillStyle='rgba(0,0,0,.05)'; x.fillRect(0,cy,W,6*u);
 H.rr(x,'#7ccbb3',W*0.04,Hh*0.04,W*0.3,Hh*0.2,6*u); H.rr(x,'#7ccbb3',W*0.66,Hh*0.04,W*0.3,Hh*0.2,6*u); for(const a of [0.04,0.19,0.66,0.81]){ H.rr(x,'#5fb69c',W*(a+0.012),Hh*0.055,W*0.12,Hh*0.17,4*u); H.circ(x,'#ffe28a',W*(a+0.1),Hh*0.14,4*u); }
 H.win(x,W*0.4,Hh*0.1,W*0.2,Hh*0.2,'#a9defc','#fff'); H.rr(x,'#ff7a7a',W*0.38,Hh*0.08,W*0.04,Hh*0.26,6*u); H.rr(x,'#ff7a7a',W*0.58,Hh*0.08,W*0.04,Hh*0.26,6*u);
 H.rect(x,'#caa56e',0,cy-Hh*0.02,W,Hh*0.02); H.rr(x,'#8fd0bd',0,cy,W,Hh*0.28,0); H.rect(x,'#76bba7',0,cy+Hh*0.26,W,Hh*0.02); for(let i=0;i<7;i++){ H.rr(x,'#7ac4ad',W*(0.02+i*0.145),cy+Hh*0.03,W*0.12,Hh*0.2,5*u); H.circ(x,'#ffe28a',W*(0.02+i*0.145)+W*0.06,cy+Hh*0.07,4*u); }
 /* Herd + Topf */ H.rr(x,'#d9dde2',W*0.05,cy-Hh*0.2,W*0.24,Hh*0.2,6*u); H.rr(x,'#444',W*0.07,cy-Hh*0.17,W*0.2,Hh*0.1,4*u); [0.1,0.2].forEach(a=>{ H.circ(x,'#222',W*a+W*0.02,cy-Hh*0.2-0,0); });
 H.rr(x,'#e75a5a',W*0.09,cy-Hh*0.33,W*0.15,Hh*0.1,6*u); H.rr(x,'#c94545',W*0.08,cy-Hh*0.34,W*0.17,Hh*0.03,4*u); [0.12,0.16,0.2].forEach((a,i)=>{ x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=5*u; x.lineCap='round'; x.beginPath(); x.moveTo(W*a,cy-Hh*0.36); x.bezierCurveTo(W*a-10*u,cy-Hh*0.42,W*a+10*u,cy-Hh*0.46,W*a,cy-Hh*(0.52+i*0.02)); x.stroke(); });
 H.rr(x,'#e8edf1',W*0.84,cy-Hh*0.45,W*0.13,Hh*0.62,8*u); H.rect(x,'#c9d0d6',W*0.84,cy-Hh*0.1,W*0.13,3*u); H.rr(x,'#9aa5ad',W*0.855,cy-Hh*0.33,4*u,Hh*0.1,2); H.rr(x,'#9aa5ad',W*0.855,cy-Hh*0.07,4*u,Hh*0.08,2);
 [['#ff8ab0',0.32],['#ffd84d',0.4]].forEach(([c,a])=>{ H.circ(x,c,W*a,cy-Hh*0.04,Hh*0.035); }); H.rr(x,'#fff',W*0.52,cy-Hh*0.05,W*0.14,Hh*0.05,4*u); H.rr(x,'#b0bec5',W*0.56,cy-Hh*0.11,5*u,Hh*0.06,3); H.rr(x,'#b0bec5',W*0.56,cy-Hh*0.115,W*0.04,5*u,3);
 [[0.3,0.3],[0.34,0.33],[0.38,0.3]].forEach(([a,b])=>{ H.circ(x,'#b0b6bb',W*a,Hh*b,Hh*0.02); H.line(x,'#b0b6bb',3*u,[[W*a,Hh*b-Hh*0.02],[W*a,Hh*0.24]]); }); };
P.wohnzimmer=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600, fl=Hh*0.7;
 x.fillStyle=H.lg(x,0,fl,[[0,'#f3e0f2'],[1,'#fbe9d6']]); x.fillRect(0,0,W,fl); H.rect(x,'rgba(255,255,255,.55)',0,fl-8*u,W,8*u);
 x.fillStyle=H.lg(x,fl,Hh,[[0,'#c28a58'],[1,'#a06a3e']]); x.fillRect(0,fl,W,Hh-fl); x.strokeStyle='rgba(80,45,20,.28)'; x.lineWidth=2; for(let i=0;i<8;i++){ x.beginPath(); x.moveTo(0,fl+(Hh-fl)*i/8); x.lineTo(W,fl+(Hh-fl)*i/8); x.stroke(); }
 H.win(x,W*0.38,Hh*0.1,W*0.3,Hh*0.3,'#a9defc','#fff'); H.cloud(x,W*0.5,Hh*0.2,Hh*0.04); H.rr(x,'#ff9db5',W*0.35,Hh*0.07,W*0.05,Hh*0.36,8*u); H.rr(x,'#ff9db5',W*0.66,Hh*0.07,W*0.05,Hh*0.36,8*u);
 [['#7aa7e8',0.06],['#f5c26b',0.16]].forEach(([c,a])=>{ H.rr(x,'#8a5a30',W*a,Hh*0.12,W*0.1,Hh*0.13,4*u); H.rr(x,c,W*a+6*u,Hh*0.12+6*u,W*0.1-12*u,Hh*0.13-12*u,3*u); });
 H.ell(x,'#e86a7c',W*0.5,Hh*0.86,W*0.34,Hh*0.09); H.ell(x,'#f59aa7',W*0.5,Hh*0.86,W*0.27,Hh*0.062); H.ell(x,'#ffd1d6',W*0.5,Hh*0.86,W*0.15,Hh*0.034);
 const sx=W*0.2, sy=fl-Hh*0.2, sw=W*0.6; H.rr(x,'#2f9a96',sx,sy,sw,Hh*0.26,14*u); H.rr(x,'#3bb3ad',sx-W*0.03,sy+Hh*0.08,W*0.07,Hh*0.2,12*u); H.rr(x,'#3bb3ad',sx+sw-W*0.04,sy+Hh*0.08,W*0.07,Hh*0.2,12*u); H.rr(x,'#41c0ba',sx+W*0.035,sy+Hh*0.1,sw-W*0.07,Hh*0.17,10*u); H.rect(x,'#6b4a2e',sx+W*0.03,sy+Hh*0.28,W*0.03,Hh*0.04); H.rect(x,'#6b4a2e',sx+sw-W*0.06,sy+Hh*0.28,W*0.03,Hh*0.04);
 H.rr(x,'#ffd84d',sx+W*0.08,sy+Hh*0.02,W*0.09,Hh*0.1,8*u); H.rr(x,'#ff7a8a',sx+W*0.4,sy+Hh*0.03,W*0.09,Hh*0.1,8*u); H.rr(x,'#fff',sx+W*0.45,sy+Hh*0.04,W*0.08,Hh*0.1,8*u);
 H.rect(x,'#7a5530',W*0.9,Hh*0.22,5*u,fl-Hh*0.22); H.poly(x,'#ffe28a',[[W*0.9-W*0.05,Hh*0.26],[W*0.9+W*0.055,Hh*0.26],[W*0.9+W*0.03,Hh*0.15],[W*0.9-W*0.025,Hh*0.15]]); H.glow(x,W*0.9,Hh*0.28,Hh*0.15,'rgba(255,230,140,.35)');
 H.rr(x,'#e8a06a',W*0.045,fl-Hh*0.06,W*0.07,Hh*0.07,4*u); H.circ(x,'#4caf50',W*0.08,fl-Hh*0.1,Hh*0.05); H.circ(x,'#66bb6a',W*0.06,fl-Hh*0.13,Hh*0.035); H.circ(x,'#43a047',W*0.1,fl-Hh*0.14,Hh*0.04); };
P.bad=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600, fl=Hh*0.74;
 H.rect(x,'#bfe8f5',0,0,W,fl); H.tiles(x,0,0,W,fl,44*u,'rgba(255,255,255,.8)'); H.rect(x,'#6fc3df',0,fl*0.55,W,fl*0.03); for(let i=0;i<10;i++) H.rr(x,i%2?'#8fd3e8':'#a8dcee',i*W/10+2,fl*0.58,W/10-4,fl*0.42,0);
 for(let j=0;j<7;j++) for(let i=0;i<Math.ceil(W/(70*u))+1;i++){ x.fillStyle=(i+j)%2?'#e9f3f7':'#fff'; x.fillRect(i*70*u,fl+(Hh-fl)*j/7,70*u,(Hh-fl)/7+1); }
 H.win(x,W*0.62,Hh*0.08,W*0.24,Hh*0.2,'#d8f2ff','#fff'); H.glow(x,W*0.74,Hh*0.18,Hh*0.16,'rgba(255,255,255,.7)');
 H.rr(x,'#fff',W*0.07,Hh*0.1,W*0.2,Hh*0.24,W*0.1); H.rr(x,'#c8e8f3',W*0.085,Hh*0.115,W*0.17,Hh*0.21,W*0.085); H.glow(x,W*0.17,Hh*0.15,Hh*0.07,'rgba(255,255,255,.8)');
 H.rr(x,'#f4f8fa',W*0.04,fl-Hh*0.2,W*0.2,Hh*0.1,0); H.rr(x,'#fff',W*0.07,fl-Hh*0.06,W*0.14,Hh*0.1,6*u);
 /* Wanne */ const bx=W*0.3, by=fl-Hh*0.02; H.rr(x,'#fff',bx,by-Hh*0.2,W*0.52,Hh*0.24,Hh*0.07); H.rr(x,'#cfe9f6',bx+W*0.015,by-Hh*0.18,W*0.49,Hh*0.1,Hh*0.04); H.rr(x,'#6fc3df',bx+W*0.02,by-Hh*0.17,W*0.48,Hh*0.1,Hh*0.04);
 H.rr(x,'#e8f0f4',bx+W*0.05,by+Hh*0.04,W*0.05,Hh*0.04,3); H.rr(x,'#e8f0f4',bx+W*0.42,by+Hh*0.04,W*0.05,Hh*0.04,3); H.rr(x,'#b0bec5',bx+W*0.46,by-Hh*0.32,5*u,Hh*0.14,3); H.rr(x,'#b0bec5',bx+W*0.42,by-Hh*0.33,W*0.06,6*u,3);
 for(let i=0;i<14;i++){ const px=bx+W*(0.05+R()*0.42), py=by-Hh*(0.16+R()*0.1); H.circ(x,'rgba(255,255,255,.95)',px,py,(8+R()*14)*u); H.circ(x,'rgba(190,225,245,.7)',px+3*u,py+3*u,3*u); }
 H.ell(x,'#ffd84d',bx+W*0.17,by-Hh*0.2,Hh*0.045,Hh*0.035); H.circ(x,'#ffd84d',bx+W*0.2,by-Hh*0.245,Hh*0.026); H.poly(x,'#ff9a3c',[[bx+W*0.215,by-Hh*0.245],[bx+W*0.24,by-Hh*0.238],[bx+W*0.215,by-Hh*0.228]]); H.circ(x,'#222',bx+W*0.205,by-Hh*0.25,2*u);
 H.rect(x,'#b0bec5',W*0.9,Hh*0.28,4*u,Hh*0.32); H.rr(x,'#ff8ab0',W*0.87,Hh*0.4,W*0.1,Hh*0.22,5*u); H.rr(x,'#ff6f9b',W*0.87,Hh*0.4,W*0.1,Hh*0.04,3*u); H.rr(x,'#ff8ab0',W*0.84,fl-Hh*0.09,W*0.15,Hh*0.04,5); H.ell(x,'#ffb74d',W*0.5,Hh*0.93,W*0.2,Hh*0.04); };
P.kirmes=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.7,[[0,'#2a1b5e'],[.55,'#a24a9a'],[1,'#ffb36b']]); x.fillRect(0,0,W,Hh); H.stars(x,R,W,Hh,50,0.45); H.circ(x,'#fff6c8',W*0.12,Hh*0.13,Hh*0.045);
 x.fillStyle='#3a2a5a'; x.beginPath(); x.moveTo(0,Hh*0.7); for(let i=0;i<=10;i++) x.lineTo(W*i/10,Hh*(0.62+(i%2)*0.04+R()*0.03)); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 const wx=W*0.62, wy=Hh*0.4, wr=Hh*0.3; x.strokeStyle='#f5f0ff'; x.lineWidth=5*u; x.beginPath(); x.arc(wx,wy,wr,0,TAU); x.stroke(); x.lineWidth=3*u; x.beginPath(); x.arc(wx,wy,wr*0.55,0,TAU); x.stroke();
 const cols=['#ff5a6a','#ffd84d','#5bd6ff','#7be07b','#ff9bd0','#ffa94d']; for(let i=0;i<12;i++){ const a=i*TAU/12+0.2; x.strokeStyle='rgba(245,240,255,.85)'; x.lineWidth=3*u; x.beginPath(); x.moveTo(wx,wy); x.lineTo(wx+Math.cos(a)*wr,wy+Math.sin(a)*wr); x.stroke(); const gx=wx+Math.cos(a)*wr, gy=wy+Math.sin(a)*wr; H.rr(x,cols[i%6],gx-11*u,gy,22*u,18*u,5*u); H.circ(x,'#fff',gx,gy+1,3*u); H.glow(x,gx,gy+8*u,18*u,'rgba(255,240,150,.5)'); }
 H.circ(x,'#ffd84d',wx,wy,10*u); H.poly(x,'#f5f0ff',[[wx-wr*0.4,Hh*0.9],[wx,wy],[wx+wr*0.4,Hh*0.9]]); H.poly(x,'#3a2a5a',[[wx-wr*0.3,Hh*0.9],[wx,wy+12*u],[wx+wr*0.3,Hh*0.9]]);
 const tent=(cx,by,w,h,c1,c2)=>{ H.rect(x,c2,cx-w/2,by-h*0.55,w,h*0.55); for(let i=0;i<8;i++){ x.fillStyle=i%2?c1:'#fff6e4'; x.fillRect(cx-w/2+i*w/8,by-h*0.55,w/8,h*0.55); } for(let i=0;i<8;i++){ x.fillStyle=i%2?c1:'#fff6e4'; x.beginPath(); x.moveTo(cx-w/2+i*w/8,by-h*0.55); x.lineTo(cx-w/2+(i+1)*w/8,by-h*0.55); x.lineTo(cx,by-h); x.fill(); } H.circ(x,'#ffd84d',cx,by-h-5*u,6*u); H.rr(x,'#3a1e3a',cx-w*0.2,by-h*0.4,w*0.4,h*0.4,4*u); };
 tent(W*0.14,Hh*0.86,W*0.24,Hh*0.36,'#e84a5f','#ffd0a0'); tent(W*0.9,Hh*0.9,W*0.2,Hh*0.3,'#2db6a3','#ffe0a0');
 x.strokeStyle='#2a1b2a'; x.lineWidth=2*u; x.beginPath(); x.moveTo(0,Hh*0.1); x.quadraticCurveTo(W*0.5,Hh*0.24,W,Hh*0.08); x.stroke(); for(let i=0;i<16;i++){ const t=i/15, px=t*W, py=Hh*0.1+(Hh*0.14)*Math.sin(Math.PI*t)-t*Hh*0.02; H.circ(x,cols[i%6],px,py+4*u,5*u); H.glow(x,px,py+4*u,16*u,'rgba(255,240,170,.35)'); }
 x.fillStyle='#d9b27a'; x.fillRect(0,Hh*0.9,W,Hh*0.1); for(let i=0;i<6;i++){ const bx=W*(0.32+i*0.05), by=Hh*(0.6-(i%3)*0.03); x.strokeStyle='rgba(255,255,255,.6)'; x.lineWidth=1.5*u; x.beginPath(); x.moveTo(bx,by+Hh*0.05); x.lineTo(W*0.38,Hh*0.9); x.stroke(); H.ell(x,cols[(i+2)%6],bx,by,Hh*0.032,Hh*0.04); } };
P.wald=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh,[[0,'#bfe9a0'],[.5,'#8fd08a'],[1,'#3f8f4f']]); x.fillRect(0,0,W,Hh);
 for(let i=0;i<5;i++){ x.fillStyle='rgba(255,252,200,'+(0.12+R()*0.08)+')'; x.beginPath(); const a=W*(0.1+i*0.2); x.moveTo(a,0); x.lineTo(a+W*0.08,0); x.lineTo(a+W*0.3,Hh*0.9); x.lineTo(a+W*0.12,Hh*0.9); x.fill(); }
 for(let i=0;i<9;i++) H.pine(x,W*(i/8)+R()*20,Hh*0.62,Hh*(0.35+R()*0.1),'#5fa86a','#4f9a5c');
 x.fillStyle='#4e9d57'; x.beginPath(); x.moveTo(0,Hh*0.66); x.quadraticCurveTo(W*0.5,Hh*0.58,W,Hh*0.68); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 for(let i=0;i<6;i++) H.pine(x,W*(0.05+i*0.19)+R()*30,Hh*(0.78+R()*0.05),Hh*(0.5+R()*0.12),'#2f8a4a','#267a40');
 x.fillStyle='#78cf6a'; x.beginPath(); x.moveTo(0,Hh*0.86); x.quadraticCurveTo(W*0.4,Hh*0.78,W,Hh*0.88); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.fillStyle='#d8b479'; x.beginPath(); x.moveTo(W*0.38,Hh); x.quadraticCurveTo(W*0.5,Hh*0.9,W*0.46,Hh*0.82); x.lineTo(W*0.54,Hh*0.82); x.quadraticCurveTo(W*0.62,Hh*0.9,W*0.75,Hh); x.fill();
 H.rect(x,'#6d4426',W*0.04,Hh*0.4,W*0.07,Hh*0.62); H.rect(x,'#6d4426',W*0.9,Hh*0.3,W*0.07,Hh*0.72); H.ell(x,'#2f8a4a',W*0.075,Hh*0.4,W*0.13,Hh*0.1); H.ell(x,'#2f8a4a',W*0.93,Hh*0.3,W*0.14,Hh*0.12);
 const mush=(cx,by,s)=>{ H.rr(x,'#fff1d6',cx-s*0.14,by-s*0.4,s*0.28,s*0.4,s*0.1); H.ell(x,'#e53935',cx,by-s*0.42,s*0.38,s*0.28); [[-.15,-.5],[.12,-.55],[0,-.38]].forEach(([a,b])=>H.circ(x,'#fff',cx+a*s,by+b*s,s*0.07)); };
 mush(W*0.22,Hh*0.93,Hh*0.15); mush(W*0.28,Hh*0.96,Hh*0.09); mush(W*0.8,Hh*0.9,Hh*0.12);
 for(let i=0;i<14;i++){ H.flower(x,W*(0.05+R()*0.9),Hh*(0.9+R()*0.08),4*u,['#fff','#ff9bd0','#ffd84d','#b39ddb'][i%4]); } };
P.park=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.6,[[0,'#6ec6ff'],[1,'#e6f7ff']]); x.fillRect(0,0,W,Hh); H.circ(x,'#ffe36b',W*0.85,Hh*0.12,Hh*0.06); H.cloud(x,W*0.2,Hh*0.14,Hh*0.045); H.cloud(x,W*0.55,Hh*0.08,Hh*0.032);
 x.fillStyle='#9ad87b'; x.beginPath(); x.moveTo(0,Hh*0.5); x.quadraticCurveTo(W*0.3,Hh*0.42,W*0.6,Hh*0.5); x.quadraticCurveTo(W*0.85,Hh*0.54,W,Hh*0.47); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 H.round(x,W*0.08,Hh*0.56,Hh*0.38,'#4caf50','#66bb6a'); H.round(x,W*0.92,Hh*0.52,Hh*0.32,'#43a047','#5fbf63'); H.round(x,W*0.7,Hh*0.5,Hh*0.2,'#5fbf63','#7bd47f');
 x.fillStyle='#78cd5e'; x.beginPath(); x.moveTo(0,Hh*0.6); x.quadraticCurveTo(W*0.5,Hh*0.52,W,Hh*0.62); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.fillStyle='#e8d4a0'; x.beginPath(); x.moveTo(W*0.36,Hh); x.bezierCurveTo(W*0.4,Hh*0.8,W*0.7,Hh*0.78,W*0.55,Hh*0.6); x.lineTo(W*0.6,Hh*0.6); x.bezierCurveTo(W*0.82,Hh*0.78,W*0.62,Hh*0.84,W*0.7,Hh); x.fill();
 H.ell(x,'#6ec6e8',W*0.2,Hh*0.84,W*0.17,Hh*0.07); H.ell(x,'#9ad8f0',W*0.18,Hh*0.83,W*0.12,Hh*0.04); H.ell(x,'#fff',W*0.22,Hh*0.84,W*0.045,Hh*0.012); H.circ(x,'#fff',W*0.24,Hh*0.82,Hh*0.02); H.circ(x,'#fff',W*0.255,Hh*0.805,Hh*0.014); H.poly(x,'#ff9a3c',[[W*0.267,Hh*0.805],[W*0.285,Hh*0.81],[W*0.267,Hh*0.815]]);
 const bx=W*0.78, by=Hh*0.76; H.rect(x,'#6d4426',bx,by+Hh*0.06,5*u,Hh*0.08); H.rect(x,'#6d4426',bx+W*0.14,by+Hh*0.06,5*u,Hh*0.08); H.rr(x,'#c98a4b',bx-6*u,by,W*0.16,Hh*0.04,3*u); H.rr(x,'#c98a4b',bx-6*u,by-Hh*0.06,W*0.16,Hh*0.04,3*u); H.rr(x,'#b0763c',bx-6*u,by+Hh*0.05,W*0.16,Hh*0.03,3*u);
 H.rect(x,'#3b3b3b',W*0.34,Hh*0.5,4*u,Hh*0.28); H.circ(x,'#ffe28a',W*0.34+2*u,Hh*0.49,9*u); H.glow(x,W*0.34,Hh*0.49,Hh*0.07,'rgba(255,240,150,.4)');
 for(let i=0;i<24;i++){ H.flower(x,W*(0.03+R()*0.94),Hh*(0.72+R()*0.26),4*u,['#fff','#ff80ab','#ffe14d','#b39ddb','#ff9a5a'][i%5]); } };
P.strand=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600, hz=Hh*0.46;
 x.fillStyle=H.lg(x,0,hz,[[0,'#59c6f5'],[1,'#d8f3ff']]); x.fillRect(0,0,W,hz); H.glow(x,W*0.8,Hh*0.13,Hh*0.28,'rgba(255,236,150,.8)'); H.circ(x,'#ffe14d',W*0.8,Hh*0.13,Hh*0.07); H.cloud(x,W*0.25,Hh*0.14,Hh*0.045); H.cloud(x,W*0.58,Hh*0.07,Hh*0.03);
 x.fillStyle=H.lg(x,hz,Hh*0.75,[[0,'#1fa3d6'],[1,'#69d3e8']]); x.fillRect(0,hz,W,Hh*0.3); x.strokeStyle='rgba(255,255,255,.6)'; x.lineWidth=2.5*u; for(let i=0;i<10;i++){ const y=hz+Hh*(0.03+i*0.025), a=W*R(); x.beginPath(); x.moveTo(a,y); x.quadraticCurveTo(a+20*u,y-5*u,a+40*u,y); x.quadraticCurveTo(a+60*u,y+5*u,a+80*u,y); x.stroke(); }
 H.rect(x,'#fff',W*0.3,hz-Hh*0.14,3*u,Hh*0.14); H.poly(x,'#fff',[[W*0.3+4*u,hz-Hh*0.14],[W*0.3+Hh*0.07,hz-Hh*0.02],[W*0.3+4*u,hz-Hh*0.02]]); H.poly(x,'#ff5a6a',[[W*0.3-2*u,hz-Hh*0.11],[W*0.3-Hh*0.05,hz-Hh*0.02],[W*0.3-2*u,hz-Hh*0.02]]); H.poly(x,'#7a4a28',[[W*0.3-Hh*0.07,hz-Hh*0.01],[W*0.3+Hh*0.09,hz-Hh*0.01],[W*0.3+Hh*0.06,hz+Hh*0.015],[W*0.3-Hh*0.04,hz+Hh*0.015]]);
 x.fillStyle='#f6dc9a'; x.beginPath(); x.moveTo(0,Hh*0.7); x.quadraticCurveTo(W*0.5,Hh*0.64,W,Hh*0.72); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill(); x.fillStyle='rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(0,Hh*0.7); x.quadraticCurveTo(W*0.5,Hh*0.64,W,Hh*0.72); x.lineTo(W,Hh*0.74); x.quadraticCurveTo(W*0.5,Hh*0.67,0,Hh*0.73); x.fill();
 x.fillStyle='#ecc678'; x.beginPath(); x.moveTo(0,Hh*0.86); x.quadraticCurveTo(W*0.5,Hh*0.8,W,Hh*0.88); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.strokeStyle='#8a5a2e'; x.lineWidth=Hh*0.022; x.lineCap='round'; x.beginPath(); x.moveTo(W*0.9,Hh*0.9); x.quadraticCurveTo(W*0.88,Hh*0.6,W*0.84,Hh*0.4); x.stroke(); [-1.2,-0.6,0,0.6,1.2].forEach((a,i)=>{ x.strokeStyle=i%2?'#2e9e4a':'#3fb85a'; x.lineWidth=Hh*0.03; x.beginPath(); x.moveTo(W*0.84,Hh*0.4); x.quadraticCurveTo(W*0.84+Math.sin(a)*W*0.1,Hh*0.34,W*0.84+Math.sin(a)*W*0.17,Hh*0.42+Math.abs(a)*Hh*0.05); x.stroke(); }); H.circ(x,'#6d4426',W*0.835,Hh*0.42,6*u); H.circ(x,'#6d4426',W*0.855,Hh*0.43,6*u);
 const ux=W*0.2, uy=Hh*0.8; H.rect(x,'#fff',ux-1.5*u,uy-Hh*0.2,3*u,Hh*0.3); [['#ff5a6a',-2],['#fff',-1],['#ff5a6a',0],['#fff',1],['#ff5a6a',2]].forEach(([c,k])=>{ H.poly(x,c,[[ux+k*Hh*0.032-Hh*0.016,uy-Hh*0.17],[ux+k*Hh*0.032+Hh*0.016,uy-Hh*0.17],[ux,uy-Hh*0.3]]); }); x.fillStyle='#ff5a6a'; x.beginPath(); x.ellipse(ux,uy-Hh*0.17,Hh*0.16,Hh*0.06,0,Math.PI,TAU); x.fill(); x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=3*u; x.beginPath(); x.ellipse(ux,uy-Hh*0.17,Hh*0.16,Hh*0.06,0,Math.PI,TAU); x.stroke();
 const sc=W*0.52, sy=Hh*0.93; H.rect(x,'#e0b060',sc-Hh*0.07,sy-Hh*0.07,Hh*0.14,Hh*0.07); H.rect(x,'#e0b060',sc-Hh*0.1,sy-Hh*0.13,Hh*0.04,Hh*0.06); H.rect(x,'#e0b060',sc+Hh*0.06,sy-Hh*0.13,Hh*0.04,Hh*0.06); H.rect(x,'#e0b060',sc-Hh*0.02,sy-Hh*0.12,Hh*0.04,Hh*0.05); H.line(x,'#6d4426',2*u,[[sc,sy-Hh*0.12],[sc,sy-Hh*0.18]]); H.poly(x,'#ff5a6a',[[sc,sy-Hh*0.18],[sc+Hh*0.04,sy-Hh*0.16],[sc,sy-Hh*0.14]]);
 H.circ(x,'#ff8ab0',W*0.68,Hh*0.9,Hh*0.02); H.circ(x,'#ff5a6a',W*0.7,Hh*0.95,Hh*0.015); x.fillStyle='#ff9a3c'; for(let i=0;i<5;i++){ const a=i*TAU/5-Math.PI/2; x.beginPath(); x.moveTo(W*0.4,Hh*0.9); x.lineTo(W*0.4+Math.cos(a)*Hh*0.045,Hh*0.9+Math.sin(a)*Hh*0.045); x.lineTo(W*0.4+Math.cos(a+0.6)*Hh*0.015,Hh*0.9+Math.sin(a+0.6)*Hh*0.015); x.fill(); } H.circ(x,'#ff9a3c',W*0.4,Hh*0.9,Hh*0.015); };
P.spielplatz=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.6,[[0,'#78cbff'],[1,'#e9f8ff']]); x.fillRect(0,0,W,Hh); H.circ(x,'#ffe36b',W*0.1,Hh*0.12,Hh*0.06); H.cloud(x,W*0.45,Hh*0.12,Hh*0.04); H.cloud(x,W*0.8,Hh*0.2,Hh*0.035);
 x.fillStyle='#8fd878'; x.beginPath(); x.moveTo(0,Hh*0.52); x.quadraticCurveTo(W*0.5,Hh*0.46,W,Hh*0.54); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill(); H.round(x,W*0.95,Hh*0.56,Hh*0.36,'#4caf50','#66bb6a'); H.round(x,W*0.04,Hh*0.54,Hh*0.28,'#43a047','#5fbf63');
 x.fillStyle='#74c85f'; x.fillRect(0,Hh*0.62,W,Hh*0.38); x.fillStyle='#e8cf98'; x.beginPath(); x.ellipse(W*0.5,Hh*0.9,W*0.36,Hh*0.09,0,0,TAU); x.fill();
 for(let i=0;i<22;i++){ const fx=i*W/21+8*u; H.rect(x,'#fff',fx,Hh*0.5,10*u,Hh*0.15); H.poly(x,'#fff',[[fx,Hh*0.5],[fx+5*u,Hh*0.485],[fx+10*u,Hh*0.5]]); } H.rect(x,'#e8e8e8',0,Hh*0.54,W,5*u); H.rect(x,'#e8e8e8',0,Hh*0.6,W,5*u);
 const sx=W*0.2; H.rect(x,'#4a90e2',sx-W*0.04,Hh*0.34,W*0.015,Hh*0.4); H.rr(x,'#ffd84d',sx-W*0.07,Hh*0.3,W*0.07,Hh*0.04,3*u); x.fillStyle='#ff6f61'; x.beginPath(); x.moveTo(sx-W*0.025,Hh*0.36); x.bezierCurveTo(sx+W*0.1,Hh*0.4,sx+W*0.12,Hh*0.62,sx+W*0.2,Hh*0.74); x.lineTo(sx+W*0.25,Hh*0.74); x.bezierCurveTo(sx+W*0.17,Hh*0.5,sx+W*0.12,Hh*0.34,sx-W*0.025,Hh*0.31); x.fill(); x.strokeStyle='#4a90e2'; x.lineWidth=4*u; for(let i=0;i<5;i++){ x.beginPath(); x.moveTo(sx-W*0.04,Hh*(0.38+i*0.07)); x.lineTo(sx-W*0.0,Hh*(0.38+i*0.07)); x.stroke(); }
 const wx=W*0.62; H.rect(x,'#c0762c',wx-W*0.14,Hh*0.3,W*0.012,Hh*0.42); H.rect(x,'#c0762c',wx+W*0.14,Hh*0.3,W*0.012,Hh*0.42); H.rect(x,'#c0762c',wx-W*0.14,Hh*0.29,W*0.292,Hh*0.015); [[-0.08,0.5],[0.07,0.58]].forEach(([a,l],i)=>{ H.line(x,'#8a8a8a',2*u,[[wx+W*a,Hh*0.3],[wx+W*a,Hh*(0.3+l*0.5)]]); H.rr(x,i?'#ff9a3c':'#43a047',wx+W*a-W*0.025,Hh*(0.3+l*0.5),W*0.05,Hh*0.02,4*u); });
 const zx=W*0.42, zy=Hh*0.78; H.rect(x,'#4a90e2',zx-W*0.08,zy-Hh*0.03,W*0.16,Hh*0.012); x.save(); x.translate(zx,zy); x.rotate(-0.1); H.rr(x,'#ff6f61',-W*0.12,-Hh*0.03,W*0.24,Hh*0.025,5*u); x.restore(); H.poly(x,'#4a90e2',[[zx-Hh*0.03,zy+Hh*0.03],[zx,zy-Hh*0.01],[zx+Hh*0.03,zy+Hh*0.03]]);
 x.fillStyle='#fff'; x.beginPath(); x.ellipse(W*0.78,Hh*0.92,W*0.13,Hh*0.04,0,0,TAU); x.fill(); H.rr(x,'#c98a4b',W*0.66,Hh*0.84,W*0.24,Hh*0.04,4*u); H.rr(x,'#c98a4b',W*0.66,Hh*0.88,W*0.24,Hh*0.06,4*u); H.rr(x,'#e8cf98',W*0.68,Hh*0.86,W*0.2,Hh*0.07,5*u); H.circ(x,'#ff6f61',W*0.73,Hh*0.9,Hh*0.025); H.rr(x,'#4a90e2',W*0.78,Hh*0.89,Hh*0.04,Hh*0.04,3); };
/* ===== Extras ===== */
P.bauernhof=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.6,[[0,'#7bcdf7'],[1,'#e8f8ff']]); x.fillRect(0,0,W,Hh); H.circ(x,'#ffe36b',W*0.85,Hh*0.13,Hh*0.065); H.cloud(x,W*0.2,Hh*0.13,Hh*0.045); H.cloud(x,W*0.55,Hh*0.07,Hh*0.03);
 x.fillStyle='#b5de7a'; x.beginPath(); x.moveTo(0,Hh*0.5); x.quadraticCurveTo(W*0.35,Hh*0.38,W*0.7,Hh*0.5); x.quadraticCurveTo(W*0.9,Hh*0.56,W,Hh*0.48); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.fillStyle='#8fcb5a'; x.beginPath(); x.moveTo(0,Hh*0.64); x.quadraticCurveTo(W*0.5,Hh*0.54,W,Hh*0.66); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 for(let i=0;i<7;i++){ x.strokeStyle=i%2?'#e8c24a':'#d9b23c'; x.lineWidth=Hh*0.012; x.beginPath(); x.moveTo(W*(0.55+i*0.02),Hh*0.8+i*Hh*0.02); x.lineTo(W*(0.98),Hh*0.72+i*Hh*0.03); x.stroke(); }
 x.fillStyle='#e6c04a'; x.beginPath(); x.moveTo(W*0.5,Hh); x.lineTo(W*0.58,Hh*0.76); x.lineTo(W,Hh*0.7); x.lineTo(W,Hh); x.fill(); x.strokeStyle='rgba(160,110,20,.5)'; x.lineWidth=3*u; for(let i=0;i<9;i++){ x.beginPath(); x.moveTo(W*(0.58+i*0.05),Hh*(0.76-i*0.006)); x.lineTo(W*(0.5+i*0.1),Hh); x.stroke(); }
 const bx=W*0.1, by=Hh*0.74, bw=W*0.3, bh=Hh*0.26; H.rect(x,'#d6453d',bx,by-bh,bw,bh); H.poly(x,'#d6453d',[[bx-6*u,by-bh],[bx+bw/2,by-bh-Hh*0.14],[bx+bw+6*u,by-bh]]); H.poly(x,'#a8332d',[[bx-10*u,by-bh+2*u],[bx+bw/2,by-bh-Hh*0.15],[bx+bw/2,by-bh-Hh*0.13],[bx+4*u,by-bh+2*u]]); H.rr(x,'#fff',bx+bw*0.28,by-bh*0.68,bw*0.44,bh*0.68,3*u); x.strokeStyle='#d6453d'; x.lineWidth=4*u; x.strokeRect(bx+bw*0.3,by-bh*0.66,bw*0.4,bh*0.64); x.beginPath(); x.moveTo(bx+bw*0.3,by-bh*0.66); x.lineTo(bx+bw*0.7,by-bh*0.02); x.moveTo(bx+bw*0.7,by-bh*0.66); x.lineTo(bx+bw*0.3,by-bh*0.02); x.stroke(); H.circ(x,'#fff',bx+bw/2,by-bh-Hh*0.05,Hh*0.025); H.circ(x,'#a8332d',bx+bw/2,by-bh-Hh*0.05,Hh*0.014);
 H.rr(x,'#cfd8dc',W*0.44,Hh*0.4,W*0.07,Hh*0.34,6*u); H.ell(x,'#e57373',W*0.475,Hh*0.4,W*0.045,Hh*0.04); H.rect(x,'#b0bec5',W*0.44,Hh*0.5,W*0.07,4*u);
 for(let i=0;i<14;i++){ const fx=W*0.02+i*W*0.07; if(fx>W*0.52&&fx<W*0.6) continue; H.rect(x,'#fff',fx,Hh*0.83,8*u,Hh*0.12); } H.rect(x,'#fff',0,Hh*0.86,W*0.5,5*u); H.rect(x,'#fff',0,Hh*0.91,W*0.5,5*u);
 H.round(x,W*0.92,Hh*0.5,Hh*0.3,'#3f9f4a','#5fbf63');
 const hay=(cx,cy)=>{ H.circ(x,'#e0b83c',cx,cy,Hh*0.05); x.strokeStyle='#c99a24'; x.lineWidth=2*u; x.beginPath(); x.arc(cx,cy,Hh*0.03,0,TAU); x.stroke(); }; hay(W*0.62,Hh*0.9); hay(W*0.73,Hh*0.93); };
P.schloss=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.7,[[0,'#8fa9ff'],[.5,'#e3b6f5'],[1,'#ffe3d0']]); x.fillRect(0,0,W,Hh); H.stars(x,R,W,Hh,20,0.3);
 for(let i=0;i<6;i++){ x.strokeStyle=['#ff6b6b','#ffa94d','#ffe14d','#69db7c','#4dabf7','#b197fc'][i]; x.lineWidth=Hh*0.018; x.beginPath(); x.arc(W*0.78,Hh*0.62,Hh*(0.36-i*0.018),Math.PI,TAU); x.stroke(); } H.cloud(x,W*0.66,Hh*0.62,Hh*0.04); H.cloud(x,W*0.92,Hh*0.62,Hh*0.04); H.cloud(x,W*0.2,Hh*0.15,Hh*0.045);
 x.fillStyle='#8fd36f'; x.beginPath(); x.moveTo(0,Hh*0.68); x.quadraticCurveTo(W*0.3,Hh*0.5,W*0.58,Hh*0.62); x.quadraticCurveTo(W*0.85,Hh*0.74,W,Hh*0.7); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 const cx=W*0.3, by=Hh*0.62; const tw=(a,w,h,c)=>{ H.rect(x,c,a-w/2,by-h,w,h); H.poly(x,'#ff6f91',[[a-w*0.62,by-h],[a,by-h-w*1.05],[a+w*0.62,by-h]]); H.rect(x,'#6d4426',a-1.2*u,by-h-w*1.05-Hh*0.07,2.4*u,Hh*0.07); H.poly(x,'#ffd84d',[[a+1*u,by-h-w*1.05-Hh*0.07],[a+Hh*0.04,by-h-w*1.05-Hh*0.055],[a+1*u,by-h-w*1.05-Hh*0.04]]); H.rr(x,'#5a3a8a',a-w*0.14,by-h*0.7,w*0.28,w*0.4,w*0.14); };
 H.rect(x,'#fbe9f2',cx-W*0.17,by-Hh*0.22,W*0.34,Hh*0.22); for(let i=0;i<7;i++) H.rect(x,'#fbe9f2',cx-W*0.17+i*W*0.057,by-Hh*0.255,W*0.03,Hh*0.04);
 tw(cx-W*0.2,W*0.08,Hh*0.34,'#f6d6e6'); tw(cx+W*0.2,W*0.08,Hh*0.34,'#f6d6e6'); tw(cx,W*0.1,Hh*0.5,'#fdeaf3');
 H.rr(x,'#7b4aa8',cx-W*0.05,by-Hh*0.12,W*0.1,Hh*0.12,W*0.05); H.rect(x,'#7b4aa8',cx-W*0.05,by-Hh*0.06,W*0.1,Hh*0.06); H.rr(x,'#5a3a8a',cx-W*0.03,by-Hh*0.1,W*0.06,Hh*0.1,W*0.03); [[-0.12,0.15],[0.12,0.15]].forEach(([a,b])=>H.rr(x,'#5a3a8a',cx+W*a-W*0.014,by-Hh*0.18,W*0.028,Hh*0.05,W*0.014));
 x.fillStyle='#e8c98a'; x.beginPath(); x.moveTo(cx-W*0.04,by); x.quadraticCurveTo(cx,by+Hh*0.12,cx-W*0.13,Hh); x.lineTo(cx+W*0.13,Hh); x.quadraticCurveTo(cx,by+Hh*0.12,cx+W*0.04,by); x.fill();
 for(let i=0;i<16;i++) H.flower(x,W*(0.03+R()*0.94),Hh*(0.8+R()*0.18),4*u,['#fff','#ff80ab','#ffe14d','#b39ddb'][i%4]); };
P.zoo=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.6,[[0,'#6ec6ff'],[1,'#e6f7ff']]); x.fillRect(0,0,W,Hh); H.circ(x,'#ffe36b',W*0.88,Hh*0.1,Hh*0.055); H.cloud(x,W*0.25,Hh*0.12,Hh*0.04);
 x.fillStyle='#9ad86f'; x.beginPath(); x.moveTo(0,Hh*0.5); x.quadraticCurveTo(W*0.5,Hh*0.42,W,Hh*0.5); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 for(let i=0;i<8;i++){ const bx=W*(0.08+i*0.12), by=Hh*0.5+R()*Hh*0.05; H.round(x,bx,by+Hh*0.06,Hh*(0.18+R()*0.1),'#3f9f4a','#5fbf63'); }
 H.rect(x,'#6d4426',W*0.12,Hh*0.15,W*0.05,Hh*0.5); H.ell(x,'#2f8a4a',W*0.145,Hh*0.17,W*0.16,Hh*0.1); H.ell(x,'#3fa055',W*0.09,Hh*0.22,W*0.1,Hh*0.07); H.ell(x,'#3fa055',W*0.2,Hh*0.22,W*0.1,Hh*0.07);
 x.fillStyle='#e0c690'; x.beginPath(); x.moveTo(W*0.35,Hh); x.quadraticCurveTo(W*0.5,Hh*0.72,W*0.55,Hh*0.6); x.lineTo(W*0.65,Hh*0.6); x.quadraticCurveTo(W*0.7,Hh*0.8,W*0.85,Hh); x.fill();
 x.fillStyle='#78cd5e'; x.beginPath(); x.moveTo(0,Hh*0.74); x.quadraticCurveTo(W*0.2,Hh*0.68,W*0.4,Hh*0.78); x.lineTo(W*0.36,Hh); x.lineTo(0,Hh); x.fill();
 x.strokeStyle='#4a4a58'; x.lineWidth=5*u; for(let i=0;i<12;i++){ x.beginPath(); x.moveTo(W*(0.64+i*0.03),Hh*0.52); x.lineTo(W*(0.64+i*0.03),Hh*0.8); x.stroke(); } x.lineWidth=7*u; x.beginPath(); x.moveTo(W*0.63,Hh*0.54); x.lineTo(W,Hh*0.54); x.moveTo(W*0.63,Hh*0.78); x.lineTo(W,Hh*0.78); x.stroke();
 H.rect(x,'#6d4426',W*0.5-3*u,Hh*0.7,6*u,Hh*0.15); H.rr(x,'#ffd84d',W*0.5-W*0.1,Hh*0.62,W*0.2,Hh*0.1,8*u); x.fillStyle='#3a2212'; x.font='700 '+Math.round(Hh*0.07)+'px "Kalam",system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('ZOO',W*0.5,Hh*0.67);
 const bam=(a,h)=>{ H.rr(x,'#7bc86a',a,Hh*0.88-h,6*u,h,3*u); H.rect(x,'#5fa850',a,Hh*0.88-h*0.6,6*u,2*u); H.rect(x,'#5fa850',a,Hh*0.88-h*0.3,6*u,2*u); }; [[0.06,Hh*0.3],[0.09,Hh*0.4],[0.12,Hh*0.25],[0.26,Hh*0.32]].forEach(([a,h])=>bam(W*a,h));
 for(let i=0;i<3;i++){ const bx=W*(0.42+i*0.05), by=Hh*(0.3+i*0.04); x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=1.5*u; x.beginPath(); x.moveTo(bx,by+Hh*0.04); x.lineTo(W*0.46,Hh*0.62); x.stroke(); H.ell(x,['#ff5a6a','#ffd84d','#5bd6ff'][i],bx,by,Hh*0.03,Hh*0.038); }
 for(let i=0;i<18;i++) H.flower(x,W*(0.02+R()*0.3),Hh*(0.8+R()*0.18),4*u,['#fff','#ff80ab','#ffe14d'][i%3]); };
P.stadt=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh,[[0,'#0b1240'],[.6,'#323a82'],[1,'#7a5aa8']]); x.fillRect(0,0,W,Hh); H.stars(x,R,W,Hh,60,0.5); H.glow(x,W*0.8,Hh*0.15,Hh*0.2,'rgba(255,246,200,.35)'); H.circ(x,'#fff6c2',W*0.8,Hh*0.15,Hh*0.06); H.circ(x,'#e8e0a8',W*0.82,Hh*0.17,Hh*0.012); H.circ(x,'#e8e0a8',W*0.785,Hh*0.13,Hh*0.009);
 const cols=['#252b6a','#2c3377','#1f2560','#303a85']; let ax=-10*u; while(ax<W){ const w=W*(0.07+R()*0.07), h=Hh*(0.22+R()*0.34); H.rect(x,cols[(ax|0)%4],ax,Hh*0.84-h,w,h); for(let j=0;j<Math.floor(h/(26*u));j++) for(let i=0;i<Math.floor(w/(20*u));i++){ if(R()<0.55){ x.fillStyle=R()<0.8?'#ffe08a':'#9fe3ff'; x.fillRect(ax+6*u+i*20*u,Hh*0.84-h+8*u+j*26*u,10*u,14*u); } } ax+=w+2*u; }
 H.rect(x,'#2a2a3c',0,Hh*0.84,W,Hh*0.16); H.rect(x,'#4a4a60',0,Hh*0.84,W,6*u); x.fillStyle='#ffe08a'; for(let i=0;i<9;i++) x.fillRect(W*(0.02+i*0.115),Hh*0.93,W*0.06,6*u);
 for(let i=0;i<4;i++){ const lx=W*(0.12+i*0.27); H.rect(x,'#555a70',lx,Hh*0.62,5*u,Hh*0.22); H.rr(x,'#555a70',lx-12*u,Hh*0.61,26*u,6*u,3*u); H.circ(x,'#fff1b0',lx-8*u,Hh*0.63,6*u); H.glow(x,lx-8*u,Hh*0.64,Hh*0.1,'rgba(255,230,140,.45)'); }
 const car=(cx,cy,c)=>{ H.rr(x,c,cx-Hh*0.07,cy-Hh*0.03,Hh*0.14,Hh*0.04,6*u); H.rr(x,c,cx-Hh*0.04,cy-Hh*0.06,Hh*0.08,Hh*0.04,6*u); H.circ(x,'#111',cx-Hh*0.04,cy+Hh*0.012,Hh*0.014); H.circ(x,'#111',cx+Hh*0.04,cy+Hh*0.012,Hh*0.014); H.circ(x,'#fff1b0',cx+Hh*0.07,cy-Hh*0.012,Hh*0.008); }; car(W*0.3,Hh*0.9,'#ff5a6a'); car(W*0.72,Hh*0.89,'#4dabf7'); };
P.riff=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh,[[0,'#5fd8f0'],[.5,'#1e90d0'],[1,'#0b4c96']]); x.fillRect(0,0,W,Hh);
 for(let i=0;i<5;i++){ x.fillStyle='rgba(255,255,255,'+(0.06+R()*0.05)+')'; const a=W*(0.05+i*0.22); x.beginPath(); x.moveTo(a,0); x.lineTo(a+W*0.07,0); x.lineTo(a+W*0.25,Hh*0.9); x.lineTo(a+W*0.08,Hh*0.9); x.fill(); }
 x.fillStyle='#e9d49a'; x.beginPath(); x.moveTo(0,Hh*0.86); x.quadraticCurveTo(W*0.3,Hh*0.8,W*0.6,Hh*0.87); x.quadraticCurveTo(W*0.85,Hh*0.92,W,Hh*0.84); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 for(let i=0;i<7;i++){ const sx=W*(0.04+i*0.15), s=Hh*(0.18+R()*0.18); x.strokeStyle=i%2?'#2e9e4a':'#3fbf5f'; x.lineWidth=Hh*0.016; x.lineCap='round'; x.beginPath(); x.moveTo(sx,Hh*0.9); x.bezierCurveTo(sx-W*0.04,Hh*0.9-s*0.4,sx+W*0.04,Hh*0.9-s*0.7,sx,Hh*0.9-s); x.stroke(); }
 const coral=(cx,by,s,c)=>{ x.strokeStyle=c; x.lineWidth=s*0.1; x.lineCap='round'; [[0,0,-0.1],[-1,0.3,-0.5],[1,0.3,0.4]].forEach(([k,o,d])=>{ x.beginPath(); x.moveTo(cx,by); x.quadraticCurveTo(cx+k*s*0.2,by-s*0.5,cx+k*s*0.4+d*s*0.1,by-s*(0.8-o)); x.stroke(); H.circ(x,c,cx+k*s*0.4+d*s*0.1,by-s*(0.8-o),s*0.07); }); };
 coral(W*0.18,Hh*0.9,Hh*0.28,'#ff6b8a'); coral(W*0.55,Hh*0.92,Hh*0.22,'#ff9a3c'); coral(W*0.84,Hh*0.9,Hh*0.3,'#c77dff'); coral(W*0.38,Hh*0.95,Hh*0.15,'#ffd84d');
 const fish=(cx,cy,s,c)=>{ H.ell(x,c,cx,cy,s,s*0.6); H.poly(x,c,[[cx+s*0.8,cy],[cx+s*1.5,cy-s*0.55],[cx+s*1.5,cy+s*0.55]]); H.circ(x,'#fff',cx-s*0.45,cy-s*0.12,s*0.2); H.circ(x,'#222',cx-s*0.5,cy-s*0.12,s*0.1); H.rect(x,'rgba(255,255,255,.55)',cx+s*0.1,cy-s*0.55,s*0.14,s*1.1); };
 fish(W*0.3,Hh*0.3,Hh*0.05,'#ffb43c'); fish(W*0.7,Hh*0.45,Hh*0.04,'#ff6b8a'); fish(W*0.5,Hh*0.2,Hh*0.03,'#7be0ff'); fish(W*0.82,Hh*0.65,Hh*0.035,'#ffd84d');
 for(let i=0;i<22;i++){ x.strokeStyle='rgba(255,255,255,.65)'; x.lineWidth=2*u; x.beginPath(); x.arc(R()*W,R()*Hh*0.8,(3+R()*9)*u,0,TAU); x.stroke(); }
 H.rr(x,'#8a5a2e',W*0.62,Hh*0.9,Hh*0.11,Hh*0.07,5*u); H.rr(x,'#a8733c',W*0.62,Hh*0.87,Hh*0.11,Hh*0.04,6*u); H.rect(x,'#ffd84d',W*0.62+Hh*0.05,Hh*0.89,Hh*0.012,Hh*0.03); };
P.berge=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh*0.7,[[0,'#6fb7ff'],[.6,'#d6ecff'],[1,'#fff0d8']]); x.fillRect(0,0,W,Hh); H.glow(x,W*0.2,Hh*0.3,Hh*0.3,'rgba(255,230,160,.6)'); H.circ(x,'#fff1a8',W*0.2,Hh*0.3,Hh*0.05); H.cloud(x,W*0.6,Hh*0.12,Hh*0.04); H.cloud(x,W*0.85,Hh*0.2,Hh*0.03);
 const mt=(a,top,w,c1,c2)=>{ H.poly(x,c1,[[a-w,Hh*0.7],[a,top],[a+w,Hh*0.7]]); H.poly(x,c2,[[a,top],[a+w,Hh*0.7],[a+w*0.1,Hh*0.7],[a+w*0.05,top+(Hh*0.7-top)*0.4]]); H.poly(x,'#fff',[[a,top],[a-w*0.22,top+(Hh*0.7-top)*0.28],[a-w*0.08,top+(Hh*0.7-top)*0.22],[a,top+(Hh*0.7-top)*0.3],[a+w*0.1,top+(Hh*0.7-top)*0.2],[a+w*0.22,top+(Hh*0.7-top)*0.28]]); };
 mt(W*0.25,Hh*0.2,W*0.3,'#8aa4c8','#6f89b0'); mt(W*0.7,Hh*0.15,W*0.35,'#8197be','#6680a8'); mt(W*0.48,Hh*0.34,W*0.26,'#9cb4d4','#8097bc');
 x.fillStyle='#4ea76a'; x.beginPath(); x.moveTo(0,Hh*0.62); x.quadraticCurveTo(W*0.4,Hh*0.56,W,Hh*0.64); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 x.fillStyle=H.lg(x,Hh*0.7,Hh*0.9,[[0,'#6fd0ee'],[1,'#3fa6d8']]); x.beginPath(); x.ellipse(W*0.55,Hh*0.8,W*0.34,Hh*0.09,0,0,TAU); x.fill(); H.poly(x,'rgba(255,255,255,.35)',[[W*0.4,Hh*0.78],[W*0.5,Hh*0.74],[W*0.45,Hh*0.8]]);
 x.fillStyle='#78cd5e'; x.beginPath(); x.moveTo(0,Hh*0.88); x.quadraticCurveTo(W*0.4,Hh*0.84,W,Hh*0.92); x.lineTo(W,Hh); x.lineTo(0,Hh); x.fill();
 for(let i=0;i<5;i++) H.pine(x,W*(0.04+i*0.07),Hh*(0.78+(i%2)*0.04),Hh*(0.32+R()*0.1),'#2f8a4a','#267a40'); for(let i=0;i<4;i++) H.pine(x,W*(0.88+i*0.04),Hh*0.8,Hh*(0.28+R()*0.1),'#2f8a4a','#267a40');
 H.rect(x,'#c98a4b',W*0.72,Hh*0.68,W*0.08,Hh*0.06); H.poly(x,'#d6453d',[[W*0.71,Hh*0.68],[W*0.76,Hh*0.62],[W*0.81,Hh*0.68]]); H.rect(x,'#6d4426',W*0.745,Hh*0.7,W*0.02,Hh*0.04);
 for(let i=0;i<16;i++) H.flower(x,W*(0.03+R()*0.94),Hh*(0.92+R()*0.06),4*u,['#fff','#ff80ab','#ffe14d','#b39ddb'][i%4]); };
P.party=(x,W,Hh,R)=>{ const u=Math.min(W,Hh)/600;
 x.fillStyle=H.lg(x,0,Hh,[[0,'#ffd6ec'],[1,'#fff0c9']]); x.fillRect(0,0,W,Hh); for(let i=0;i<14;i++){ H.circ(x,['rgba(255,255,255,.55)','rgba(255,205,230,.5)','rgba(255,240,170,.5)'][i%3],R()*W,R()*Hh*0.7,(10+R()*26)*u); }
 x.fillStyle=H.lg(x,Hh*0.72,Hh,[[0,'#d79b5f'],[1,'#b87c44']]); x.fillRect(0,Hh*0.72,W,Hh*0.28);
 const cols=['#ff5a6a','#ffd84d','#5bd6ff','#7be07b','#b197fc','#ffa94d'];
 x.strokeStyle='#8a6a40'; x.lineWidth=2*u; x.beginPath(); x.moveTo(0,Hh*0.06); x.quadraticCurveTo(W*0.5,Hh*0.22,W,Hh*0.06); x.stroke(); for(let i=0;i<12;i++){ const t=(i+0.5)/12, px=t*W, py=Hh*0.06+Hh*0.16*Math.sin(Math.PI*t)*0.97; H.poly(x,cols[i%6],[[px-W*0.02,py],[px+W*0.02,py],[px,py+Hh*0.07]]); }
 for(let i=0;i<5;i++){ const bx=W*(0.08+i*0.2), by=Hh*(0.35+R()*0.15); x.strokeStyle='rgba(120,100,80,.6)'; x.lineWidth=1.5*u; x.beginPath(); x.moveTo(bx,by+Hh*0.06); x.quadraticCurveTo(bx+10*u,by+Hh*0.2,bx-5*u,Hh*0.75); x.stroke(); H.ell(x,cols[i%6],bx,by,Hh*0.05,Hh*0.065); H.circ(x,'rgba(255,255,255,.6)',bx-Hh*0.02,by-Hh*0.025,Hh*0.012); }
 H.rr(x,'#fff',W*0.2,Hh*0.62,W*0.6,Hh*0.1,6*u); H.rr(x,'#ff8ab0',W*0.2,Hh*0.62,W*0.6,Hh*0.03,6*u); H.rr(x,'#e8d0b0',W*0.2,Hh*0.72,W*0.6,Hh*0.2,6*u); H.rr(x,'#fff',W*0.23,Hh*0.72,W*0.54,Hh*0.2,2);
 const cx=W*0.5; H.rr(x,'#f5b57a',cx-W*0.16,Hh*0.5,W*0.32,Hh*0.12,8*u); H.rr(x,'#fff',cx-W*0.16,Hh*0.5,W*0.32,Hh*0.04,8*u); H.rr(x,'#ff8ab0',cx-W*0.12,Hh*0.39,W*0.24,Hh*0.11,8*u); H.rr(x,'#fff',cx-W*0.12,Hh*0.39,W*0.24,Hh*0.035,8*u);
 for(let i=0;i<3;i++){ const kx=cx-W*0.07+i*W*0.07; H.rect(x,['#5bd6ff','#ffd84d','#7be07b'][i],kx-2*u,Hh*0.3,4*u,Hh*0.09); H.ell(x,'#ffb43c',kx,Hh*0.285,3*u,6*u); H.glow(x,kx,Hh*0.285,12*u,'rgba(255,230,120,.6)'); }
 H.circ(x,'#e53935',cx-W*0.08,Hh*0.5,6*u); H.circ(x,'#e53935',cx+W*0.06,Hh*0.5,6*u); H.circ(x,'#e53935',cx,Hh*0.5,6*u);
 [[0.06,'#ff5a6a'],[0.9,'#5bd6ff'],[0.13,'#ffd84d']].forEach(([a,c],i)=>{ const gx=W*a, gy=Hh*(0.84+i*0.03); H.rr(x,c,gx-Hh*0.05,gy-Hh*0.06,Hh*0.1,Hh*0.1,4*u); H.rect(x,'#fff',gx-2*u,gy-Hh*0.06,4*u,Hh*0.1); H.rect(x,'#fff',gx-Hh*0.05,gy-2*u,Hh*0.1,4*u); H.circ(x,'#fff',gx-6*u,gy-Hh*0.075,6*u); H.circ(x,'#fff',gx+6*u,gy-Hh*0.075,6*u); });
 for(let i=0;i<40;i++){ x.fillStyle=cols[i%6]; x.save(); x.translate(R()*W,R()*Hh); x.rotate(R()*3); x.fillRect(0,0,(4+R()*5)*u,(2+R()*3)*u); x.restore(); } };
/* ===================== Gemalte Stempel (Aufkleber-Stil: dunkle Kontur, weiche Farben) ===================== */
const OUT='#3a2212';
const V={};
function sh(x,fill,fn,lw){ x.beginPath(); fn(); if(fill){ x.fillStyle=fill; x.fill(); } x.lineWidth=lw==null?3:lw; x.strokeStyle=OUT; x.lineJoin='round'; x.lineCap='round'; if(lw!==0) x.stroke(); }
const ov=(x,cx,cy,rx,ry,rot)=>x.ellipse(cx,cy,rx,ry,rot||0,0,TAU);
const rrp=(x,a,b,w,h,r)=>{ if(x.roundRect) x.roundRect(a,b,w,h,r); else x.rect(a,b,w,h); };
const shine=(x,cx,cy,rx,ry)=>{ x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); ov(x,cx,cy,rx,ry,-0.5); x.fill(); };
V.einhorn=x=>{
 /* Schweif + Mähne (Regenbogen) */
 ['#ff6b8a','#ffa94d','#ffe14d','#69db7c','#4dabf7','#b197fc'].forEach((c,i)=>{ sh(x,null,()=>{ x.moveTo(-26,6); x.bezierCurveTo(-52,-4+i*5,-56,26+i*3,-40,40+i*2); },0); x.strokeStyle=c; x.lineWidth=5; x.stroke(); });
 ['#ff6b8a','#ffa94d','#ffe14d','#69db7c','#4dabf7'].forEach((c,i)=>{ sh(x,c,()=>ov(x,10+i*-3,-34+i*8,8,8),2.4); });
 /* Beine */
 [[-20,0],[-8,4],[10,4],[22,0]].forEach(([a,o],i)=>sh(x,i%2?'#f1e6ff':'#fff',()=>rrp(x,a-5,16+o*0.3,10,26-o*0.2,4)));
 [[-20,40],[-8,42],[10,42],[22,40]].forEach(([a,b])=>sh(x,'#b197fc',()=>rrp(x,a-5.5,b-2,11,6,3),2.4));
 /* Körper */ sh(x,'#fff',()=>ov(x,0,12,32,19));
 /* Hals + Kopf */ sh(x,'#fff',()=>{ x.moveTo(12,2); x.lineTo(20,-30); x.lineTo(36,-26); x.lineTo(30,6); x.closePath(); }); sh(x,'#fff',()=>ov(x,31,-26,15,11.5,-0.15)); sh(x,'#fff',()=>ov(x,43,-21,8,7,0.1));
 sh(x,'#ff9db5',()=>ov(x,46,-20,2.4,1.8),1.6); sh(x,'#fff',()=>{ x.moveTo(24,-34); x.lineTo(23,-47); x.lineTo(31,-36); x.closePath(); },2.6); sh(x,'#ffe28a',()=>{ x.moveTo(33,-36); x.lineTo(40,-60); x.lineTo(40,-33); x.closePath(); },2.8);
 x.strokeStyle='#d9a21a'; x.lineWidth=1.8; x.beginPath(); x.moveTo(35,-42); x.lineTo(40,-44); x.moveTo(36,-48); x.lineTo(40,-50); x.stroke();
 sh(x,'#3a2212',()=>ov(x,34,-27,2.4,3),0); x.fillStyle='#fff'; x.beginPath(); x.arc(34.8,-28,0.9,0,TAU); x.fill(); sh(x,'rgba(255,120,160,.55)',()=>ov(x,36,-19,4.2,3),0);
 ['#ff6b8a','#ffa94d','#ffe14d','#69db7c','#4dabf7'].forEach((c,i)=>{ sh(x,c,()=>ov(x,21-i*0.5,-33+i*5.5,6.5,6.5),2.2); }); shine(x,-8,6,12,5); };
V.wichtel=x=>{
 sh(x,'#4b6fd6',()=>{ x.moveTo(-26,46); x.quadraticCurveTo(-30,14,-14,4); x.lineTo(14,4); x.quadraticCurveTo(30,14,26,46); x.closePath(); });
 sh(x,'#3a2212',()=>{ rrp(x,-20,43,16,8,4); rrp(x,4,43,16,8,4); },2.4); x.fillStyle='#6d4426'; x.fill();
 sh(x,'#ffd84d',()=>rrp(x,-26,23,52,6,2),2.2); sh(x,'#ffe9a8',()=>rrp(x,-5,20,10,12,2),2);
 sh(x,'#ffcf9f',()=>ov(x,-26,26,6,6),2.4); sh(x,'#ffcf9f',()=>ov(x,26,26,6,6),2.4);
 sh(x,'#ffcf9f',()=>ov(x,0,-8,17,15));
 sh(x,'#f1f1f8',()=>{ x.moveTo(-19,-2); x.quadraticCurveTo(-26,26,0,38); x.quadraticCurveTo(26,26,19,-2); x.quadraticCurveTo(10,10,0,8); x.quadraticCurveTo(-10,10,-19,-2); x.closePath(); });
 sh(x,'#ff7a8a',()=>ov(x,0,-5,5.6,4.6),2.4); sh(x,'rgba(255,120,150,.55)',()=>{ ov(x,-12,-6,4,2.8); },0); sh(x,'rgba(255,120,150,.55)',()=>{ ov(x,12,-6,4,2.8); },0);
 sh(x,'#3a2212',()=>{ x.arc(-7,-12,2.2,0,TAU); x.moveTo(9.2,-12); x.arc(7,-12,2.2,0,TAU); },0); x.fillStyle='#3a2212'; x.fill();
 sh(x,'#e53935',()=>{ x.moveTo(-20,-14); x.quadraticCurveTo(-16,-40,2,-52); x.quadraticCurveTo(14,-60,26,-46); x.quadraticCurveTo(14,-48,14,-32); x.quadraticCurveTo(20,-20,22,-14); x.quadraticCurveTo(0,-22,-20,-14); x.closePath(); });
 sh(x,'#fff',()=>ov(x,27,-44,6.4,6.4),2.4); sh(x,'#fff',()=>rrp(x,-22,-18,46,7,3.5),2.4); x.fillStyle='rgba(255,255,255,.35)'; x.beginPath(); ov(x,-4,-36,5,10,0.5); x.fill(); };
V.zwerg=x=>{
 sh(x,'#43a047',()=>{ x.moveTo(-28,46); x.quadraticCurveTo(-34,10,-18,4); x.lineTo(18,4); x.quadraticCurveTo(34,10,28,46); x.closePath(); });
 sh(x,'#6d4426',()=>{ rrp(x,-22,42,18,9,4); rrp(x,4,42,18,9,4); },2.4); sh(x,'#8d5a35',()=>rrp(x,-28,24,56,8,3),2.2); sh(x,'#ffd84d',()=>rrp(x,-6,22,12,12,2),2);
 /* Spitzhacke */ sh(x,'#8d5a35',()=>{ x.moveTo(28,36); x.lineTo(40,-34); x.lineTo(44,-33); x.lineTo(32,37); x.closePath(); },2.4); sh(x,'#b0bec5',()=>{ x.moveTo(24,-34); x.quadraticCurveTo(42,-52,60,-34); x.quadraticCurveTo(42,-44,24,-34); x.closePath(); },2.6);
 sh(x,'#ffcf9f',()=>ov(x,28,26,6,6),2.4); sh(x,'#ffcf9f',()=>ov(x,-26,26,6,6),2.4);
 sh(x,'#ffcf9f',()=>ov(x,0,-8,18,15));
 sh(x,'#c8601c',()=>{ x.moveTo(-21,-6); x.quadraticCurveTo(-30,30,-8,46); x.quadraticCurveTo(0,52,8,46); x.quadraticCurveTo(30,30,21,-6); x.quadraticCurveTo(12,8,0,6); x.quadraticCurveTo(-12,8,-21,-6); x.closePath(); });
 x.strokeStyle='#8f3f0c'; x.lineWidth=2; x.beginPath(); x.moveTo(-8,22); x.quadraticCurveTo(-6,34,-2,42); x.moveTo(8,22); x.quadraticCurveTo(6,34,2,42); x.moveTo(0,16); x.lineTo(0,38); x.stroke();
 sh(x,'#ff7a8a',()=>ov(x,0,-5,6.4,5.2),2.4); sh(x,'rgba(255,120,150,.55)',()=>ov(x,-12,-7,4,2.8),0); sh(x,'rgba(255,120,150,.55)',()=>ov(x,12,-7,4,2.8),0);
 sh(x,'#3a2212',()=>{ x.arc(-7,-13,2.2,0,TAU); x.moveTo(9.2,-13); x.arc(7,-13,2.2,0,TAU); },0); x.fillStyle='#3a2212'; x.fill(); sh(x,'#c8601c',()=>{ x.moveTo(-11,-18); x.quadraticCurveTo(-7,-22,-3,-18); x.moveTo(3,-18); x.quadraticCurveTo(7,-22,11,-18); },2.6);
 sh(x,'#ffd23f',()=>{ x.moveTo(-22,-14); x.quadraticCurveTo(-22,-40,0,-40); x.quadraticCurveTo(22,-40,22,-14); x.closePath(); }); sh(x,'#f0a800',()=>rrp(x,-25,-18,50,7,3.5),2.4); sh(x,'#fff6c8',()=>{ ov(x,0,-31,7,5.5); },2.4); x.fillStyle='rgba(255,255,255,.4)'; x.beginPath(); ov(x,-9,-34,4,6,0.4); x.fill(); };
V.trommel=x=>{
 /* Schlägel */ sh(x,'#e0b676',()=>{ x.moveTo(-38,-46); x.lineTo(-6,-14); x.lineTo(-10,-10); x.lineTo(-42,-42); x.closePath(); },2.4); sh(x,'#ff7a8a',()=>ov(x,-40,-45,7,7),2.4);
 sh(x,'#e0b676',()=>{ x.moveTo(38,-46); x.lineTo(6,-14); x.lineTo(10,-10); x.lineTo(42,-42); x.closePath(); },2.4); sh(x,'#ffd84d',()=>ov(x,40,-45,7,7),2.4);
 sh(x,'#e53935',()=>{ x.moveTo(-34,-4); x.lineTo(-34,32); x.quadraticCurveTo(0,52,34,32); x.lineTo(34,-4); x.closePath(); }); x.fillStyle='rgba(255,255,255,.22)'; x.beginPath(); rrp(x,-26,-2,14,34,6); x.fill();
 sh(x,'#e7e0d2',()=>{ x.moveTo(-34,-4); x.lineTo(-34,0); x.quadraticCurveTo(0,20,34,0); x.lineTo(34,-4); x.quadraticCurveTo(0,16,-34,-4); x.closePath(); },2);
 sh(x,'#fff8e6',()=>ov(x,0,-4,34,14)); sh(x,null,()=>ov(x,0,-4,28,10),1.6); x.strokeStyle='#d9c9a8'; x.stroke();
 x.strokeStyle='#ffe28a'; x.lineWidth=3; x.beginPath(); [-28,-14,0,14,28].forEach((a,i)=>{ x.moveTo(a,i%2?32:2); x.lineTo(a+14,i%2?2:32); }); x.stroke(); x.beginPath(); x.moveTo(-34,-2); x.lineTo(-34,32); x.moveTo(34,-2); x.lineTo(34,32); x.strokeStyle=OUT; x.lineWidth=3; x.stroke(); };
V.fahrrad=x=>{
 const wheel=cx=>{ sh(x,null,()=>ov(x,cx,18,24,24),4.5); x.strokeStyle='#2b2b3a'; x.stroke(); sh(x,null,()=>ov(x,cx,18,21,21),1.4); x.strokeStyle='#cfd8dc'; x.stroke(); x.strokeStyle='#b0bec5'; x.lineWidth=1.3; x.beginPath(); for(let i=0;i<8;i++){ const a=i*TAU/8; x.moveTo(cx,18); x.lineTo(cx+Math.cos(a)*21,18+Math.sin(a)*21); } x.stroke(); sh(x,'#ffd84d',()=>ov(x,cx,18,3.4,3.4),2); };
 wheel(-27); wheel(27);
 sh(x,null,()=>{ x.moveTo(-27,18); x.lineTo(-8,-12); x.lineTo(16,-12); x.lineTo(27,18); x.moveTo(-8,-12); x.lineTo(2,18); x.lineTo(16,-12); x.moveTo(-27,18); x.lineTo(2,18); },7); x.strokeStyle=OUT; x.stroke();
 x.strokeStyle='#ff5a8a'; x.lineWidth=4; x.beginPath(); x.moveTo(-27,18); x.lineTo(-8,-12); x.lineTo(16,-12); x.lineTo(27,18); x.moveTo(-8,-12); x.lineTo(2,18); x.lineTo(16,-12); x.moveTo(-27,18); x.lineTo(2,18); x.stroke();
 sh(x,'#3a2212',()=>{ x.moveTo(-14,-18); x.quadraticCurveTo(-7,-24,2,-17); x.lineTo(2,-13); x.lineTo(-14,-13); x.closePath(); },2.4); sh(x,null,()=>{ x.moveTo(-8,-14); x.lineTo(-8,-12); },3);
 sh(x,null,()=>{ x.moveTo(16,-12); x.lineTo(14,-28); x.moveTo(6,-30); x.quadraticCurveTo(14,-32,24,-28); },4.5); x.strokeStyle='#2b2b3a'; x.stroke();
 sh(x,'#ffd84d',()=>{ x.moveTo(5,-6); x.lineTo(10,-6); x.lineTo(10,2); x.lineTo(5,2); x.closePath(); },0); sh(x,'#ff9a3c',()=>rrp(x,-3,22,10,5,2),2.2); sh(x,'#fff1b0',()=>ov(x,27,-24,3.4,3.4),2);
 sh(x,'#b0bec5',()=>rrp(x,-34,-4,10,5,2),0); };
V.auto=x=>{
 sh(x,'#e53935',()=>{ x.moveTo(-46,14); x.lineTo(-46,4); x.quadraticCurveTo(-44,-4,-30,-6); x.lineTo(-18,-6); x.quadraticCurveTo(-12,-28,6,-28); x.lineTo(18,-28); x.quadraticCurveTo(28,-26,34,-6); x.lineTo(42,-4); x.quadraticCurveTo(50,-2,50,8); x.lineTo(50,14); x.closePath(); });
 sh(x,'#bfe8ff',()=>{ x.moveTo(-10,-6); x.quadraticCurveTo(-6,-22,6,-22); x.lineTo(16,-22); x.lineTo(16,-6); x.closePath(); },2.6); sh(x,'#bfe8ff',()=>{ x.moveTo(21,-22); x.quadraticCurveTo(26,-20,29,-6); x.lineTo(21,-6); x.closePath(); },2.6);
 sh(x,'#ffd84d',()=>ov(x,46,3,3.6,4.4),2); sh(x,'#ff9a3c',()=>ov(x,-45,4,2.6,3.4),2); sh(x,'rgba(255,255,255,.4)',()=>rrp(x,-34,-1,48,4,2),0); sh(x,'#b71c1c',()=>rrp(x,-6,2,10,3,1.5),0);
 [[-26,16],[28,16]].forEach(([a,b])=>{ sh(x,'#2b2b3a',()=>ov(x,a,b,12,12),3); sh(x,'#cfd8dc',()=>ov(x,a,b,5.5,5.5),2); x.fillStyle='#fff'; x.beginPath(); x.arc(a,b,1.5,0,TAU); x.fill(); }); };
V.koffer=x=>{
 sh(x,null,()=>{ x.moveTo(-14,-18); x.lineTo(-14,-28); x.quadraticCurveTo(-14,-34,-8,-34); x.lineTo(8,-34); x.quadraticCurveTo(14,-34,14,-28); x.lineTo(14,-18); },5); x.strokeStyle=OUT; x.stroke(); x.strokeStyle='#8d5a35'; x.lineWidth=2.4; x.stroke();
 sh(x,'#1fb1a5',()=>rrp(x,-42,-20,84,58,9)); sh(x,'#0e8a80',()=>rrp(x,-42,-20,84,10,9),2.6); x.fillStyle='rgba(255,255,255,.25)'; x.beginPath(); rrp(x,-36,-6,12,40,5); x.fill();
 sh(x,'#c9892c',()=>rrp(x,-26,-20,8,58,0),2.2); sh(x,'#c9892c',()=>rrp(x,18,-20,8,58,0),2.2); sh(x,'#ffe28a',()=>rrp(x,-28,-4,12,9,2),2.2); sh(x,'#ffe28a',()=>rrp(x,16,-4,12,9,2),2.2);
 sh(x,'#ffd84d',()=>{ for(let i=0;i<5;i++){ const a=i*TAU/5-Math.PI/2, b=a+TAU/10; x.lineTo(2+Math.cos(a)*9,16+Math.sin(a)*9); x.lineTo(2+Math.cos(b)*4,16+Math.sin(b)*4); } x.closePath(); },2.2); sh(x,'#ff6b8a',()=>{ x.moveTo(-8,22); x.bezierCurveTo(-20,14,-12,6,-8,12); x.bezierCurveTo(-4,6,4,14,-8,22); },2);
 sh(x,'#6d4426',()=>{ rrp(x,-36,38,8,6,2); rrp(x,28,38,8,6,2); },2); };
V.ballon=x=>{
 const cols=['#ff5a6a','#ffd84d','#5bd6ff','#7be07b','#b197fc'];
 x.strokeStyle=OUT; x.lineWidth=2.4; x.beginPath(); x.moveTo(-14,28); x.lineTo(-12,38); x.moveTo(14,28); x.lineTo(12,38); x.stroke();
 x.save(); x.beginPath(); x.moveTo(0,-52); x.bezierCurveTo(-48,-52,-46,-4,-14,30); x.lineTo(14,30); x.bezierCurveTo(46,-4,48,-52,0,-52); x.closePath(); x.clip();
 const wgt=[-46,-26,-9,9,26,46]; for(let i=0;i<5;i++){ x.fillStyle=cols[i]; x.beginPath(); x.moveTo(wgt[i]*0.9,-60); x.quadraticCurveTo(wgt[i]*1.5,-8,wgt[i]*0.32,34); x.lineTo(wgt[i+1]*0.32,34); x.quadraticCurveTo(wgt[i+1]*1.5,-8,wgt[i+1]*0.9,-60); x.closePath(); x.fill(); }
 x.fillStyle='rgba(255,255,255,.28)'; x.beginPath(); ov(x,-16,-26,8,17,0.35); x.fill(); x.restore();
 sh(x,null,()=>{ x.moveTo(0,-52); x.bezierCurveTo(-48,-52,-46,-4,-14,30); x.lineTo(14,30); x.bezierCurveTo(46,-4,48,-52,0,-52); x.closePath(); },3);
 sh(x,'#c98a4b',()=>rrp(x,-15,36,30,16,3),2.8); x.strokeStyle='#8d5a35'; x.lineWidth=2; x.beginPath(); for(let i=-9;i<=9;i+=6){ x.moveTo(i,38); x.lineTo(i,50); } x.moveTo(-14,43); x.lineTo(14,43); x.stroke(); sh(x,'#ffd84d',()=>rrp(x,-16,31,32,5,2),2.2); };
V.ball=x=>{
 const cols=['#ff5a6a','#ffd84d','#5bd6ff','#7be07b','#b197fc','#ffa94d'];
 x.save(); x.beginPath(); x.arc(0,0,40,0,TAU); x.clip(); cols.forEach((c,i)=>{ x.fillStyle=i%2?c:c; x.beginPath(); x.moveTo(0,0); x.arc(0,0,60,i*TAU/6-0.4,(i+1)*TAU/6-0.4); x.closePath(); x.fill(); });
 x.fillStyle='#fff'; x.beginPath(); x.arc(0,0,7,0,TAU); x.fill(); const g=x.createRadialGradient(-14,-16,2,0,0,44); g.addColorStop(0,'rgba(255,255,255,.65)'); g.addColorStop(.35,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(0,0,0,.2)'); x.fillStyle=g; x.fillRect(-45,-45,90,90); x.restore();
 sh(x,null,()=>x.arc(0,0,40,0,TAU),3.4); sh(x,'rgba(255,255,255,.8)',()=>ov(x,-16,-20,7,4,-0.7),0); };
V.blume=x=>{
 sh(x,null,()=>{ x.moveTo(0,-4); x.bezierCurveTo(-6,16,6,30,0,50); },6); x.strokeStyle=OUT; x.stroke(); x.strokeStyle='#4caf50'; x.lineWidth=3.6; x.stroke();
 sh(x,'#66bb6a',()=>{ x.moveTo(1,34); x.quadraticCurveTo(24,20,34,26); x.quadraticCurveTo(24,42,1,34); x.closePath(); },2.6); sh(x,'#66bb6a',()=>{ x.moveTo(-1,26); x.quadraticCurveTo(-24,12,-34,18); x.quadraticCurveTo(-24,34,-1,26); x.closePath(); },2.6);
 for(let i=0;i<7;i++){ const a=i*TAU/7; sh(x,'#ff7aa8',()=>ov(x,Math.cos(a)*19,-24+Math.sin(a)*19,12.5,12.5),2.6); }
 sh(x,'#ffd84d',()=>ov(x,0,-24,12,12),2.8); [[-4,-27],[4,-22],[-2,-19],[3,-28]].forEach(([a,b])=>{ x.fillStyle='#e0a400'; x.beginPath(); x.arc(a,b,1.4,0,TAU); x.fill(); }); };
V.kaktus=x=>{
 sh(x,'#e2823c',()=>{ x.moveTo(-24,28); x.lineTo(24,28); x.lineTo(19,52); x.lineTo(-19,52); x.closePath(); }); sh(x,'#f0954f',()=>rrp(x,-27,22,54,9,3),2.6); x.fillStyle='rgba(255,255,255,.25)'; x.beginPath(); rrp(x,-16,34,6,15,3); x.fill();
 sh(x,'#4fae5a',()=>rrp(x,-34,-8,14,34,7)); sh(x,'#4fae5a',()=>rrp(x,-34,6,30,13,6.5)); sh(x,'#4fae5a',()=>rrp(x,20,-22,14,34,7)); sh(x,'#4fae5a',()=>rrp(x,6,2,28,13,6.5));
 sh(x,'#4fae5a',()=>rrp(x,-14,-44,28,76,14)); x.fillStyle='rgba(255,255,255,.22)'; x.beginPath(); rrp(x,-9,-38,6,60,3); x.fill(); x.strokeStyle='#2f7a3c'; x.lineWidth=2; x.beginPath(); x.moveTo(0,-40); x.lineTo(0,26); x.moveTo(-8,-34); x.quadraticCurveTo(-9,-8,-8,26); x.moveTo(8,-34); x.quadraticCurveTo(9,-8,8,26); x.stroke();
 x.strokeStyle='#fff6d6'; x.lineWidth=1.6; [[-10,-20],[10,-6],[-10,6],[10,-26],[-27,0],[27,-12]].forEach(([a,b])=>{ x.beginPath(); x.moveTo(a-2,b); x.lineTo(a+2,b); x.moveTo(a,b-2); x.lineTo(a,b+2); x.stroke(); });
 sh(x,'#ff7aa8',()=>{ for(let i=0;i<5;i++){ const a=i*TAU/5; x.moveTo(0,-46); x.arc(Math.cos(a)*6,-50+Math.sin(a)*6,5,0,TAU); } },2.4); sh(x,'#ffd84d',()=>ov(x,0,-50,3.4,3.4),1.6);
 sh(x,'#3a2212',()=>{ x.arc(-5,-16,2,0,TAU); x.moveTo(7,-16); x.arc(5,-16,2,0,TAU); },0); x.fillStyle='#3a2212'; x.fill(); sh(x,null,()=>{ x.moveTo(-3,-10); x.quadraticCurveTo(0,-6,3,-10); },2); };
V.topf=x=>{
 [[-26,-4,-0.9,'#3fa04a'],[26,-4,0.9,'#3fa04a'],[-12,-22,-0.35,'#58b960'],[14,-26,0.4,'#58b960'],[0,-34,0,'#4caf50'],[-30,12,-1.35,'#4caf50'],[30,12,1.35,'#4caf50']].forEach(([a,b,r,c])=>{ x.save(); x.translate(a*0.6,b+14); x.rotate(r); sh(x,c,()=>ov(x,0,-20,12,23),2.8); x.strokeStyle='rgba(255,255,255,.4)'; x.lineWidth=2; x.beginPath(); x.moveTo(0,-8); x.lineTo(0,-34); x.stroke(); x.restore(); });
 sh(x,'#e2823c',()=>{ x.moveTo(-28,16); x.lineTo(28,16); x.lineTo(22,50); x.lineTo(-22,50); x.closePath(); }); sh(x,'#f0954f',()=>rrp(x,-32,8,64,11,3.5),2.8); x.fillStyle='rgba(255,255,255,.25)'; x.beginPath(); rrp(x,-20,24,7,18,3); x.fill();
 sh(x,'#3a2212',()=>{ x.arc(-8,32,2,0,TAU); x.moveTo(12,32); x.arc(8,32,2,0,TAU); },0); x.fillStyle='#3a2212'; x.fill(); sh(x,null,()=>{ x.moveTo(-4,38); x.quadraticCurveTo(0,42,4,38); },2); sh(x,'rgba(255,100,130,.5)',()=>{ ov(x,-14,37,4,2.6); },0); sh(x,'rgba(255,100,130,.5)',()=>{ ov(x,14,37,4,2.6); },0); };
V.baum=x=>{
 sh(x,'#8d5a35',()=>{ x.moveTo(-9,52); x.lineTo(-6,10); x.lineTo(6,10); x.lineTo(9,52); x.closePath(); }); x.strokeStyle='#6d4426'; x.lineWidth=2; x.beginPath(); x.moveTo(0,50); x.lineTo(0,22); x.stroke();
 sh(x,'#43a047',()=>{ ov(x,-22,-2,22,19); ov(x,22,-2,22,19); }); sh(x,'#4caf50',()=>ov(x,0,-22,30,26)); sh(x,'#5fbf63',()=>ov(x,-6,4,34,22)); x.fillStyle='rgba(255,255,255,.2)'; x.beginPath(); ov(x,-12,-34,12,8,-0.4); x.fill();
 [[-18,-14],[14,-26],[22,2],[-6,2],[4,-10]].forEach(([a,b])=>{ sh(x,'#e53935',()=>ov(x,a,b,5.4,5.4),2.2); x.fillStyle='rgba(255,255,255,.7)'; x.beginPath(); x.arc(a-1.6,b-1.8,1.4,0,TAU); x.fill(); }); };
V.boot=x=>{
 sh(x,'#fff',()=>{ x.moveTo(-2,-50); x.quadraticCurveTo(26,-24,34,18); x.lineTo(-2,18); x.closePath(); }); sh(x,'#ff5a6a',()=>{ x.moveTo(-6,-36); x.quadraticCurveTo(-26,-8,-34,18); x.lineTo(-6,18); x.closePath(); }); sh(x,'#8d5a35',()=>rrp(x,-3,-54,5,74,2),2.2);
 sh(x,'#ffd84d',()=>{ x.moveTo(2,-54); x.lineTo(16,-50); x.lineTo(2,-44); x.closePath(); },2);
 sh(x,'#e53935',()=>{ x.moveTo(-44,22); x.lineTo(44,22); x.lineTo(32,44); x.lineTo(-32,44); x.closePath(); }); sh(x,'#fff',()=>rrp(x,-40,22,80,6,2),2); sh(x,'#4dabf7',()=>ov(x,-4,34,4,4),2); sh(x,'#4dabf7',()=>ov(x,14,34,4,4),2); sh(x,'#4dabf7',()=>ov(x,-22,34,4,4),2); };
V.zug=x=>{
 sh(x,'#b0bec5',()=>{ x.moveTo(-34,-22); x.lineTo(-28,-48); x.lineTo(-18,-48); x.lineTo(-14,-22); x.closePath(); }); sh(x,'#e8edf1',()=>ov(x,-18,-54,10,7),2.4); sh(x,'#e8edf1',()=>ov(x,-6,-62,7,5),2);
 sh(x,'#e53935',()=>rrp(x,-48,-24,56,42,5)); sh(x,'#e53935',()=>rrp(x,2,-14,22,32,3)); sh(x,'#ffd84d',()=>rrp(x,-2,-32,34,12,3)); sh(x,'#3a3a4a',()=>rrp(x,-50,4,78,10,3),2.6);
 sh(x,'#bfe8ff',()=>rrp(x,8,-8,10,12,2),2.2); sh(x,'#ffe28a',()=>ov(x,-48,-4,5,6),2.2); sh(x,'#b0bec5',()=>{ x.moveTo(-50,18); x.lineTo(-56,24); x.lineTo(-48,24); x.closePath(); },2); sh(x,'#b0bec5',()=>rrp(x,-34,-34,30,10,5),2.4);
 [[-34,22,11],[-14,24,8],[6,24,8],[20,24,8]].forEach(([a,b,r])=>{ sh(x,'#2b2b3a',()=>ov(x,a,b,r,r),3); sh(x,'#ffd84d',()=>ov(x,a,b,r*0.4,r*0.4),1.6); });
 sh(x,'#4dabf7',()=>rrp(x,28,-8,22,22,3)); sh(x,'#bfe8ff',()=>rrp(x,32,-4,14,8,2),2); [[34,24],[44,24]].forEach(([a,b])=>{ sh(x,'#2b2b3a',()=>ov(x,a,b,7,7),3); }); };
V.pilz=x=>{
 sh(x,'#fff1d6',()=>{ x.moveTo(-14,10); x.quadraticCurveTo(-18,40,-12,50); x.lineTo(12,50); x.quadraticCurveTo(18,40,14,10); x.closePath(); }); sh(x,'#fff1d6',()=>ov(x,0,14,18,6),2.4);
 sh(x,'#e53935',()=>{ x.moveTo(-46,12); x.quadraticCurveTo(-46,-46,0,-46); x.quadraticCurveTo(46,-46,46,12); x.quadraticCurveTo(0,24,-46,12); x.closePath(); }); [[-24,-16,7],[10,-28,8],[26,-6,6],[-4,-6,5],[-34,0,4]].forEach(([a,b,r])=>sh(x,'#fff',()=>ov(x,a,b,r,r),2));
 sh(x,'#3a2212',()=>{ x.arc(-6,32,2,0,TAU); x.moveTo(8,32); x.arc(6,32,2,0,TAU); },0); x.fillStyle='#3a2212'; x.fill(); sh(x,null,()=>{ x.moveTo(-3,38); x.quadraticCurveTo(0,42,3,38); },2); x.fillStyle='rgba(255,255,255,.3)'; x.beginPath(); ov(x,-22,-30,10,5,-0.6); x.fill(); };
V.drache=x=>{
 sh(x,null,()=>{ x.moveTo(0,22); x.bezierCurveTo(-22,34,24,40,2,56); },3); x.strokeStyle=OUT; x.stroke(); x.strokeStyle='#ff5a6a'; x.lineWidth=1.6; x.stroke();
 [[-6,36,'#ffd84d'],[8,42,'#4dabf7'],[-4,50,'#7be07b']].forEach(([a,b,c])=>sh(x,c,()=>{ x.moveTo(a-6,b-5); x.lineTo(a+6,b+5); x.lineTo(a+6,b-5); x.lineTo(a-6,b+5); x.closePath(); },2));
 sh(x,'#ff5a6a',()=>{ x.moveTo(0,-50); x.lineTo(-32,-6); x.lineTo(0,22); x.closePath(); }); sh(x,'#ffd84d',()=>{ x.moveTo(0,-50); x.lineTo(32,-6); x.lineTo(0,22); x.closePath(); }); sh(x,'#4dabf7',()=>{ x.moveTo(-32,-6); x.lineTo(0,-6); x.lineTo(0,22); x.closePath(); },0); sh(x,'#7be07b',()=>{ x.moveTo(32,-6); x.lineTo(0,-6); x.lineTo(0,-50); x.closePath(); },0);
 sh(x,null,()=>{ x.moveTo(0,-50); x.lineTo(-32,-6); x.lineTo(0,22); x.lineTo(32,-6); x.closePath(); x.moveTo(0,-50); x.lineTo(0,22); x.moveTo(-32,-6); x.lineTo(32,-6); },3); };
const KEYS=Object.keys(V);
function stamp(x,key,cx,cy,S){ const f=V[key]; if(!f) return false; const k=S*1.22/100; x.save(); x.translate(cx,cy); x.scale(k,k); f(x); x.restore(); return true; }
function icon(key,px){ const c=document.createElement('canvas'); c.width=c.height=px*2; c.style.width=c.style.height=px+'px'; stamp(c.getContext('2d'),key,px,px,px*2*0.82); return c; }
/* ===================== Stempel-Gruppen (alte Stempel bleiben alle erhalten) ===================== */
const CATS=[
 {id:'fantasie',e:'🦄',n:'Fantasie',items:['moe','v:einhorn','v:wichtel','v:zwerg','🧚','🧜','🧙','🐲','🦕','👑','🏰','🪄','🧸']},
 {id:'tiere',e:'🐶',n:'Tiere',items:['🐶','🐱','🐰','🐻','🦊','🐸','🐥','🐴','🐄','🐷','🐘','🦁','🐒','🦒','🐢','🐙','🐬','🐟','🦆','🦋','🐞','🦄']},
 {id:'fahrzeuge',e:'🚗',n:'Fahrzeuge',items:['v:auto','v:fahrrad','v:ballon','v:boot','v:zug','🚗','🚀','✈️','🚁','🚜','🚒','🚌','🛴','⛵']},
 {id:'pflanzen',e:'🌸',n:'Pflanzen',items:['v:blume','v:kaktus','v:topf','v:baum','v:pilz','🌸','🌻','🌷','🌳','🎄','🌴','🍁','🍎','🍓']},
 {id:'dinge',e:'🎈',n:'Dinge',items:['v:trommel','v:koffer','v:ball','v:drache','🎈','🎁','🍪','🍦','🎂','⚽','🎸','🎺','🪁','🏠','⛺','🔥']},
 {id:'himmel',e:'⭐',n:'Himmel',items:['⭐','❤️','☀️','🌙','☁️','🌈','⛄','💎']}];
const NAMES={einhorn:'Einhorn',wichtel:'Wichtel',zwerg:'Zwerg',trommel:'Trommel',fahrrad:'Fahrrad',auto:'Auto',koffer:'Koffer',ballon:'Heißluftballon',ball:'Bunter Ball',blume:'Blume',kaktus:'Kaktus',topf:'Topfpflanze',baum:'Baum',boot:'Segelboot',zug:'Zug',pilz:'Fliegenpilz',drache:'Drachen'};
window.Giss36={bgs:P,BGS,CATS,KEYS,NAMES,stamp,icon,H,version:'3.6'};
})();
