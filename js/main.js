/* 시작과 매 프레임 */
// 앞 선반의 물건은 바닥 그림자를 따로 깔았으니 작업대에 그림자를 드리우지 않는다
Object.values(SF).forEach(g=>g.traverse(o=>{o.castShadow=false}));
const C0=$('c');let pid=null;
// 누른 것이 물건이면 집고, 자리의 반죽이나 냄비면 그 자리로, 빈 곳이면 화면을 쓸어 걷는다
let own_=false,swipe=null;
C0.addEventListener('pointerdown',e=>{audio();if(pid!==null||paper||!started||moving)return;pid=e.pointerId;try{C0.setPointerCapture(pid)}catch(x){}own_=false;swipe=null;if(busy||serving)return;const p=pickProp(e);if(p){hold(p,e);return}own_=STN[cur].down?.(e)===true;if(!own_)swipe={x:e.clientX,y:e.clientY}});
C0.addEventListener('pointermove',e=>{if(e.pointerId!==pid||busy)return;if(HG)carry(e);else if(own_)STN[cur].move?.(e)});
const lift=e=>{if(e.pointerId!==pid)return;pid=null;if(HG){letGo(e);ui();return}if(own_){own_=false;if(!busy)STN[cur].up?.(e);return}if(swipe&&e.type==='pointerup'){const x=e.clientX-swipe.x,y=e.clientY-swipe.y;swipe=null;if(Math.abs(x)>70&&Math.abs(x)>Math.abs(y)*1.5)walk1(x<0?1:-1)}};C0.addEventListener('pointerup',lift);C0.addEventListener('pointercancel',lift);
// 시간이 흐르는 것: 냄비, 식힘판, 손님, 배달, 진열장
function sim(dt){if(!started||paper)return;simDeliv(dt);if(S.phase!=='open')return;simPots(dt);simSlab(dt);simVisit(dt);simShelf(dt)}
const keyD=V(-1.9,6.4,3.2);let keyS=0;function aimKey(){const v=VIEWS[vkey],g=v?.s?G[v.s]:null,k=!g?6:v.s==='counter'?4:v.s==='shelf'||v.s==='rack'?3.8:v.s==='door'?4:3.6,o=vkey==='title'?V(1,0,0):g.localToWorld(V(...v.t));if(keyS!==k){keyS=k;Object.assign(sun.shadow.camera,{left:-k,right:k,top:k,bottom:-k,near:.5,far:20});sun.shadow.camera.updateProjectionMatrix()}sun.target.position.lerp(o,moving?.12:.3);sun.position.copy(sun.target.position).add(vkey==='shelf'||vkey==='rack'?V(-1.6,5,-4.6):keyD)}
// 기기가 버거워하면 해상도를 조금씩 낮춘다
let slowT=0,slowN=0;function pace(ms){if(!started||document.hidden||ms>400)return;slowT+=ms;if(++slowN<90)return;const a=slowT/slowN;slowT=slowN=0;if(a>30&&dpr>1){dpr=Math.max(1,dpr-.25);re.setPixelRatio(dpr);size()}}
let t0=0,nt=0;function frame(now){pace(now-t0);const dt=Math.min(.05,(now-t0)/1000);t0=now;for(const t of[...TW]){t.t+=dt*1000;const k=Math.min(1,t.t/t.ms);t.f(k>=1?1:t.e(k));if(k>=1){TW.delete(t);t.r()}}
 sim(dt);STN[cur]?.tick?.(dt);if(cur==='pots'||cur==='slab'||cur==='door')pots.forEach((o,i)=>drawPot(o,i,dt));if(cur==='counter'||cur==='pack'){tickRain(dt);tickWho(dt)}else if(who.userData.busy)tickWho(dt);tickHand();nt+=dt;if(nt>.4){nt=0;hud()}
 for(let i=0;i<PN;i++){const p=pv[i];if(p.l<=0)continue;p.l-=dt;p.v.y-=dt*4*p.k;pp[i*3]+=p.v.x*dt;pp[i*3+1]+=p.v.y*dt;pp[i*3+2]+=p.v.z*dt;if(p.l<=0)pp[i*3+1]=-99}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 shake=calm?0:shake*.88;const sk=shake*sclOf(vkey);cam.position.copy(view.p).add(V((R()-.5)*sk,(R()-.5)*sk+bob,0));cam.quaternion.copy(view.q);aimKey();coachTick(dt);re.render(sc,cam);if(started&&!moving){cam.updateMatrixWorld();place();palPlace()}if(!window.__hold)requestAnimationFrame(frame)}
/* 첫 화면: 손님 쪽에서 본 가게와 달래 */
const dal=noSh(mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false,map:file('people/dallae_1.webp',{rep:0,f:t=>{const w=2.05,h_=w*t.image.height/t.image.width;dal.scale.set(w,h_,1);dal.position.set(1.7,2.55-h_/2,4.15)}})})));dal.rotation.y=PI*.72;
const show0=group(sc,0,.62,-2.11);function dress(){SF.pack.visible=false;['heart','smile','flower','cat','berry','melon','ghost'].forEach((m,i)=>{const g=group(show0,.9+i*1.02,0,0),j=noSh(mesh(cont.jar.children[0].geometry,cont.jar.children[0].material,0,0,0,g)),o={id:'m'+i,design:ideal(m)};j.scale.setScalar(.42);j.renderOrder=3;const l=mesh(cont.lid.children[0].geometry,wood,0,.697,0,g);l.scale.setScalar(.42);for(let k=0;k<11;k++){const c=candy(o,.55),a=k*2.4,y=k/4|0;c.position.set(Math.cos(a)*.19,.1+y*.17,Math.sin(a)*.19);c.rotation.set(k%2?-PI/2+.5:-.35,a*.3+i,k);g.add(c)}})}
function menu0(){const go_=()=>{started=true;document.body.classList.remove('intro');$('title').hidden=$('dock').hidden=true;show0.visible=dal.visible=false;SF.pack.visible=wallSign.visible=true;cur='counter';vkey='title';syncAll();if(S.phase==='close'){ui();look('counter');settle();return}ui();if(S.day===1&&S.phase==='morning'&&S.lv===1)openUp();look('counter')},old=S.day>1||S.phase!=='morning'||S.gal.length;panel('',old?`${S.day}일째, 가게 ${S.lv}단계`:'재료를 끓이고, 그림을 빚고, 잘라서 단면을 확인하세요.',row(btn(old?'이어서 하기':'시작하기',go_,{cls:'grow big'})),row(btn('배합 노트',notes,{cls:'soft grow'}),!old&&btn('저장 불러오기',importSave,{cls:'soft grow'})))}
if(S.phase==='morning'&&!S.visit.length)planDay();dressStreet(S.ev,1);benchVis();layoutPots();document.body.classList.add('intro');
// 가게 그림을 다 받을 때까지 진행 막대를 보여준다
const loadBar=h('i'),loading=()=>{loadBar.style.width=Math.round(LD.d/LD.n*100)+'%';if(LD.d<LD.n)return;LD.on=null;if(LD.bad){panel('가게를 다 불러오지 못했어요','인터넷 연결을 확인하고 다시 열어주세요.',row(btn('다시 열기',()=>location.reload(),{cls:'grow'})));return}boot()};
panel('','가게 문을 여는 중이에요',h('u',{cls:'lv'},loadBar));size();view=goal('title');LD.on=loading;
async function boot(){await Promise.race([document.fonts?.ready,wait(2500)]);dress();evNow='';weather();signUp();boardUp();syncShelf();menu0();size();view=goal('title');t0=performance.now();requestAnimationFrame(frame);$('veil').classList.add('off')}
addEventListener('resize',size);const ro=new ResizeObserver(()=>size());ro.observe($('dock'));ro.observe($('coach'));if(LD.d>=LD.n)loading();
