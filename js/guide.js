/* 튜토리얼: 지금 상태를 보고 다음에 할 일을 정한다. 중간에 새로 고치거나 순서를 바꿔도 이어진다 */
const tutOn=()=>!!S.tut?.on&&S.phase!=='close';
// 어느 화살표로 가야 하는지
const toward=k=>{if(cur==='rack'||cur==='shelf')return $('turn');if(k==='rack')return cur==='pots'||cur==='slab'?$('turn'):toward('pots');const w=way();return w.indexOf(k)>w.indexOf(cur)?$('next'):$('prev')};
const walk=(k,t)=>({id:'go-'+k,t,to:k==='rack'?'pots':k,el:()=>toward(k)}),cueB=(id,t)=>({id,t,el:()=>$('cue').hidden?null:$('cue')}),drag=(id,t,s,path)=>({id,t,s,path}),tap=(id,t,s,p)=>({id,t,s,path:[p]}),spot=o=>{const v=new T3.Box3().setFromObject(o).getCenter(V(0,0,0));return scr(v)};
const tapO=(id,t,o)=>({id,t,pts:()=>[spot(o)]}),dragO=(id,t,o,st,p)=>({id,t,pts:()=>[spot(o),scr(at(st,...p))]});
function boxStep(t){const x=S.boxes[0];if(cur!=='door')return walk('door',t);if(x)return!x.open?drag('tape','테이프를 손가락으로 쭉 그어서 뜯어.','door',[[-1,FL+2.2,-1],[1,FL+2.2,-1]]):{id:'stow',t:'꺼낸 재료를 눌러서 선반에 정리해.',pts:()=>goodsG.children[0]?[spot(goodsG.children[0])]:null};return S.deliv.length?{id:'coming',t:'주문한 상자가 오는 중이야. 금방 와!'}:cueB('buy','떨어진 재료를 주문하자.')}
const lack=k=>stockOf(k)<1,nameOf=k=>ITEMS.find(i=>i.k===k).n;
function tutStep(){
 const o=sel();
 if(S.phase==='morning'){if(S.boxes[0]&&has('door'))return boxStep('문 앞에 상자가 와 있어. 먼저 정리하자.');return cur==='counter'?cueB('open','이제 가게 문을 열자.'):walk('counter','카운터로 가자.')}
 if(serving||busy)return{id:'hush'};
 if(!S.orders.length){if(cur!=='counter')return walk('counter',S.ask?'손님이 왔어! 카운터로 가자.':'카운터에서 손님을 기다리자.');return S.ask?{id:'take',t:'뭘 원하는지 읽어보고 ‘주문 받기’를 눌러.',el:()=>$('say').hidden?null:$('say').querySelector('button')}:{id:'wait',t:'안녕, 난 달래야. 첫 사탕을 같이 만들어 보자. 곧 손님이 올 거야.'}}
 if(S.packs.length)return cur!=='counter'?walk('counter','포장한 사탕을 카운터로 가져가자.'):packG.children[0]?dragO('give','포장한 사탕을 집어서 손님 쪽으로 밀어 줘.',packG.children[0],'counter',[0,.4,-3.2]):{id:'hush'};
 if(S.trays.some(t=>t.fresh)){if(cur!=='pack')return walk('pack','다 만든 사탕은 포장대로 가.');const p=S.pk;if(!p||pouring)return{id:'pouring',t:'사탕이 담기는 중이야.'};
  if(!p.out){const k=o.pack.cont||'bag';return lack(k)?boxStep(`${CONTS[k]} 재고가 없네. ‘문 앞’에서 채우자.`):tapO('cont',`앞 선반에서 ${jo(CONTS[k],'을','를')} 꺼내.`,packO[k])}if(!p.in)return drag('fill',`손님은 ${o.n}개를 원해. 쟁반의 사탕을 위로 끌어 올려 담아.`,'pack',[[0,.2,1.5],[0,.6,-.2]]);if(has('rib')&&p.rib==='none')return tapO('rib','선반에서 리본 실타래를 하나 골라 눌러.',spO[o.pack.rib||'red']);return cueB('wrap','예쁘다! 다 됐으면 카운터로 가져가자.')}
 const b=S.bench;if(b){const w=benchAt();if(cur!==w&&!(w!=='roll'&&['color','pull','build'].includes(cur)))return walk(w,'반죽이 작업대에 있어. 이어서 만들자.');return benchStep(b,o)}
 if(S.slab){if(cur!=='slab')return walk('slab','부어둔 시럽이 식고 있어. 식힘판으로 가자.');const s=S.slab;if(s.T>92){const i=s.sec.reduce((m,q,k)=>q.r-q.h*.004>s.sec[m].r-s.sec[m].h*.004?k:m,0),a=i*PI/6,c=Math.cos(a),n=Math.sin(a);return drag('fold',`바깥에서 가운데로 쓱 밀어 접으면 빨리 식어. 92도까지! (지금 ${Math.round(s.T)}도)`,'slab',[[1.75*c,.26,SZ+1.6*n],[.3*c,.26,SZ+.3*n]])}return drag('lift','딱 만지기 좋은 온도야. 반죽을 잡고 오른쪽으로 끌어서 옮겨.','slab',[[0,.35,SZ],[2.1,.6,SZ]])}
 if(S.lamp.length)return cur!=='slab'?walk('slab','램프에 둔 반죽을 꺼내러 가자.'):tapO('unlamp','데워둔 반죽을 눌러서 꺼내.',hot[0]);
 const q=S.pots[pa]||S.pots[1-pa],pi_=S.pots[pa]?pa:q?1-pa:pa,X=PX[pi_],inH=k=>HAND.some(a=>a.k===k),nS=!q?.s,nC=!q?.c;
 for(const k of[nS&&'sugar',nC&&'syrup',!q?.j&&o.jt])if(k&&lack(k))return boxStep(`이런, ${nameOf(k)} 재고가 없네. ‘문 앞’에서 채우자.`);
 if(cur==='rack'){if(nS&&!inH('sugar'))return tapO('sugar','하얀 설탕을 눌러서 쟁반에 한 스푼 담아.',jarOf('sugar'));if(nC&&!inH('syrup'))return tapO('syrup','물엿도 한 국자 담자.',jarOf('syrup'));return{id:'front',t:'다 챙겼어. 다시 앞으로 돌아.',el:()=>$('turn')}}
 if(cur!=='pots')return walk('pots','주문 받았다! 냄비로 가서 시럽부터 끓이자.');
 const hi=HAND.findIndex(a=>(nS&&a.k==='sugar')||(nC&&a.k==='syrup')),hk=HAND[hi]?.k;if(hk&&handI.children[hi])return dragO('hand'+hk,hk==='sugar'?'설탕을 집어서 냄비에 부어.':'이번엔 물엿을 부어.',handI.children[hi],'pots',[X,.9,PZ]);
 if(nS||nC)return{id:'back',t:'설탕과 물엿은 뒤 선반에 있어. 뒤로 돌아보자.',el:()=>$('turn')};
 if(!q.j)return dragO('juice',`${FLAV[o.jt].n} 맛 주문이니까 앞 선반의 ${FLAV[o.jt].n} 병을 들어서 부어.`,jarOf(o.jt),'pots',[X,.9,PZ]);
 const spin=[...Array(13)].map((_,i)=>[X+Math.cos(i*PI/6)*.5,.6,PZ+Math.sin(i*PI/6)*.5]);
 if(!has('heat'))return q.ready?drag('pour','알맞게 끓었어! 냄비 손잡이를 잡고 오른쪽으로 끌어서 부어.','pots',[[X+1.02,.75,PZ],[X+2.1,1.1,PZ]]):q.auto?drag('heat',`냄비를 빙글빙글 저으면 더 빨리 끓어. (${Math.round(q.T)}도)`,'pots',spin):tapO('boil','다 넣었어! 앞에 있는 불 손잡이를 돌려.',pots[pi_].knob);
 if(!q.fl&&q.maxT<148)return tapO('fire','불 손잡이를 세 번 눌러 센불로 올려.',pots[pi_].knob);
 if(q.maxT<148)return q.fl<3?tapO('fire','한 번 더! 센불까지 올려.',pots[pi_].knob):drag('heat',`넘치지 않게 냄비를 빙글빙글 저어. ‘바삭’이 뜨면 알려줄게. (${Math.round(q.T)}도)`,'pots',spin);
 return drag('pour','지금이야! 냄비 손잡이를 잡고 오른쪽으로 끌어서 부어.','pots',[[X+1.02,.75,PZ],[X+2.1,1.1,PZ]])}
function benchStep(b,o){
 const L=b.lumps,t=target(o),heart=o.m==='heart'&&L.length>1,whiteOk=!has('pull')||L[1]?.auto||L[1]?.w>=3,m=cur==='color'||cur==='pull'||cur==='build'?cur:b.mode,l0=()=>[LP[0][0],.4,LP[0][1]];
 if(heart&&m!=='color'&&(dropsOf(L[0].d)<3&&!L[0].fix||L[0].k<.95)&&b.mode!=='roll'&&inMode('pull','build'))return walk('color','색부터 넣자. 반죽판으로 가.');
 if(m==='color'){if(heart){const n=dropsOf(L[0].d);if(n<3&&!L[0].fix)return b.si!==0?tapO('lump0','첫 번째 반죽을 골라.',lm[0]):dragO('dye',`하트는 빨강이지? 빨강 병을 들어서 반죽 위에 3방울 떨어뜨려. (${n}/3)`,dyeO.r,'color',l0());
   if(L[0].k<.95)return drag('knead','색이 고루 섞이게 반죽을 문질러.','color',[[LP[0][0]-.35,.3,LP[0][1]],[LP[0][0]+.35,.3,LP[0][1]],[LP[0][0]-.3,.3,LP[0][1]+.25],[LP[0][0]+.35,.3,LP[0][1]+.1]]);
   return cueB('toNext',whiteOk?'색 완성! 하얀 반죽은 바탕이 돼. 그림판으로 가자.':'색 완성! 다음은 하얀 반죽을 만들 차례야. 고리로 가자.')}
  return{id:'mixAny',t:'카드에 적힌 색에 맞춰 반죽마다 색소를 떨어뜨리고 문질러.',el:()=>$('cue').hidden?null:$('cue')}}
 if(m==='pull'){if(!heart||whiteOk)return walk('build','좋아, 뽀얘졌다! 그림판으로 가서 그림을 만들자.');if(b.si!==1)return tapO('lump1','바탕으로 쓸 하얀 반죽을 골라 걸어.',pl[1]);return drag('pull',`반죽을 잡고 아래로 쭉 당겼다 놔. 늘릴수록 하얘져. (${L[1].w}/3)`,'pull',[[0,1.9,-1.8],[0,0,-1.8]])}
 if(m==='build'){if(!heart){const n=t?.ps.length||3;return b.ps.length<n?{id:'freeB',t:o.kind==='stripe'?'이 주문은 그림이 필요 없어. 색 반죽을 줄무늬 막대로 끌어다 놓기만 하면 돼.':'비치는 그림을 따라 조각을 놓아. 도형 틀을 집고 반죽 위를 눌러 끌면 돼.'}:cueB('goRoll','좋아! 이제 길게 밀자.')}
  if(has('roles')&&b.base!==1)return dragO('base','하얀 반죽을 판 가운데로 끌어다 놓아. 그럼 바탕이 하얘져.',bb[1],'build',[0,.5,0]);
  if(b.ps.length<1){if(ci!==0)return tapO('red','빨간 반죽을 골라.',bb[0]);return tool!=='heart'?tapO('tool','‘하트’ 틀을 집어.',cutO.heart):drag('heart','비치는 그림 보이지? 가운데를 누르고 바깥으로 끌면 하트가 커져.','build',[[0,.44,.02],[.4,.44,.42]])}
  return cueB('goRoll','하트 완성! 이제 말아서 길게 밀자.')}
 if(m==='roll'){const mx=b.roll.reduce((q,r,i)=>r>b.roll[q]?i:q,0);if(b.roll.some(r=>r>=.415)&&b.roll.filter(r=>r<.415).length<NS*.9){let x=-totalL(b)/2;for(let i=0;i<mx;i++)x+=segL(b.roll[i]);x=clamp(x,-2,2);return drag('roll','위아래로 문질러서 가늘게 밀어. 손가락이 있는 두꺼운 쪽부터!','roll',[[x,.3,-.6],[x,.3,.6],[x,.3,-.6]])}return cueB('toForm',o.form==='cut'?'고르게 잘 밀었어! 칼을 집어서 썰어 보자.':`손님은 ${FORMS[o.form]} 모양을 원해.`)}
 if(m==='cut')return!b.n?tap('cut1','두근두근… 막대 오른쪽 끝을 톡 쳐서 썰어 봐!','roll',[1.42,.55,0]):b.n<o.n?tap('cutN',`계속 톡톡! 끝에 가까울수록 얇게 썰려. (${b.n}/${o.n})`,'roll',[1.42,.55,0]):cueB('cutEnd','개수는 다 채웠어. 포장대로 가져가자.');
 if(m==='pop')return popT<1.4?drag('coil','가운데를 중심으로 빙글빙글 돌려서 말아.','roll',[...Array(13)].map((_,i)=>[Math.cos(i*PI/6)*.9,.2,Math.sin(i*PI/6)*.9])):cueB('stick','다 말았으면 막대를 꽂아.');
 return cueB('bend','끝을 잡고 끌어서 구부린 다음 굳혀.')}

/* ── 새로 열린 것을 처음 쓸 때 한 번만 뜨는 도움말 ── [이름, 단계, 언제, 할 말] */
const inB=m=>S.bench?.mode===m&&cur===(m==='color'||m==='pull'||m==='build'?m:'roll'),ord=()=>S.orders[0],TIPS=[
 ['mix',2,()=>inB('color')&&ord()?.m==='smile','스마일은 노랑이랑 검정이 필요해. 오른쪽 볼을 누르면 반죽을 하나 더 떼. 색을 나눠 물들여 봐.'],
 ['line',2,()=>inB('build')&&ord()?.m==='smile','앞에 있는 노란 반죽을 고르고 동그라미 틀로 얼굴을 크게 놓아. 눈은 검정으로 찍고, 입은 돌돌 말린 띠를 집어서 쓱 그려.'],
 ['rib',3,()=>cur==='pack'&&S.pk?.in,'선반에 리본 실타래가 생겼어. 누르면 바로 묶여. 손님이 부탁한 색이 있으면 꼭 맞춰 줘.'],
 ['pull',4,()=>inB('color'),'하얀 바탕은 이제 우리가 직접 만들어. 고리에 걸고 여섯 번 당기면 새하얘져.'],
 ['gamble',4,()=>inB('pull')&&S.bench.lumps[S.bench.si]?.w>=FULL_PULL,'여기서부터는 운이야. 더 늘리면 등급이 올라 값이 몇 배로 뛰지만, 깨지면 처음부터 다시 늘려야 해.'],
 ['tags',5,()=>cur==='pots'&&ord()?.tags.length,'손님마다 원하는 맛이 달라. 새콤한 건 뒤 선반의 산미료를 한두 꼬집, 달콤한 건 넣지 않으면 돼.'],
 ['door',6,()=>S.phase==='open'&&S.boxes.length,'도매상에서 첫 상자가 왔어. 냄비 왼쪽 ‘문 앞’에서 뜯어 정리해 줘. 이제 재료가 쓴 만큼 줄어드니까, 모자라면 거기 주문서로 시켜.'],
 ['green',7,()=>inB('color'),'노랑이랑 파랑을 섞으면 초록, 빨강이랑 파랑을 섞으면 보라가 돼.'],
 ['heat',8,()=>cur==='pots','이제 불 손잡이로 세기를 직접 골라. ‘쫀득’은 137도, ‘바삭’은 148도부터야. 거품이 차오르면 저어 줘.'],
 ['shelf',9,()=>cur==='pack'&&!S.orders.length&&S.trays.length,'남은 사탕은 뒤로 돌아서 진열장 빈자리에 올려 봐. 알아서 팔려.'],
 ['stripe',10,()=>inB('build')&&ord()?.kind==='stripe','줄무늬 주문은 그림이 필요 없어. 색 반죽 하나는 판 가장자리에, 하나는 줄무늬 막대에 끌어다 놓고 밀면 돼.'],
 ['roles',10,()=>inB('build')&&ord()?.kind==='menu','이제 바탕과 겉색도 직접 골라. 반죽을 판 가운데에 끌어다 놓으면 바탕, 가장자리에 놓으면 겉색이 돼.'],
 ['label',11,()=>cur==='pack'&&S.pk?.in,'오른쪽 라벨지를 누르면 손님이 부탁한 말을 써 줄 수 있어.'],
 ['bulk',12,()=>cur==='pots'&&ord()?.kind==='bulk','100개짜리 큰 주문이야. 설탕 4스푼이면 막대가 여섯 줄 나와. 얇게 썰면 100개가 넘어.'],
 ['two',12,()=>cur==='pots'&&ord()?.kind!=='bulk','냄비가 두 개가 됐어. 하나가 끓는 동안 다른 색 시럽을 준비해도 돼.'],
 ['free',13,()=>ord()?.kind==='free'&&cur!=='counter','정답이 없는 주문이야. 손님이 말한 색만 꼭 넣고 나머지는 마음대로 빚어 봐.'],
 ['cane',14,()=>inB('cane'),'끝을 잡고 끌면 따라 구부러져. 마음에 드는 모양으로 굳혀 봐.'],
 ['own',15,()=>cur==='pack'&&S.trays.length,'마음에 드는 사탕은 진열장 위 메뉴판을 눌러 이름과 가격을 붙여 봐.']];
const tipQ=[];function watchTips(){if(S.phase!=='open'||tutOn()||moving)return;for(const[k,l,f]of TIPS)if(S.lv>=l&&!S.tips[k]&&!tipQ.includes(k)&&f()){tipQ.push(k);break}}

/* ── 말풍선과 손가락 ── */
let gs=null,gid='',gtm=0,gph=0;
function bubble(t,b,f,m=0){const c=$('coach'),g=$('gface'),src=`assets/people/dallae_f${m}.webp`;if(g.getAttribute('src')!==src)g.src=src;if($('gtext').textContent!==t)$('gtext').textContent=t;const x=$('gbtn');if(x.textContent!==b)x.textContent=b;x.onclick=()=>{audio();f()};if(c.hidden){c.hidden=false;document.body.classList.add('tut');size()}}
function hush(){if(!$('coach').hidden){$('coach').hidden=true;document.body.classList.remove('tut');size()}}
function endTut(done){S.tut={on:false,fin:1};gs=null;gid='';save();ui();if(done){chime(3);bubble('첫 사탕 성공! 손님에게 별을 받으면 가게가 자라고 새 재료와 도구가 생겨. 새로운 게 나오면 그때그때 알려줄게.','알겠어',()=>{S.tut.bye=1;hush()},1);S.tut.bye=0}else{S.tut.bye=1;hush();toast('메뉴에서 튜토리얼을 다시 볼 수 있어요')}}
function startTut(){S.tut={on:true};if(S.phase==='open'&&!S.ask&&!S.orders.length){const o=makeOrder({m:'heart'});Object.assign(o,{form:'cut',mods:[],tags:[],n:8,pack:{},wait:1});delete o.design;S.visit.unshift(o)}ui()}
function coachTick(dt){
 const hand=$('hand'),ringE=$('gring');gtm-=dt;gph+=dt;
 if(gtm<=0){gtm=.12;
  if(!started||paper){gs=null;hand.hidden=ringE.hidden=true;if(!started)hush();return}
  if(tutOn()){const n=tutStep();if(n.id==='hush'){gs=n;hush()}else{if(n.id!==gid){gid=n.id;gph=0;snd(620,.09,'triangle',.06,820);gs=n;hud()}gs=n;bubble(n.t,'건너뛰기',()=>endTut(false))}}
  else{gs=null;gid='';if(S.tut.bye===0&&S.tut.fin){/* 마무리 인사가 떠 있다 */}else{watchTips();if(tipQ.length&&!busy&&!serving)bubble(TIPS.find(t=>t[0]===tipQ[0])[3],'알겠어',()=>{S.tips[tipQ.shift()]=1;save();if(!tipQ.length)hush()});else hush()}}}
 let P=null,r=null;if(gs&&!paper&&!moving){if(gs.el){const e=gs.el();if(e){const q=e.getBoundingClientRect();if(q.width)r=q}}else if(gs.pts){if(pid===null)P=gs.pts()}else if(gs.path&&pid===null)P=gs.path.map(a=>scr(at(gs.s,...a)))}
 ringE.hidden=!r;hand.hidden=!r&&!P;if(r){ringE.style.cssText=`left:${r.left-5}px;top:${r.top-5}px;width:${r.width+10}px;height:${r.height+10}px`;const y=Math.abs(Math.sin(gph*3.2))*9;hand.style.transform=`translate(${r.left+r.width/2-13}px,${r.top+r.height*.55+y}px)`;hand.style.opacity=1}
 else if(P){let x,y,o=1;if(P.length===1){const k=Math.abs(Math.sin(gph*3.2));x=P[0][0];y=P[0][1]+k*12}else{const D=1.5,u=(gph%(D+.5))/D,t=clamp(ease(clamp(u))),s=t*(P.length-1),i=Math.min(P.length-2,s|0),f=s-i;x=lerp(P[i][0],P[i+1][0],f);y=lerp(P[i][1],P[i+1][1],f);o=u>1?clamp(1-(u-1)*3.2):clamp(u*8)}hand.style.transform=`translate(${x-13}px,${y-4}px)`;hand.style.opacity=o}}
