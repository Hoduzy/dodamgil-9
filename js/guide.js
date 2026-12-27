/* 튜토리얼: 지금 상태를 보고 다음에 할 일을 정한다. 중간에 새로 고치거나 순서를 바꿔도 이어진다 */
const tutOn=()=>!!S.tut?.on&&S.phase!=='close';
const pbtn=t=>[...$('panel').querySelectorAll('button')].find(b=>b.textContent.trim()===t&&!b.disabled),chip=i=>$('panel').querySelectorAll('.dot')[i],navb=k=>$('nav').children[navs().findIndex(a=>a[0]===k)];
const walk=(k,t)=>({id:'go-'+k,t,el:()=>navb(k)});
const pressB=(id,t,name,o={})=>({id,t,el:()=>pbtn(name),...o}),drag=(id,t,s,path,o={})=>({id,t,s,path,...o}),tap=(id,t,s,p,o={})=>({id,t,s,path:[p],...o});
// 상자를 받아 정리하는 단계. 재료가 떨어졌을 때도 쓴다
function boxStep(t){const x=S.boxes[0];if(cur!=='door')return walk('door',t);if(x)return!x.open?drag('tape','테이프를 손가락으로 쭉 그어서 뜯어.','door',[[-1,FL+2.2,-1],[1,FL+2.2,-1]]):{id:'stow',t:'꺼낸 재료를 눌러서 선반에 정리해. 이름표를 보면 뭔지 알 수 있어.',pt:()=>{const g=goodsG.children[0];if(!g)return null;const v=g.getWorldPosition(V(0,0,0));v.y+=.2;return[v]}};
 return S.deliv.length?{id:'coming',t:'주문한 상자가 오는 중이야. 금방 와!'}:pressB('buy','떨어진 재료를 주문하자.','재료 주문하기')}
const lack=k=>stockOf(k)<1,nameOf=k=>ITEMS.find(i=>i.k===k).n;
const jarTap=(k,t)=>{const o=jarOf(k).position;return tap(k,t,'pots',[o.x,k==='sugar'||k==='syrup'?.45:.5,o.z])};
function tutStep(){
 const o=sel();
 if(S.phase==='morning'){if(S.boxes[0]&&has('door'))return boxStep('문 앞에 상자가 와 있어. 먼저 정리하자.');return pbtn('가게 열기')?pressB('open','이제 가게 문을 열자.','가게 열기'):walk('counter','카운터로 가자.')}
 if(serving||busy)return{id:'hush'};
 if(!S.orders.length){if(cur!=='counter')return walk('counter',S.ask?'손님이 왔어! 카운터로 가자.':'카운터에서 손님을 기다리자.');return S.ask?pressB('take','뭘 원하는지 읽어보고 ‘주문 받기’를 눌러.','주문 받기'):{id:'wait',t:'안녕, 난 달래야. 첫 사탕을 같이 만들어 보자. 곧 손님이 올 거야.'}}
 if(S.packs.length)return cur!=='counter'?walk('counter','포장한 사탕을 카운터로 가져가자.'):pressB('give','기다리는 손님한테 사탕을 건네자!','건네기');
 if(S.trays.some(t=>t.fresh)){if(cur!=='pack')return walk('pack','다 만든 사탕은 포장대로 가.');const p=S.pk;if(!p||pouring)return{id:'pouring',t:'사탕이 담기는 중이야.'};
  if(lack(p.cont))return boxStep(`${CONTS[p.cont]} 재고가 없네. ‘문 앞’에서 채우자.`);if(!p.in)return pressB('fill',`손님은 ${o.n}개를 원해. ‘쏟아 담기’를 눌러.`,'쏟아 담기');if(has('rib')&&p.rib==='none')return{id:'rib',t:'리본 색을 하나 골라 묶어.',el:()=>[...$('panel').querySelectorAll('[data-k=rb] .dot')][1]};return pressB('wrap','예쁘다! ‘포장 끝’을 눌러.','포장 끝')}
 const b=S.bench;if(b){if(cur!=='bench')return walk('bench','반죽이 작업대에 있어. 이어서 만들자.');return benchStep(b,o)}
 if(S.slab){if(cur!=='slab')return walk('slab','부어둔 시럽이 식고 있어. 식힘판으로 가자.');const s=S.slab;if(s.T>92){const i=s.sec.reduce((m,q,k)=>q.r-q.h*.004>s.sec[m].r-s.sec[m].h*.004?k:m,0),a=i*PI/6,c=Math.cos(a),n=Math.sin(a);return drag('fold',`바깥에서 가운데로 쓱 밀어 접으면 빨리 식어. 92도까지! (지금 ${Math.round(s.T)}도)`,'slab',[[1.75*c,.26,SZ+1.6*n],[.3*c,.26,SZ+.3*n]])}return pressB('lift','딱 만지기 좋은 온도야. 반죽을 들어서 작업대로!','반죽 들기')}
 if(S.lamp.length)return cur!=='bench'?walk('bench','램프에 둔 반죽을 꺼내러 가자.'):{id:'unlamp',t:'데워둔 반죽을 꺼내.',el:()=>$('panel').querySelector('[data-k=lp] button')};
 const q0=S.pots[pa]||S.pots[1-pa],need=!q0||q0.s<1?'sugar':q0.c<1?'syrup':q0.j<1?o.jt:lack('dye')&&!q0.fl?'dye':null;if(need&&lack(need))return boxStep(`이런, ${nameOf(need)} 재고가 없네. ‘문 앞’에서 채우자.`);
 if(cur!=='pots')return walk('pots','주문 받았다! 냄비로 가서 시럽부터 끓이자.');
 const q=S.pots[pa]||S.pots[1-pa],pi_=S.pots[pa]?pa:q?1-pa:pa;if(!q||q.s<1)return jarTap('sugar','하얀 설탕을 눌러. 한 번 누르면 한 스푼이야.');
 if(q.c<1)return jarTap('syrup','이번엔 물엿 한 국자.');
 if(q.j<1)return jarTap(o.jt,`${FLAV[o.jt].n} 맛 주문이니까 ${FLAV[o.jt].n} 병을 눌러.`);
 const X=PX[pi_],spin=[...Array(13)].map((_,i)=>[X+Math.cos(i*PI/6)*.5,.6,PZ+Math.sin(i*PI/6)*.5]);
 if(!has('heat'))return q.ready?pressB('pour','알맞게 끓었어. 식힘판에 붓자.','대리석에 붓기'):q.auto?{id:'heat',t:`냄비를 빙글빙글 저으면 더 빨리 끓어. (${Math.round(q.T)}도)`,s:'pots',path:spin}:pressB('boil','다 넣었어! ‘끓이기’를 눌러.','끓이기');
 if(!q.fl&&q.maxT<148)return pressB('fire','불을 켜자. 빨리 끓게 센불로!','센불');
 if(q.maxT<148)return{id:'heat',t:`넘치지 않게 냄비를 빙글빙글 저어. ‘바삭’ 칸에 들어가면 알려줄게. (${Math.round(q.T)}도)`,s:'pots',path:spin};
 return pressB('pour','지금이야! 바삭한 사탕이 되는 온도야. 식힘판에 부어.','대리석에 붓기')}
function benchStep(b,o){
 const m=b.mode,L=b.lumps,t=target(o),heart=o.m==='heart'&&L.length>1,whiteOk=()=>!has('pull')||L[1].auto||L[1].w>=3;
 if(m==='color'){const only=['lu','dy'];if(heart){const n=dropsOf(L[0].d);if(n<3&&!L[0].fix)return b.si!==0?{id:'lump0',t:'첫 번째 반죽을 골라.',el:()=>chip(0),only}:pressB('dye',`하트는 빨강이지? 반죽에 빨강을 3방울 떨어뜨려. (${n}/3)`,'빨강',{only});
   if(L[0].k<.95)return drag('knead','색이 고루 섞이게 반죽을 문질러.','bench',[[LP[0][0]-.35,.3,LP[0][1]],[LP[0][0]+.35,.3,LP[0][1]],[LP[0][0]-.3,.3,LP[0][1]+.25],[LP[0][0]+.35,.3,LP[0][1]+.1]],{only});
   return whiteOk()?pressB('toBuild','색 완성! 하얀 반죽은 바탕이 돼. 이제 ‘빚기’로 가서 그림을 만들자.','빚기',{only}):pressB('toPull','색 완성! 다음은 하얀 반죽을 만들 차례야. ‘늘리기’로 가자.','늘리기',{only})}
  return{id:'mixAny',t:'‘필요한 색’에 맞춰 반죽마다 색소를 떨어뜨리고 문질러. 다 됐으면 ‘빚기’로 가.',el:()=>L.some(l=>dropsOf(l.d))?pbtn('빚기'):null}}
 if(m==='pull'){if(!heart||whiteOk())return pressB('toBuild2','좋아, 뽀얘졌다! ‘빚기’로 가서 그림을 만들자.','빚기');if(b.si!==1)return{id:'lump1',t:'바탕으로 쓸 두 번째 반죽을 골라.',el:()=>chip(1)};return drag('pull',`반죽을 잡고 아래로 쭉 당겼다 놔. 늘릴수록 하얘져. (${L[1].w}/3)`,'bench',[[0,1.9,-1.8],[0,0,-1.8]])}
 if(m==='build'){if(!heart){const n=t?.ps.length||3;return b.ps.length<n?{id:'freeB',t:o.kind==='stripe'?'이 주문은 그림이 필요 없어. ‘겉’과 ‘줄무늬’를 눌러 색만 고르고 굴리러 가자.':'비치는 견본을 따라 조각을 놓아. 도형을 고르고 눌러서 끌면 돼.',el:()=>o.kind==='stripe'?pbtn('줄무늬'):null}:pressB('goRoll','좋아! 이제 ‘굴리기’로 가자.','굴리기 →')}
  if(has('roles')&&b.base!==1)return role!=='base'?pressB('base','속 바탕부터 하얗게 바꾸자. ‘바탕’을 눌러.','바탕',{only:['ro','ch']}):{id:'baseC',t:'하얀 반죽을 골라.',el:()=>chip(1),only:['ro','ch']};
  if(b.ps.length<1){if(has('roles')&&role!=='ps')return pressB('rolePs','이제 그림이야. ‘조각’을 눌러.','조각',{only:['ro','ch']});if(ci!==0)return{id:'red',t:'빨간 반죽을 골라.',el:()=>chip(0),only:['ro','ch']};
   return tool!=='heart'?pressB('tool','‘하트’ 틀을 골라.','하트',{only:['tl']}):drag('heart','비치는 견본 보이지? 가운데를 누르고 바깥으로 끌면 하트가 커져.','bench',[[0,.44,.02],[.4,.44,.42]],{only:['tl']})}
  return pressB('goRoll','하트 완성! 이제 ‘굴리기’를 눌러 길게 밀자.','굴리기 →',{only:['tl','ed']})}
 if(m==='roll'){const mx=b.roll.reduce((q,r,i)=>r>b.roll[q]?i:q,0);if(b.roll.some(r=>r>=.415)&&b.roll.filter(r=>r<.415).length<NS*.9){let x=-totalL(b)/2;for(let i=0;i<mx;i++)x+=segL(b.roll[i]);x=clamp(x,-2,2);return drag('roll','위아래로 문질러서 가늘게 밀어. 손가락이 있는 두꺼운 쪽부터!','bench',[[x,.3,-.6],[x,.3,.6],[x,.3,-.6]])}return has('pop')?pressB('toForm','고르게 잘 밀었어! ‘모양내기’를 눌러.','모양내기'):pressB('toForm','고르게 잘 밀었어! 이제 썰어 보자.','썰러 가기')}
 if(m==='form')return pressB('form',`손님은 ${FORMS[o.form]} 모양을 원해.`,FORMS[o.form]);
 if(m==='cut')return!b.n?tap('cut1','두근두근… 막대 오른쪽 끝을 톡 쳐서 썰어 봐!','bench',[1.42,.55,0]):b.n<o.n?tap('cutN',`계속 톡톡! 끝에 가까울수록 얇게 썰려. (${b.n}/${o.n})`,'bench',[1.42,.55,0]):pressB('cutEnd','개수는 다 채웠어. 더 썰어서 남겨도 되고, ‘그만 썰기’를 눌러도 돼.','그만 썰기');
 if(m==='pop')return popT<1.4?{id:'coil',t:'가운데를 중심으로 빙글빙글 돌려서 말아.',s:'bench',path:[...Array(13)].map((_,i)=>[Math.cos(i*PI/6)*.9,.2,Math.sin(i*PI/6)*.9])}:pressB('stick','다 말았으면 막대를 꽂아.','막대 꽂기');
 return pressB('bend','끝을 잡고 끌어서 구부린 다음 ‘이 모양으로 굳히기’를 눌러.','이 모양으로 굳히기')}

/* ── 새로 열린 것을 처음 쓸 때 한 번만 뜨는 도움말 ── [이름, 단계, 언제, 할 말] */
const inB=m=>cur==='bench'&&S.bench?.mode===m,ord=()=>S.orders[0],TIPS=[
 ['mix',2,()=>inB('color')&&ord()?.m==='smile','스마일은 노랑이랑 검정이 필요해. ‘+ 떼기’로 반죽을 하나 더 떼서 색을 나눠 물들여.'],
 ['line',2,()=>inB('build')&&ord()?.m==='smile','‘동그라미’로 노란 얼굴을 크게 놓고, 검정으로 눈을 찍어. 입은 ‘띠 긋기’로 쓱 그리면 돼.'],
 ['rib',3,()=>cur==='pack'&&S.pk?.in,'이제 리본을 묶을 수 있어. 손님이 부탁한 색이 있으면 꼭 맞춰 줘.'],
 ['pull',4,()=>inB('color'),'하얀 바탕은 이제 우리가 직접 만들어. ‘늘리기’에서 여섯 번 당기면 새하얘져.'],
 ['gamble',4,()=>inB('pull')&&S.bench.lumps[S.bench.si]?.w>=FULL_PULL,'여기서부터는 운이야. 더 늘리면 등급이 올라 값이 몇 배로 뛰지만, 깨지면 처음부터 다시 늘려야 해.'],
 ['tags',5,()=>cur==='pots'&&ord()?.tags.length,'손님마다 원하는 맛이 달라. 새콤한 건 산미료 한두 꼬집, 달콤한 건 넣지 않으면 돼.'],
 ['door',6,()=>S.phase==='open'&&S.boxes.length,'도매상에서 첫 상자가 왔어. ‘문 앞’에서 뜯어 정리해 줘. 이제 재료를 쓴 만큼 줄어드니까 모자라면 주문해.'],
 ['green',7,()=>inB('color'),'노랑이랑 파랑을 섞으면 초록, 빨강이랑 파랑을 섞으면 보라가 돼.'],
 ['heat',8,()=>cur==='pots','이제 불을 직접 조절해. ‘쫀득’은 137도, ‘바삭’은 148도부터야. 거품이 차오르면 저어 줘.'],
 ['shelf',9,()=>cur==='pack'&&!S.orders.length&&S.trays.length,'남은 사탕은 ‘진열장에 놓기’를 누르면 알아서 팔려.'],
 ['stripe',10,()=>inB('build')&&ord()?.kind==='stripe','줄무늬 주문은 그림이 필요 없어. ‘겉’과 ‘줄무늬’ 색만 고르고 굴리면 돼.'],
 ['roles',10,()=>inB('build')&&ord()?.kind==='menu','이제 ‘바탕’과 ‘겉’ 색도 직접 골라. 하얀 바탕이 아닌 사탕도 만들 수 있어.'],
 ['label',11,()=>cur==='pack'&&S.pk?.in,'‘라벨 쓰기’로 손님이 부탁한 말을 써 줘.'],
 ['bulk',12,()=>cur==='pots'&&ord()?.kind==='bulk','100개짜리 큰 주문이야. 설탕 4스푼이면 막대가 여섯 줄 나와. 얇게 썰면 100개가 넘어.'],
 ['two',12,()=>cur==='pots'&&ord()?.kind!=='bulk','냄비가 두 개가 됐어. 하나가 끓는 동안 다른 색 시럽을 준비해도 돼.'],
 ['free',13,()=>ord()?.kind==='free'&&cur!=='counter','정답이 없는 주문이야. 손님이 말한 색만 꼭 넣고 나머지는 마음대로 빚어 봐.'],
 ['cane',14,()=>inB('cane'),'끝을 잡고 끌면 따라 구부러져. 마음에 드는 모양으로 굳혀 봐.'],
 ['own',15,()=>cur==='pack'&&S.trays.length,'마음에 드는 사탕은 ‘내 메뉴로 올리기’로 이름과 가격을 붙여 봐.']];
const tipQ=[];function watchTips(){if(S.phase!=='open'||tutOn()||moving)return;for(const[k,l,f]of TIPS)if(S.lv>=l&&!S.tips[k]&&!tipQ.includes(k)&&f()){tipQ.push(k);break}}

/* ── 말풍선과 손가락 ── */
let gs=null,gid='',gtm=0,gph=0;
function bubble(t,b,f,m=0){const c=$('coach'),g=$('gface'),src=`assets/people/dallae_f${m}.webp`;if(g.getAttribute('src')!==src)g.src=src;if($('gtext').textContent!==t)$('gtext').textContent=t;const x=$('gbtn');if(x.textContent!==b)x.textContent=b;x.onclick=()=>{audio();f()};if(c.hidden){c.hidden=false;document.body.classList.add('tut');size()}}
function hush(){if(!$('coach').hidden){$('coach').hidden=true;document.body.classList.remove('tut');size()}}
const applyOnly=()=>{const o=tutOn()&&!paper?gs?.only:null;$('panel').querySelectorAll('[data-k]').forEach(e=>{const v=!!o&&!o.includes(e.dataset.k);if(e.hidden!==v)e.hidden=v})};
function endTut(done){S.tut={on:false,fin:1};gs=null;gid='';applyOnly();save();ui();if(done){chime(3);bubble('첫 사탕 성공! 손님에게 별을 받으면 가게가 자라고 새 재료와 도구가 생겨. 새로운 게 나오면 그때그때 알려줄게.','알겠어',()=>{S.tut.bye=1;hush()},1);S.tut.bye=0}else{S.tut.bye=1;hush();toast('메뉴에서 튜토리얼을 다시 볼 수 있어요')}}
function startTut(){S.tut={on:true};if(S.phase==='open'&&!S.ask&&!S.orders.length){const o=makeOrder({m:'heart'});Object.assign(o,{form:'cut',mods:[],tags:[],n:8,pack:{},wait:1});delete o.design;S.visit.unshift(o)}ui()}
function coachTick(dt){
 const hand=$('hand'),ringE=$('gring');gtm-=dt;gph+=dt;
 if(gtm<=0){gtm=.12;
  if(!started||paper){gs=null;hand.hidden=ringE.hidden=true;if(!started)hush();return}
  if(tutOn()){const n=tutStep();if(n.id==='hush'){gs=n;hush()}else{if(n.id!==gid){gid=n.id;gph=0;snd(620,.09,'triangle',.06,820);const e=n.el?.();e?.scrollIntoView?.({inline:'center',block:'nearest'});gs=n;applyOnly()}gs=n;bubble(n.t,'건너뛰기',()=>endTut(false))}}
  else{gs=null;if(gid){gid='';applyOnly()}if(S.tut.bye===0&&S.tut.fin){/* 마무리 인사가 떠 있다 */}else{watchTips();if(tipQ.length&&!busy&&!serving)bubble(TIPS.find(t=>t[0]===tipQ[0])[3],'알겠어',()=>{S.tips[tipQ.shift()]=1;save();if(!tipQ.length)hush()});else hush()}}}
 let P=null,r=null;if(gs&&!paper&&!moving){if(gs.el){const e=gs.el();if(e){const q=e.getBoundingClientRect();if(q.width)r=q}}else if(gs.pt){const v=gs.pt();if(v)P=v.map(scr)}else if(gs.path&&pid===null)P=gs.path.map(a=>scr(at(gs.s,...a)))}
 ringE.hidden=!r;hand.hidden=!r&&!P;if(r){ringE.style.cssText=`left:${r.left-5}px;top:${r.top-5}px;width:${r.width+10}px;height:${r.height+10}px`;const y=Math.abs(Math.sin(gph*3.2))*9;hand.style.transform=`translate(${r.left+r.width/2-13}px,${r.top+r.height*.55+y}px)`;hand.style.opacity=1}
 else if(P){let x,y,o=1;if(P.length===1){const k=Math.abs(Math.sin(gph*3.2));x=P[0][0];y=P[0][1]+k*12}else{const D=1.5,u=(gph%(D+.5))/D,t=clamp(ease(clamp(u))),s=t*(P.length-1),i=Math.min(P.length-2,s|0),f=s-i;x=lerp(P[i][0],P[i+1][0],f);y=lerp(P[i][1],P[i+1][1],f);o=u>1?clamp(1-(u-1)*3.2):clamp(u*8)}hand.style.transform=`translate(${x-13}px,${y-4}px)`;hand.style.opacity=o}}
