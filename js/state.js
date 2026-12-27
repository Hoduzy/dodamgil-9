/* 상태, 저장, 맛과 색 계산, 주문 만들기, 채점 */
const KEY='candy-shop-2',OLD='candy-shop-1';
const fresh=()=>({v:2,day:1,phase:'morning',money:30000,earn:0,id:1,ev:'sun',nextEv:'rain',
 stock:{sugar:5,syrup:6,acid:4,straw:3,lemon:2,grape:0,milk:2,mint:0,ginger:0,dye:40,bag:4,jar:1,box:1},
 boxes:[{id:0,open:0,gift:1,items:{sugar:4,syrup:4,lemon:3,grape:3,dye:30,jar:2}}],deliv:[],
 pots:[null,null],grime:[0,0],slab:null,bench:null,lamp:[],trays:[],packs:[],shelf:[],
 ask:null,orders:[],visit:[],sel:null,menu:[],off:{},up:{},cols:[],gal:[],reg:{},rec:null,best:0,mute:false,sale:20,tut:{on:true},tips:{}});
let S=fresh();
const adopt=d=>{if(d&&d.v===2)S={...fresh(),tut:{on:d.day===1&&!d.gal?.length},...d}};
try{const n=JSON.parse(localStorage.getItem(KEY)||'null');if(n)adopt(n);else{const o=JSON.parse(localStorage.getItem(OLD)||'null');
 if(o&&o.day){S.money+=o.money|0;S.mute=!!o.mute;S.best=o.best|0;S.gal=(o.gal||[]).map(g=>({n:MENU[g.m]?.n||'사탕',g:g.g|0,s:g.s|0,i:g.i}));for(const k of['hook','luck'])if(o.up?.[k])S.up[k]=1;if(o.up?.pot)S.up.stir=1}}}catch(e){}
adopt(window.claude?.hot?.data);window.claude?.hot?.snapshot?.(()=>S);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
setInterval(save,5000);addEventListener('pagehide',save);

/* ── 색 ── */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);t=clamp(t);return hex(a.map((v,i)=>lerp(v,b[i],t)))};
const cdist=(a,b)=>{a=rgb(a);b=rgb(b);return Math.hypot((a[0]-b[0])*.9,(a[1]-b[1])*1.1,(a[2]-b[2])*.75)};
const HEAT=[[20,'#f4ece0'],[105,'#f3f1e2'],[140,'#fbf2d2'],[156,'#fdeebc'],[165,'#f3bf62'],[176,'#b8641f'],[192,'#3f190b']];
function syrupCol(B,T=B.T){let c=HEAT.at(-1)[1];for(let i=1;i<HEAT.length;i++)if(T<=HEAT[i][0]){c=mix(HEAT[i-1][1],HEAT[i][1],(T-HEAT[i-1][0])/(HEAT[i][0]-HEAT[i-1][0]));break}return B.jt?mix(c,FLAV[B.jt].c,.2*clamp(B.j/Math.max(1,B.s)/2)):c}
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
const maxOpen=()=>S.day===1?1:S.day<4?2:3;
const nm=o=>o.kind==='free'?o.th.n:o.kind==='stripe'?`${o.st[0]} ${o.st[1]} ${FORMS[o.form]}`:o.m[0]==='u'?(S.menu.find(x=>'u'+x.id===o.m)?.name||o.nm):MENU[o.m].n;
const target=o=>{if(o.kind==='free')return null;if(o.kind==='stripe')return{base:{c:'#fff8ea'},coat:{c:o.st[2]},stripe:{c:o.st[3]},ps:[]};if(o.m[0]==='u')return o.design;return ideal(o.m,o.mods)};
function makeOrder(kind){
 const d=S.day,ev=EVENTS[S.ev],used=[S.ask,...S.orders,...S.visit].filter(Boolean).map(o=>o.f);let f;do f=R()*FOLK.length|0;while(used.includes(f)&&used.length<FOLK.length);
 kind=kind||(d===1?'menu':pick(['menu','menu','menu','free','stripe']));
 const o={id:S.id++,f,kind,form:'cut',tags:[],mods:[],t:0};
 const fl=Object.keys(FLAV).filter(k=>S.stock[k]>0||d>2);o.jt=pick(ev.fl?[...ev.fl,...fl]:fl.length?fl:['straw']);
 const mine=S.menu.filter(m=>m.on&&R()<clamp(1.7-m.price/m.fair));
 if(kind==='menu'||kind==='bulk'){const ms=Object.keys(MENU).filter(k=>MENU[k].day<=d&&!S.off[k]);
  if(mine.length&&(R()<.5||!ms.length)){const u=pick(mine);Object.assign(o,{m:'u'+u.id,nm:u.name,design:u.design,form:u.form,jt:u.jt||o.jt,unit:u.price})}
  else{o.m=d===1&&!S.reg.first?'heart':kind==='bulk'?pick(['heart','flower']):pick(ms.length?ms:['heart']);o.unit=MENU[o.m].price;const md=MODS.filter(x=>x.m===o.m);if(d>1&&md.length&&R()<.4)o.mods=[pick(md)]}
  o.n=kind==='bulk'?100:o.form==='cut'?6+(R()*5|0)*2:3+(R()*3|0);if(kind==='bulk')o.unit=Math.round(o.unit*.7/50)*50}
 if(kind==='free'){o.th=pick(THEMES);o.unit=1300;o.n=5+(R()*4|0)}
 if(kind==='stripe'){o.st=pick(STRIPES);o.form=pick(['pop','cane']);o.unit=o.form==='pop'?1600:1300;o.n=3+(R()*2|0)}
 if(d===1&&!S.reg.first)o.n=8;S.reg.first=1;
 if(d>1){const like=FOLK[f].like;o.tags=[R()<.6?like:pick(Object.keys(TAGS))];if(d>2&&R()<.35){const x=pick(Object.keys(TAGS));if(x!==o.tags[0]&&TAGS[x].no!==o.tags[0])o.tags.push(x)}}
 if(['milk','ginger'].includes(o.jt))o.tags=[...new Set(o.tags.map(t=>t==='sour'?'sweet':t))];o.pack={};if(kind==='bulk')o.pack={cont:'box',rib:'white',label:'결혼 축하해요'};else if(d===1)o.pack={cont:'bag'};
 else{if(R()<.6)o.pack.cont=pick(['bag','jar','box']);if(R()<.45)o.pack.rib=pick(RIBS.slice(1))[0];if(R()<.25)o.pack.label=pick(['고마워요','생일 축하해','힘내','사랑해'])}
 return o}
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c<11172&&c%28?a:b)};
const ribName=k=>RIBS.find(r=>r[0]===k)?.[1]||'';
const packText=p=>[p.cont&&CONTS[p.cont],p.rib&&ribName(p.rib)+' 리본',p.label&&`라벨 “${p.label}”`].filter(Boolean).join(', ');
const wishes=o=>[FLAV[o.jt].n+' 맛',...o.tags.map(t=>TAGS[t].t),...o.mods.map(m=>m.t)];
function speech(o){const n=nm(o),w=o.kind==='free'?`${o.th.say} ${o.n}개면 돼요.`:o.kind==='bulk'?`결혼식 답례품으로 ${n} 사탕 ${o.n}개가 필요해요!`:o.kind==='stripe'?`${jo(o.st[0],'이랑','랑')} ${o.st[1]} 줄무늬 ${FORMS[o.form]} ${o.n}개 주세요.`:`${n} ${o.form==='cut'?'사탕':FORMS[o.form]} ${o.n}개 주세요.`;
 const p=o.pack,q=[p.cont&&CONTS[p.cont],p.rib&&ribName(p.rib)+' 리본'].filter(Boolean),last=q.at(-1);
 return`${FOLK[o.f].hi} ${w} ${FLAV[o.jt].n} 맛으로, ${[...o.tags.map(t=>TAGS[t].t),...o.mods.map(m=>m.t)].join(', ')} 부탁해요.`.replace('으로,  부탁','으로 부탁')+(q.length?` 포장은 ${q.slice(0,-1).map(x=>x+', ').join('')}${jo(last,'으로','로')} 해주세요.`:'')+(p.label?` 라벨엔 “${p.label}”라고 써주세요.`:'')}
function planDay(){const e=S.day===1?'sun':S.nextEv;S.ev=e;const d=S.day,seq=[,'rain','fest','sun','wed','hot'];S.nextEv=seq[d]||pick(['sun','sun','rain','hot','fest','wed']);
 S.visit=[];const n=d===1?2:e==='rain'?3:e==='fest'?5:d<4?3:4;for(let i=0;i<n;i++){const o=makeOrder(e==='wed'&&i===0?'bulk':d===2&&i===0?'stripe':d===3&&i===0?'free':undefined);o.wait=i?6+R()*14:1.5;S.visit.push(o)}}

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
 const extra=.7+(P.rib!=='none'?.15:0)+(P.lab?.15:0),pack=q.length?q.reduce((a,b)=>a+b,0)/q.length*.85+extra*.15:extra;
 const got=Math.min(1,P.n/o.n);if(got<1)why.push([got*.6,`${o.n}개가 필요한데 ${P.n}개뿐이에요`]);
 const tot=clamp(taste*.3+pic*.36+shape*.14+pack*.2);return{taste,pic,shape,pack,tot,got,why:why.sort((a,b)=>a[0]-b[0])}}
const fairOf=(d,form,q=1,g=0)=>Math.round((420+Math.min(16,d.ps.length)*45+(colorsOf(d).length)*50)*(form==='pop'?2:form==='cane'?1.7:1)*(.6+.4*q)*GRADE[g].x/50)*50;
