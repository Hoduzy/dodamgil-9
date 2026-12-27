/* 2D 그림: 단면, 사탕 아이콘, 손님, 메뉴판, 창밖 */
const newCv=(n=256,m=n)=>{const c=document.createElement('canvas');c.width=n;c.height=m;return c};
function gradFill(c,g,x,y,w){let b;if(g===3){b=c.createConicGradient?c.createConicGradient(0,x+w/2,y+w/2):c.createLinearGradient(x,y,x+w,y+w);['#ff8a9b','#ffd36b','#b8f08a','#86e3ff','#c9a2ff','#ff8a9b'].forEach((k,i)=>b.addColorStop(i/5,k));return b}
 b=c.createLinearGradient(x,y,x+w,y+w);(g===2?['#fff3b8','#ffc928','#fff0a0','#e89d10']:['#ffffff','#b9cbe2','#ffffff','#a9bad6']).forEach((k,i)=>b.addColorStop([0,.45,.6,1][i],k));return b}
const fillOf=(c,it,W)=>it.g?gradFill(c,it.g,0,0,W):it.c;
function streaks(c,it,W){if(!it.m)return;c.globalAlpha=it.m*.7;c.lineWidth=W*.035;c.strokeStyle=mix(it.c,'#ffffff',.6);for(let i=0;i<9;i++){c.beginPath();for(let x=0;x<=W;x+=W/10)c.lineTo(x,i*W/8+Math.sin(x/W*7+i*1.7)*W*.06);c.stroke()}c.globalAlpha=1}
// 단면: 겉 → 바탕 → 빚은 조각 순서로 그린다. warp는 굴리기가 고르지 않을 때의 일그러짐
function section(cv,d,{warp=0,ph=0,flat=0}={}){
 const c=cv.getContext('2d'),W=cv.width,r=W*.48,h=W/2;c.clearRect(0,0,W,W);c.save();
 const w=([x,y])=>[h+r*(x+warp*Math.sin(y*4+ph)*.5+warp*.3*Math.sin(x*7+ph*2)),h-r*(y+warp*Math.sin(x*3.4+ph*1.7)*.6)];
 c.beginPath();c.arc(h,h,r,0,7);c.clip();c.fillStyle=fillOf(c,d.coat,W);c.fillRect(0,0,W,W);
 if(d.stripe){c.fillStyle=fillOf(c,d.stripe,W);for(let i=0;i<8;i++){c.beginPath();c.moveTo(h,h);c.arc(h,h,r*1.1,i*PI/4,i*PI/4+PI/8);c.fill()}}
 c.beginPath();c.arc(h,h,r*.92,0,7);c.clip();c.fillStyle=fillOf(c,d.base,W);c.fillRect(0,0,W,W);streaks(c,d.base,W);
 d.ps.forEach(p=>{c.beginPath();p.pts.forEach(a=>c.lineTo(...w(a)));c.lineCap=c.lineJoin='round';if(p.t==='line'){c.lineWidth=p.w*r;c.strokeStyle=fillOf(c,p,W);if(p.pts.length<2)c.lineTo(...w([p.pts[0][0]+.001,p.pts[0][1]]));c.stroke()}else{c.closePath();c.fillStyle=fillOf(c,p,W);c.fill();if(p.m){c.save();c.clip();streaks(c,p,W);c.restore()}}});
 c.fillStyle='#3a1608';for(let i=0;i<(d.burn||0)*6;i++){const a=i*2.4,q=.25+.6*((i*.37)%1);c.beginPath();c.arc(h+Math.cos(a)*q*r,h+Math.sin(a)*q*r,r*(.015+.012*(i%3)),0,7);c.fill()}
 if(!flat){const g=c.createRadialGradient(h*.7,h*.6,r*.1,h,h,r);g.addColorStop(0,'#ffffff55');g.addColorStop(.5,'#ffffff00');g.addColorStop(1,'#5a103033');c.fillStyle=g;c.fillRect(0,0,W,W)}c.restore();return cv}
// 겉면 줄무늬 무늬(막대 텍스처)
function skin(cv,d){const c=cv.getContext('2d'),W=cv.width;c.fillStyle=fillOf(c,d.coat,W);c.fillRect(0,0,W,W);const s=d.stripe||{c:mix(d.coat.c,'#ffffff',.38)};for(let i=0;i<4;i++){c.fillStyle=s.g===3?`hsl(${i*90} 95% 72%)`:s.g===2?'#ffd23d':s.g===1?'#dfe9f5':s.c;c.fillRect(i*W/4,0,W/8+1,W)}return cv}
// 목록에 쓰는 작은 그림
function icon(o,n=128){const cv=newCv(n),c=cv.getContext('2d'),d=o.design,f=o.form;if(f==='cut'||!f)return section(cv,d,{warp:o.warp||0});c.lineCap='round';c.lineJoin='round';const col=[fillOf(c,d.coat,n),d.stripe?fillOf(c,d.stripe,n):mix(d.coat.c,'#ffffff',.4)];
 const path=pts=>{for(let k=0;k<2;k++){c.strokeStyle=col[k];c.lineWidth=n*(f==='pop'?.1:.13);c.lineCap=k?'butt':'round';c.setLineDash(k?[n*.055,n*.07]:[]);c.beginPath();pts.forEach(p=>c.lineTo(...p));c.stroke()}c.setLineDash([])};
 if(f==='pop'){c.strokeStyle='#fff';c.lineWidth=n*.05;c.beginPath();c.moveTo(n*.5,n*.5);c.lineTo(n*.5,n*.97);c.stroke();const p=[];for(let a=0;a<PI*6.2;a+=.2){const r=n*(.03+a*.0165);p.push([n*.5+Math.cos(a)*r,n*.4+Math.sin(a)*r])}path(p)}
 else{const q=o.curve||[[0,-1],[0,.4],[.3,.8],[.6,.4]],xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=n*.8/Math.max(x1-x0,y1-y0,.1);path(q.map(p=>[n/2+(p[0]-(x0+x1)/2)*s,n/2-(p[1]-(y0+y1)/2)*s]))}return cv}
const menuIcon=(m,n=160)=>section(newCv(n),ideal(m));
function orderIcon(o,n=160){const t=target(o);if(t)return icon({design:t,form:o.form},n);const cv=newCv(n),c=cv.getContext('2d');c.fillStyle='#5a1030';c.beginPath();c.arc(n/2,n/2,n*.48,0,7);c.fill();c.fillStyle='#ffcf33';c.font=`${n*.6}px Jua,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',n/2,n*.54);return cv}

/* ── 손님 ── */
function drawFolk(cv,f,mood){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,640,760);c.lineJoin=c.lineCap='round';
 const el=(x,y,a,b,k,r=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()},pa=(k,d)=>{c.fillStyle=k;c.fill(new Path2D(d))},dk=mix(f.hair,'#2a0c22',.28),lt=mix(f.hair,'#ffffff',.3);
 if(f.st==='long')pa(dk,'M150 300C130 90 510 90 490 300C500 440 520 560 500 640L140 640C120 560 140 440 150 300Z');
 if(f.st==='bob')pa(dk,'M140 290C130 90 510 90 500 290C510 390 515 440 480 470L160 470C125 440 130 390 140 290Z');
 if(f.st==='twin'){pa(dk,'M175 220C60 200 40 420 90 600C130 560 175 470 190 330Z');pa(dk,'M465 220C580 200 600 420 550 600C510 560 465 470 450 330Z');el(172,232,24,24,'#ffcf33');el(468,232,24,24,'#ffcf33')}
 if(f.st==='bun')el(320,92,78,66,dk);
 pa(f.top,'M90 760C95 610 170 560 260 545L380 545C470 560 545 610 550 760Z');pa(mix(f.top,'#1b0a18',.22),'M400 548C470 565 545 610 550 760L455 760C455 670 440 600 400 548Z');
 pa(mix(f.skin,'#a04a4a',.22),'M276 450L364 450L372 556C340 596 300 596 268 556Z');
 pa('#fffaf2','M262 540L320 610L378 540L402 566L330 652L310 652L238 566Z');
 el(168,330,24,34,f.skin);el(472,330,24,34,f.skin);pa(f.skin,'M166 270C160 130 480 130 474 270C478 390 420 490 320 494C220 490 162 390 166 270Z');
 [238,402].forEach((x,i)=>{const s=i?1:-1;
  if(mood==='happy'){c.strokeStyle='#40182a';c.lineWidth=10;c.beginPath();c.arc(x,352,32,PI*1.15,PI*1.85);c.stroke()}
  else{const w=mood==='shock'?1.16:1;el(x,336,36*w,44*w,'#fff');el(x,340,mood==='shock'?17:28,mood==='shock'?20:38,f.eye);el(x,346,mood==='shock'?8:15,mood==='shock'?9:22,'#2a0f1d');el(x-9,322,9,11,'#fff');el(x+10,358,5,6,'#ffffffcc');c.strokeStyle='#40182a';c.lineWidth=9;c.beginPath();c.ellipse(x,336,38*w,46*w,0,PI*1.08,PI*1.92);c.stroke()}
  c.strokeStyle=dk;c.lineWidth=7;c.beginPath();const by=mood==='shock'?262:276;c.moveTo(x-28,by+(s<0?4:-4));c.quadraticCurveTo(x,by-12,x+28,by+(s<0?-4:4));c.stroke();el(x+s*20,404,27,13,'#ff7d8f55')});
 c.strokeStyle='#8a2f45';c.lineWidth=7;c.beginPath();
 if(mood==='happy'){pa('#a8324c','M284 420C300 416 340 416 356 420C352 462 288 462 284 420Z');pa('#ff8a96','M300 444C312 436 328 436 340 444C332 454 308 454 300 444Z')}else if(mood==='shock')el(320,440,17,22,'#8a2f45');else{c.moveTo(296,430);c.quadraticCurveTo(320,446,344,430);c.stroke()}
 if(f.st==='cap'){pa(f.hair,'M160 280C170 220 200 200 230 210L200 290Z');pa(f.hair,'M480 280C470 220 440 200 410 210L440 290Z');pa('#ffcf33','M152 232C140 70 500 70 488 232C400 200 240 200 152 232Z');pa('#d99a10','M150 232C240 190 400 190 490 232C520 252 500 262 470 254C380 226 260 226 170 254C140 262 120 252 150 232Z')}
 else if(f.st==='short'){pa(f.hair,'M156 300C130 90 510 80 484 300C470 260 456 236 440 222C420 250 380 244 366 214C330 262 260 262 240 232C210 246 176 262 156 300Z')}
 else{pa(f.hair,'M150 340C120 80 520 80 490 340C480 300 462 262 436 226C430 262 412 280 394 288C396 262 390 240 378 222C360 262 316 286 262 288C274 270 282 250 284 232C250 254 170 268 150 340Z')}
 if(f.st!=='cap'){c.strokeStyle=lt+'aa';c.lineWidth=13;c.beginPath();c.arc(320,300,150,PI*1.24,PI*1.46);c.stroke()}
 if(f.st==='bun'){c.strokeStyle='#5b3a2a';c.lineWidth=6;[238,402].forEach(x=>{c.beginPath();c.arc(x,342,52,0,7);c.stroke()});c.beginPath();c.moveTo(290,340);c.lineTo(350,340);c.stroke()}}

/* ── 창밖 풍경, 메뉴판 ── */
function drawStreet(cv,ev){const c=cv.getContext('2d'),W=cv.width,H=cv.height,sky={rain:['#6d7f96','#a9b6c4'],hot:['#4fb4ee','#ffe9b0'],fest:['#4b3f86','#f0859a'],wed:['#8fc9f0','#ffe3ea'],sun:['#76c3ef','#dff1f7']}[ev]||['#76c3ef','#dff1f7'];const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 const q=ev==='rain'?.35:ev==='fest'?.4:0,dark=ev==='rain'?'#4d5868':'#3b2560';if(ev==='hot'||ev==='sun'){c.fillStyle='#fff3b0';c.beginPath();c.arc(W*.8,H*.2,H*.1,0,7);c.fill()}
 [['#d98f6b',0,.36,190],['#8fb7a8',180,.24,170],['#e8c98a',340,.42,200],['#c9829a',530,.3,180],['#8ea4cf',700,.38,170],['#dba477',860,.26,180]].forEach(([k,x,y,w],i)=>{c.fillStyle=mix(k,dark,q);c.fillRect(x,H*y,w,H);c.fillStyle=mix('#7a3a4c',dark,q);c.beginPath();c.moveTo(x-8,H*y);c.lineTo(x+w/2,H*(y-.12));c.lineTo(x+w+8,H*y);c.fill();for(let a=0;a<3;a++)for(let b=0;b<2;b++){c.fillStyle=ev==='fest'||ev==='rain'?((a+b+i)%3?'#ffdf8a':mix('#dbeaf0',dark,.5)):'#dff0f6';c.fillRect(x+22+a*(w-44)/3,H*(y+.08+b*.18),(w-80)/3,H*.1)}});
 c.fillStyle=mix('#b8a7a0',dark,q);c.fillRect(0,H*.86,W,H);c.fillStyle=mix('#8f7d7a',dark,q);c.fillRect(0,H*.86,W,8);
 [120,480,820].forEach(x=>{c.fillStyle=mix('#6b4630',dark,q);c.fillRect(x-6,H*.6,12,H*.28);c.fillStyle=mix(ev==='wed'?'#ffc2d4':'#5fa35c',dark,q);[[0,.55,46],[-30,.62,34],[30,.62,34]].forEach(a=>{c.beginPath();c.arc(x+a[0],H*a[1],a[2],0,7);c.fill()})});
 if(ev==='fest'||ev==='wed'){const cs=ev==='fest'?['#ffcf33','#ff6f86','#7fdcc0','#8fb0ff']:['#fff','#ffd4e0'];for(let r=0;r<2;r++)for(let i=0;i<18;i++){const x=i*W/17,y=H*(.12+r*.13)+Math.sin(i/17*PI*3)*22;c.fillStyle=cs[(i+r)%cs.length];c.beginPath();c.moveTo(x-20,y);c.lineTo(x+20,y);c.lineTo(x,y+38);c.fill()}}}
function drawBoard(cv){const c=cv.getContext('2d'),W=cv.width;c.fillStyle='#26332f';c.fillRect(0,0,W,cv.height);c.fillStyle='#fff6e6';c.font='46px Jua,sans-serif';c.textAlign='center';c.fillText('오늘의 사탕',W/2,58);
 const l=[...S.menu.filter(m=>m.on).map(m=>[m.name,m.price,icon(m,120)]),...Object.keys(MENU).filter(k=>MENU[k].day<=S.day&&!S.off[k]).map(k=>[MENU[k].n,MENU[k].price,menuIcon(k,120)])].slice(0,8);
 l.forEach((a,i)=>{const x=W*(i%4+.5)/4,y=78+(i>>2)*196;c.drawImage(a[2],x-52,y,104,104);c.fillStyle='#fff6e6';c.font='30px Jua,sans-serif';c.fillText(a[0].slice(0,7),x,y+136);c.fillStyle='#ffcf33';c.font='25px Jua,sans-serif';c.fillText(won(a[1]),x,y+168)})}
