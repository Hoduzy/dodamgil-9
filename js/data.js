/* 가게 데이터: 단계, 메뉴, 재료, 손님, 확률. 숫자를 바꾸면 게임 균형이 바뀐다. */
const PI=Math.PI,R=Math.random,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[R()*a.length|0],ramp=(v,a,b)=>clamp((v-a)/(b-a));
const won=n=>Math.round(n).toLocaleString('ko-KR')+'원',shuf=a=>[...a].sort(()=>R()-.5);

/* ── 도형 ── */
function soft(p,n,q=.25){while(n--)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*(1-q)+b[0]*q,a[1]*(1-q)+b[1]*q],[a[0]*q+b[0]*(1-q),a[1]*q+b[1]*(1-q)]]});return p}
function resample(p,n=30){const q=[...p,p[0]],d=[0];for(let i=1;i<q.length;i++)d.push(d[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const L=d.at(-1),o=[];let k=0;for(let i=0;i<n;i++){const s=L*i/n;while(d[k+1]<s)k++;const t=(s-d[k])/((d[k+1]-d[k])||1);o.push([lerp(q[k][0],q[k+1][0],t),lerp(q[k][1],q[k+1][1],t)])}return o}
const ring=(n,a=1,b=1)=>[...Array(n)].map((_,i)=>[a*Math.cos(i*2*PI/n),b*Math.sin(i*2*PI/n)]);
const SHAPES={
 heart:resample([...Array(60)].map((_,i)=>{const t=-i*2*PI/60;return[Math.sin(t)**3*1.08,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.4)/15.4]}),40),
 dot:ring(28),face:ring(28,1.12,.9),oval:ring(24,.75,1.1),
 tri:resample(soft([[-1,-.85],[1,-.85],[0,1.4]],3,.13)),
 vee:resample(soft([[-1.15,.6],[1.15,.6],[0,-1.2]],2)),
 berry:resample(soft([[-1.05,.45],[-.55,.95],[.55,.95],[1.05,.45],[0,-1.3]],3)),
 leaf:resample(soft([[-.6,-.7],[.6,-.7],[0,1.4]],2)),
 ghost:resample(soft([[-.85,-1],[-.9,.5],[-.4,1.1],[.4,1.1],[.9,.5],[.85,-1],[.45,-.65],[0,-1],[-.45,-.65]],3),40),
 sq:resample(soft([[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]],3,.12)),
 drop:resample(soft([[0,1.5],[.75,.1],[.7,-.65],[0,-1],[-.7,-.65],[-.75,.1]],2,.2)),
 star:resample(soft([...Array(10)].map((_,i)=>{const r=i%2?.55:1.2,a=PI/2+i*PI/5;return[r*Math.cos(a),r*Math.sin(a)]}),2,.14),40),
 half:resample(soft([[-1.05,.45],[1.05,.45],[.75,-.4],[0,-.7],[-.75,-.4]],2,.16))
};
const TOOLS=[['heart','하트'],['dot','동그라미'],['tri','세모'],['leaf','잎사귀'],['drop','물방울'],['star','별'],['half','반달'],['sq','네모']]; // 열리는 단계는 REQ의 t_이름

/* ── 기본 메뉴 ── p: [이름, 모양, 색, 크기, x, y, 바깥쪽으로 회전] / 띠는 [이름,'line',색,굵기,[[x,y]…]]. lv는 열리는 단계 */
const MENU={
 heart:{n:'하트',price:500,lv:1,base:'#fff6e8',coat:'#d9243f',p:[['body','heart','#d9243f',.56,0,-.02]]},
 smile:{n:'스마일',price:650,lv:2,base:'#fff6e8',coat:'#ffc928',p:[['face','dot','#ffd234',.78,0,0],['eye','oval','#2e1a1c',.12,-.26,.2],['eye','oval','#2e1a1c',.12,.26,.2],['mouth','line','#2e1a1c',.1,[[-.4,-.14],[-.24,-.34],[0,-.42],[.24,-.34],[.4,-.14]]]]},
 flower:{n:'꽃',price:750,lv:3,base:'#fff6e8',coat:'#f27a9d',p:[0,1,2,3,4].map(i=>['petal','dot','#f27a9d',.27,.44*Math.cos(PI/2+i*PI*.4),.44*Math.sin(PI/2+i*PI*.4)]).concat([['core','dot','#ffc928',.24,0,0]])},
 melon:{n:'수박',price:850,lv:7,base:'#fff6e8',coat:'#2f8a43',p:[['flesh','dot','#e8354c',.78,0,0]].concat([0,1,2,3,4].map(i=>['seed','oval','#2e1a1c',.09,.45*Math.cos(PI/2+i*PI*.4),.45*Math.sin(PI/2+i*PI*.4)]))},
 berry:{n:'딸기',price:900,lv:7,base:'#fff6e8',coat:'#e0304a',p:[['body','berry','#e0304a',.56,0,-.14],['leaf','leaf','#4a9b45',.2,-.3,.5,1],['leaf','leaf','#4a9b45',.2,0,.58,1],['leaf','leaf','#4a9b45',.2,.3,.5,1],['seed','oval','#ffe08a',.07,-.22,.08],['seed','oval','#ffe08a',.07,.22,.08],['seed','oval','#ffe08a',.07,0,-.25]]},
 cat:{n:'고양이',price:1000,lv:8,base:'#fff6e8',coat:'#f0953c',p:[['ear','tri','#d96d1c',.27,-.35,.45,1],['ear','tri','#d96d1c',.27,.35,.45,1],['face','face','#f59a3a',.54,0,-.14],['eye','oval','#2e1a1c',.1,-.24,-.06],['eye','oval','#2e1a1c',.1,.24,-.06],['nose','vee','#ff7f9d',.09,0,-.24]]},
 ghost:{n:'유령',price:1100,lv:10,base:'#5a6ee0',coat:'#3d4cb8',p:[['body','ghost','#fffaf0',.62,0,-.02],['eye','oval','#2b2350',.11,-.2,.14],['eye','oval','#2b2350',.11,.2,.14],['mouth','dot','#2b2350',.1,0,-.16],['cheek','dot','#ff9cb8',.09,-.38,-.06],['cheek','dot','#ff9cb8',.09,.38,-.06]]}
};
const MODS=[{t:'하트를 아주 크게',m:'heart',k:'body',s:1.3},{t:'귀는 아주 크게',m:'cat',k:'ear',s:1.4},{t:'눈은 왕눈이로',m:'cat',k:'eye',s:1.8},{t:'씨앗은 굵직하게',m:'melon',k:'seed',s:1.8},{t:'이파리는 풍성하게',m:'berry',k:'leaf',s:1.45},{t:'가운데를 크게',m:'flower',k:'core',s:1.45},{t:'입을 크게 벌린 유령으로',m:'ghost',k:'mouth',s:1.8},{t:'눈을 크게',m:'smile',k:'eye',s:1.6}];

/* ── 가게 단계 ── REQ: 기능이 열리는 단계. NEED[n]: n단계에서 다음 단계로 가는 데 필요한 별(손님마다 1~3개) */
const REQ={lemon:2,dye_y:2,dye_k:2,lumps:2,t_dot:2,t_line:2,rib:3,pull:4,mods:4,acid:5,grape:5,sour:5,sweet:5,door:6,box:6,dye_b:7,milk:7,t_tri:7,t_leaf:7,t_drop:7,t_star:7,t_half:7,t_sq:7,heat:8,crisp:8,chewy:8,shelf:9,mint:9,sug2:9,pop:10,stripe:10,roles:10,jar:11,label:11,ginger:11,sug4:12,pot2:12,bulk:12,mold:13,free:13,dye_w:13,clear:13,rich:13,cane:14,ev:14,own:15};
const NEED=[0,1,3,4,4,5,5,6,6,6,7,7,8,8,9],LVMAX=15;
const LEVELS=[,
 {t:'문을 연 작은 사탕 가게',i:[['하트 사탕','딸기 맛, 빨강 색소']]},
 {t:'웃는 얼굴이 생겼어요',i:[['스마일 사탕','동그라미를 놓고 띠를 그어 표정을 만들어요'],['노랑과 검정 색소','반죽을 더 떼어 색을 나눠 써요'],['레몬즙','새로운 맛']],first:{m:'smile'}},
 {t:'리본을 들여왔어요',i:[['리본 여섯 가지','손님이 색을 부탁하기도 해요'],['꽃 사탕','꽃잎 다섯 장과 가운데']],first:{m:'flower',rib:1}},
 {t:'반죽을 직접 늘려요',i:[['늘리기','고리에 걸고 당기면 반죽이 하얘져요'],['은빛, 금빛, 무지개','많이 늘리면 값이 몇 배로 뛰기도 해요'],['세심한 부탁','“눈을 크게” 같은 말을 하는 손님이 와요']],first:{mod:1}},
 {t:'맛을 고르는 손님',i:[['산미료','한 꼬집이면 새콤해져요'],['포도즙','새로운 맛'],['취향','새콤하게, 달콤하게 부탁해요']],first:{tag:'sour'}},
 {t:'재료를 직접 들여와요',i:[['문 앞','재료 상자를 받고 새로 주문해요'],['종이상자','새로운 포장'],['재고','이제 쓴 만큼 재료가 줄어요']],first:{cont:'box'}},
 {t:'색과 모양이 늘었어요',i:[['파랑 색소','섞으면 초록과 보라가 나와요'],['도형 여섯 가지','세모, 잎사귀, 물방울, 별, 반달, 네모'],['수박과 딸기 사탕','새 메뉴'],['우유','새로운 맛']],first:{m:'melon'}},
 {t:'불을 직접 다뤄요',i:[['불 조절','온도에 따라 쫀득하거나 바삭해져요'],['식감 부탁','쫀득하게, 바삭하게'],['고양이 사탕','새 메뉴']],first:{tag:'chewy'}},
 {t:'진열장을 들였어요',i:[['진열장','남은 사탕이 저절로 팔려요'],['설탕 2스푼','한 번에 막대 두 줄'],['민트즙','새로운 맛']]},
 {t:'막대사탕을 말아요',i:[['막대사탕','빙글빙글 말아서 막대를 꽂아요'],['줄무늬','겉, 바탕, 줄무늬 색을 따로 골라요'],['유령 사탕','새 메뉴']],first:{kind:'stripe',form:'pop'}},
 {t:'선물 가게가 됐어요',i:[['유리병','새로운 포장'],['라벨','손님이 부탁한 말을 써 줘요'],['생강즙','새로운 맛']],first:{cont:'jar',label:1}},
 {t:'주방이 넓어졌어요',i:[['두 번째 냄비','동시에 두 가지를 끓여요'],['설탕 4스푼','막대 여섯 줄이 한 번에'],['큰 주문','100개를 찾는 손님이 와요']],first:{kind:'bulk'}},
 {t:'정답 없는 주문',i:[['직접 빚기','조각을 손으로 눌러 모양을 바꿔요'],['마음대로 주문','손님 이야기를 듣고 상상해서 만들어요'],['하양 색소','파스텔 색을 만들어요']],first:{kind:'free'}},
 {t:'골목의 명물',i:[['지팡이 사탕','마음대로 구부려요'],['날씨와 행사','비, 무더위, 축제, 결혼식에 따라 손님이 달라져요']],first:{kind:'stripe',form:'cane'}},
 {t:'나만의 사탕 가게',i:[['내 메뉴','직접 만든 사탕에 이름과 가격을 붙여 팔아요']]}
];

/* ── 맛 ── */
const FLAV={straw:{n:'딸기',c:'#ff6f86',sour:.2},lemon:{n:'레몬',c:'#ffe14a',sour:.5},grape:{n:'포도',c:'#8a5bc4',sour:.15},milk:{n:'우유',c:'#fffaf0',sour:0},mint:{n:'민트',c:'#7fdcc0',sour:0},ginger:{n:'생강',c:'#d9a04a',sour:0}};
const TAGS={
 sour:{t:'새콤하게',f:p=>ramp(p.sour,.28,.55),bad:'덜 새콤해요',no:'sweet'},
 sweet:{t:'시지 않고 달콤하게',f:p=>1-ramp(p.sour,.25,.5),bad:'생각보다 셔요',no:'sour'},
 crisp:{t:'바삭하게 부서지게',f:p=>ramp(1-p.chewy,.45,.66),bad:'바삭하지가 않아요',no:'chewy'},
 chewy:{t:'쫀득하게',f:p=>ramp(p.chewy,.3,.52),bad:'쫀득한 맛이 없어요',no:'crisp'},
 clear:{t:'유리처럼 맑게',f:p=>ramp(p.clear,.4,.68),bad:'맑지 않고 탁해요',no:'rich'},
 rich:{t:'향은 아주 진하게',f:p=>ramp(p.fruit,.4,.95),bad:'향이 약해요',no:'clear'}
};
const DYES={r:{n:'빨강',c:'#e81e46'},y:{n:'노랑',c:'#ffc81e'},b:{n:'파랑',c:'#1f5ee0'},k:{n:'검정',c:'#24141c'},w:{n:'하양',c:'#ffffff'}};

/* ── 정답 없는 주문 ── want: [색 계열, 최소 비율, 손님이 하는 말] */
const THEMES=[
 {n:'우리 강아지',say:'우리 강아지 닮은 사탕이요. 갈색 털에 까만 눈, 분홍 혀예요.',want:[['brown',.1,'갈색 털'],['black',.006,'까만 눈'],['pink',.006,'분홍 혀']],p:4},
 {n:'여름 밤하늘',say:'여름 밤하늘을 담아주세요. 파란 밤에 노란 별이 뜬 걸로요.',want:[['blue',.25,'파란 밤'],['yellow',.02,'노란 별']],p:3},
 {n:'할머니 텃밭',say:'할머니 텃밭 느낌이요. 초록 잎이 가득하고 빨간 토마토가 보이게요.',want:[['green',.12,'초록 잎'],['red',.04,'빨간 토마토']],p:4},
 {n:'바다 여행',say:'지난여름 바다요. 파란 물에 하얀 파도, 노란 모래도 조금요.',want:[['blue',.15,'파란 물'],['white',.05,'하얀 파도'],['yellow',.03,'노란 모래']],p:3},
 {n:'노을',say:'퇴근길에 본 노을이요. 주황이랑 분홍이 섞인 하늘이었어요.',want:[['orange',.1,'주황 하늘'],['pink',.06,'분홍 구름']],p:3},
 {n:'생일 케이크',say:'생일 케이크 모양으로 부탁해요. 하얀 크림에 빨간 딸기가 있어야 해요.',want:[['white',.15,'하얀 크림'],['red',.02,'빨간 딸기']],p:4},
 {n:'포도밭 요정',say:'포도밭에 사는 요정이요. 보라색 옷에 초록 날개면 좋겠어요.',want:[['purple',.08,'보라색 옷'],['green',.03,'초록 날개']],p:4},
 {n:'우리 동네 까마귀',say:'맨날 보는 까마귀요! 까만 몸에 노란 부리예요.',want:[['black',.1,'까만 몸'],['yellow',.01,'노란 부리']],p:3}
];
const CLASS={brown:'갈색',black:'검정',pink:'분홍',blue:'파랑',yellow:'노랑',green:'초록',red:'빨강',white:'하양',orange:'주황',purple:'보라'};
/* ── 줄무늬 주문 (막대사탕, 지팡이) ── */
const STRIPES=[['빨강','하양','#e2264d','#fff8ea'],['초록','하양','#3f9b45','#fff8ea'],['노랑','분홍','#ffd234','#ff8fb3'],['파랑','하양','#3f72e0','#fff8ea'],['보라','노랑','#8a5bc4','#ffd234'],['주황','빨강','#ff9a35','#e2264d']];

const FOLK=[ // 사진: assets/people/이름_0(평소), _1(기쁨). w, h는 사진 폭과 키(작업대 위 높이). 순서를 바꾸면 저장된 주문의 손님이 바뀐다
 {n:'하린',img:'harin',w:2.1,h:2.62,hi:'시험 끝난 기념이에요!',like:'sour'},
 {n:'도윤',img:'doyun',w:2.22,h:3.02,hi:'야근하다 단 게 당겨서요.',like:'crisp'},
 {n:'복순 할머니',img:'boksoon',w:2.06,h:2.42,hi:'우리 손주 줄 거라우.',like:'chewy'},
 {n:'지우',img:'jiwoo',w:1.86,h:2.76,hi:'사무실 간식 담당이에요.',like:'clear'},
 {n:'라온',img:'raon',w:2.2,h:2.98,hi:'배달 중에 잠깐 들렀어요.',like:'rich'},
 {n:'세아',img:'sea',w:2,h:2.74,hi:'선물인데 비밀이에요.',like:'sweet'},
 {n:'태식',img:'taesik',w:1.9,h:2.92,hi:'딸이 여기 사탕만 찾네요.',like:'sweet'},
 {n:'유나',img:'yuna',w:2.28,h:2.6,hi:'소문 듣고 왔어요.',like:'sour'},
 {n:'은서',img:'eunseo',w:2,h:2.7,hi:'옆 꽃집이에요. 오늘따라 달달한 게 당기네요.',like:'chewy'},
 {n:'준호',img:'junho',w:2.36,h:3.06,hi:'공연 전에 힘내려고요.',like:'crisp'}
];
const EVENTS={
 sun:{n:'맑음',d:'평소처럼 손님이 와요.'},
 rain:{n:'비 오는 날',d:'손님은 적지만 우유와 생강 맛을 찾아요. 습해서 반죽이 천천히 식어요.',fl:['milk','ginger','milk']},
 hot:{n:'무더위',d:'레몬과 민트 맛이 인기예요.',fl:['lemon','mint','lemon']},
 fest:{n:'동네 축제',d:'진열장 앞이 북적여요. 사탕을 많이 채워두세요.'},
 wed:{n:'옆 골목 결혼식',d:'한꺼번에 100개를 찾는 손님이 와요. 설탕을 넉넉히 준비하세요.'}
};
const ITEMS=[['sugar','설탕','스푼',4,1200],['syrup','물엿','국자',4,1200],['acid','산미료','꼬집',4,800],['straw','딸기즙','병',3,1500],['lemon','레몬즙','병',3,1500],['grape','포도즙','병',3,1500],['milk','우유','병',3,1300],['mint','민트즙','병',3,1500],['ginger','생강즙','병',3,1500],['dye','색소','방울',30,2000],['bag','봉지','장',5,1500],['jar','유리병','개',2,2400],['box','종이상자','개',2,1800]].map(a=>({k:a[0],n:a[1],u:a[2],lot:a[3],p:a[4]}));
const RIBS=[['none','없음',''],['red','빨강','#b3243a'],['yellow','노랑','#e3b54a'],['blue','파랑','#33548f'],['pink','분홍','#e3a0ae'],['white','하얀','#f7f3ea'],['green','초록','#3f6b4c']];
const CONTS={bag:'봉지',jar:'유리병',box:'종이상자'},FORMS={cut:'동글납작',pop:'막대사탕',cane:'지팡이'};
const GRADE=[{n:'보통',x:1},{n:'은빛',x:2,c:'#dfe9f5'},{n:'금빛',x:5,c:'#ffd23d'},{n:'무지개',x:20,c:'#ff7ad0'}];
const LUCK=[.25,.13,.06],CRACK=.05,FULL_PULL=6; // 등급이 오를 확률, 깨질 확률(한 번마다 더해짐)
const UPS=[
 {k:'hook',lv:4,n:'튼튼한 고리',d:'반죽이 깨질 확률이 절반',c:20000},
 {k:'luck',lv:5,n:'행운 설탕',d:'등급이 오를 확률 1.5배',c:35000},
 {k:'scale',lv:6,n:'자동 계량기',d:'지난번 배합을 한 번에 넣어요',c:15000},
 {k:'mold',lv:7,n:'그림 틀',d:'메뉴 그림과 색을 한 번에 찍어요',c:22000},
 {k:'stir',lv:8,n:'자동 젓개',d:'냄비가 넘치지 않아요',c:14000},
 {k:'cutter',lv:9,n:'자동 절단기',d:'막대를 끝까지 알아서 썰어요',c:18000},
 {k:'staff',lv:10,n:'직원 고용',d:'설거지와 상자 정리를 맡아요',c:40000}
];
