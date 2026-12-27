/* 튜토리얼: 지금 상태를 보고 다음에 할 일을 정한다. 중간에 새로 고치거나 순서를 바꿔도 이어진다 */
const GUIDE={n:'달래',hair:'#b5532f',st:'cap',top:'#fffaf2',skin:'#ffe2cf',eye:'#7a4a1f'};
const tutOn=()=>!!S.tut?.on&&S.phase!=='close';
const pbtn=t=>[...$('panel').querySelectorAll('button')].find(b=>b.textContent.trim()===t&&!b.disabled),chip=i=>$('panel').querySelectorAll('.dot')[i],navb=k=>$('nav').children[NAV.findIndex(a=>a[0]===k)];
const walk=(k,t)=>({id:'go-'+k,t,el:()=>navb(k)});
const pressB=(id,t,name,o={})=>({id,t,el:()=>pbtn(name),...o}),drag=(id,t,s,path,o={})=>({id,t,s,path,...o}),tap=(id,t,s,p,o={})=>({id,t,s,path:[p],...o});
const tipDown=p=>{const n=p.pts.length,x=p.pts.reduce((a,q)=>a+q[0],0)/n,y=p.pts.reduce((a,q)=>a+q[1],0)/n;let b=0,v=0;p.pts.forEach(q=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d>b){b=d;v=(q[1]-y)/d}});return v<-.7};
// 상자를 받아 정리하는 단계. 재료가 떨어졌을 때도 쓴다
function boxStep(t){const x=S.boxes[0];if(cur!=='door')return walk('door',t);if(x)return!x.open?drag('tape','테이프를 손가락으로 쭉 그어서 뜯어.','door',[[-1,FL+2.1,-1],[1,FL+2.1,-1]]):{id:'stow',t:'꺼낸 재료를 눌러서 선반에 정리해. 이름표를 보면 뭔지 알 수 있어.',pt:()=>{const g=goodsG.children[0];if(!g)return null;const v=g.getWorldPosition(V(0,0,0));v.y+=.2;return[v]}};
 return S.deliv.length?{id:'coming',t:'주문한 상자가 오는 중이야. 금방 와!'}:pressB('buy','떨어진 재료를 주문하자.','재료 주문하기')}
const lack=k=>(S.stock[k]||0)<1,nameOf=k=>ITEMS.find(i=>i.k===k).n;
function tutStep(){
 const o=sel();
 if(S.phase==='morning'){
  if(S.boxes[0])return boxStep('안녕, 난 달래야. 첫 사탕을 같이 만들어 보자! 먼저 ‘문 앞’에 온 상자부터 받으러 가자.');
  return pbtn('가게 열기')?pressB('open','정리 끝! 이제 가게 문을 열자.','가게 열기'):walk('counter','정리 끝! 이제 카운터로 가자.')}
 if(serving||busy)return{id:'hush'};
 if(!S.orders.length){if(cur!=='counter')return walk('counter',S.ask?'손님이 왔어! 카운터로 가자.':'카운터에서 손님을 기다리자.');return S.ask?pressB('take','뭘 원하는지 읽어보고 ‘주문 받기’를 눌러.','주문 받기'):{id:'wait',t:'곧 첫 손님이 올 거야. 조금만 기다려.'}}
 if(S.packs.length)return cur!=='counter'?walk('counter','포장한 사탕을 카운터로 가져가자.'):pressB('give','기다리는 손님한테 사탕을 건네자!','건네기');
 if(S.trays.some(t=>t.fresh)){if(cur!=='pack')return walk('pack','다 만든 사탕은 포장대로 가.');const p=S.pk;if(!p||pouring)return{id:'pouring',t:'사탕이 담기는 중이야.'};
  if(lack(p.cont))return boxStep(`${CONTS[p.cont]} 재고가 없네. ‘문 앞’에서 채우자.`);if(!p.in)return pressB('fill',`손님은 ${o.n}개를 원해. 담을 곳을 고르고 ‘쏟아 담기’를 눌러.`,'쏟아 담기');if(p.rib==='none')return{id:'rib',t:'리본 색을 하나 골라 묶어. 말이 없으면 마음대로 골라도 돼.',el:()=>[...$('panel').querySelectorAll('[data-k=rb] .dot')][1]};return pressB('wrap','예쁘다! ‘포장 끝’을 눌러.','포장 끝')}
 const b=S.bench;if(b){if(cur!=='bench')return walk('bench','반죽이 작업대에 있어. 이어서 만들자.');return benchStep(b,o)}
 if(S.slab){if(cur!=='slab')return walk('slab','부어둔 시럽이 식고 있어. 대리석으로 가자.');const s=S.slab;if(s.T>92){const i=s.sec.reduce((m,q,k)=>q.h<s.sec[m].h?k:m,0),a=i*PI/6,c=Math.cos(a),n=Math.sin(a);return drag('fold',`시럽은 가장자리부터 식어. 바깥에서 가운데로 쓱 밀어 접어. 92도까지! (지금 ${Math.round(s.T)}도)`,'slab',[[1.75*c,.1,SZ+1.75*n],[.3*c,.1,SZ+.3*n]])}return pressB('lift','딱 만지기 좋은 온도야. 반죽을 들어서 작업대로!','반죽 들기')}
 if(S.lamp.length)return cur!=='bench'?walk('bench','램프에 둔 반죽을 꺼내러 가자.'):{id:'unlamp',t:'데워둔 반죽을 꺼내.',el:()=>$('panel').querySelector('[data-k=lp] button')};
 const q0=S.pots[pa]||S.pots[1-pa],need=!q0||q0.s<1?'sugar':q0.c<1?'syrup':q0.j<1?o.jt:lack('dye')&&!q0.fl?'dye':null;if(need&&lack(need))return boxStep(`이런, ${nameOf(need)} 재고가 없네. ‘문 앞’에서 채우자.`);
 if(cur!=='pots')return walk('pots','주문 받았다! 냄비로 가서 시럽부터 끓이자.');
 const q=S.pots[pa]||S.pots[1-pa],pi=S.pots[pa]?pa:q?1-pa:pa;if(!q||q.s<1)return tap('sugar','하얀 설탕 통을 눌러. 한 번 누르면 한 스푼이야.','pots',[-1.75,.6,1.36]);
 if(q.c<1)return tap('syrup','이번엔 물엿 한 국자. 안 넣으면 설탕이 서걱거려.','pots',[0,.6,1.36]);
 if(q.j<1)return tap('juice',`${FLAV[o.jt].n} 맛 주문이니까 ${FLAV[o.jt].n} 병을 눌러.`,'pots',[-2.25+Object.keys(FLAV).indexOf(o.jt)*.9,.4,2.6]);
 if(!q.fl&&q.maxT<148)return pressB('fire','불을 켜자. 빨리 끓게 센불로!','센불');
 if(q.maxT<148){const X=PX[pi];return{id:'heat',t:`넘치지 않게 냄비를 빙글빙글 저어. ‘바삭’ 칸에 들어가면 알려줄게. (${Math.round(q.T)}도)`,s:'pots',path:[...Array(13)].map((_,i)=>[X+Math.cos(i*PI/6)*.5,.6,PZ+Math.sin(i*PI/6)*.5])}}
 return pressB('pour','지금이야! 바삭한 사탕이 되는 온도야. 대리석에 부어.','대리석에 붓기')}
function benchStep(b,o){
 const m=b.mode,heart=o.m==='heart'&&b.lumps.length>1,L=b.lumps,t=target(o);
 if(m==='color'){const only=['lu','dy'];if(heart){const n=dropsOf(L[0].d);if(n<3&&!L[0].fix)return b.si!==0?{id:'lump0',t:'첫 번째 반죽을 골라.',el:()=>chip(0),only}:pressB('dye',`하트는 빨강이지? 첫 번째 반죽에 빨강을 3방울 떨어뜨려. (${n}/3)`,'빨강',{only});
   if(L[0].k<.95)return drag('knead','색이 고루 섞이게 반죽을 문질러.','bench',[[LP[0][0]-.35,.3,LP[0][1]],[LP[0][0]+.35,.3,LP[0][1]],[LP[0][0]-.3,.3,LP[0][1]+.25],[LP[0][0]+.35,.3,LP[0][1]+.1]],{only});
   return L[1].w<3?pressB('toPull','색 완성! 다음은 하얀 반죽을 만들 차례야. ‘늘리기’로 가자.','늘리기',{only}):pressB('toBuild','이제 ‘빚기’로 가서 그림을 만들자.','빚기',{only})}
  return{id:'mixAny',t:'‘필요한 색’에 맞춰 반죽마다 색소를 떨어뜨리고 문질러. 다 됐으면 ‘빚기’로 가.',el:()=>L.some(l=>dropsOf(l.d))?pbtn('빚기'):null}}
 if(m==='pull'){if(!heart||L[1].w>=3)return pressB('toBuild2','좋아, 뽀얘졌다! ‘빚기’로 가서 그림을 만들자.','빚기');if(b.si!==1)return{id:'lump1',t:'바탕으로 쓸 두 번째 반죽을 골라.',el:()=>chip(1)};return drag('pull',`반죽을 잡고 아래로 쭉 당겼다 놔. 늘릴수록 하얘져. (${L[1].w}/3)`,'bench',[[0,1.9,-1.8],[0,0,-1.8]])}
 if(m==='build'){if(!heart){const n=t?.ps.length||3;return b.ps.length<n?{id:'freeB',t:o.kind==='stripe'?'이 주문은 그림이 필요 없어. ‘겉’과 ‘줄무늬’를 눌러 색만 고르고 굴리러 가자.':'비치는 견본을 따라 조각을 놓아. 도형을 고르고 눌러서 끌면 돼.',el:()=>o.kind==='stripe'?pbtn('줄무늬'):null}:pressB('goRoll','좋아! 이제 ‘굴리기’로 가자.','굴리기 →')}
  if(b.base!==1)return role!=='base'?pressB('base','속 바탕부터 하얗게 바꾸자. ‘바탕’을 눌러.','바탕',{only:['ro','ch']}):{id:'baseC',t:'하얀 반죽을 골라.',el:()=>chip(1),only:['ro','ch']};
  const k=b.ps.length;if(k<3){if(role!=='ps')return pressB('rolePs','이제 그림이야. ‘조각’을 눌러.','조각',{only:['ro','ch']});if(ci!==0)return{id:'red',t:'빨간 반죽을 골라.',el:()=>chip(0),only:['ro','ch']};
   if(k<2)return tool!=='dot'?pressB('dot','도형은 ‘동그라미’를 골라.','동그라미',{only:['tl']}):drag('dot'+k,k?'오른쪽도 똑같이!':'비치는 견본 보이지? 동그란 곳 가운데를 누르고 바깥으로 끌면 크기가 정해져.','bench',[[k?.29:-.29,.44,-.24],[k?.62:-.62,.44,-.24]],{only:['tl']});
   return tool!=='tri'?pressB('tri','아래쪽은 ‘세모’로 채우자.','세모',{only:['tl']}):drag('tri1','견본 아래쪽 가운데를 누르고 끌어서 세모를 놓아.','bench',[[0,.44,.08],[.3,.44,.5]],{only:['tl']})}
  if(k===3&&!tipDown(b.ps[2])){if(si!==2)return tool!=='hand'?pressB('hand','놓은 조각은 ‘옮기기’로 고칠 수 있어.','옮기기',{only:['tl']}):{id:'pickT',t:'세모를 눌러서 골라.',s:'bench',path:[[ctr(b.ps[2]).x,.44,-ctr(b.ps[2]).y]],only:['tl']};
   const c=ctr(b.ps[2]),kx=knob.position.x-c.x,ky=-knob.position.z-c.y,r=Math.hypot(kx,ky),a0=Math.atan2(ky,kx);return{id:'turn',t:'보라색 손잡이를 잡고 빙 돌려서 뾰족한 쪽을 아래로 보내.',s:'bench',path:act?null:[...Array(9)].map((_,i)=>{const a=a0-i*PI/8;return[c.x+Math.cos(a)*r,.62,-(c.y+Math.sin(a)*r)]}),only:[]}}
  return pressB('goRoll','하트 완성! 삐뚤면 ‘옮기기’로 끌어 맞춰도 돼. 다 됐으면 ‘굴리기’!','굴리기 →',{only:['tl','ed']})}
 if(m==='roll'){const mx=b.roll.reduce((q,r,i)=>r>b.roll[q]?i:q,0);if(b.roll.some(r=>r>=.415)&&b.roll.filter(r=>r<.415).length<NS*.9){let x=-totalL(b)/2;for(let i=0;i<mx;i++)x+=segL(b.roll[i]);x=clamp(x,-2,2);return drag('roll','위아래로 문질러서 가늘게 밀어. 손가락이 있는 두꺼운 쪽부터!','bench',[[x,.3,-.6],[x,.3,.6],[x,.3,-.6]])}return pressB('toForm','고르게 잘 밀었어! ‘모양내기’를 눌러.','모양내기')}
 if(m==='form')return pressB('form',`손님은 ${FORMS[o.form]} 모양을 원해.`,FORMS[o.form]);
 if(m==='cut')return!b.n?tap('cut1','두근두근… 막대 오른쪽 끝을 톡 쳐서 썰어 봐!','bench',[1.42,.55,0]):b.n<o.n?tap('cutN',`계속 톡톡! 끝에 가까울수록 얇게 썰려. (${b.n}/${o.n})`,'bench',[1.42,.55,0]):pressB('cutEnd','개수는 다 채웠어. 더 썰어서 남겨도 되고, ‘그만 썰기’를 눌러도 돼.','그만 썰기');
 if(m==='pop')return popT<1.4?{id:'coil',t:'가운데를 중심으로 빙글빙글 돌려서 말아.',s:'bench',path:[...Array(13)].map((_,i)=>[Math.cos(i*PI/6)*.9,.2,Math.sin(i*PI/6)*.9])}:pressB('stick','다 말았으면 막대를 꽂아.','막대 꽂기');
 return pressB('bend','끝을 잡고 끌어서 구부린 다음 ‘이 모양으로 굳히기’를 눌러.','이 모양으로 굳히기')}

/* ── 처음 겪는 일에만 한 번 뜨는 도움말 ── */
const TIPS={tags:'이제 손님마다 원하는 맛이 달라. 물엿은 쫀득함, 산미료는 새콤함을 맡아. 자세한 건 메뉴의 ‘배합 노트’에 있어.',stripe:'줄무늬 주문이야! 빚기에서 ‘겉’과 ‘줄무늬’ 색만 고르면 돼. 그림은 없어도 괜찮아.',free:'정답이 없는 주문이야. 손님이 말한 색만 꼭 넣고, 나머지는 마음대로 빚어 봐.',bulk:'100개짜리 큰 주문이야! 설탕을 4스푼 넣으면 막대가 6줄 나와. 얇게 썰면 100개가 넘어.',two:'주문이 두 개네. 냄비도 두 개니까 하나가 끓는 동안 다른 걸 해도 돼. 왼쪽 위 주문표를 누르면 바꿔 볼 수 있어.',left:'남은 사탕은 ‘진열장에 놓기’를 누르면 알아서 팔려. 마음에 들면 ‘내 메뉴로 올리기’도 해 봐.',gamble:'여기서부터는 운이야. 더 늘리면 등급이 올라 값이 몇 배로 뛰지만, 깨지면 처음부터 다시 늘려야 해.'};
const tipQ=[];const tip=k=>{if(tutOn()||S.tips[k]||tipQ.includes(k))return;tipQ.push(k)};
function watchTips(){if(S.phase!=='open'||tutOn())return;const o=S.orders;if(o.some(x=>x.kind==='stripe'))tip('stripe');if(o.some(x=>x.kind==='free'))tip('free');if(o.some(x=>x.kind==='bulk'))tip('bulk');if(o.some(x=>x.tags.length))tip('tags');if(o.length>1)tip('two');if(cur==='pack'&&!S.orders.length&&S.trays.length)tip('left');if(cur==='bench'&&S.bench?.mode==='pull'&&S.bench.lumps[S.bench.si]?.w>=FULL_PULL)tip('gamble')}

/* ── 말풍선과 손가락 ── */
let gs=null,gid='',gtm=0,gph=0,gFace='';
function mood_(m){if(gFace===m)return;gFace=m;const a=newCv(640,760);drawFolk(a,GUIDE,m);const c=$('gface').getContext('2d');c.clearRect(0,0,120,120);c.drawImage(a,110,50,420,460,0,0,120,131)}
function bubble(t,b,f,m='calm'){const c=$('coach');mood_(m);if($('gtext').textContent!==t)$('gtext').textContent=t;const x=$('gbtn');if(x.textContent!==b)x.textContent=b;x.onclick=()=>{audio();f()};if(c.hidden){c.hidden=false;document.body.classList.add('tut');size()}}
function hush(){if(!$('coach').hidden){$('coach').hidden=true;document.body.classList.remove('tut');size()}}
const applyOnly=()=>{const o=tutOn()&&!paper?gs?.only:null;$('panel').querySelectorAll('[data-k]').forEach(e=>{const v=!!o&&!o.includes(e.dataset.k);if(e.hidden!==v)e.hidden=v})};
function endTut(done){S.tut={on:false,fin:1};gs=null;gid='';applyOnly();save();ui();if(done){chime(3);bubble('첫 사탕 성공! 이제 혼자서도 할 수 있어. 막히면 오른쪽 위 ‘메뉴’에서 배합 노트를 보거나 날 다시 불러.','알겠어',()=>{S.tut.bye=1;hush()},'happy');S.tut.bye=0}else{S.tut.bye=1;hush();toast('메뉴에서 튜토리얼을 다시 볼 수 있어요')}}
function startTut(){S.tut={on:true};if(S.phase==='open'&&!S.ask&&!S.orders.length){const o=makeOrder('menu');Object.assign(o,{m:'heart',unit:MENU.heart.price,form:'cut',mods:[],tags:[],n:8,pack:{cont:'bag'},wait:1});delete o.design;S.visit.unshift(o)}ui()}
function coachTick(dt){
 const hand=$('hand'),ringE=$('gring');gtm-=dt;gph+=dt;
 if(gtm<=0){gtm=.12;
  if(!started||paper){gs=null;hand.hidden=ringE.hidden=true;if(!started)hush();return}
  if(tutOn()){const n=tutStep();if(n.id==='hush'){gs=n;hush()}else{if(n.id!==gid){gid=n.id;gph=0;snd(620,.09,'triangle',.06,820);const e=n.el?.();e?.scrollIntoView?.({inline:'center',block:'nearest'});gs=n;applyOnly()}gs=n;bubble(n.t,'건너뛰기',()=>endTut(false))}}
  else{gs=null;if(gid){gid='';applyOnly()}if(S.tut.bye===0&&S.tut.fin){/* 마무리 인사가 떠 있다 */}else{watchTips();if(tipQ.length&&!busy&&!serving)bubble(TIPS[tipQ[0]],'알겠어',()=>{S.tips[tipQ.shift()]=1;save();if(!tipQ.length)hush()});else hush()}}}
 let P=null,r=null;if(gs&&!paper&&!moving){if(gs.el){const e=gs.el();if(e){const q=e.getBoundingClientRect();if(q.width)r=q}}else if(gs.pt){const v=gs.pt();if(v)P=v.map(scr)}else if(gs.path&&pid===null)P=gs.path.map(a=>scr(at(gs.s,...a)))}
 ringE.hidden=!r;hand.hidden=!r&&!P;if(r){ringE.style.cssText=`left:${r.left-5}px;top:${r.top-5}px;width:${r.width+10}px;height:${r.height+10}px`;const y=Math.abs(Math.sin(gph*3.2))*9;hand.style.transform=`translate(${r.left+r.width/2-13}px,${r.top+r.height*.55+y}px)`;hand.style.opacity=1}
 else if(P){let x,y,o=1;if(P.length===1){const k=Math.abs(Math.sin(gph*3.2));x=P[0][0];y=P[0][1]+k*12}else{const D=1.5,u=(gph%(D+.5))/D,t=clamp(ease(clamp(u))),s=t*(P.length-1),i=Math.min(P.length-2,s|0),f=s-i;x=lerp(P[i][0],P[i+1][0],f);y=lerp(P[i][1],P[i+1][1],f);o=u>1?clamp(1-(u-1)*3.2):clamp(u*8)}hand.style.transform=`translate(${x-13}px,${y-4}px)`;hand.style.opacity=o}}
