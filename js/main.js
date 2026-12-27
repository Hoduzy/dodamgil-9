/* 시작과 매 프레임 */
const C0=$('c');let pid=null;
C0.addEventListener('pointerdown',e=>{audio();if(pid!==null||paper||!started)return;if(moving&&cur!=='hub')return;pid=e.pointerId;try{C0.setPointerCapture(pid)}catch(x){}if(!busy)STN[cur].down?.(e)});
C0.addEventListener('pointermove',e=>{if(e.pointerId===pid&&!busy)STN[cur].move?.(e)});
const lift=e=>{if(e.pointerId!==pid)return;pid=null;if(!busy)STN[cur].up?.(e)};C0.addEventListener('pointerup',lift);C0.addEventListener('pointercancel',lift);
// 시간이 흐르는 것: 냄비, 대리석, 손님, 배달, 진열장
function sim(dt){if(!started||paper)return;simDeliv(dt);if(S.phase!=='open')return;simPots(dt);simSlab(dt);simVisit(dt);simShelf(dt)}
let t0=0,nt=0;function frame(now){const dt=Math.min(.05,(now-t0)/1000);t0=now;for(const t of[...TW]){t.t+=dt*1000;const k=Math.min(1,t.t/t.ms);t.f(k>=1?1:t.e(k));if(k>=1){TW.delete(t);t.r()}}
 sim(dt);STN[cur]?.tick?.(dt);if(cur==='pots'||cur==='hub'||cur==='slab')pots.forEach((o,i)=>drawPot(o,i,dt));if(cur==='hub')drawPud();if(cur==='counter'||cur==='hub')tickRain(dt);nt+=dt;if(nt>.4){nt=0;if(started)nav()}
 for(let i=0;i<PN;i++){const p=pv[i];if(p.l<=0)continue;p.l-=dt;p.v.y-=dt*4;pp[i*3]+=p.v.x*dt;pp[i*3+1]+=p.v.y*dt;pp[i*3+2]+=p.v.z*dt;if(p.l<=0)pp[i*3+1]=-99}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 shake=calm?0:shake*.88;cam.position.copy(view.p).add(V((R()-.5)*shake,(R()-.5)*shake+bob,0));cam.quaternion.copy(view.q);const s=VIEWS[vkey]?.s,g=s?G[s]:null,y=g?g.rotation.y:0,o=g?g.localToWorld(V(...VIEWS[vkey].t)):V(0,0,-3);sun.target.position.lerp(o,.12);sun.position.copy(sun.target.position).add(V(-2.6,7,3.6).applyAxisAngle(V(0,1,0),y));const lv=cur==='hub'||vkey==='counter'||vkey==='title';lamps.forEach(l=>l.visible=lv);moveTags();coachTick(dt);re.render(sc,cam);if(!window.__hold)requestAnimationFrame(frame)}
/* 첫 화면 */
const show0=group(CT,0,0,-.35);['heart','smile','cat','berry','flower','ghost'].forEach((m,i)=>{const s=candy({id:m,design:ideal(m),form:'cut'},1.35);s.position.set([-1.15,-.38,.4,1.16,-.78,.78][i],i<4?.44:.42,i<4?0:.75);s.rotation.set(-.2,[.2,.06,-.06,-.2,.14,-.14][i],0);show0.add(s)});
function menu0(){const go_=()=>{started=true;$('title').hidden=true;show0.visible=false;cur='hub';if(S.phase==='close'){settle();return}STN.hub.sync();ui();look('hub')};panel(S.day>1||S.gal.length?`${S.day}일째, ${won(S.money)}`:'내 사탕 가게가 생겼어요','재료부터 포장까지, 전부 직접 골라서 만들어요.',row(btn('배합 노트',notes,{cls:'soft grow'}),btn(S.day>1||S.phase!=='morning'?'이어서 하기':'시작하기',go_,{cls:'grow'})),S.day===1&&!S.gal.length&&S.phase==='morning'&&row(btn('저장 불러오기',importSave,{cls:'soft grow'})))}
if(S.day===1&&!S.visit.length&&S.phase==='morning')planDay();else if(S.phase==='morning'&&!S.visit.length)planDay();
weather();boardUp();benchVis();menu0();size();view=goal('title');
addEventListener('resize',size);const ro=new ResizeObserver(()=>size());ro.observe($('dock'));ro.observe($('coach'));document.fonts?.ready.then(()=>boardUp());
requestAnimationFrame(frame);
