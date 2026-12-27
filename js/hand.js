/* 손: 가게 안의 물건을 집고, 옮기고, 자리 사이를 걷는다. 화면 아래 메뉴 대신 모든 일을 여기서 한다 */
/* ── 걷기 ── 작업대를 따라 한 줄로 이어지고, 어떤 자리는 뒤로 돌면 선반이 있다 */
const PLACE={door:'문 앞',pots:'냄비',slab:'식힘판',color:'반죽',pull:'고리',build:'그림판',roll:'도마',pack:'포장대',counter:'카운터',rack:'재료 선반',shelf:'진열장'},WALK=['door','pots','slab','color','pull','build','roll','pack','counter'];
const way=()=>WALK.filter(k=>k==='door'?has('door'):k!=='pull'||has('pull')),BACK={pots:'rack',slab:'rack',pack:'shelf',counter:'shelf'};let front='counter';
const backOf=k=>{const b=BACK[k];return b==='shelf'&&!has('shelf')?null:b};
const benchAt=()=>{const m=S.bench?.mode;return!m?null:m==='color'||m==='pull'||m==='build'?m:'roll'};
function walk1(d){if(cur==='rack'||cur==='shelf')return turn();const w=way(),i=w.indexOf(cur),k=w[i+d];if(k)go(k)}
function turn(){if(cur==='rack'||cur==='shelf')return go(cur==='rack'?'pots':front==='pack'?'pack':'counter');const b=backOf(cur);if(b){front=cur;go(b)}}
// 다음에 할 일이 있는 자리
const wants=()=>{const p=S.pots[pa],h_=k=>HAND.some(a=>a.k===k);return S.orders.length&&!S.pots.some(b=>b&&(b.fl||b.auto||b.T>90))&&((!p?.s&&!h_('sugar'))||(!p?.c&&!h_('syrup')))};
// 이 주문에 꼭 필요한데 떨어진 재료
const short=()=>{const o=sel(),p=S.pots[pa],h_=k=>HAND.some(a=>a.k===k);if(!o||!has('door')||S.deliv.length||p?.auto)return null;const L=S.trays.some(t=>t.fresh)?[o.pack.cont]:[!p?.j&&o.jt,!p?.s&&!h_('sugar')&&'sugar',!p?.c&&!h_('syrup')&&'syrup'];return L.find(k=>k&&stockOf(k)<1)||null};
function suggest(){if(S.phase==='close')return S.grime.some(g=>g>.08)?'pots':'counter';if(S.phase!=='open')return'counter';if(S.pots.some(b=>b&&(b.ready||b.foam>.65||b.T>164)))return'pots';if(S.packs.length&&S.orders.length||S.ask)return'counter';if(S.slab)return'slab';if(S.pots.some(b=>b&&b.T>143&&b.fl))return'pots';if(S.bench)return benchAt();if(S.lamp.length)return'slab';if(short())return'door';if(S.trays.some(t=>t.fresh))return'pack';if(S.boxes.length&&has('door'))return'door';if(S.orders.length)return wants()&&(cur==='pots'||cur==='rack')?'rack':'pots';if(!S.visit.length)return'counter';return null}

/* ── 물건 ── prop(자리, 물건, {tap, drag, drop, over, on, y}) 누르면 tap, 끌면 따라오고 놓으면 drop. drop이 참이면 쓴 것 */
const PROP={};function prop(st,o,p){p.o=o;p.st=st;o.userData.prop=p;(PROP[st]=PROP[st]||[]).push(p);return o}
const unprop=o=>{const p=o.userData.prop;if(p)PROP[p.st]=PROP[p.st].filter(q=>q!==p)};
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
let HG=null;function pickProp(e){const L=[...(PROP['*']||[]),...(PROP[cur]||[])].filter(p=>shown(p.o)&&(!p.on||p.on()));if(!L.length)return null;const H_=hit(e,L.map(p=>p.o));if(H_){let o=H_.object;while(o&&!o.userData.prop)o=o.parent;if(o)return o.userData.prop}
 let b=null,bd=30;const bb=new T3.Box3(),c=V(0,0,0);for(const p of L){if(p.exact)continue;bb.setFromObject(p.o).getCenter(c);const s=scr(c),d=Math.hypot(s[0]-e.clientX,s[1]-e.clientY);if(s[2]<1&&d<bd){bd=d;b=p}}return b}
function hold(p,e){HG={p,x:e.clientX,y:e.clientY,mv:0,o:p.o,home:p.o.position.clone(),par:p.o.parent,q:p.o.quaternion.clone(),sc:p.o.scale.clone()};p.take?.(HG);snd(360,.05,'sine',.05)}
function carry(e){const g=HG,p=g.p;g.mv=Math.max(g.mv,Math.hypot(e.clientX-g.x,e.clientY-g.y));if(!p.drag||g.mv<9)return;const st=p.at||cur;if(!g.go){g.go=1;if(g.o.parent!==G[st])G[st].attach(g.o);g.from=g.o.position.clone();g.off=g.from.clone().sub(on({clientX:g.x,clientY:g.y},st,'y',p.y??1.4));p.start?.(g)}
 const q=on(e,st,'y',p.y??1.4),k=Math.max(0,1-g.mv/110);g.pos=q;g.o.position.lerp(V(q.x+g.off.x*k,(p.y??1.4)+g.off.y*k,q.z+g.off.z*k),.55);p.over?.(q,g)}
async function letGo(e){const g=HG;HG=null;const p=g.p;if(!g.go){p.tap?.();return}const ok=await p.drop?.(g.pos,g);if(!ok&&g.o.parent){g.par.attach(g.o);const a=g.o.position.clone(),b=g.o.quaternion.clone(),s=g.o.scale.clone();tween(220,t=>{g.o.position.lerpVectors(a,g.home,t);g.o.quaternion.slerpQuaternions(b,g.q,t);g.o.scale.lerpVectors(s,g.sc,t)})}}
// 두 자리 사이로 물건을 날려 보낸다(누르기만 했을 때)
const fly=(o,st,to,ms=360,up=1)=>{G[st].attach(o);const a=o.position.clone();return tween(ms,t=>{o.position.lerpVectors(a,to,t);o.position.y+=Math.sin(t*PI)*up})};

/* ── 손에 든 쟁반 ── 뒤 선반에서 고른 재료를 담아 온다. 냄비에 넣는 순간 재고가 준다 */
const HAND=[],handG=group(sc),handI=group(handG,0,.03,0);{mesh(rbox(1.75,.05,.74,.03),wood,0,0,0,handG);[-1,1].forEach(s=>{const k=mesh(rbox(.05,.09,.74,.02),wood,s*.86,.04,0,handG);k.castShadow=false})}handG.visible=false;
const HMAX=8;function handItem(k){const g=new T3.Group(),c=k==='syrup'?'#e2a23a':'#ffffff';if(k==='syrup'){const s=mesh(lathe([[0,0],[.13,0],[.15,.02],[.16,.24],[.17,.26]],28),glass,0,0,0,g);s.castShadow=false;s.renderOrder=2;mesh(cyl(.142,.13,.17,24),gloss(c,{roughness:.1}),0,.1,0,g)}else{mesh(lathe([[0,0],[.1,0],[.16,.06],[.18,.13],[.17,.13],[.15,.07],[0,.03]],28),steel,0,0,0,g);const s=mesh(ball(.155,20),std(k==='acid'?'#eef6f2':'#fff',{roughness:.8,map:own('grain',1.5)}),0,.1,0,g);s.scale.y=.55}return g}
function syncHand(){[...handI.children].forEach(o=>{unprop(o);handI.remove(o)});HAND.forEach((it,i)=>{const o=handItem(it.k),n=HAND.length,r=n>4?i>>2:0,c=n>4?i%4:i,m=n>4?(r?n-4:4):n;o.position.set((c-(m-1)/2)*.41,0,n>4?(r?-.17:.17):0);handI.add(o);prop('*',o,{hand:it.k,drag:1,at:'pots',y:1.55,on:()=>cur==='pots'||cur==='rack',tap:()=>{if(cur==='rack'){HAND.splice(HAND.indexOf(it),1);snd(300,.08,'sine',.08);syncHand();ui()}else useHand(it,o)},over:q=>tilt(o,overPot(q)),drop:q=>cur==='pots'&&overPot(q)>=0?useHand(it,o,overPot(q)):false})})}
const tilt=(o,i)=>{o.rotation.z=lerp(o.rotation.z,i>=0?.9:0,.3)};
async function useHand(it,o,to=pa){const i=HAND.indexOf(it),no=i<0?'':canAdd(to,it.k);if(i<0)return true;if(no){toast(no);return false}HAND.splice(i,1);unprop(o);await pourIn(o,to,it.k);syncHand();ui();return true}
const handOff=()=>{if(!HAND.length)return;HAND.length=0;syncHand()};
// 쟁반은 늘 화면 아래쪽에 보인다
function tickHand(){const v=HAND.length>0&&(cur==='pots'||cur==='rack')&&!paper;if(handG.visible!==v)handG.visible=v;if(!v)return;const f=Math.tan(cam.fov*PI/360),d=2.1,s=Math.min(1,2*f*d*Math.min(W/H,.62)/1.95),y=-f*d*(1-2*(26+(0))/H)+.27*s;handG.quaternion.copy(cam.quaternion);handG.position.copy(cam.position).add(V(0,y+Math.sin(performance.now()/900)*.006,-d).applyQuaternion(cam.quaternion));handG.rotateX(.62);handG.scale.setScalar(s)}

/* ── 화면 위 길잡이 ── 양옆 화살표, 뒤돌기, 물건 옆에 붙는 말풍선. 다 되면 물건 옆에 ‘다음’ 단추가 뜬다 */
const arrow='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$('next').innerHTML=arrow+'<span></span>';$('prev').innerHTML=arrow+'<span></span>';$('turn').innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 9h9a5 5 0 0 1 0 10H9M8 5 4 9l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';$('cue').innerHTML='<span></span>'+arrow;
// 할 일이 있는 쪽 화살표는 그 자리까지 한 번에 걸어간다. 쓸어 넘기면 한 칸씩
let AIM=[null,null];$('next').onclick=()=>{audio();AIM[1]?go(AIM[1]):walk1(1)};$('prev').onclick=()=>{audio();AIM[0]?go(AIM[0]):walk1(-1)};$('turn').onclick=()=>{audio();turn()};
let CUE=null,INFO=[];$('cue').onclick=()=>{audio();if(!busy&&CUE)CUE.f()};
const setT=(e,t)=>{if(e.textContent!==t)e.textContent=t};
function hud(){const on_=started&&!paper&&!busy&&!serving,w=way(),i=w.indexOf(cur),bk=cur==='rack'||cur==='shelf',nx=tutOn()&&gs?.to||suggest(),ni=w.indexOf(nx==='rack'?'pots':nx==='shelf'?'counter':nx),pv=$('prev'),ne=$('next'),tu=$('turn');
 pv.hidden=!on_||bk||i<=0;ne.hidden=!on_||bk||i<0||i>=w.length-1;AIM=[ni>=0&&ni<i?w[ni]:null,ni>i&&i>=0?w[ni]:null];if(!pv.hidden)setT(pv.lastChild,PLACE[AIM[0]||w[i-1]]);if(!ne.hidden)setT(ne.lastChild,PLACE[AIM[1]||w[i+1]]);
 pv.classList.toggle('hot',ni>=0&&ni<i);ne.classList.toggle('hot',ni>i&&i>=0);const b=bk?(cur==='rack'?'pots':'counter'):backOf(cur);tu.hidden=!on_||!b;if(b){setT(tu.lastChild,bk?'앞으로 돌기':PLACE[b]);tu.classList.toggle('hot',bk?nx&&nx!==cur&&!(cur==='rack'&&wants()):nx===b)}
 CUE=on_?STN[cur]?.cue?.()||null:null;INFO=on_||busy?STN[cur]?.info?.()||[]:[];const c=$('chips');while(c.children.length<INFO.length)c.append(h('div'));while(c.children.length>INFO.length)c.lastChild.remove();INFO.forEach((a,k)=>{const e=c.children[k];setT(e,a.t);e.className=a.cls||''});if(CUE)setT($('cue').firstChild,CUE.t);{document.body.dataset.at=cur;const r=(pv.hidden?ne:pv).getBoundingClientRect();EDGE=[r.top,r.bottom];if(!tu.hidden&&!(W>=700&&W>H*1.2))tu.style.top=(document.body.classList.contains('tut')?$('coach'):$('top')).getBoundingClientRect().bottom+8+'px';else tu.style.top=''}place()}
// 화살표를 가리지 않게 자리를 잡는다
const pin=(e,v,ax=.5,ay=.5)=>{const p=scr(v),w=e.offsetWidth,h_=e.offsetHeight,y=clamp(p[1]-h_*ay,8,H-h_-14),m=y+h_>EDGE[0]&&y<EDGE[1]?50:8;e.style.transform=`translate(${Math.round(clamp(p[0]-w*ax,m,Math.max(m,W-w-m)))}px,${Math.round(y)}px)`};let EDGE=[0,0];
function place(){const c=$('cue'),v=!!CUE&&!moving&&!HG;if(c.hidden===v)c.hidden=!v;if(v)pin(c,at(CUE.s||cur,...CUE.p),CUE.ax||0,.5);const m=!moving;$('chips').style.visibility=m?'':'hidden';if(m)INFO.forEach((a,k)=>{const e=$('chips').children[k];if(e)pin(e,at(a.s||cur,...a.p),.5,a.ay??1)});talkPlace()}
/* ── 말풍선 ── 손님 앞에 뜨고, 대답을 골라 누른다 */
let TALK=null;function talk(t,...ans){const s=$('say');TALK=t?{t}:null;s.hidden=!t;if(!t)return;const A=ans.filter(Boolean);s.replaceChildren(h('p',{},t),...(A.length?[h('div',{},...A.map(a=>btn(a[0],a[1],{cls:a[2]})))]:[]));talkPlace()}
function talkPlace(){const s=$('say');if(s.hidden)return;const v=cur==='counter'&&!paper&&started;s.style.visibility=v?'':'hidden';if(!v)return;const u=who.userData,f=FOLK[u.f??0],p=scr(at('counter',0,f.h-1.55,WZ)),w=s.offsetWidth,h_=s.offsetHeight;s.style.transform=`translate(${Math.round(clamp(p[0]-w/2,12,Math.max(12,W-w-12)))}px,${Math.round(clamp(p[1],120,H-h_-24))}px)`}
/* ── 물건 옆 작은 단추 묶음 ── */
let PAL=null;function pal(p,...b){const e=$('pal');PAL=p&&b.some(Boolean)?p:null;e.hidden=!PAL;if(!PAL)return;e.replaceChildren(...b.filter(Boolean));palPlace()}
function palPlace(){if(PAL)pin($('pal'),at(PAL.s||cur,...PAL.p),PAL.ax??.5,PAL.ay??1)}
/* 온도 표시기: 검은 화면에 숫자와 한마디 */
function digi(p,x,y,z,rx=-.5,s=1){const g=group(p,x,y,z);g.rotation.x=rx;g.scale.setScalar(s);mesh(rbox(.86,.5,.1,.05),dark,0,.25,0,g);const cv=newCv(208,116),t=cvTex(cv);noSh(mesh(new T3.PlaneGeometry(.74,.41),new T3.MeshBasicMaterial({map:t,toneMapped:false}),0,.25,.056,g));let k='';g.set=(T,w,c)=>{const n=T+w+c;if(n===k)return;k=n;const x=cv.getContext('2d');x.fillStyle='#0a0b0b';x.fillRect(0,0,208,116);x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font='500 62px "IBM Plex Sans KR",sans-serif';x.fillText(T,104,w?44:60);if(w){x.font='500 30px "IBM Plex Sans KR",sans-serif';x.fillText(w,104,92)}t.needsUpdate=true};return g}
// 쓰레기통: 만들던 것을 버린다
function binAt(st,x,z,f,on_){const g=group(G[st],x,0,z);mesh(lathe([[0,0],[.26,0],[.28,.03],[.33,.62],[.35,.64],[.33,.655],[.31,.64],[.26,.05],[0,.05]],36),steelB,0,0,0,g);blob(g,0,0,.95);prop(st,g,{tap:f,on:on_});g.userData.on=on_;BINS.push(g);return g}const BINS=[];
