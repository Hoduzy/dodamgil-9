/* 상태, 저장, 맛과 색 계산, 주문 만들기, 채점 */
const KEY='candy-shop-2',OLD='candy-shop-1';
const fresh=()=>({v:2,day:1,phase:'morning',money:30000,earn:0,id:1,ev:'sun',nextEv:'sun',lv:1,xp:0,hint:null,
 stock:{sugar:5,syrup:6,acid:4,straw:3,lemon:3,grape:3,milk:0,mint:0,ginger:0,dye:40,bag:5,jar:0,box:2},
 boxes:[],deliv:[],
 pots:[null,null],grime:[0,0],slab:null,bench:null,lamp:[],trays:[],packs:[],shelf:[],
 ask:null,orders:[],visit:[],sel:null,menu:[],off:{},up:{},cols:[],gal:[],reg:{},rec:null,best:0,recent:[],mute:false,sale:20,tut:{on:true},tips:{}});
let S=fresh();
const has=k=>S.lv>=(REQ[k]||1);
// 단계가 없던 때의 저장은 판 사탕 수로 단계를 어림잡는다. 돈, 도감, 내 메뉴는 그대로 둔다
const adopt=d=>{if(!d||d.v!==2)return;S={...fresh(),tut:{on:d.day===1&&!d.gal?.length},...d};if(!d.lv){const n=(d.gal||[]).length;S.lv=clamp(1+n,1,LVMAX);S.xp=0;S.ask=null;S.orders=[];S.visit=[];if(S.lv<REQ.door){S.boxes=[];S.deliv=[]}if(S.phase==='open'){S.pots=[null,null];S.slab=S.bench=null}}S.lv=clamp(S.lv|0,1,LVMAX);if(S.orders.length>1&&S.lv<REQ.pot2)S.orders=S.orders.slice(0,1)};
try{const n=JSON.parse(localStorage.getItem(KEY)||'null');if(n)adopt(n);else{const o=JSON.parse(localStorage.getItem(OLD)||'null');
 if(o&&o.day){S.money+=o.money|0;S.mute=!!o.mute;S.best=o.best|0;S.gal=(o.gal||[]).map(g=>({n:MENU[g.m]?.n||'사탕',g:g.g|0,s:g.s|0,i:g.i}));for(const k of['hook','luck'])if(o.up?.[k])S.up[k]=1;if(o.up?.pot)S.up.stir=1}}}catch(e){}
adopt(window.claude?.hot?.data);window.claude?.hot?.snapshot?.(()=>S);
const stockOf=k=>has('door')?S.stock[k]||0:99,take=(k,n=1)=>{if(has('door'))S.stock[k]=Math.max(0,(S.stock[k]||0)-n)}; // 재고는 6단계부터 줄어든다
const flavs=()=>Object.keys(FLAV).filter(has),dyes=()=>Object.keys(DYES).filter(k=>has('dye_'+k)),evOn=()=>has('ev')?S.ev:'sun';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
setInterval(save,5000);addEventListener('pagehide',save);

/* ── 색 ── */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);t=clamp(t);return hex(a.map((v,i)=>lerp(v,b[i],t)))};
const cdist=(a,b)=>{a=rgb(a);b=rgb(b);return Math.hypot((a[0]-b[0])*.9,(a[1]-b[1])*1.1,(a[2]-b[2])*.75)};
const HEAT=[[20,'#f4ece0'],[105,'#f3f1e2'],[140,'#fbf2d2'],[156,'#fdeebc'],[165,'#f3bf62'],[176,'#b8641f'],[192,'#3f190b']];
function syrupCol(B,T=B.T){let c=HEAT.at(-1)[1];for(let i=1;i<HEAT.length;i++)if(T<=HEAT[i][0]){c=mix(HEAT[i-1][1],HEAT[i][1],(T-HEAT[i-1][0])/(HEAT[i][0]-HEAT[i-1][0]));break}return B.jt?mix(c,FLAV[B.jt].c,.2*clamp(B.j/Math.max(1,B.s)/2)):c}
// 끓는 시럽은 속이 비치는 호박색으로 보인다(색 계산에는 쓰지 않고 화면에만)
const amber=(B,k)=>mix(syrupCol(B,Math.max(B.T,B.maxT)),B.jt&&FLAV[B.jt]?mix('#e8a244',FLAV[B.jt].c,.28):'#e8a244',k);
// 물감처럼 섞기: 색을 곱해서 섞으면 노랑+파랑이 초록이 된다
function dyed(base,d){const n=Object.values(d).reduce((a,b)=>a+b,0);if(!n)return base;const c=1-Math.exp(-n*.55),b=rgb(base);return hex([0,1,2].map(i=>Math.exp((1-c)*Math.log(b[i]+1)+c*Object.keys(d).reduce((a,k)=>a+d[k]/n*Math.log(rgb(DYES[k].c)[i]+1),0))-1))}
const lumpCol=(B,l)=>mix(l.fix||dyed(syrupCol(B,B.maxT),l.d),'#ffffff',.62*Math.min(1,l.w/FULL_PULL));
const newLump=(d={})=>({d,k:1,w:0,g:0,x:0});
const item=(B,i)=>{const l=B.lumps[i]||B.lumps[0];return{c:lumpCol(B,l),g:l.g||0,m:l.k<.7?+(1-l.k).toFixed(2):0}};
const designOf=B=>({base:item(B,B.base),coat:item(B,B.coat),stripe:B.stripe>=0&&B.lumps[B.stripe]?item(B,B.stripe):null,ps:B.ps.map(p=>({t:p.t,pts:p.pts,w:p.w,...item(B,p.l)})),burn:Math.min(4,B.burn|0)});
const aim=(x,y,rot)=>rot?Math.atan2(y,x)-PI/2:0;
function ideal(m,mods=[]){const M=MENU[m];return{base:{c:M.base},coat:{c:M.coat},stripe:null,ps:M.p.map(a=>{const f=mods.filter(o=>o.k===a[0]).reduce((v,o)=>v*o.s,1);if(a[1]==='line')return{t:'line',c:a[2],w:a[3]*f,pts:a[4]};const[k,sh,c,s0,x,y,rot]=a,s=s0*f,r=aim(x,y,rot),cs=Math.cos(r),sn=Math.sin(r);return{t:'poly',c,pts:SHAPES[sh].map(([u,v])=>[x+s*(u*cs-v*sn),y+s*(u*sn+v*cs)])}})}}
const colorsOf=d=>{const o=[];[d.base,d.coat,d.stripe,...d.ps].forEach(i=>i&&!o.some(c=>cdist(c,i.c)<26)&&o.push(i.c));return o};

/* ── 맛 ── */
function profile(B){const s=Math.max(1,B.s),r=.5*B.c/s,j=.5*B.j/s,a=.5*B.a/s,T=B.maxT;return{jt:B.jt,sour:clamp(a*.7+j*(FLAV[B.jt]?.sour||0)),chewy:clamp(.1+r*.45+(153-T)/38),clear:clamp(.45+r*.5-j*.3-Math.max(0,T-160)/18-B.burn*.12-(B.dirt||0)*.2),fruit:clamp(j*1.05),grain:clamp((.3-r)*3),burnt:clamp((T-169)/14+B.burn*.08),soft:clamp((137-T)/14),lump:clamp((B.hard||0)*.12)}}
const texture=T=>T<130?'아직 묽어요':T<148?'쫀득':T<163?'바삭':T<176?'캐러멜 향':'탔어요';

/* ── 주문 ── */
const nm=o=>o.kind==='free'?o.th.n:o.kind==='stripe'?`${o.st[0]} ${o.st[1]} ${FORMS[o.form]}`:o.m[0]==='u'?(S.menu.find(x=>'u'+x.id===o.m)?.name||o.nm):MENU[o.m].n;
const target=o=>{if(o.kind==='free')return null;if(o.kind==='stripe')return{base:{c:'#fff8ea'},coat:{c:o.st[2]},stripe:{c:o.st[3]},ps:[]};if(o.m[0]==='u')return o.design;return ideal(o.m,o.mods)};
// w: 새 단계에서 꼭 한 번 만나게 할 주문 {m,kind,form,tag,rib,cont,label,mod}
function makeOrder(w={}){
 const ev=EVENTS[evOn()],used=[S.ask,...S.orders,...S.visit].filter(Boolean).map(o=>o.f).concat(S.recent);let f,k_=0;do f=R()*FOLK.length|0;while(used.includes(f)&&++k_<60);
 const kinds=['menu','menu','menu','menu',...(has('stripe')?['stripe']:[]),...(has('free')?['free','free']:[])],kind=w.kind||(w.m||w.mod?'menu':pick(kinds));
 const o={id:S.id++,f,kind,form:'cut',tags:[],mods:[],pack:{},t:0},ms=Object.keys(MENU).filter(k=>MENU[k].lv<=S.lv&&!S.off[k]),fl=flavs().filter(k=>stockOf(k)>0),fl_=fl.length?fl:['straw'];
 o.jt=pick(ev.fl?[...ev.fl.filter(has),...fl_]:fl_);
 if(kind==='menu'||kind==='bulk'){const mine=w.m||w.mod?[]:S.menu.filter(m=>m.on&&R()<clamp(1.7-m.price/m.fair));
  if(kind==='menu'&&mine.length&&(R()<.5||!ms.length)){const u=pick(mine);Object.assign(o,{m:'u'+u.id,nm:u.name,design:u.design,form:u.form,jt:u.jt||o.jt,unit:u.price})}
  else{o.m=w.m||(kind==='bulk'?pick(['heart','flower']):w.mod?pick(['smile','flower']):pick([...(ms.length?ms:['heart']),...ms.slice(-2)]));o.unit=MENU[o.m].price;const md=MODS.filter(x=>x.m===o.m);if(kind==='menu'&&md.length&&(w.mod||has('mods')&&R()<.35))o.mods=[pick(md)]}
  o.n=kind==='bulk'?100:o.form==='cut'?6+(R()*(S.lv<4?2:5)|0)*2:3+(R()*3|0);if(kind==='bulk')o.unit=Math.round(o.unit*.7/50)*50}
 if(kind==='free'){o.th=pick(THEMES);o.unit=1300;o.n=5+(R()*4|0)}
 if(kind==='stripe'){o.st=pick(STRIPES);o.form=w.form||pick(has('cane')?['pop','cane']:['pop']);o.unit=o.form==='pop'?1600:1300;o.n=3+(R()*2|0)}
 const tg=Object.keys(TAGS).filter(has);if(w.tag)o.tags=[w.tag];else if(tg.length&&kind!=='bulk'&&R()<.7){const like=FOLK[f].like;o.tags=[has(like)&&R()<.6?like:pick(tg)];if(S.lv>8&&R()<.35){const x=pick(tg);if(x!==o.tags[0]&&TAGS[x].no!==o.tags[0])o.tags.push(x)}}
 if(['milk','mint','ginger'].includes(o.jt)){if(w.tag==='sour')o.jt='lemon';else o.tags=[...new Set(o.tags.map(t=>t==='sour'?'sweet':t))]}
 const cs=Object.keys(CONTS).filter(k=>k==='bag'||has(k));if(kind==='bulk')o.pack={cont:'box',rib:'white',label:'결혼 축하해요'};else{if(w.cont)o.pack.cont=w.cont;else if(cs.length>1&&R()<.6)o.pack.cont=pick(cs);if(w.rib||has('rib')&&R()<.45)o.pack.rib=pick(RIBS.slice(1))[0];if(w.label||has('label')&&R()<.3)o.pack.label=pick(['고마워요','생일 축하해','힘내','사랑해'])}
 return o}
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c<11172&&c%28?a:b)};
const ribName=k=>RIBS.find(r=>r[0]===k)?.[1]||'';
const packText=p=>[p.cont&&CONTS[p.cont],p.rib&&ribName(p.rib)+' 리본',p.label&&`라벨 “${p.label}”`].filter(Boolean).join(', ');
const wishes=o=>[FLAV[o.jt].n+' 맛',...o.tags.map(t=>TAGS[t].t),...o.mods.map(m=>m.t)];
function speech(o){const n=nm(o),w=o.kind==='free'?`${o.th.say} ${o.n}개면 돼요.`:o.kind==='bulk'?`결혼식 답례품으로 ${n} 사탕 ${o.n}개가 필요해요!`:o.kind==='stripe'?`${jo(o.st[0],'이랑','랑')} ${o.st[1]} 줄무늬 ${FORMS[o.form]} ${o.n}개 주세요.`:`${n} ${o.form==='cut'?'사탕':FORMS[o.form]} ${o.n}개 주세요.`;
 const p=o.pack,q=[p.cont&&CONTS[p.cont],p.rib&&ribName(p.rib)+' 리본'].filter(Boolean),last=q.at(-1),ask=[...o.tags.map(t=>TAGS[t].t),...o.mods.map(m=>m.t)];
 return`${FOLK[o.f].hi} ${w} ${FLAV[o.jt].n} 맛으로${ask.length?', '+ask.join(', '):''} 부탁해요.`+(q.length?` 포장은 ${q.slice(0,-1).map(x=>x+', ').join('')}${jo(last,'으로','로')} 해주세요.`:'')+(p.label?` 라벨엔 “${p.label}”라고 써주세요.`:'')}
/* 하루 손님은 한 명씩 온다. 앞 손님이 나가고 GAP초쯤 뒤에 다음 손님이 들어온다 */
const GAP=()=>5+R()*4;
function planDay(){S.ev=S.day===1?'sun':S.nextEv;S.nextEv=pick(has('ev')?['sun','sun','rain','hot','fest','wed']:S.day===1?['rain']:['sun','sun','rain','hot','fest']);const e=evOn(),n=S.day===1?3:e==='rain'?3:e==='fest'?5:4;S.visit=[];for(let i=0;i<n;i++)S.visit.push(makeOrder(i===0&&S.hint?S.hint:e==='wed'&&i===0?{kind:'bulk'}:{}));S.visit[0].wait=S.day===1?1.5:3;S.hint=null}
// 단계가 오르면 남은 손님을 새 단계에 맞춰 다시 정한다. 첫 손님은 새로 열린 것을 부탁한다
function replan(){const n=Math.max(S.visit.length,1);S.visit=[];for(let i=0;i<n;i++)S.visit.push(makeOrder(i===0&&S.hint?S.hint:{}));S.hint=null}
/* ── 별과 단계 ── */
const starsOf=p=>p>=82?3:p>=58?2:1;
function gain(n){if(S.lv>=LVMAX)return 0;S.xp+=n;let up=0;while(S.lv<LVMAX&&S.xp>=NEED[S.lv]){S.xp-=NEED[S.lv];S.lv++;up++;S.hint=LEVELS[S.lv].first||null;if(S.lv===REQ.door){S.stock={...S.stock,sugar:4,syrup:5,acid:3,straw:3,lemon:2,grape:2,dye:30,bag:4,box:1};S.boxes.push({id:S.id++,open:0,gift:1,items:{sugar:4,syrup:4,straw:2,lemon:2,dye:20,box:3}})}
 const add={7:{milk:3},9:{mint:3},11:{ginger:3,jar:4}}[S.lv];if(add)for(const k in add)S.stock[k]=(S.stock[k]||0)+add[k]}return up}

/* ── 채점 ── */
const flatCv=document.createElement('canvas');flatCv.width=flatCv.height=44;const flatC=flatCv.getContext('2d',{willReadFrequently:true});
function raster(d){const c=flatC,h=22,r=21;c.clearRect(0,0,44,44);c.fillStyle=d.coat.c;c.beginPath();c.arc(h,h,r,0,7);c.fill();c.save();c.beginPath();c.arc(h,h,r*.92,0,7);c.clip();c.fillStyle=d.base.c;c.fillRect(0,0,44,44);
 d.ps.forEach(p=>{c.beginPath();p.pts.forEach(([x,y])=>c.lineTo(h+r*x,h-r*y));if(p.t==='line'){c.lineCap=c.lineJoin='round';c.lineWidth=p.w*r;c.strokeStyle=p.c;c.stroke()}else{c.closePath();c.fillStyle=p.c;c.fill()}});c.restore();return c.getImageData(0,0,44,44).data}
function similar(d,t){const A=raster(d).slice(),B=raster(t).slice(),ba=rgb(d.base.c),bb=rgb(t.base.c),far=(D,i,b)=>Math.abs(D[i]-b[0])+Math.abs(D[i+1]-b[1])+Math.abs(D[i+2]-b[2])>90;let best=0;
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){let s=0,w=0;for(let y=4;y<40;y++)for(let x=4;x<40;x++){if((x-22)**2+(y-22)**2>300)continue;const i=(y*44+x)*4,k=((y+dy)*44+x+dx)*4,fg=far(A,k,ba)||far(B,i,bb),q=fg?1:.1;s+=q*clamp((Math.hypot(A[k]-B[i],A[k+1]-B[i+1],A[k+2]-B[i+2])-38)/150);w+=q}best=Math.max(best,1-s/w)}
 const c=1-clamp((cdist(d.coat.c,t.coat.c)-40)/160);return clamp(clamp((best-.3)/.62)*.86+c*.14)}
function hueClass(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/510,s=(mx-mn)/255;if(mx<85&&s<.24)return'black';if(s<.13&&l>.8||mn>208)return'white';if(s<.08)return'gray';let h=mx===r?((g-b)/(mx-mn)*60+360)%360:mx===g?(b-r)/(mx-mn)*60+120:(r-g)/(mx-mn)*60+240;
 if(h<16||h>=338)return l>.66||(h>300&&l>.55)?'pink':'red';if(h<46)return mx<205?'brown':h>38&&l<.62?'yellow':l>.84?'white':'orange';if(h<68)return l>.88?'white':mx<150?'brown':'yellow';if(h<170)return'green';if(h<250)return'blue';if(h<300)return'purple';return'pink'}
function mood(d){const D=raster(d),o={};let n=0;for(let i=0;i<D.length;i+=4)if(D[i+3]>200){n++;const k=hueClass(D[i],D[i+1],D[i+2]);o[k]=(o[k]||0)+1}for(const k in o)o[k]/=n;return o}
function judge(P,o){const p=P.prof,why=[];let fl=P.jt===o.jt?1:.3;if(fl<1)why.push([fl,`${FLAV[o.jt].n} 맛이 아니에요`]);const ts=o.tags.map(k=>{const v=TAGS[k].f(p);if(v<.7)why.push([v,TAGS[k].bad]);return v});
 let taste=(fl*1.2+ts.reduce((a,b)=>a+b,0))/(1.2+ts.length);[['burnt',.8,'탄 맛이 나요'],['grain',.5,'설탕이 서걱거려요. 물엿이 부족한가 봐요'],['soft',.6,'안 굳고 끈적해요. 덜 끓였나 봐요'],['lump',.35,'중간에 딱딱한 덩어리가 씹혀요']].forEach(([k,w,t])=>{taste*=1-p[k]*w;if(p[k]>.3)why.push([1-p[k],t])});
 let pic;if(o.kind==='free'){const m=mood(P.design),hit=o.th.want.map(([c,q,t])=>{const v=clamp((m[c]||0)/q);if(v<.6)why.push([v,`${jo(t,'이','가')} 잘 안 보여요`]);return v});pic=hit.reduce((a,b)=>a+b,0)/hit.length*.72+clamp(P.design.ps.length/o.th.p)*.28;if(P.design.ps.length<o.th.p)why.push([.5,'그림이 조금 심심해요'])}
 else if(o.kind==='stripe'){const a=o.st,f=(x,c)=>x?1-clamp((cdist(x.c,c)-45)/150):0,D=P.design,u=(f(D.coat,a[2])+f(D.stripe,a[3]))/2,v=(f(D.coat,a[3])+f(D.stripe,a[2]))/2;pic=Math.max(u,v);if(pic<.65)why.push([pic,D.stripe?'줄무늬 색이 달라요':'줄무늬가 없어요'])}
 else{pic=similar(P.design,target(o));if(pic<.65)why.push([pic,'그림이 주문이랑 좀 달라요'])}
 let shape=P.form===o.form?P.q:P.q*.35;if(P.form!==o.form)why.push([.1,`${FORMS[o.form]} 모양을 부탁했는데요`]);else if(shape<.55)why.push([shape,'굵기가 들쭉날쭉해요']);
 const q=[];if(o.pack.cont){q.push(P.cont===o.pack.cont?1:.2);if(q.at(-1)<1)why.push([.2,`${CONTS[o.pack.cont]}에 담아달라고 했어요`])}if(o.pack.rib){q.push(P.rib===o.pack.rib?1:P.rib!=='none'?.4:.1);if(q.at(-1)<1)why.push([.3,'리본이 부탁한 거랑 달라요'])}if(o.pack.label){const z=s=>(s||'').replace(/[\s!.~]/g,'');q.push(z(P.lab).includes(z(o.pack.label))?1:P.lab?.4:0);if(q.at(-1)<1)why.push([.3,'라벨 글씨가 달라요'])}
 const extra=.7+(P.rib!=='none'||!has('rib')?.15:0)+(P.lab||!has('label')?.15:0),pack=q.length?q.reduce((a,b)=>a+b,0)/q.length*.85+extra*.15:extra;
 const got=Math.min(1,P.n/o.n);if(got<1)why.push([got*.6,`${o.n}개가 필요한데 ${P.n}개뿐이에요`]);
 const tot=clamp(taste*.3+pic*.36+shape*.14+pack*.2);return{taste,pic,shape,pack,tot,got,why:why.sort((a,b)=>a[0]-b[0])}}
const fairOf=(d,form,q=1,g=0)=>Math.round((420+Math.min(16,d.ps.length)*45+(colorsOf(d).length)*50)*(form==='pop'?2:form==='cane'?1.7:1)*(.6+.4*q)*GRADE[g].x/50)*50;
