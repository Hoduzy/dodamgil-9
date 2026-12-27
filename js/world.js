/* 3D 가게: 방, 자리, 카메라, 입력, 소리, 사탕 모형 */
const $=i=>document.getElementById(i),T3=window.THREE,wait=ms=>new Promise(r=>setTimeout(r,ms)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ── 소리 ── */
let AC;const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
function snd(f,d=.15,type='sine',v=.12,to=f){if(!AC||S.mute)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start();o.stop(t+d)}
function noise(d=.07,v=.5,f=3000){if(!AC||S.mute)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(R()*2-1)*(1-i/n)**3;const s=AC.createBufferSource(),g=AC.createGain(),q=AC.createBiquadFilter();q.frequency.value=f;s.buffer=b;g.gain.value=v;s.connect(q).connect(g).connect(AC.destination);s.start()}
const chop=()=>{noise(.07,.5,6000);snd(1500+R()*500,.08,'triangle',.15,700)},pour=()=>noise(.5,.25,1400),coin=()=>{snd(1180,.1,'square',.05);setTimeout(()=>snd(1560,.25,'square',.05),80)},bell=()=>{snd(880,.35,'sine',.12);setTimeout(()=>snd(660,.5,'sine',.12),170)};
const chime=n=>[0,4,7,12,16,19].slice(0,3+n).forEach((k,i)=>setTimeout(()=>snd(520*2**(k/12),.35,'triangle',.13),i*85));

if(!T3){document.querySelector('#panel h2').textContent='3D를 불러오지 못했어요';document.querySelector('#panel p').textContent='인터넷 연결을 확인하고 다시 열어주세요.';throw new Error('three.js 없음')}
/* ── 기본 ── */
const V=(x,y,z)=>new T3.Vector3(x,y,z),re=new T3.WebGLRenderer({canvas:$('c'),antialias:true});
re.setPixelRatio(Math.min(devicePixelRatio||1,2));re.shadowMap.enabled=true;re.shadowMap.type=T3.PCFSoftShadowMap;
const sc=new T3.Scene();sc.background=new T3.Color('#7d1a3a');const cam=new T3.PerspectiveCamera(46,1,.1,80);
{const e=new T3.Scene();e.background=new T3.Color('#a8747c');[[0,5,-1.5,6,.2,1.4,3.4],[-5,2,3,.2,4,3,5],[5,1,2,.2,3,2,2.5]].forEach(a=>{const m=new T3.Mesh(new T3.BoxGeometry(a[3],a[4],a[5]),new T3.MeshBasicMaterial({color:new T3.Color(a[6],a[6],a[6]*.92)}));m.position.set(a[0],a[1],a[2]);e.add(m)});const p=new T3.PMREMGenerator(re);sc.environment=p.fromScene(e,.03).texture}
sc.add(new T3.HemisphereLight('#fff4e4','#b25a70',.55));
const sun=new T3.DirectionalLight('#fff0d8',1.55);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.5,far:18});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
const std=(c,o={})=>new T3.MeshStandardMaterial({color:c,roughness:.6,envMapIntensity:.55,...o}),gloss=(c,o={})=>new T3.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:.6,clearcoatRoughness:.16,envMapIntensity:.5,...o});
const mesh=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(...a)=>new T3.BoxGeometry(...a),cyl=(a,b,h,n=36,o=false)=>new T3.CylinderGeometry(a,b,h,n,1,o),ball=(r,n=16)=>new T3.SphereGeometry(r,n,n*.7|0);
const group=(p,x=0,y=0,z=0)=>{const g=new T3.Group();g.position.set(x,y,z);p.add(g);return g};
const cvTex=cv=>{const t=new T3.CanvasTexture(cv);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t},rep=t=>{t.wrapS=t.wrapT=T3.RepeatWrapping;return t};
const tex=(w,h,f,rx=1,ry=1)=>{const c=newCv(w,h);f(c.getContext('2d'),w,h);const t=rep(cvTex(c));t.repeat.set(rx,ry);return t};
const noSh=o=>{o.castShadow=o.receiveShadow=false;return o},clearG=g=>{while(g.children.length)g.remove(g.children[0])};
const marble=std('#fff1ec',{roughness:.25,envMapIntensity:.4,map:tex(512,512,(c,w)=>{c.fillStyle='#f6eee8';c.fillRect(0,0,w,w);for(let i=0;i<16;i++){c.strokeStyle=`rgba(150,110,120,${.05+R()*.12})`;c.lineWidth=1+R()*5;c.beginPath();let x=R()*w,y=0;c.moveTo(x,y);while(y<w){x+=(R()-.42)*70;y+=36;c.lineTo(x,y)}c.stroke()}},2,1)});
const wood=std('#fff',{roughness:.65,map:tex(256,256,(c,w)=>{c.fillStyle='#a9623a';c.fillRect(0,0,w,w);for(let i=0;i<50;i++){c.fillStyle=`rgba(80,35,15,${R()*.16})`;c.fillRect(0,R()*w,w,1+R()*5)}})});
const tileTex=(rx,ry)=>tex(256,256,(c)=>{c.fillStyle='#8f1c40';c.fillRect(0,0,256,256);for(let i=0;i<2;i++)for(let k=-1;k<2;k++){c.fillStyle=['#d8416a','#cf3a63'][(i+k+2)%2];c.beginPath();c.roundRect(k*128+i*64+3,i*128+3,122,122,8);c.fill()}},rx,ry);
const brass=std('#d9a13a',{metalness:.85,roughness:.28,envMapIntensity:1.3}),steel=std('#d8dbe2',{metalness:.85,roughness:.25,envMapIntensity:1.2}),glass=new T3.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.2,roughness:.05,side:2,depthWrite:false}),dark=std('#5a1030',{roughness:.5});
/* ── 방 ── 1단위는 약 25cm. 탁자 윗면이 y=0 */
const FL=-3.4,TOP=6.6;
{const f=noSh(mesh(new T3.PlaneGeometry(23,26),std('#fff',{roughness:.55,map:tex(256,256,c=>{for(let i=0;i<4;i++){c.fillStyle=(i%3===0)?'#f7e3d3':'#e59aa6';c.fillRect((i%2)*128,(i>>1)*128,128,128)}},8,9)}),0,FL,-1.5));f.rotation.x=-PI/2;f.receiveShadow=true;
 const w=(x,z,ry,len)=>{const p=noSh(mesh(new T3.PlaneGeometry(len,TOP-FL),std('#fff',{roughness:.35,map:tileTex(len/2.2,2.2)}),x,(TOP+FL)/2,z));p.rotation.y=ry;p.receiveShadow=true};w(11.3,-1.5,-PI/2,26);w(-11.3,-1.5,PI/2,26);w(0,11.3,PI,23);w(0,-14.3,0,23);w(7.6,-9.4,0,7.6)}
const lamps=[[-5,2],[3,2],[-1,-4]].map(([x,z])=>{const g=group(sc,x,4.6,z);mesh(cyl(.02,.02,2.4,6),dark,0,1.4,0,g);mesh(new T3.ConeGeometry(.7,.6,28,1,true),std('#ffcf33',{side:2,roughness:.4}),0,0,0,g);noSh(mesh(ball(.2),new T3.MeshBasicMaterial({color:'#fff6d8'}),0,-.2,0,g));return g});
/* ── 자리 ── */
const G={};function station(k,x,z,yaw,w,depth=5.4){const g=group(sc,x,0,z);g.rotation.y=yaw;if(w){noSh(mesh(box(w,.3,depth),marble,0,-.15,.1,g)).receiveShadow=true;noSh(mesh(box(w-.3,-FL-.3,depth-.4),wood,0,(FL-.3)/2,.1,g)).receiveShadow=true}G[k]=g;g.updateMatrixWorld(true);return g}
station('counter',-3,-7,0,13.6,3.4);station('door',7.4,-6.6,0,0);station('pots',8,1.2,-PI/2,8.6);station('slab',5.6,8,PI,7.6);station('bench',-3.6,8,PI,10);station('pack',-8,4.4,PI/2,6.4);station('shelf',-8,-3.2,PI/2,6.6);
const shelf=(p,x,y,z,w,cols)=>{noSh(mesh(box(w,.1,.7),wood,x,y,z,p));const n=Math.floor(w/.86),bg=ball(.085,8);for(let i=0;i<n;i++){const jx=x-(n-1)*.43+i*.86,im=new T3.InstancedMesh(bg,gloss(cols[i%cols.length]),34),m=new T3.Matrix4();for(let k=0;k<34;k++){const a=k*2.4,r=.17*Math.sqrt((k%9)/9);m.setPosition(jx+Math.cos(a)*r,y+.13+(k/9|0)*.13,z+Math.sin(a)*r);im.setMatrixAt(k,m)}im.frustumCulled=false;p.add(im);noSh(mesh(cyl(.27,.27,.66,20,true),glass,jx,y+.38,z,p));noSh(mesh(cyl(.28,.28,.09,20),brass,jx,y+.75,z,p))}};
{const c=['#e2264d','#ffc928','#f28a2e','#ff8fb3','#7a86e8','#fff2dc'];shelf(G.pots,0,3.1,-2.8,7.6,c);shelf(G.slab,0,3.3,-2.8,6.8,c.slice(2).concat(c));shelf(G.pack,0,3.2,-2.8,5.8,c.slice(3).concat(c))}
/* ── 카메라 ── 자리마다 보여야 할 폭(w)과 높이(h)에 맞춰 거리를 정한다 */
const VIEWS={title:{s:'counter',t:[0,1.25,-.6],d:[0,.16,1],w:3.6,h:3.2},counter:{s:'counter',t:[0,1.7,-1],d:[0,.13,1],w:3.3,h:3.3},door:{s:'door',t:[0,-1.3,-1],d:[-.05,.62,1],w:4,h:3.8},pots:{s:'pots',t:[0,.1,.7],d:[0,1.3,1],w:5.75,h:4.3},slab:{s:'slab',t:[0,.1,-.35],d:[0,1.25,1],w:4.4,h:4.7},
 color:{s:'bench',t:[0,0,.15],d:[0,1.3,1],w:4.4,h:3},pull:{s:'bench',t:[0,1.2,-1.5],d:[.06,.1,1],w:2.9,h:4.2},build:{s:'bench',t:[0,.2,0],d:[0,1,.24],w:2.7,h:2.62},roll:{s:'bench',t:[0,0,.1],d:[0,1,.62],w:5,h:2.4},cut:{s:'bench',t:[.35,.1,.75],d:[.42,1,.95],w:3.9,h:3.5},pop:{s:'bench',t:[0,0,.1],d:[0,1,.35],w:3.2,h:3.2},cane:{s:'bench',t:[0,0,0],d:[0,1,.3],w:3.2,h:3.7},
 pack:{s:'pack',t:[0,.75,.1],d:[0,.45,1],w:3.6,h:3},shelf:{s:'shelf',t:[0,2.05,-1],d:[0,.12,1],w:4.5,h:5.2}};
let W=1,H=1,pad={t:90,b:170,l:0,r:0},vkey='title',view=null,moving=false,busy=false,shake=0,yaw=.16,bob=0;
function goal(k){if(k==='hub')return{p:V(-.6,2.6,2.6),q:new T3.Quaternion().setFromEuler(new T3.Euler(-.2,yaw,0,'YXZ'))};const v=VIEWS[k],g=G[v.s],f=2*Math.tan(cam.fov*PI/360),uw=Math.max(160,W-pad.l-pad.r),uh=Math.max(160,H-pad.t-pad.b),d=Math.max(v.w*H/uw,v.h*H/uh)/f,t=g.localToWorld(V(...v.t)),p=g.localToWorld(V(...v.t).add(V(...v.d).normalize().multiplyScalar(d)));return{p,q:new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().lookAt(p,t,V(0,1,0)))}}
function size(){W=innerWidth;H=innerHeight;re.setSize(W,H,false);cam.aspect=W/H;cam.fov=vkey==='hub'?(W/H<.8?72:52):W/H<.8?50:40;const d=$('dock').getBoundingClientRect(),wide=matchMedia('(min-aspect-ratio:6/5) and (min-width:700px)').matches;pad=wide?{t:vkey==='title'?$('title').getBoundingClientRect().bottom+4:92,b:16,l:0,r:360}:{t:vkey==='title'?$('title').getBoundingClientRect().bottom+4:vkey==='hub'?0:96,b:vkey==='hub'?0:H-d.top+6,l:0,r:0};const cb=$('coach');if(!cb.hidden&&vkey!=='hub')pad.t=Math.max(pad.t,cb.getBoundingClientRect().bottom+8);cam.setViewOffset(W,H,(pad.r-pad.l)/2,(pad.b-pad.t)/2,W,H);cam.updateProjectionMatrix();if(!moving)view=goal(vkey)}
const ease=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,back=t=>1+2.7*((t-1)**3)+1.7*((t-1)**2),lin=t=>t,TW=new Set();
const tween=(ms,f,e=ease)=>new Promise(r=>TW.add({t:0,ms:Math.max(1,ms),f,e,r}));
let trip=0;async function look(k,ms){if(k===vkey&&!moving&&view)return size();const id=++trip,a={p:cam.position.clone(),q:cam.quaternion.clone()},same=VIEWS[k]?.s===VIEWS[vkey]?.s&&k!=='title';vkey=k;moving=true;size();const m=a.p.clone().add(goal(k).p).multiplyScalar(.5);if(!same){m.multiplyScalar(.55);m.y=Math.min(3.6,m.y)}
 await tween(calm?1:ms||(same?550:950),t=>{if(id!==trip)return;const b=goal(k),x=1-t;view={p:a.p.clone().multiplyScalar(x*x).add(m.clone().multiplyScalar(2*x*t)).add(b.p.clone().multiplyScalar(t*t)),q:a.q.clone().slerp(b.q,t)};bob=same||calm?0:Math.sin(t*PI*5)*.09*Math.sin(t*PI)});if(id===trip){moving=false;bob=0;view=goal(k)}}
/* ── 입력 ── */
const ray=new T3.Raycaster(),nd=new T3.Vector2(),cast=e=>{nd.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(nd,cam);return ray};
function on(e,s,ax,c){const r=cast(e).ray.clone().applyMatrix4(G[s].matrixWorld.clone().invert()),p=r.intersectPlane(new T3.Plane(ax==='y'?V(0,1,0):V(0,0,1),-c),V(0,0,0));return p||V(99,0,99)}
const hit=(e,list)=>cast(e).intersectObjects(list,true)[0];
const at=(s,x,y,z)=>G[s].localToWorld(V(x,y,z)),scr=v=>{const p=v.clone().project(cam);return[(p.x+1)/2*W,(1-p.y)/2*H,p.z]};
/* ── 반짝이 ── */
const PN=160,pg=new T3.BufferGeometry(),pp=new Float32Array(PN*3).fill(-99),pc=new Float32Array(PN*3),pv=[...Array(PN)].map(()=>({l:0,v:V(0,0,0)}));let pi=0;
pg.setAttribute('position',new T3.BufferAttribute(pp,3));pg.setAttribute('color',new T3.BufferAttribute(pc,3));
{const p=new T3.Points(pg,new T3.PointsMaterial({size:.2,vertexColors:true,transparent:true,depthWrite:false,map:tex(64,64,c=>{c.fillStyle='#fff';c.translate(32,32);c.beginPath();for(let i=0;i<8;i++){const r=i%2?9:30;c.lineTo(Math.cos(i*PI/4)*r,Math.sin(i*PI/4)*r)}c.fill()})}));p.frustumCulled=false;sc.add(p)}
function burst(p,cols,n=30,v=2.4){while(n--){const k=pi++%PN,c=new T3.Color(pick(cols));pp.set([p.x,p.y,p.z],k*3);pc.set([c.r,c.g,c.b],k*3);pv[k].l=.6+R()*.7;pv[k].v.set((R()-.5)*v,R()*v,(R()-.5)*v)}}
/* ── 사탕 모형 ── */
const disc=new T3.CircleGeometry(1,36),tube1=cyl(1,1,1,32,true);
const looks=new Map();function lookOf(o){const k=o.key||(o.key='k'+o.id+'_'+(S.id++));if(!looks.has(k)){if(looks.size>40){const[a,b]=looks.entries().next().value;b.face.map.dispose();b.side.map.dispose();looks.delete(a)}looks.set(k,{face:gloss('#fff',{map:cvTex(section(newCv(256),o.design,{warp:o.warp||0})),transparent:true}),side:gloss('#fff',{map:rep(cvTex(skin(newCv(64),o.design)))})})}return looks.get(k)}
function slice(face,side,r,h){const g=new T3.Group(),s=mesh(tube1,side,0,0,0,g);s.scale.set(r,h,r);s.rotation.x=PI/2;const a=mesh(disc,face,0,0,h/2,g);a.scale.setScalar(r*1.02);const b=mesh(disc,face,0,0,-h/2,g);b.scale.setScalar(r*1.02);b.rotation.y=PI;return g}
function ropeGeo(pts,r,tw=.9,rad=12){const cv=new T3.CatmullRomCurve3(pts,false,'centripetal'),n=Math.min(220,Math.max(12,pts.length*4)),g=new T3.TubeGeometry(cv,n,r,rad),u=g.attributes.uv,L=cv.getLength();for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L*tw+u.getY(i)*2,0);return g}
const spiral=(turn,r,y=0)=>{const p=[];for(let a=.6;a<=turn*2*PI+.001;a+=.35){const q=r*(.35+a/PI*.98);p.push(V(Math.cos(a)*q,y,Math.sin(a)*q))}return p.length>1?p:[V(.1,y,0),V(.12,y,0)]};
function candy(o,s=1){const l=lookOf(o);if(o.form==='pop'){const g=new T3.Group(),b=group(g);mesh(ropeGeo(spiral(o.turn||2.4,.13*s),.13*s,1.6),l.side,0,0,0,b);b.rotation.x=PI/2;mesh(cyl(.035*s,.035*s,1.9*s,8),std('#fffaf0'),0,-1.35*s,0,g);return g}
 if(o.form==='cane'){const g=new T3.Group(),q=o.curve||[[0,-1],[0,.4],[.3,.8],[.6,.4]];mesh(ropeGeo(q.map(p=>V(p[0]*.55*s,p[1]*.55*s,0)),.11*s,1.6),l.side,0,0,0,g);return g}
 return slice(l.face,l.side,.32*s,.18*s)}
