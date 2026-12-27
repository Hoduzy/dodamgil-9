/* 2D 그림: 단면, 사탕 아이콘, 메뉴판 */
const newCv=(n=256,m=n)=>{const c=document.createElement('canvas');c.width=n;c.height=m;return c};
function gradFill(c,g,x,y,w){let b;if(g===3){b=c.createConicGradient?c.createConicGradient(0,x+w/2,y+w/2):c.createLinearGradient(x,y,x+w,y+w);['#ff8a9b','#ffd36b','#b8f08a','#86e3ff','#c9a2ff','#ff8a9b'].forEach((k,i)=>b.addColorStop(i/5,k));return b}
 b=c.createLinearGradient(x,y,x+w,y+w);(g===2?['#fff3b8','#ffc928','#fff0a0','#e89d10']:['#ffffff','#b9cbe2','#ffffff','#a9bad6']).forEach((k,i)=>b.addColorStop([0,.45,.6,1][i],k));return b}
const fillOf=(c,it,W)=>it.g?gradFill(c,it.g,0,0,W):it.c;
function streaks(c,it,W){if(!it.m)return;c.globalAlpha=it.m*.7;c.lineWidth=W*.035;c.strokeStyle=mix(it.c,'#ffffff',.6);for(let i=0;i<9;i++){c.beginPath();for(let x=0;x<=W;x+=W/10)c.lineTo(x,i*W/8+Math.sin(x/W*7+i*1.7)*W*.06);c.stroke()}c.globalAlpha=1}
// 단면: 겉 → 바탕 → 빚은 조각 순서로 그린다. warp는 굴리기가 고르지 않을 때의 일그러짐
function section(cv,d,{warp=0,ph=0,flat=0}={}){
 const out=cv,W0=cv.width;if(!flat&&W0>150)cv=newCv(Math.round(W0*.62)); // 조금 작게 그려 키우면 사탕끼리 녹아 붙은 경계처럼 보인다
 const c=cv.getContext('2d'),W=cv.width,r=W*.48,h=W/2;c.clearRect(0,0,W,W);c.save();
 const w=([x,y])=>[h+r*(x+warp*Math.sin(y*4+ph)*.5+warp*.3*Math.sin(x*7+ph*2)),h-r*(y+warp*Math.sin(x*3.4+ph*1.7)*.6)];
 c.beginPath();c.arc(h,h,r,0,7);c.clip();c.fillStyle=fillOf(c,d.coat,W);c.fillRect(0,0,W,W);
 if(!flat&&!d.coat.g){c.fillStyle=mix(d.coat.c,'#ffffff',.34);for(let i=0;i<28;i++){c.beginPath();c.moveTo(h,h);c.arc(h,h,r*1.1,i*PI/14,i*PI/14+PI/30);c.fill()}}
 if(d.stripe){c.fillStyle=fillOf(c,d.stripe,W);for(let i=0;i<8;i++){c.beginPath();c.moveTo(h,h);c.arc(h,h,r*1.1,i*PI/4,i*PI/4+PI/8);c.fill()}}
 c.beginPath();c.arc(h,h,r*.92,0,7);c.clip();c.fillStyle=fillOf(c,d.base,W);c.fillRect(0,0,W,W);streaks(c,d.base,W);
 d.ps.forEach(p=>{c.beginPath();p.pts.forEach(a=>c.lineTo(...w(a)));c.lineCap=c.lineJoin='round';if(p.t==='line'){c.lineWidth=p.w*r;c.strokeStyle=fillOf(c,p,W);if(p.pts.length<2)c.lineTo(...w([p.pts[0][0]+.001,p.pts[0][1]]));c.stroke()}else{c.closePath();c.fillStyle=fillOf(c,p,W);c.fill();if(p.m){c.save();c.clip();streaks(c,p,W);c.restore()}}});
 c.fillStyle='#3a1608';for(let i=0;i<(d.burn||0)*6;i++){const a=i*2.4,q=.25+.6*((i*.37)%1);c.beginPath();c.arc(h+Math.cos(a)*q*r,h+Math.sin(a)*q*r,r*(.015+.012*(i%3)),0,7);c.fill()}
 c.restore();if(flat)return cv;
 let k=c,K=W;if(cv!==out){k=out.getContext('2d');K=W0;k.clearRect(0,0,K,K);k.imageSmoothingQuality='high';k.drawImage(cv,0,0,K,K)}
 const q=K/2,e=K*.48;k.save();k.beginPath();k.arc(q,q,e,0,7);k.clip();
 for(let i=0;i<46;i++){const a=i*2.4+ph,u=e*Math.sqrt((i*.618)%1)*.96;k.fillStyle=i%3?'#ffffff1c':'#00000010';k.beginPath();k.arc(q+Math.cos(a)*u,q+Math.sin(a)*u,K*(.003+.006*((i*.37)%1)),0,7);k.fill()}
 let g=k.createRadialGradient(q,q,e*.55,q,q,e);g.addColorStop(0,'#00000000');g.addColorStop(.86,'#2a100814');g.addColorStop(1,'#2a10084a');k.fillStyle=g;k.fillRect(0,0,K,K);
 g=k.createRadialGradient(q*.66,q*.56,e*.04,q*.8,q*.74,e*.95);g.addColorStop(0,'#ffffff4d');g.addColorStop(.45,'#ffffff12');g.addColorStop(1,'#ffffff00');k.fillStyle=g;k.fillRect(0,0,K,K);k.restore();return out}
// 겉면 줄무늬 무늬(막대 텍스처)
function skin(cv,d){const c=cv.getContext('2d'),W=cv.width;c.fillStyle=fillOf(c,d.coat,W);c.fillRect(0,0,W,W);const s=d.stripe||{c:mix(d.coat.c,'#ffffff',.34)},n=4,wd=d.stripe?.5:.3;for(let i=0;i<n;i++){c.fillStyle=s.g===3?`hsl(${i*90} 85% 74%)`:s.g===2?'#ffd23d':s.g===1?'#dfe9f5':s.c;c.fillRect(i*W/n,0,W/n*wd+.6,W)}return cv}
// 목록에 쓰는 작은 그림
function icon(o,n=128){const cv=newCv(n),c=cv.getContext('2d'),d=o.design,f=o.form;if(f==='cut'||!f)return section(cv,d,{warp:o.warp||0});c.lineCap='round';c.lineJoin='round';const col=[fillOf(c,d.coat,n),d.stripe?fillOf(c,d.stripe,n):mix(d.coat.c,'#ffffff',.4)];
 const path=pts=>{for(let k=0;k<2;k++){c.strokeStyle=col[k];c.lineWidth=n*(f==='pop'?.1:.13);c.lineCap=k?'butt':'round';c.setLineDash(k?[n*.055,n*.07]:[]);c.beginPath();pts.forEach(p=>c.lineTo(...p));c.stroke()}c.setLineDash([])};
 if(f==='pop'){c.strokeStyle='#fff';c.lineWidth=n*.05;c.beginPath();c.moveTo(n*.5,n*.5);c.lineTo(n*.5,n*.97);c.stroke();const p=[];for(let a=0;a<PI*6.2;a+=.2){const r=n*(.03+a*.0165);p.push([n*.5+Math.cos(a)*r,n*.4+Math.sin(a)*r])}path(p)}
 else{const q=o.curve||[[0,-1],[0,.4],[.3,.8],[.6,.4]],xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=n*.8/Math.max(x1-x0,y1-y0,.1);path(q.map(p=>[n/2+(p[0]-(x0+x1)/2)*s,n/2-(p[1]-(y0+y1)/2)*s]))}return cv}
const menuIcon=(m,n=160)=>section(newCv(n),ideal(m));
function orderIcon(o,n=160){const t=target(o);if(t)return icon({design:t,form:o.form},n);const cv=newCv(n),c=cv.getContext('2d');c.fillStyle='#1d1c1a';c.beginPath();c.arc(n/2,n/2,n*.48,0,7);c.fill();c.fillStyle='#f3efe7';c.font=`${n*.5}px "Gowun Batang",serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',n/2,n*.54);return cv}

/* ── 메뉴판 ── */
function drawBoard(cv){const c=cv.getContext('2d'),W=cv.width,H_=cv.height;c.fillStyle='#fbfaf7';c.fillRect(0,0,W,H_);c.strokeStyle='#1d1c1a';c.lineWidth=2;c.strokeRect(22,22,W-44,H_-44);c.fillStyle='#1d1c1a';c.textAlign='center';c.textBaseline='alphabetic';c.font='700 44px "Gowun Batang",serif';c.fillText('오늘의 사탕',W/2,88);c.fillRect(W/2-18,108,36,2);
 const l=[...S.menu.filter(m=>m.on).map(m=>[m.name,m.price,icon(m,160)]),...Object.keys(MENU).filter(k=>MENU[k].lv<=S.lv&&!S.off[k]).map(k=>[MENU[k].n,MENU[k].price,menuIcon(k,160)])].slice(0,8),n=Math.min(4,l.length),two=l.length>4;
 l.forEach((a,i)=>{const row=i>>2,cols=row?l.length-4:n,x=W/2+((i%4)-(cols-1)/2)*(W-110)/4,y=two?126+row*172:176,z=two?88:120;c.drawImage(a[2],x-z/2,y,z,z);c.fillStyle='#1d1c1a';c.font=`500 ${two?24:28}px "IBM Plex Sans KR",sans-serif`;c.fillText(a[0].slice(0,7),x,y+z+30);c.fillStyle='#77716a';c.font=`400 ${two?20:24}px "IBM Plex Sans KR",sans-serif`;c.fillText(won(a[1]),x,y+z+58)})}
