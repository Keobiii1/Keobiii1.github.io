// The playable pixel office on the home page. Everything is drawn in code, using the art from Keobi's Office.
// Click, tap or use the arrow keys to walk. No libraries.
(() => {
const T = 16, WW = 480, WH = 384, S = 2, LY = 288; // world size in art pixels; S = sharpness of the hidden canvas
let g = null;
const px = (x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),w,h); };
const O2='#1a1420';
const hash=(x,y)=>{ let h=x*374761393+y*668265263; h=(h^(h>>13))*1274126177; return ((h^(h>>16))>>>0)/4294967295; };
function sh(hex,f){ const n=parseInt(hex.slice(1),16); const c=v=>Math.max(0,Math.min(255,Math.round(v*f))); return '#'+((1<<24)|(c(n>>16)<<16)|(c((n>>8)&255)<<8)|c(n&255)).toString(16).slice(1); }
function box(x,y,w,h,c,o=O2){ px(x-1,y-1,w+2,h+2,o); px(x,y,w,h,c); px(x,y,w,1,sh(c,1.25)); px(x,y+h-1,w,1,sh(c,.7)); px(x+w-1,y,1,h,sh(c,.82)); }
function shadow(x,y,w,h){ g.fillStyle='rgba(12,8,24,.28)'; g.fillRect(Math.round(x),Math.round(y),w,h); }
function txt(s,x,y,c,size=6){ g.fillStyle=c; g.font=`bold ${size}px "Courier New",monospace`; g.textBaseline='top'; g.fillText(s,x,y); }
function floorPlanks(x0,y0,x1,y1,base){
  for(let y=y0*T;y<y1*T;y+=8) { let x=x0*T - ((y/8)%3)*7;
    while(x<x1*T){ const len=20+Math.floor(hash(x,y)*28); const tone=sh(base, .9+hash(x+3,y)*.18);
      const xa=Math.max(x,x0*T), xb=Math.min(x+len,x1*T); if(xb>xa){ px(xa,y,xb-xa,8,tone); px(xa,y,xb-xa,1,sh(tone,1.12)); px(xa,y+7,xb-xa,1,sh(base,.68));
        for(let k=0;k<3;k++){ const gx=xa+Math.floor(hash(x+k,y+9)*(xb-xa)); px(gx,y+2+k*2,3,1,sh(tone,.88)); } }
      if(x+len<x1*T && x+len>x0*T) px(x+len,y,1,8,sh(base,.62)); x+=len+1; } }
}
function carpetPat(x0,y0,x1,y1,a,b,dot){ for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){ px(x*T,y*T,T,T,((x+y)%2)?a:b);
  for(let i=0;i<4;i++) px(x*T+(i*5+y*3)%16,y*T+(i*7+x*5)%16,1,1,sh(a,1.12)); if(dot){ px(x*T+7,y*T+7,2,2,dot); px(x*T+6,y*T+8,1,0,dot);} } }
function tileFloor(x0,y0,x1,y1,a,b,grout){ for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){ for(let q=0;q<4;q++){ const qx=x*T+(q%2)*8, qy=y*T+(q>>1)*8; px(qx,qy,8,8,((x*2+(q%2)+y*2+(q>>1))%2)?a:b); px(qx,qy,8,1,grout); px(qx,qy,1,8,grout); px(qx+2,qy+2,2,1,'rgba(255,255,255,.35)'); } } }
function rugRect(x,y,w,h,base,border,pat){ shadow(x+2,y+h,w,2); px(x,y,w,h,border); px(x+2,y+2,w-4,h-4,base); px(x+4,y+4,w-8,1,border); px(x+4,y+h-5,w-8,1,border); px(x+4,y+4,1,h-8,border); px(x+w-5,y+4,1,h-8,border);
  for(let yy=y+8;yy<y+h-8;yy+=8) for(let xx=x+8;xx<x+w-8;xx+=8){ px(xx,yy,2,2,pat); px(xx+4,yy+4,1,1,pat);} for(let i=x+1;i<x+w-1;i+=3){ px(i,y-1,1,1,border); px(i,y+h,1,1,border);} }

// ---- walls (3/4 view)
function wallFace(x,y,w,h,paper,trim,pattern){ px(x,y,w,h,paper);
  if(pattern==='stripe') for(let i=x;i<x+w;i+=6) px(i,y,2,h-4,sh(paper,1.08));
  if(pattern==='dots') for(let yy=y+3;yy<y+h-5;yy+=6) for(let xx=x+((yy/6|0)%2)*3;xx<x+w;xx+=6) px(xx,yy,1,1,sh(paper,1.18));
  if(pattern==='panel'){ px(x,y+h-14,w,10,'#5a3b26'); for(let i=x+2;i<x+w;i+=12){ px(i,y+h-12,9,6,'#6b4730'); px(i,y+h-12,9,1,'#7d5a3d'); } }
  px(x,y+h-4,w,4,trim); px(x,y+h-4,w,1,sh(trim,1.3)); px(x,y,w,1,'rgba(0,0,0,.35)'); }
function wallCapH(x,y,w){ px(x,y,w,4,'#2a2536'); px(x,y,w,1,'#433b55'); }
function wallV(x,y0,y1){ px(x,y0,6,y1-y0,'#2a2536'); px(x,y0,1,y1-y0,'#433b55'); px(x+5,y0,1,y1-y0,'#1a1622'); }
function windowN(x,y,t){ box(x,y+4,24,20,'#3a2e28'); px(x+2,y+6,20,16,'#0f1a36');
  for(let i=0;i<5;i++){ const sx=x+3+Math.floor(hash(x,i)*18), sy=y+7+Math.floor(hash(i,x)*12); px(sx,sy,1,1,((t>>5)+i)%5?'#cfe0ff':'#5a6a90'); }
  if(x%3===0){ px(x+14,y+8,5,5,'#f4f0c8'); px(x+13,y+9,1,3,'#f4f0c8'); px(x+15,y+8,2,2,'#0f1a36'); }
  px(x+11,y+6,2,16,'#3a2e28'); px(x+2,y+13,20,1,'#3a2e28'); px(x+2,y+22,20,2,'#5a463a');
  px(x-3,y+3,5,22,'#6b2f3a'); px(x+22,y+3,5,22,'#6b2f3a'); px(x-3,y+3,5,1,'#8a4250'); px(x-4,y+2,32,2,'#2a1d18'); }
function frameArt(x,y,w,h,draw){ box(x,y,w,h,'#c9a24a'); px(x+1,y+1,w-2,h-2,'#1b1e2e'); draw(x+1,y+1,w-2,h-2); }

// ---- furniture
function desk(x,y,screen){ shadow(x+1,y+22,32,3);
  box(x,y+6,32,10,'#7a5236'); px(x+1,y+16,30,4,'#5a3b26'); box(x+1,y+16,4,6,'#4a2f1e'); box(x+27,y+16,4,6,'#4a2f1e'); box(x+20,y+16,8,5,'#6b4730'); px(x+23,y+18,2,1,'#c9a24a');
  box(x+9,y-5,14,10,'#22242f'); px(x+10,y-4,12,8,screen); px(x+10,y-4,12,1,sh(screen,1.3)); for(let i=0;i<3;i++) px(x+12,y-2+i*2,6-i*2,1,sh(screen,.75));
  px(x+15,y+5,2,2,'#22242f'); px(x+13,y+6,6,1,'#22242f');
  box(x+4,y+9,9,2,'#cfd3e6'); px(x+25,y+9,3,2,'#e8e8f0'); }
function chair(x,y,c){ shadow(x+4,y+11,9,2); box(x+3,y,10,5,c); px(x+4,y+1,8,1,sh(c,1.3)); box(x+3,y+5,10,3,sh(c,.75)); px(x+7,y+8,2,3,'#3a3a46'); px(x+4,y+11,8,1,'#3a3a46'); px(x+3,y+11,1,1,'#111'); px(x+12,y+11,1,1,'#111'); }
function plant(x,y){ shadow(x+4,y+15,9,2); box(x+4,y+10,8,6,'#b0623a'); px(x+4,y+11,8,1,'#d08050');
  const L=[[3,3,'#2f8a46'],[6,0,'#3fae5a'],[9,2,'#2f8a46'],[1,6,'#3fae5a'],[10,6,'#257238'],[5,4,'#4cc46a']];
  for(const [a,b,c] of L){ px(x+a-1,y+b-1,6,6,O2); } for(const [a,b,c] of L){ px(x+a,y+b,4,4,c); px(x+a,y+b,2,1,sh(c,1.3)); } }
function bigPlant(x,y){ shadow(x+3,y+27,12,3); box(x+3,y+20,11,8,'#3a3f58'); for(let i=0;i<6;i++){ const a=i*1.05; const lx=x+8+Math.cos(a)*6, ly=y+10+Math.sin(a)*7; px(lx-3,ly-5,6,10,O2); px(lx-2,ly-4,4,8,i%2?'#2f8a46':'#3fae5a'); px(lx-1,ly-3,1,6,'#6fd08a'); } }
function shelf(x,y){ shadow(x+1,y+32,16,2); box(x,y,16,32,'#5a3b26'); px(x,y,16,2,'#7a5236');
  for(let r=0;r<3;r++){ px(x+1,y+3+r*10,14,8,'#2a1c12'); const cols=['#c94f4f','#4f7cc9','#d6b54a','#4fae6b','#9b5fc9','#e0e0e0','#e07a3a'];
    let bx=x+2; while(bx<x+14){ const bw=1+Math.floor(hash(bx,r+y)*2), bh=5+Math.floor(hash(r,bx)*3); const cc=cols[Math.floor(hash(bx*3,r)*7)]; px(bx,y+11+r*10-bh,bw,bh,cc); px(bx,y+11+r*10-bh,bw,1,sh(cc,1.3)); bx+=bw+ (hash(bx,r*7)>.8?1:0); }
    px(x+1,y+11+r*10,14,1,'#7a5236'); } }
function camera(x,y){ shadow(x+2,y+19,12,2); px(x+7,y+8,2,10,'#333'); px(x+2,y+17,12,2,'#2a2a35'); box(x+2,y+2,10,7,'#22222c'); box(x+12,y+3,4,5,'#3a3a46'); px(x+13,y+4,2,3,'#7fd0ff'); box(x+3,y-1,4,2,'#22222c'); px(x+4,y+4,2,2,'#ff4a4a'); }
function lamp(x,y){ shadow(x+4,y+19,8,2); px(x+7,y+6,2,12,'#333'); px(x+4,y+17,8,2,'#333'); box(x+2,y,12,7,'#3a3a46'); px(x+3,y+6,10,2,'#ffb84a'); }
function nailDesk(x,y){ shadow(x+1,y+22,32,3); box(x,y+6,32,10,'#f3d6e4'); px(x+1,y+16,30,4,'#e2b8cc'); box(x+1,y+16,4,6,'#c9a0b4'); box(x+27,y+16,4,6,'#c9a0b4');
  box(x+10,y+9,12,4,'#ffffff'); px(x+12,y+10,8,2,'#ffd1e6'); for(let i=0;i<5;i++){ const c=['#ff6fa8','#c94fff','#ff3d5a','#ffd1e6','#ff9f6f'][i]; box(x+3+i*6,y+1,3,5,c); px(x+3+i*6,y,3,1,'#333'); } box(x+25,y+10,4,3,'#7ad0ff'); }
function cooler(x,y){ shadow(x+3,y+22,11,2); box(x+3,y+8,10,14,'#d8dde8'); box(x+4,y,8,9,'#8fd0ff'); px(x+5,y+1,2,6,'#c8ecff'); px(x+6,y+12,4,2,'#3a7bd5'); px(x+5,y+15,6,1,'#9aa'); }
function coffee(x,y,t){ shadow(x+1,y+18,15,2); box(x+1,y+4,14,14,'#2f2f38'); px(x+3,y+6,10,5,'#4a4a58'); box(x+6,y+12,4,4,'#fff'); px(x+7,y+13,2,1,'#6b3e1f'); px(x+12,y+6,2,2,(t>>4)%2?'#4fd16b':'#2a5a35');
  for(let i=0;i<3;i++){ const k=(t/2+i*10)%30; g.fillStyle=`rgba(230,230,240,${.5-k/60})`; g.fillRect(x+7+Math.sin((k+i)/4)*2,y+10-k/2,1,2);} }
function fridge(x,y){ shadow(x+1,y+30,16,2); box(x,y,16,30,'#e6ebf2'); px(x,y+11,16,1,'#a9b2c2'); px(x+12,y+4,2,5,'#a9b2c2'); px(x+12,y+14,2,8,'#a9b2c2'); box(x+3,y+15,4,4,'#ffcf33'); box(x+5,y+3,4,3,'#ff6fa8'); }
function rack(x,y,t){ shadow(x+1,y+28,16,3); box(x,y,16,28,'#2a2d3a'); for(let i=0;i<5;i++){ px(x+2,y+2+i*5,12,4,'#3a3e50'); px(x+2,y+2+i*5,12,1,'#4a4f66');
  px(x+3,y+3+i*5,1,1,((t>>3)+i)%3?'#4fd16b':'#1d3a25'); px(x+5,y+3+i*5,1,1,((t>>2)+i*2)%4?'#ffc94a':'#4a3a10'); px(x+9,y+3+i*5,4,1,'#1b1d28'); } }
function corkboard(x,y){ box(x,y,48,26,'#6b4730'); px(x+2,y+2,44,22,'#c99a5c'); for(let i=0;i<30;i++) px(x+3+Math.floor(hash(i,x)*42),y+3+Math.floor(hash(x,i)*20),1,1,'#a87a40');
  const cols=['#7ab8ff','#ffc94a','#4fd16b'], heads=['WAIT','RUN','DONE']; for(let c=0;c<3;c++){ px(x+4+c*14,y+4,12,3,cols[c]); for(let r=0;r<(c===1?2:3);r++){ const cy=y+9+r*5; box(x+5+c*14,cy,10,3,['#fff6b0','#dff0ff','#e0f7e0'][(c+r)%3]); px(x+9+c*14,cy-1,2,1,'#e03a3a'); } } }
function sofa(x,y){ shadow(x+1,y+16,40,3); box(x,y,40,7,'#3d5a8a'); box(x,y+6,40,9,'#4a6aa0'); box(x-3,y+3,5,12,'#3d5a8a'); box(x+38,y+3,5,12,'#3d5a8a'); px(x+19,y+7,1,7,'#3d5a8a'); box(x+4,y+2,8,5,'#ffb84a'); }
function coffeeTable(x,y){ shadow(x+1,y+9,22,2); box(x,y,22,8,'#6b4730'); box(x+4,y+2,4,3,'#fff'); box(x+12,y+2,7,4,'#7a4fb0'); }
function filing(x,y){ shadow(x+1,y+24,14,2); box(x,y,14,24,'#8a90a0'); for(let i=0;i<3;i++){ px(x+1,y+2+i*7,12,6,'#9aa0b0'); px(x+5,y+4+i*7,4,1,'#5a6070'); } }
function whiteboard(x,y){ box(x,y,40,22,'#c0c4d0'); px(x+2,y+2,36,18,'#fbfbff'); px(x+5,y+5,14,1,'#3a7bd5'); px(x+5,y+8,20,1,'#3a7bd5'); px(x+5,y+11,10,1,'#e03a3a'); px(x+24,y+12,10,6,'rgba(79,209,107,.6)'); }
function clock(x,y,t){ px(x-1,y-1,12,12,O2); px(x,y,10,10,'#f4f1e6'); px(x+4,y+2,1,4,'#222'); const a=t/60; px(x+4+Math.round(Math.cos(a)*3),y+5+Math.round(Math.sin(a)*3),1,1,'#e03a3a'); px(x+4,y+5,3,1,'#222'); }
function neon(x,y,text,c,t){ const on=(t%200)>6; g.save(); if(on){ g.shadowColor=c; g.shadowBlur=6; } txt(text,x,y,on?c:sh(c,.4),8); g.restore(); }
function fairyLights(x0,x1,y,t){ for(let x=x0;x<x1;x+=6){ const yy=y+Math.round(Math.sin(x/9)*2)+2; px(x,yy-1,1,1,'#333'); const on=((x+(t>>3))%4)!==0; px(x,yy,2,2,on?'#ffcf6a':'#7a5a20'); } }
function door(x,y,t){ // the Elsewhere door (brand)
  box(x,y,18,28,'#2a1d18'); px(x+2,y+2,14,26,'#120d1e'); const p=.5+Math.sin(t/25)*.5;
  g.fillStyle=`rgba(255,184,74,${.25+p*.35})`; g.fillRect(x+2,y+2,14,26); px(x+3,y+3,12,24,`rgba(255,220,140,${.15+p*.2})`); px(x+5,y+12,8,8,'rgba(255,240,200,.5)'); box(x+14,y+14,1,2,'#c9a24a'); }
function sign(x,y,w,text,bg,fg){ px(x+w/2-6,y-3,1,3,'#555'); px(x+w/2+6,y-3,1,3,'#555'); box(x,y,w,9,bg); px(x+1,y+1,w-2,1,sh(bg,1.25)); txt(text,x+3,y+2,fg); }
function lockIcon(x,y){ px(x+2,y,6,2,'#cfd3e6'); px(x+1,y+1,2,4,'#cfd3e6'); px(x+7,y+1,2,4,'#cfd3e6'); box(x,y+4,10,7,'#ffc94a'); px(x+4,y+6,2,3,'#7a5a10'); }
function trophy(x,y){ box(x+2,y,8,6,'#ffcc33'); px(x+3,y+1,2,3,'#ffe68a'); px(x+5,y+6,2,3,'#c9a24a'); box(x+3,y+9,6,2,'#6b4730'); }
function sofaSeat(x,y,w,c){ shadow(x,y+10,w,3); box(x,y-10,w,12,sh(c,.82)); for(let i=x+18;i<x+w-2;i+=18) px(i,y-9,1,10,sh(c,.65)); }
function sofaBack(x,y,w,c){ box(x,y,w,8,c); px(x+1,y+1,w-2,1,sh(c,1.3)); box(x-4,y-8,5,16,sh(c,.9)); box(x+w-1,y-8,5,16,sh(c,.9)); px(x+4,y+8,3,3,'#2a190f'); px(x+w-7,y+8,3,3,'#2a190f'); }
function beanbag(x,y,c){ shadow(x-2,y+22,22,3); px(x-3,y+11,22,12,O2); px(x-2,y+12,20,10,c); px(x,y+12,14,2,sh(c,1.25)); }
function beanbagFront(x,y,c){ px(x-3,y+17,22,6,O2); px(x-2,y+17,20,5,c); px(x-1,y+17,16,1,sh(c,1.2)); px(x-2,y+21,20,1,sh(c,.75)); }
function tvSet(x,y,t){ box(x-4,y+22,52,6,'#3b2416'); box(x,y,44,22,'#15151c'); px(x+2,y+2,40,18,'#1d3a6e');
  px(x+2,y+14,40,6,'#2f8a46'); const k=(t>>2)%60; px(x+2+((k*2)%38),y+9,3,3,'#ffcf33'); px(x+30-((k)%24),y+11,4,3,'#e03a3a'); px(x+8,y+5,6,2,'#e6f0ff'); px(x+26,y+4,8,2,'#e6f0ff'); }
function arcade(x,y,t,c){ shadow(x+1,y+30,18,3); box(x,y,18,30,c); px(x+2,y+3,14,11,'#0b0f1e'); const k=(t>>3)%5; px(x+3+k*2,y+7,3,3,'#ffcf33'); px(x+12-k,y+10,2,2,'#ff6fa8'); px(x+5,y+4,8,1,'#7ab8ff');
  box(x+2,y+16,14,4,'#22222c'); px(x+5,y+17,2,2,'#e03a3a'); px(x+10,y+17,2,2,'#3a7bd5'); px(x+2,y+1,14,1,sh(c,1.3)); px(x+3,y+22,12,6,sh(c,.7)); }
function vendingMachine(x,y){ shadow(x+1,y+32,20,3); box(x,y,20,32,'#c94f4f'); px(x+2,y+3,12,20,'#141a2a'); const cans=['#ffcf33','#4fd16b','#7ab8ff','#ff6fa8'];
  for(let r=0;r<4;r++) for(let c=0;c<3;c++) px(x+3+c*4,y+5+r*5,3,3,cans[(r+c)%4]); px(x+15,y+5,3,10,'#cfd3e6'); px(x+16,y+7,1,2,'#4fd16b'); box(x+3,y+25,12,4,'#111'); }
function pingPong(x,y,t,playing){ shadow(x+2,y+16,64,3); box(x,y,64,14,'#1f7a4a'); px(x+1,y+6,62,1,'#e8fff0'); px(x+31,y-3,2,18,'#e8e8f0'); px(x+31,y-3,2,1,'#fff');
  px(x+3,y+14,3,5,'#2a2a35'); px(x+58,y+14,3,5,'#2a2a35'); if(!playing){ px(x+33,y+5,2,2,'#ffffff'); return; } // ball waits on the table until two players are there
  const p=(Math.sin(t/14)+1)/2; const bx=x+4+p*54, by=y+2+Math.abs(Math.sin(t/7))*-6; px(bx,by,2,2,'#ffffff'); }
function roundTable(x,y){ shadow(x+2,y+12,24,3); box(x,y,26,10,'#6b4730'); px(x+11,y+10,4,6,'#4a2f1e'); box(x+4,y+2,4,4,'#fff'); px(x+5,y+3,2,1,'#6b3e1f'); box(x+16,y+2,5,4,'#ffcf33'); }
function counter(x,y,t){ box(x,y,60,12,'#5a3420'); px(x+1,y+1,58,2,'#7a4a2c'); box(x+4,y-10,10,10,'#2f2f38'); px(x+6,y-8,6,3,'#4a4a58'); px(x+12,y-7,1,1,(t>>4)%2?'#4fd16b':'#1d3a25');
  box(x+22,y-6,4,6,'#fff'); box(x+30,y-6,4,6,'#ffcf33'); box(x+44,y-12,10,12,'#e6ebf2'); px(x+45,y-11,8,4,'#bfe3ff'); }
const OUT = '#15121d';
const P = { // palettes
  skin:  [['#f6cfa4','#dba57a'],['#c98a5c','#a46a42'],['#e8b88a','#c8925f'],['#8d5a3a','#6c4229']],
};
function shade(hex, f){ const n=parseInt(hex.slice(1),16); let r=n>>16,g2=(n>>8)&255,b=n&255; r=Math.max(0,Math.min(255,r*f)); g2=Math.max(0,Math.min(255,g2*f)); b=Math.max(0,Math.min(255,b*f)); return '#'+((1<<24)|(r<<16)|(g2<<8)|b).toString(16).slice(1); }

const cache = new Map();
function spriteFor(s, pose, f){
  const key = `${s.id}|${pose}|${f}|${s._flash?1:0}|${s.mood||''}|${s.ai?1:0}|${s._book?1:0}`;
  const prop = s._book ? 'book' : s.prop;
  if(cache.has(key)) return cache.get(key);
  const Wd=26, Hd=42, ox=5, oy=14;            // extra room for hats, signs, props
  const a=document.createElement('canvas'); a.width=Wd; a.height=Hd; const c=a.getContext('2d');
  const r=(x,y,w,h,col)=>{ c.fillStyle=col; c.fillRect(ox+x,oy+y,w,h); };
  const [sk,skS]=P.skin[s.skin]; const hair=s.hair, hairS=shade(s.hair,.7);
  const shirt = s._flash ? '#ff4d4d' : s.shirt, shirtS=shade(shirt,.72), shirtL=shade(shirt,1.25);
  const pants=s.pants||'#2d3350', pantsS=shade(pants,.7), shoe='#231d26';
  const back = pose==='sit' || pose==='walkUp';
  const walking = pose.startsWith('walk'); const step = walking ? f%4 : 0;
  const lift = (step===1)?1:(step===3)?-1:0;

  // long hair behind
  if(s.hairStyle==='long'){ r(2,4,2,10,hairS); r(12,4,2,10,hairS); }
  // legs
  if(pose!=='sit'){
    r(5,17-Math.max(0,lift),3,5+Math.max(0,lift),pants); r(8,17-Math.max(0,-lift),3,5+Math.max(0,-lift),pants);
    r(7,17,1,5,pantsS); r(10,17,1,5,pantsS);
    r(4,22-Math.max(0,lift),4,2,shoe); r(8,22-Math.max(0,-lift),4,2,shoe);
  }
  // body
  r(4,10,8,7,shirt); r(10,10,2,7,shirtS); r(4,10,8,1,shirtL);
  if(!back){ if(s.collar) { r(6,10,4,1,s.collar); r(7,11,2,1,s.collar);} if(s.tie){ r(7,11,2,4,s.tie); r(7,15,2,1,shade(s.tie,.7)); } }
  if(s.vest){ r(4,11,2,5,s.vest); r(10,11,2,5,s.vest); r(5,13,1,1,'#ffe66b'); }
  r(4,16,8,1,shade(pants,.55)); // belt
  // arms
  const armUp = pose==='cheer', typing = pose==='sit';
  if(armUp){ r(2,4,2,7,shirt); r(12,4,2,7,shirtS); r(2,3,2,1,sk); r(12,3,2,1,sk); }
  else if(typing){ const t1=f%2; r(2,11,2,4-t1,shirt); r(12,11,2,3+t1,shirtS); }
  else if(pose==='hold'){ r(2,11,2,5,shirt); r(2,16,2,1,sk); r(12,7,2,5,shirtS); r(12,6,2,1,sk); }
  else { const sw = walking ? (step===1?1:step===3?-1:0) : 0;
    r(2,11+sw,2,5,shirt); r(2,16+sw,2,1,sk); r(12,11-sw,2,5,shirtS); r(12,16-sw,2,1,sk); }
  // neck + head
  r(7,9,2,1,skS);
  r(4,1,8,9,sk); r(3,2,10,7,sk); r(11,2,2,7,skS); r(4,9,8,1,skS);
  if(back){
    r(3,1,10,8,hair); r(4,0,8,1,hair); r(4,8,8,1,hairS); r(2,5,1,2,sk); r(13,5,1,2,sk);
  } else {
    // face
    const blink = f===99;
    if(blink){ r(5,6,2,1,'#2a1f2a'); r(9,6,2,1,'#2a1f2a'); }
    else { r(5,5,2,2,'#2a1f2a'); r(9,5,2,2,'#2a1f2a'); r(6,5,1,1,'#ffffff'); r(10,5,1,1,'#ffffff'); }
    r(4,7,1,1,'#f08a8a'); r(11,7,1,1,'#f08a8a');
    if(s.mood==='sad') { r(7,8,2,1,'#7a3030'); } else { r(6,8,1,1,'#8a4a40'); r(7,8,2,1,'#c0605a'); r(9,8,1,1,'#8a4a40'); }
    // hair
    r(3,1,10,3,hair); r(4,0,8,1,hair); r(3,4,1,2,hair); r(12,4,1,2,hair); r(3,1,10,1,shade(hair,1.3));
    if(s.hairStyle==='fringe'){ r(4,4,3,1,hair); r(9,4,2,1,hairS); }
    if(s.hairStyle==='spiky'){ r(4,-1,1,1,hair); r(7,-2,2,2,hair); r(11,-1,1,1,hair); r(5,4,1,1,hair); r(9,4,2,1,hairS); }
    if(s.hairStyle==='long'){ r(3,4,1,6,hair); r(12,4,1,6,hairS); }
    if(s.hairStyle==='bun'){ r(6,-3,4,3,hair); r(6,-3,4,1,shade(hair,1.3)); }
    if(s.glasses){ c.fillStyle='#1d1b28'; c.fillRect(ox+4,oy+4,4,1); c.fillRect(ox+8,oy+4,4,1); c.fillRect(ox+4,oy+4,1,3); c.fillRect(ox+11,oy+4,1,3); c.fillRect(ox+7,oy+5,2,1); c.fillStyle='rgba(180,220,255,.35)'; c.fillRect(ox+5,oy+5,2,2); c.fillRect(ox+9,oy+5,2,2); }
  }
  if(s.clip) r(11,1,3,2,s.clip);
  // headwear
  if(s.hat==='cap'){ r(3,0,10,3,s.hatColor); r(3,0,10,1,shade(s.hatColor,1.3)); if(!back) r(1,3,8,1,shade(s.hatColor,.7)); }
  if(s.hat==='hardhat'){ r(3,-1,10,4,'#ffcf33'); r(4,-2,8,1,'#ffe27a'); r(2,3,12,1,'#d9a800'); r(7,-1,2,4,'#ffe27a'); }
  if(s.hat==='beret'){ r(3,-1,10,3,'#c2334a'); r(5,-2,7,1,'#d9566b'); r(11,-3,1,2,'#c2334a'); }
  if(s.hat==='crown'){ r(4,-3,8,3,'#ffcc33'); r(4,-5,2,2,'#ffcc33'); r(7,-5,2,2,'#ffcc33'); r(10,-5,2,2,'#ffcc33'); r(7,-2,2,1,'#e0405a'); r(4,-3,8,1,'#ffe68a'); }
  if(s.headset){ r(2,1,1,6,'#2a2a35'); r(13,1,1,6,'#2a2a35'); r(3,0,10,1,'#2a2a35'); r(1,4,2,3,'#5ad1ff'); r(13,4,2,3,'#5ad1ff'); if(!back){ r(3,7,1,2,'#2a2a35'); r(4,8,2,1,'#2a2a35'); } }
  if(s.ai){ r(7,12,2,2,'#e6c6ff'); r(7,11,2,1,'#b67bff'); r(6,12,1,2,'#b67bff'); r(9,12,1,2,'#b67bff'); r(7,14,2,1,'#b67bff'); }
  // props (front, right hand)
  if(!back && pose!=='cheer'){
    if(prop==='clipboard'){ r(13,12,5,6,'#8a5a36'); r(14,13,3,4,'#f4f1e6'); r(15,11,1,1,'#c9c9c9'); r(14,14,3,1,'#9aa'); }
    if(prop==='magnifier'){ r(14,10,4,4,'#9fd8ff'); c.fillStyle='#2a2a35'; c.fillRect(ox+14,oy+10,4,1); c.fillRect(ox+14,oy+13,4,1); c.fillRect(ox+14,oy+10,1,4); c.fillRect(ox+17,oy+10,1,4); r(13,14,1,3,'#6b4128'); }
    if(prop==='book'){ r(13,12,5,5,'#7a4fb0'); r(13,12,1,5,'#5a3590'); r(14,13,3,1,'#e6c6ff'); }
    if(prop==='clapper'){ r(13,12,6,4,'#1d1d26'); r(13,11,6,1,'#f0f0f0'); r(14,11,1,1,'#1d1d26'); r(16,11,1,1,'#1d1d26'); r(14,13,4,1,'#f0f0f0'); }
    if(prop==='mug'){ r(13,13,3,4,'#f4f1e6'); r(16,14,1,2,'#f4f1e6'); r(13,13,3,1,'#6b3e1f'); }
  }
  if(pose==='hold'){ r(13,-6,1,13,'#6b4128'); r(10,-12,10,7,'#fdfdf6'); r(10,-12,10,1,'#ffffff'); c.fillStyle='#2f6fd0'; c.font='bold 7px monospace'; c.textBaseline='top'; c.fillText('?',ox+13,oy-12); }

  // 1px outline pass
  const o=document.createElement('canvas'); o.width=Wd; o.height=Hd; const oc=o.getContext('2d');
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) oc.drawImage(a,dx,dy);
  oc.globalCompositeOperation='source-in'; oc.fillStyle=OUT; oc.fillRect(0,0,Wd,Hd);
  oc.globalCompositeOperation='source-over'; oc.drawImage(a,0,0);
  const res={img:o, ox, oy}; cache.set(key,res); return res;
}
const LOOKS = {
  writer:{shirt:'#8e5bd6',hair:'#2a1a12',hairStyle:'bun',skin:0,glasses:true,pants:'#30284a'},
  narrator:{shirt:'#2f6fae',hair:'#e0b84a',hairStyle:'fringe',skin:2,headset:true},
  editor:{shirt:'#2d2d38',hair:'#111018',hairStyle:'fringe',skin:1,hat:'beret',prop:'mug',collar:'#f0f0f0'},
  qa:{shirt:'#2f9e6a',hair:'#7a2a10',hairStyle:'spiky',skin:3,prop:'magnifier',collar:'#e8fff0'},
  tester:{shirt:'#e0588f',hair:'#151018',hairStyle:'long',skin:0,prop:'clipboard'},
  checker:{shirt:'#ff8fb8',hair:'#5a3a20',hairStyle:'fringe',skin:2,prop:'clipboard',collar:'#ffffff'},
  librarian:{shirt:'#6a3fa0',hair:'#2a1a10',hairStyle:'long',skin:1,glasses:true,prop:'book'},
  builder:{shirt:'#6b7080',hair:'#111',hairStyle:'fringe',skin:0,hat:'hardhat',vest:'#ff8a1f'},
  courier:{shirt:'#2f6fae',hair:'#d6b54a',hairStyle:'fringe',skin:3,hat:'cap',hatColor:'#ffb84a'},
  photographer:{shirt:'#3a3a46',hair:'#5a3a20',hairStyle:'spiky',skin:1,prop:'clapper',hat:'cap',hatColor:'#ff6fa8'},
  janitor:{shirt:'#4f7a5a',hair:'#777777',hairStyle:'fringe',skin:2,hat:'cap',hatColor:'#2f6f4a',vest:'#ffcf33'},
  guard:{shirt:'#1e2a44',hair:'#111',hairStyle:'fringe',skin:3,hat:'cap',hatColor:'#1e2a44',glasses:true},
  linker:{shirt:'#3a7bd5',hair:'#e07a3a',hairStyle:'spiky',skin:0},
  founder:{shirt:'#c94f4f',hair:'#2a1a10',hairStyle:'bun',skin:2,prop:'book'},
  locksmith:{shirt:'#7a5a40',hair:'#3a2a1a',hairStyle:'fringe',skin:1,vest:'#c9a24a'},
  installer:{shirt:'#4a4f6e',hair:'#111',hairStyle:'fringe',skin:0,hat:'hardhat'},
  ops:{shirt:'#2f9e6a',hair:'#151018',hairStyle:'long',skin:3,headset:true},
  foley:{shirt:'#a05a2a',hair:'#d6b54a',hairStyle:'long',skin:2,headset:true},
  claude:{shirt:'#d97757',hair:'#f2e6d8',hairStyle:'spiky',skin:0,headset:true,collar:'#fff4ea',pants:'#3a2a22'},
  codex:{shirt:'#e6e6f0',hair:'#111018',hairStyle:'fringe',skin:1,headset:true,glasses:true,collar:'#10a37f',pants:'#2d3350'},
  antigravity:{shirt:'#4f8cff',hair:'#2a1a12',hairStyle:'long',skin:2,headset:true,collar:'#ffcf33',pants:'#1e2a44'},
  gemini:{shirt:'#8ab4f8',hair:'#151018',hairStyle:'bun',skin:1,headset:true,collar:'#d96570',pants:'#2a2f4a'},
  boss:{shirt:'#1e1e28',hair:'#111018',hairStyle:'spiky',skin:2,hat:'crown',tie:'#d0303a',collar:'#ffffff'}
};

// ---------- the building ----------
const ROOMS = {
  elsewhere:{ rect:[0,0,157,146], go:[82,132], name:'The Elsewhere', text:'A YouTube channel of strange short stories, built like a software project.' },
  haven:{ rect:[163,0,154,146], go:[240,132], name:'Haven Claws', text:'A live booking app for a nail studio. Two people can try for the same slot.' },
  office:{ rect:[323,0,157,146], go:[400,132], name:'Office and brain', text:'How I run several AI agents at once, and the notebook that teaches them.' },
  cis:{ rect:[0,160,146,128], go:[72,226], name:'Bank CIS form', text:'A long paper form turned into guided registration. There is a pad to sign.' },
  about:{ rect:[146,160,174,128], go:[232,262], name:'About me', text:'Who I am, what I studied, and how to reach me.' },
  work:{ rect:[326,160,154,128], go:[402,262], name:'Day job', text:'Scribe and Nexus at Codex Business Solutions, each with a demo to try.' },
  school:{ rect:[0,300,480,84], go:[160,340], name:'School builds', text:'A bottle-powered printer, a smart bin, a barbershop portal and more.' }
};
const ARCADE = { rect:[294,300,56,42], name:'The arcade', text:'Under the Sea TicTacToe, a game my team built in 2024. It runs right here.', href:'#play', cta:'Play TicTacToe' };
const inside = (x, y, [rx,ry,rw,rh]) => x >= rx && x < rx+rw && y >= ry && y < ry+rh;
const roomAt = (x, y) => Object.keys(ROOMS).find(k => inside(x, y, ROOMS[k].rect)) || null;

const solids = [];
const things = []; // furniture, drawn in order of its front edge so people can stand behind it
const solid = (x,y,w,h) => solids.push([x,y,w,h]);
const put = (base, draw, ...box) => { things.push({ base, draw }); if (box.length) solid(...box); };
const aDesk = (x,y,c) => put(y+22, () => desk(x,y,c), x, y+9, 32, 13);
const aChair = (x,y,c) => put(y+10, () => chair(x,y,c));
const aPlant = (x,y) => put(y+16, () => plant(x,y), x+4, y+10, 8, 6);
const tallPlant = (x,y) => put(y+28, () => bigPlant(x,y), x+3, y+20, 11, 8);

const HALL_DOORS = [[84,24],[228,24],[388,24]], LOUNGE = [142,24];
// walls
solid(0,0,480,33);
for (const [y,h,doors] of [[144,17,HALL_DOORS],[LY,18,[LOUNGE]]]) {
  let x = 0;
  for (const [dx,dw] of [...doors,[480,0]]) { solid(x,y,dx-x,h); x = dx+dw; }
}
solid(157,32,6,114); solid(317,32,6,114);
solid(320,160,6,84); solid(320,280,6,10);
solid(0,0,4,384); solid(476,0,4,384); solid(0,380,480,4);

// Elsewhere studio
aDesk(32,68,'#ffb84a'); aChair(40,90,'#5b3fa0'); aDesk(80,68,'#3d6aa8'); aChair(88,90,'#3a6ea5');
aDesk(32,112,'#3a3a46'); aDesk(80,112,'#4fd16b');
put(84, () => camera(128,64), 130,78,12,5); put(116, () => lamp(128,96), 132,110,8,5); tallPlant(4,100);
// Haven lab
put(90, () => nailDesk(192,68), 192,77,32,13); aChair(200,90,'#ff6fa8'); aDesk(256,68,'#ff5a5a'); aChair(264,90,'#ff6fa8');
aDesk(192,112,'#4fd16b'); aPlant(296,122); aPlant(296,56);
// Library
for (const x of [336,352,368,416,432,448]) put(82, () => shelf(x,50), x, 54, 16, 28);
aDesk(384,100,'#b67bff'); aChair(392,122,'#7a4fb0'); aPlant(336,116);
put(128, () => { box(450,118,10,10,'#2f6fae'); px(451,119,8,8,'#4f9be0'); px(453,121,3,2,'#4fae6b'); }, 450,120,10,8);
// Sign-here corner
put(194, () => { corkboard(33,169); sign(35,160,45,'YOUR TURN','#7ab8ff','#0b1b33'); }, 33,160,48,30);
put(222, () => fridge(4,192), 4,196,16,26); put(248, () => coffee(17,228,T0()), 17,234,15,13); put(246, () => cooler(38,222), 41,234,10,11);
for (const x of [96,113]) put(204, () => rack(x,176,T0()), x, 180, 16, 24);
put(262, () => sofa(100,245), 97,248,46,13); put(238, () => coffeeTable(110,228), 110,230,22,8);
aPlant(64,241);
// Boss office
put(242, () => bossTable(192,206), 192,216,64,20);
put(255, () => chair(224,244,'#8a2a30')); put(255, () => chair(240,244,'#8a2a30'));
tallPlant(304,222);
// Work room
put(210, () => filing(344,186), 344,190,14,20); aDesk(352,208,'#7ab8ff'); aDesk(400,208,'#3d6aa8');
aChair(360,230,'#1f2f6a'); aChair(408,230,'#1f2f6a'); aPlant(438,244);
// Break room
put(318, () => tvSet(34,LY+2,T0()), 30,300,52,18);
for (const [y,c] of [[LY+42,'#3d5a8a'],[LY+74,'#7a3a5a']]) put(y+11, () => { sofaSeat(16,y,80,c); sofaBack(16,y,80,c); }, 12, y-6, 88, 16);
solid(4,340,96,40); // the corner under the character slots
put(346, () => beanbag(104,LY+34,'#ff8a3a'), 102,333,22,12); put(374, () => beanbag(118,LY+62,'#4fae6b'), 116,361,22,12);
put(352, () => pingPong(196,LY+46,T0(),!calm.matches), 196,336,64,14);
put(320, () => arcade(300,LY+2,T0(),'#3a2a6a'), 300,300,18,20); put(320, () => arcade(322,LY+2,T0()+9,'#6a2a3a'), 322,300,18,20);
put(321, () => vendingMachine(348,LY+1), 348,300,20,21);
put(355, () => roundTable(404,LY+52), 404,342,26,12); put(321, () => counter(410,LY+20,T0()), 410,306,60,15);
aPlant(458,LY+66); aPlant(4,LY+18); tallPlant(274,LY+62);

function bossTable(x,y){ shadow(x+2,y+28,64,4); box(x,y+8,64,12,'#5a3420'); px(x+1,y+9,62,2,'#7a4a2c'); px(x,y+20,64,6,'#3b2416');
  box(x+2,y+20,6,8,'#2a190f'); box(x+56,y+20,6,8,'#2a190f'); box(x+24,y+20,16,6,'#4a2c1a'); px(x+31,y+22,2,2,'#ffcc33');
  box(x+36,y-4,20,12,'#15171f'); px(x+37,y-3,18,10,'#0f3b2a'); for (let i=0;i<3;i++) px(x+39,y-1+i*3,12-i*3,1,'#7dffa0');
  box(x+4,y+5,10,4,'#e8e3d0'); px(x+5,y+6,8,1,'#99aaaa'); }

let time = 0;
function T0(){ return time; }
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Floors and walls never change, so they are drawn once.
function drawShell(){
  carpetPat(0,2,10,9,'#1f2a46','#22304f','#2b3a62'); tileFloor(10,2,20,9,'#f7d9e6','#fdebf2','#e7c2d3'); floorPlanks(20,2,30,9,'#5e3f2a');
  rugRect(50,62,96,82,'#24345c','#ffb84a','#2e4272'); rugRect(342,74,116,64,'#4b2f63','#c9a24a','#6a4590'); rugRect(232,108,40,24,'#ffd1e6','#ff6fa8','#ffb0cf');
  floorPlanks(0,9,30,18,'#8a5d3c'); tileFloor(0,12,3,18,'#2a2a35','#e8e8f0','#9a9aa8'); carpetPat(20,10,30,18,'#3d4150','#434757');
  floorPlanks(20,10,20.4,18,'#8a5d3c');
  rugRect(148,194,170,72,'#6b1626','#c9a24a','#8a2436');
  wallFace(0,0,160,32,'#25304d','#1a1e30','stripe'); wallFace(160,0,160,32,'#f2c6d8','#d79ab4','dots'); wallFace(320,0,160,32,'#4a355e','#2a1d18','panel');
  wallCapH(0,0,480);
  frameArt(8,8,14,18,(x,y)=>{ px(x+4,y+3,6,6,'#ffb84a'); px(x+5,y+4,4,4,'#1b1e2e'); px(x+6,y+9,2,6,'#ffb84a'); });
  frameArt(72,8,22,16,(x,y)=>{ px(x,y+9,20,5,'#3a2e5a'); for(let i=0;i<4;i++) px(x+2+i*5,y+6,3,4,'#ffcf6a'); });
  box(270,6,20,22,'#d8c0a0'); px(272,8,16,18,'#bfe3ff'); px(273,9,6,12,'rgba(255,255,255,.6)');
  box(300,14,16,3,'#ffffff'); for(let i=0;i<4;i++) box(301+i*4,9,2,5,['#ff6fa8','#c94fff','#ff3d5a','#ff9f6f'][i]);
  frameArt(340,8,16,18,(x,y)=>{ px(x+3,y+3,8,10,'#7a4fb0'); px(x+5,y+5,4,4,'#e6c6ff'); });
  wallV(157,32,146); wallV(317,32,146);
  let x = 0;
  for (const [dx,dw] of [...HALL_DOORS,[480,0]]) { if (dx>x){ wallCapH(x,144,dx-x); wallFace(x,148,dx-x,12,'#c8b49a','#7a5a40','dots'); } x = dx+dw; }
  for (const [dx,dw] of HALL_DOORS) { px(dx-2,144,2,16,'#5a3b26'); px(dx+dw,144,2,16,'#5a3b26'); px(dx-2,144,dw+4,2,'#6b4730'); }
  // glass wall of the work room
  px(320,160,6,84,'#5d6f8c'); px(320,280,6,8,'#5d6f8c'); px(319,160,1,84,'#8a93a8'); for(let i=0;i<5;i++) px(322,168+i*15,1,8,'#cfe8ff');
  px(317,244,10,2,'#5a3b26'); px(317,279,10,2,'#5a3b26'); whiteboard(424,166); lockIcon(410,170);
  // break room
  carpetPat(0,19,30,24,'#244a4a','#285050','#2f5a5a'); rugRect(10,LY+28,92,64,'#3a2a4a','#ffb84a','#4a3a5a');
  const [lx,lw] = LOUNGE; wallCapH(0,LY,lx); wallCapH(lx+lw,LY,480-lx-lw);
  wallFace(0,LY+4,lx,14,'#2f6f6a','#1d4a46','stripe'); wallFace(lx+lw,LY+4,480-lx-lw,14,'#2f6f6a','#1d4a46','stripe');
  px(lx-2,LY,2,18,'#5a3b26'); px(lx+lw,LY,2,18,'#5a3b26'); px(lx-2,LY,lw+4,2,'#6b4730');
  floorPlanks(lx/T,18,(lx+lw)/T,19.2,'#8a5d3c');
  px(0,0,3,384,'#14111c'); px(477,0,3,384,'#14111c'); px(0,381,480,3,'#14111c');
}
function drawWallLife(){
  windowN(40,2,time); windowN(104,2,time); windowN(228,2,time); windowN(396,2,time);
  fairyLights(4,132,5,time); door(134,5,time); neon(178,10,'HAVEN','#ff6fa8',time); clock(460,8,time);
  neon(176,LY+6,'BREAK ROOM','#5ad1ff',time);
}
function drawSigns(){
  sign(10,36,76,'ELSEWHERE STUDIO','#ffb84a','#1a1e2e'); sign(166,36,68,'HAVEN CLAWS LAB','#ff6fa8','#2a0f1c'); sign(326,36,60,'SKILLS+BRAIN','#b67bff','#1a0f2a');
  sign(200,162,54,'BOSS: KEOBI','#f0b94f','#2a1b05'); sign(342,164,46,'WORK ROOM','#cfd3e6','#1b1b24');
}

// Two light layers, drawn once: everything gets darker, then the lamps and screens glow.
function drawGlow(){
  const glow = (x,y,r,c,a) => { const k=g.createRadialGradient(x,y,0,x,y,r); k.addColorStop(0,`rgba(${c},${a})`); k.addColorStop(1,`rgba(${c},0)`); g.fillStyle=k; g.fillRect(x-r,y-r,r*2,r*2); };
  g.fillStyle='rgba(120,150,230,.13)';
  for (const x of [40,104,228,396]) { g.beginPath(); g.moveTo(x+2,26); g.lineTo(x+22,26); g.lineTo(x+36,96); g.lineTo(x+10,96); g.fill(); }
  glow(136,100,52,'255,170,70',.4); glow(143,20,34,'255,180,80',.5); glow(195,14,44,'255,90,160',.45); glow(400,100,44,'190,140,255',.4);
  glow(238,206,50,'80,220,140',.34); glow(56,LY+14,46,'90,150,255',.36); glow(320,LY+12,40,'255,140,160',.34); glow(210,LY+10,46,'90,210,255',.28);
  for (const [x,y,c] of [[48,68,'255,184,74'],[96,68,'90,140,220'],[96,112,'79,209,107'],[272,68,'255,90,90'],[208,112,'79,209,107'],[368,206,'122,184,255'],[416,206,'122,184,255']]) glow(x,y,24,c,.4);
}

// ---------- people ----------
const person = (id, look, x, y, more) => Object.assign({ id, x, y, path:[], pose:'stand', walk:0 }, LOOKS[look], more);
// Seated people face their desk: x,y is where the chair stands.
const seated = (id, look, cx, cy, color, say) => person(id, look, cx+8, cy+11, { pose:'sit', chair:[cx,cy,color], say });
const boss = person('boss','boss',214,216,{ say:["Hi, I'm Kirby. Look around!",'My office. My crown.','The arcade works, by the way.','I\'d help, but I\'m the boss.'], base:230 });
const people = [ boss,
  seated('writer','writer',40,90,'#5b3fa0',['Six series, one shared universe.']),
  person('camera','photographer',118,106,{ say:['Episodes 1 and 2 are out.','Fix the frame first, then render.'], roam:true }),
  seated('nails','checker',200,90,'#ff6fa8',['Live since November 29, 2026.']),
  seated('tester','tester',264,90,'#ff6fa8',['2,000+ tests run on every change.','It works on my machine.']),
  person('qa','qa',282,132,{ say:['Two people, one slot. Who gets it?'], roam:true }),
  person('librarian','librarian',360,96,{ say:['Shh. The build is running.','33 bug-fix notes in here.','Every agent reads the same rules.'], roam:true }),
  seated('agent','claude',392,122,'#7a4fb0',['The plan is Kirby\'s. I help write it.']),
  person('signer','codex',86,216,{ pose:'hold', say:['Your turn: can you sign this?'] }),
  seated('builder','builder',360,230,'#1f2f6a',['Scribe saves visits with no signal.']),
  seated('ops','ops',408,230,'#1f2f6a',['Nexus: 3,389 automated tests.']),
  person('pong1','linker',188,346,{ say:['11-9, my game.','I let them score.'] }), person('pong2','founder',268,346,{ say:['Rematch?','The table is tilted.'] }),
  person('courier','courier',392,364,{ say:['I came for the free soda.','Trade a bottle, print a page.','The bin tells you when it\'s full.'], roam:true })
];
// The visitor picks one of these. Same yellow shirt, so the hint under the map is always right.
const YOU = {
  boy:  { shirt:'#f0b94f', hair:'#5a3a20', hairStyle:'fringe', skin:2, pants:'#2d3350', clip:null },
  girl: { shirt:'#f0b94f', hair:'#5a3a20', hairStyle:'long', skin:2, pants:'#7a45d6', clip:'#ff6fae' }
};
const you = person('you','', 178, 276, YOU.boy);

// ---------- walking ----------
const blocked = (x, y) => solids.some(([a,b,w,h]) => x > a-5 && x < a+w+5 && y > b-1 && y < b+h+3);
const C = 6, CW = WW/C, CH = WH/C;
const free = new Uint8Array(CW*CH);
for (let j=0;j<CH;j++) for (let i=0;i<CW;i++) free[j*CW+i] = blocked(i*C+3, j*C+3) ? 0 : 1;
function nearestFree(x, y){
  let best = -1, bd = 1e9;
  for (let k=0;k<free.length;k++) if (free[k]) { const d = Math.hypot((k%CW)*C+3-x, ((k/CW)|0)*C+3-y); if (d < bd) { bd = d; best = k; } }
  return best;
}
function findPath(x, y, tx, ty){
  const from = nearestFree(x,y), to = nearestFree(tx,ty), came = new Int32Array(free.length).fill(-1), queue = [from];
  came[from] = from;
  for (let q=0; q<queue.length && came[to]<0; q++) {
    const k = queue[q], i = k%CW, j = (k/CW)|0;
    for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
      const ni = i+a, nj = j+b, n = nj*CW+ni;
      if (ni<0||nj<0||ni>=CW||nj>=CH||!free[n]||came[n]>=0) continue;
      if (a && b && !(free[j*CW+ni] && free[nj*CW+i])) continue; // don't cut corners
      came[n] = k; queue.push(n);
    }
  }
  if (came[to] < 0) return [];
  const path = [];
  for (let k=to; k!==from; k=came[k]) path.push([(k%CW)*C+3, ((k/CW)|0)*C+3]);
  return path.reverse();
}
function follow(p, speed){
  p.moving = false;
  while (speed > 0 && p.path.length) {
    const [tx,ty] = p.path[0], dx = tx-p.x, dy = ty-p.y, d = Math.hypot(dx,dy);
    if (d > .2) { p.moving = true; face(p, dx, dy); }
    if (d <= speed) { p.x = tx; p.y = ty; p.path.shift(); speed -= d; }
    else { p.x += dx/d*speed; p.y += dy/d*speed; speed = 0; }
  }
  if (p.moving) p.walk += .13;
}
function face(p, dx, dy){ if (Math.abs(dy) > .1) p.up = dy < 0 && Math.abs(dy) >= Math.abs(dx); else p.up = false; if (Math.abs(dx) > .1) p.left = dx < 0; }

const keys = new Set();
let started = false, talking = null, sayIndex = 0;
function step(){
  time++;
  let dx = (keys.has('right')?1:0)-(keys.has('left')?1:0), dy = (keys.has('down')?1:0)-(keys.has('up')?1:0);
  if (dx || dy) {
    you.path = []; started = true;
    const n = 1.5/Math.hypot(dx,dy); dx *= n; dy *= n;
    const x0 = you.x, y0 = you.y;
    if (!blocked(you.x+dx, you.y)) you.x += dx;
    if (!blocked(you.x, you.y+dy)) you.y += dy;
    you.moving = you.x !== x0 || you.y !== y0; face(you, dx, dy); if (you.moving) you.walk += .13;
  } else follow(you, 1.7);
  if (!calm.matches) for (const p of people) if (p.roam) {
    if (p === talking) { p.moving = false; continue; }
    follow(p, .6);
    if (!p.path.length && Math.random() < .004) {
      const [rx,ry,rw,rh] = ROOMS[roomAt(p.x,p.y) || 'school'].rect;
      const [tx,ty] = [rx+12+Math.random()*(rw-24), ry+36+Math.random()*(rh-44)];
      if (!blocked(tx,ty) && roomAt(tx,ty) === roomAt(p.x,p.y)) p.path = findPath(p.x,p.y,tx,ty).filter(([x,y]) => roomAt(x,y) === roomAt(p.x,p.y));
    }
  }
  let near = null, nd = 34;
  for (const p of people) if (p.say) { const d = Math.hypot(p.x-you.x, (p.y-you.y)*1.1); if (d < nd && roomAt(p.x,p.y) === roomAt(you.x,you.y)) { nd = d; near = p; } }
  if (near !== talking) { talking = near; if (near) near.line = near.line === undefined ? 0 : (near.line+1) % near.say.length; }
}

function drawPerson(p){
  const pose = p.moving ? (p.up ? 'walkUp' : 'walkDown') : p.pose;
  const f = p.moving ? Math.floor(p.walk)%4 : pose === 'sit' ? (calm.matches ? 0 : (time>>4)%2) : (!calm.matches && (time + p.id.length*37)%190 < 6 ? 99 : 0);
  const sp = spriteFor(p, pose, f);
  const x = Math.round(p.x)-8, y = Math.round(p.y) - (pose === 'sit' ? 25 : 23);
  g.fillStyle='rgba(10,8,20,.32)'; g.beginPath(); g.ellipse(x+8, Math.round(p.y), 6, 2, 0, 0, 7); g.fill();
  if (p.left && pose !== 'sit' && pose !== 'walkUp') { g.save(); g.translate(x-sp.ox+26, y-sp.oy); g.scale(-1,1); g.drawImage(sp.img,0,0); g.restore(); }
  else g.drawImage(sp.img, x-sp.ox, y-sp.oy);
  if (p.chair) { const [cx,cy,c] = p.chair; box(cx+3,cy,10,5,c); px(cx+4,cy+1,8,1,sh(c,1.3)); box(cx+3,cy+5,10,3,sh(c,.75)); px(cx+7,cy+8,2,3,'#3a3a46'); }
}

// ---------- drawing ----------
const layer = () => { const c = document.createElement('canvas'); c.width = WW*S; c.height = WH*S; const k = c.getContext('2d'); k.setTransform(S,0,0,S,0,0); k.imageSmoothingEnabled = false; return [c,k]; };
const [scene, sceneG] = layer(), [shell, shellG] = layer(), [lamps, lampsG] = layer();
g = shellG; drawShell(); g = lampsG; drawGlow();
let night = !(new Date().getHours() >= 6 && new Date().getHours() < 18);

function drawScene(){
  g = sceneG;
  g.drawImage(shell,0,0,WW,WH); drawWallLife();
  const all = things.concat(people, you).sort((a,b) => (a.base||a.y) - (b.base||b.y));
  for (const o of all) o.draw ? o.draw() : drawPerson(o);
  if (night) {
    g.globalCompositeOperation='multiply'; g.fillStyle='#8f88c4'; g.fillRect(0,0,WW,WH);
    g.globalCompositeOperation='screen'; g.drawImage(lamps,0,0,WW,WH); g.globalCompositeOperation='source-over';
  }
  drawSigns();
}

const cv = document.getElementById('world'), v = cv.getContext('2d');
const cam = { x:WW/2, y:WH/2, s:1, w:0, h:0, r:1 };
const small = matchMedia('(max-width: 800px), (max-height: 500px)');
function measure(){
  const b = cv.getBoundingClientRect(); if (!b.width) return;
  cam.r = Math.min(small.matches ? 2 : 3, devicePixelRatio || 1); cam.w = b.width; cam.h = b.height;
  cv.width = Math.round(b.width*cam.r); cv.height = Math.round(b.height*cam.r);
  // Phones follow you up close; wider screens show the whole office.
  const fit = Math.min(cv.width/WW, cv.height/WH);
  cam.s = small.matches ? Math.max(1, Math.round(cv.width/(b.width < 560 ? 220 : 330))) : fit;
}
const clampView = (c, view, size) => view >= size ? size/2 : Math.max(view/2, Math.min(size-view/2, c));
function origin(){ return [Math.round(cv.width/2 - cam.x*cam.s), Math.round(cv.height/2 - cam.y*cam.s)]; }
const MINI = () => { const w = Math.round(104*cam.r), h = Math.round(w*WH/WW), m = Math.round(10*cam.r); return [cv.width-w-m, m, w, h]; };

function drawView(){
  const ease = calm.matches ? 1 : .12, tx = clampView(you.x, cv.width/cam.s, WW), ty = clampView(you.y-8, cv.height/cam.s, WH);
  cam.x += (tx-cam.x)*ease; cam.y += (ty-cam.y)*ease;
  const [ox,oy] = origin();
  v.fillStyle = '#120d22'; v.fillRect(0,0,cv.width,cv.height); v.imageSmoothingEnabled = false;
  v.drawImage(scene, ox, oy, WW*cam.s, WH*cam.s);
  const at = (x,y) => [ox+x*cam.s, oy+y*cam.s];
  if (you.path.length) { const [x,y] = at(...you.path[you.path.length-1]); v.strokeStyle='#ffd36b'; v.lineWidth=2*cam.r; v.strokeRect(x-4*cam.s, y-2*cam.s, 8*cam.s, 4*cam.s); }
  const close = talking && Math.abs(you.x-talking.x) < 60, tag = close ? 24*cam.r : 0; // leave room for "You"
  if (talking) { const [x,y] = at(talking.x, Math.min(talking.y, close ? you.y : 999)-30); bubble(talking.say[talking.line], x, y-tag); }
  youSign(...at(you.x, you.y-(you.hat ? 33 : 27)));
  if (!talking && time < sayUntil) { const [x,y] = at(you.x, you.y-30); bubble(mySay, x, y-24*cam.r); }
  if (small.matches) {
    const [mx,my,mw,mh] = MINI(), k = mw/WW;
    v.fillStyle='#120d22'; v.fillRect(mx-3*cam.r,my-3*cam.r,mw+6*cam.r,mh+6*cam.r); v.imageSmoothingEnabled=true; v.drawImage(scene,mx,my,mw,mh);
    v.fillStyle='#ffd36b'; v.fillRect(mx+you.x*k-3*cam.r, my+you.y*k-5*cam.r, 6*cam.r, 6*cam.r);
  }
}
// "You" in pixel letters above the visitor: no box, just a dark edge and shadow so it reads on any floor
let mySay = '', sayUntil = 0;
const YOU_PIXELS = [];
['X...X............','X...X............','.X.X..XXX..X...X.','..X..X...X.X...X.','..X..X...X.X...X.','..X..X...X.X...X.','..X...XXX...XXXX.'].forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') YOU_PIXELS.push([x,y]); }));
function youSign(x, y){
  const r = cam.r, u = Math.round(2*r), hop = calm.matches || started ? 0 : Math.round(Math.abs(Math.sin(time/14))*5*r);
  const left = Math.round(x - 8.5*u), top = Math.round(y - 7*u - 3*r - hop), edge = Math.max(1, Math.round(r));
  const word = (dx, dy, c) => { v.fillStyle = c; for (const [a,b] of YOU_PIXELS) v.fillRect(left+a*u+dx, top+b*u+dy, u, u); };
  for (const [a,b] of [[-1,0],[1,0],[0,-1],[-1,-1],[1,-1]]) word(a*edge, b*edge, '#1a1430');
  word(u, u, '#1a1430'); word(0, u, '#1a1430'); word(0, 0, '#ffffff');
}
function bubble(text, x, y){
  const r = cam.r, pad = 9*r, lh = 18*r, max = Math.min(210*r, cv.width-40*r);
  v.font = `500 ${14*r}px 'Open Sans', system-ui, sans-serif`; v.textBaseline = 'middle';
  const lines = ['']; for (const w of text.split(' ')) { const t = (lines[lines.length-1]+' '+w).trim(); if (v.measureText(t).width > max) lines.push(w); else lines[lines.length-1] = t; }
  const w = Math.max(...lines.map(l => v.measureText(l).width))+pad*2, h = lines.length*lh+pad;
  const bx = Math.round(Math.max(6*r, Math.min(cv.width-w-6*r, x-w/2))), by = Math.round(Math.max(6*r, y-h-6*r));
  v.fillStyle='#120d22'; v.fillRect(bx-2*r,by-2*r,w+4*r,h+4*r); v.fillRect(x-4*r,by+h,8*r,6*r);
  v.fillStyle='#fff6e2'; v.fillRect(bx,by,w,h); v.fillRect(x-2*r,by+h-r,4*r,5*r);
  v.fillStyle='#1c1430'; lines.forEach((l,i) => v.fillText(l, bx+pad, by+pad/2+lh*(i+.5)));
}

// Small live windows into a room, further down the page
const windows = [...document.querySelectorAll('canvas[data-room]')].map(c => ({ c, k:c.getContext('2d'), rect:c.dataset.view.split(',').map(Number), on:false }));
for (const w of windows) { w.c.width = w.rect[2]*S*2; w.c.height = w.rect[3]*S*2; }
const seen = new IntersectionObserver(list => { for (const e of list) { const w = windows.find(o => o.c === e.target); if (w) w.on = e.isIntersecting; else heroOn = e.isIntersecting; } wake(); });
let heroOn = false;
seen.observe(cv); windows.forEach(w => seen.observe(w.c));

// ---------- the card under the map ----------
const el = id => document.getElementById(id);
const visited = new Set(); let shown = '';
const nameEl = el('card-name'), textEl = el('card-text'), goEl = el('card-go'), countEl = el('card-count');
const touch = matchMedia('(pointer: coarse)');
const hint = () => { nameEl.textContent = "You're the one in yellow"; textEl.textContent = touch.matches ? 'Tap anywhere to walk there.' + (small.matches ? ' Tap the small map to cross the office.' : '') : 'Click anywhere to walk there. After a click, the arrow keys work too.'; goEl.hidden = true; };
function card(){
  if (!started) { if (shown !== 'hint') { shown = 'hint'; hint(); } return; }
  const id = roomAt(you.x,you.y), spot = inside(you.x,you.y,ARCADE.rect) ? ARCADE : ROOMS[id];
  if (!spot || you.path.length > 6) return; // don't announce rooms you only pass through
  if (id && !visited.has(id)) {
    visited.add(id); shown = '';
    for (const d of document.querySelectorAll(`[data-visit="${id}"]`)) d.classList.add('in');
    countEl.textContent = visited.size === 7 ? 'You visited all 7 rooms. The crown is yours.' : `${visited.size} of 7 rooms visited`;
    if (visited.size === 7) { you.hat = 'crown'; cache.clear(); }
  }
  if (shown === spot.name) return;
  shown = spot.name; nameEl.textContent = spot.name; textEl.textContent = spot.text;
  goEl.hidden = false; goEl.href = spot.href || '#'+id; goEl.textContent = spot.cta || 'Open';
}

// ---------- input ----------
function walkTo(x, y){ started = true; you.path = findPath(you.x, you.y, x, y); wake(); }
cv.addEventListener('click', e => {
  const b = cv.getBoundingClientRect(), sx = (e.clientX-b.left)*cam.r, sy = (e.clientY-b.top)*cam.r;
  if (small.matches) { const [mx,my,mw,mh] = MINI(); if (inside(sx,sy,[mx,my,mw,mh])) { const id = roomAt((sx-mx)/mw*WW,(sy-my)/mh*WH); if (id) walkTo(...ROOMS[id].go); return; } }
  const [ox,oy] = origin(); walkTo((sx-ox)/cam.s, (sy-oy)/cam.s);
});
const KEY = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', s:'down', a:'left', d:'right' };
cv.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEY[e.key] || KEY[e.key.toLowerCase()];
  if (k) { keys.add(k); e.preventDefault(); wake(); } else if (e.key === 'Enter' && !goEl.hidden) goEl.click();
});
addEventListener('keyup', e => keys.delete(KEY[e.key] || KEY[e.key.toLowerCase()]));
cv.addEventListener('blur', () => keys.clear());
// Boy or girl: the choice is remembered on this device
const picks = [...document.querySelectorAll('[data-look]')], LINES = { boy:['Back to business.','Same shirt, still clean.'], girl:['New look, same bugs.','I still can\'t play ping-pong.'] };
function choose(look, talk){
  Object.assign(you, YOU[look]); cache.clear();
  for (const b of picks) b.setAttribute('aria-pressed', b.dataset.look === look);
  if (talk) { const l = LINES[look]; mySay = l[(sayIndex++) % l.length]; sayUntil = time + 150; try { localStorage.setItem('office-look', look); } catch {} }
  wake();
}
// The slot icons, one character per pixel. To swap the colors, swap the two color values.
const ICONS = {
  boy: { color:'#33ccf8', rows:[
    '.........XXXXXXX','.........XXXXXXX','............XXXX','...........XX.XX','..........XX..XX','.........XX...XX','..XXXXXXXX....XX','.XXXXXXXX.......',
    'XXX....XXX......','XX......XX......','XX......XX......','XX......XX......','XX......XX......','XXX....XXX......','.XXXXXXXX.......','..XXXXXX........'] },
  girl: { color:'#fd5890', rows:[
    '.....XXXXXX.....','....XXXXXXXX....','...XXX....XXX...','...XX......XX...','...XX......XX...','...XX......XX...','...XX......XX...','...XXX....XXX...',
    '....XXXXXXXX....','.....XXXXXX.....','.......XX.......','.......XX.......','....XXXXXXXX....','....XXXXXXXX....','.......XX.......','.......XX.......'] }
};
for (const b of picks) {
  const k = b.querySelector('canvas').getContext('2d'), icon = ICONS[b.dataset.look];
  for (const [d, color] of [[1,'#0d0820'],[0,icon.color]]) { k.fillStyle = color; icon.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') k.fillRect(x+d, y+d, 1, 1); })); }
  b.addEventListener('click', e => { choose(b.dataset.look, true); if (e.detail) cv.focus({ preventScroll:true }); }); // after a mouse click the arrow keys work at once
}
const lights = el('lights');
const setLights = () => { lights.textContent = night ? 'Turn the lights on' : 'Turn the lights off'; };
lights.addEventListener('click', () => { night = !night; setLights(); wake(); }); setLights();

// ---------- loop: 60 steps a second, about 30 drawings, and nothing at all while off screen ----------
let raf = 0, last = 0, owed = 0, odd = false, swiped = 0;
addEventListener('scroll', () => { swiped = performance.now(); }, { passive:true });
function wake(){ if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
function frame(now){
  raf = 0;
  if (!heroOn && !windows.some(w => w.on)) return;
  owed = Math.min(100, owed + (last ? now-last : 17)); last = now;
  let moved = false;
  while (owed >= 16.6) { step(); owed -= 16.6; moved = true; }
  // On phones the office holds still during a swipe, so the scroll gets all the power
  if (moved && !(small.matches && now - swiped < 130) && (odd = !odd)) {
    drawScene();
    if (heroOn) { drawView(); card(); }
    for (const w of windows) if (w.on) { w.k.imageSmoothingEnabled = false; const [x,y,a,b] = w.rect; w.k.drawImage(scene, x*S, y*S, a*S, b*S, 0, 0, w.c.width, w.c.height); }
  }
  raf = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', wake);
new ResizeObserver(() => { measure(); cam.x = clampView(you.x, cv.width/cam.s, WW); cam.y = clampView(you.y-8, cv.height/cam.s, WH); wake(); }).observe(cv);

document.documentElement.classList.add('play');
try { const l = localStorage.getItem('office-look'); if (YOU[l]) choose(l); } catch {}
measure(); drawScene();
// The small map that stays with you while you read
const mini = el('mini-map'); if (mini) { const k = mini.getContext('2d'); k.drawImage(scene,0,0,mini.width,mini.height); }
wake();
window.officeWorld = { walkTo, you, rooms:ROOMS, spriteFor, LOOKS };
})();
