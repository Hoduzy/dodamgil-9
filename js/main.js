/* 시작과 매 프레임 */
const C0=$('c');let pid=null;
C0.addEventListener('pointerdown',e=>{audio();if(pid!==null||paper||!started)return;if(moving&&cur!=='hub')return;pid=e.pointerId;try{C0.setPointerCapture(pid)}catch(x){}if(!busy)STN[cur].down?.(e)});
C0.addEventListener('pointermove',e=>{if(e.pointerId===pid&&!busy)STN[cur].move?.(e)});
const lift=e=>{if(e.pointerId!==pid)return;pid=null;if(!busy)STN[cur].up?.(e)};C0.addEventListener('pointerup',lift);C0.addEventListener('pointercancel',lift);
// 시간이 흐르는 것: 냄비, 식힘판, 손님, 배달, 진열장
function sim(dt){if(!started||paper)return;simDeliv(dt);if(S.phase!=='open')return;simPots(dt);simSlab(dt);simVisit(dt);simShelf(dt)}
const keyD=V(-1.9,6.4,3.2);let keyS=0;function aimKey(){const v=VIEWS[vkey],g=v?.s?G[v.s]:null,k=!g?6:v.s==='counter'||v.s==='shelf'?3.6:v.s==='door'?4:3.2,o=vkey==='title'?V(1,0,0):g?g.localToWorld(V(...v.t)):V(-1.5,0,0);if(keyS!==k){keyS=k;Object.assign(sun.shadow.camera,{left:-k,right:k,top:k,bottom:-k,near:.5,far:20});sun.shadow.camera.updateProjectionMatrix()}sun.target.position.lerp(o,moving?.12:.3);sun.position.copy(sun.target.position).add(vkey==='shelf'?V(-1.6,6,-4):keyD)}
// 기기가 버거워하면 해상도를 조금씩 낮춘다
let slowT=0,slowN=0;function pace(ms){if(!started||document.hidden||ms>400)return;slowT+=ms;if(++slowN<90)return;const a=slowT/slowN;slowT=slowN=0;if(a>30&&dpr>1){dpr=Math.max(1,dpr-.25);re.setPixelRatio(dpr);size()}}
let t0=0,nt=0;function frame(now){pace(now-t0);const dt=Math.min(.05,(now-t0)/1000);t0=now;for(const t of[...TW]){t.t+=dt*1000;const k=Math.min(1,t.t/t.ms);t.f(k>=1?1:t.e(k));if(k>=1){TW.delete(t);t.r()}}
 sim(dt);STN[cur]?.tick?.(dt);if(cur==='pots'||cur==='hub'||cur==='slab')pots.forEach((o,i)=>drawPot(o,i,dt));if(cur==='hub')drawPud();if(cur==='counter'||cur==='hub'){tickRain(dt);tickWho(dt)}nt+=dt;if(nt>.4){nt=0;if(started)nav()}
 for(let i=0;i<PN;i++){const p=pv[i];if(p.l<=0)continue;p.l-=dt;p.v.y-=dt*4*p.k;pp[i*3]+=p.v.x*dt;pp[i*3+1]+=p.v.y*dt;pp[i*3+2]+=p.v.z*dt;if(p.l<=0)pp[i*3+1]=-99}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 shake=calm?0:shake*.88;const sk=shake*sclOf(vkey);cam.position.copy(view.p).add(V((R()-.5)*sk,(R()-.5)*sk+bob,0));cam.quaternion.copy(view.q);aimKey();moveTags();coachTick(dt);re.render(sc,cam);if(!window.__hold)requestAnimationFrame(frame)}
/* 첫 화면: 손님 쪽에서 본 가게와 달래 */
const dal=noSh(mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false,map:file('people/dallae_1.webp',{rep:0,f:t=>{const w=2.05,h_=w*t.image.height/t.image.width;dal.scale.set(w,h_,1);dal.position.set(1.7,2.55-h_/2,4.15)}})})));dal.rotation.y=PI*.72;
const show0=group(sc,2.6,0,-1.5);function dress(){mesh(rbox(5.6,.06,1.5,.02),woodD,0,.03,0,show0);blob(show0,0,0,6.6,2.1,.006);['heart','smile','flower','cat','berry','melon'].forEach((m,i)=>{const o={id:'m'+i,design:ideal(m)};for(let k=0;k<5;k++){const c=candy(o,.92);c.rotation.set(k>3?-1.15:-PI/2,0,i+k*1.3,'YXZ');c.position.set((i-2.5)*.9+Math.cos(k*1.57+i)*.2,k>3?.3:.145,Math.sin(k*1.57+i)*.34);show0.add(c)}})}
function menu0(){const go_=()=>{started=true;document.body.classList.remove('intro');$('title').hidden=true;show0.visible=dal.visible=false;wallSign.visible=true;cur='hub';if(S.phase==='close'){settle();return}STN.hub.sync();ui();if(S.day===1&&S.phase==='morning'&&S.lv===1)openUp();else look('hub')},old=S.day>1||S.phase!=='morning'||S.gal.length;panel('',old?`${S.day}일째, 가게 ${S.lv}단계`:'재료를 끓이고, 그림을 빚고, 잘라서 단면을 확인하세요.',row(btn(old?'이어서 하기':'시작하기',go_,{cls:'grow big'})),row(btn('배합 노트',notes,{cls:'soft grow'}),!old&&btn('저장 불러오기',importSave,{cls:'soft grow'})))}
if(S.phase==='morning'&&!S.visit.length)planDay();benchVis();layoutPots();document.body.classList.add('intro');
// 가게 그림을 다 받을 때까지 진행 막대를 보여준다
const loadBar=h('i'),loading=()=>{loadBar.style.width=Math.round(LD.d/LD.n*100)+'%';if(LD.d<LD.n)return;LD.on=null;if(LD.bad){panel('가게를 다 불러오지 못했어요','인터넷 연결을 확인하고 다시 열어주세요.',row(btn('다시 열기',()=>location.reload(),{cls:'grow'})));return}boot()};
panel('','가게 문을 여는 중이에요',h('u',{cls:'lv'},loadBar));size();view=goal('title');LD.on=loading;
async function boot(){await Promise.race([document.fonts?.ready,wait(2500)]);dress();weather();signUp();boardUp();syncShelf();menu0();size();view=goal('title');t0=performance.now();requestAnimationFrame(frame);$('veil').classList.add('off')}
addEventListener('resize',size);const ro=new ResizeObserver(()=>size());ro.observe($('dock'));ro.observe($('coach'));if(LD.d>=LD.n)loading();
