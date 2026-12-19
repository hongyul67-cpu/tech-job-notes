const icons={
 brand:'M4 5h8a4 4 0 0 1 4 4v12a4 4 0 0 0-4-4H4z M20 6h1v12h-1 M7 10l2 2 4-5',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',
 notes:'M6 3h14v18H6z M3 7h5M3 12h5M3 17h5M11 8h5M11 12h4',
 chart:'M4 20V9M11 20V4M18 20V12',
 user:'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 pen:'M15 5l4 4M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
 time:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0M9 2h6M12 6V2M12 10v4l3 1M18 8l2-2',
 right:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',arrow:'M4 12h16M14 6l6 6-6 6',check:'M4 12l5 5 11-11',close:'M6 6l12 12M18 6L6 18',
 download:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6'
}
function ico(k){return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
function artwork(f){
 const tooth=(x,y,r,n,a)=>{let p=[]
 for(let i=0;i<n;i++)for(let [d,h] of [[0,.81],[.16,.81],[.26,1],[.56,1],[.67,.81]]){let b=(d+i)*Math.PI*2/n+a;p.push([(x+r*h*Math.cos(b)).toFixed(2),(y+r*h*Math.sin(b)).toFixed(2)])}
 const g='<path d="M'+p.join('L')+'Z"/>'
 return '<g transform="translate(0 5)" fill="currentColor">'+g+'</g><g fill="var(--ink2)">'+g+'</g><circle cx="'+x+'" cy="'+y+'" r="'+r*.59+'" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="'+r*.29+'" fill="var(--tint)" stroke-width="3"/>'}
 let sign=f==='M'?tooth(63,66,44,12,0)+tooth(118,29,28,8,0.4):f==='E'?
 '<g fill="var(--ink2)"><path d="M50 109L69 37 78 9 87 37 106 109H93L78 63 63 109ZM37 42L69 32H87L119 42ZM25 65L65 54H91L131 65Z"/></g><path d="M51 108L91 65 69 42H87L65 65 105 108M58 84H98M37 42v10m82-10v10M25 65v10m106-10v10M4 35Q27 49 37 50M119 50Q136 48 151 38M2 65Q15 74 25 73M131 73Q142 72 152 64M47 110h64" fill="none"/><path d="M124 6l-15 22h10l-2 12 16-21h-10z" fill="currentColor"/>':
 '<path d="M11 104h137M20 104V61l35-16v16l33-16v59" fill="var(--ink2)"/><path d="M29 72h13v12H29zM50 72h13v12H50zM71 72h9v12h-9zM31 104v-9h47v9" fill="var(--tint)"/><path d="M93 105V37a22 16 0 0 1 44 0v68z" fill="var(--ink2)"/><path d="M93 40h44M93 89h44M117 30v74m11-74v74m-11-57h11m-11 9h11m-11 9h11m-11 9h11m-11 9h11m-11 9h11" fill="none"/><path d="M38 52V29a7 7 0 0 1 7-7h22v-8h29v14H67v-1H47q-3 0-3 4v19zM13 65V29h9v31z" fill="var(--ink2)"/>'
 return '<svg class="art" viewBox="0 0 154 120" aria-hidden="true"><g stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M9 110H145M15 17v10m-5-5h10M140 83v8m-4-4h8" opacity=".45"/>'+sign+'</g></svg>'
}
var FIGS={}
const caps={gear:'맞물리는 구동 기어와 종동 기어',bar:'양쪽 끝에 인장력이 작용하는 봉',beam:'고정단과 자유단이 있는 외팔보',parallel:'전원 양단에 연결한 두 저항',motor:'회전자계와 실제 회전자 속도',wave:'펄스 한 주기의 높은 구간과 낮은 구간',cart:'대차 두 대의 충돌 직전 모습',heat:'열기관의 에너지 흐름',tank:'수조와 펌프의 이송 경로',rate:'두 작업조의 생산량과 불량 수 비교'}
function draw(key){
 const {svg,t,box,circle,line,arrow,C}=FIG
 const T=(x,y,s)=>t(x,y,s,{a:'m',b:1,size:16}),L=(x,y,u,v)=>line(x,y,u,v,{c:C.ink,w:2}),A=(x,y,u,v)=>arrow(x,y,u,v,{c:C.blue,w:2.5}),B=(x,y,w,h,s='')=>box(x,y,w,h,{fill:C.blueL,c:C.blue,w:2,label:s,size:16}),D=(x,y,r)=>circle(x,y,r,{c:C.blue,w:2,fill:C.blueL})
 let body={
 gear:D(173,73,22)+D(261,73,66)+D(173,73,4)+D(261,73,5)+T(93,60,'구동 20개')+T(93,87,'900회/분')+T(387,78,'종동 60개'),
 bar:B(115,52,250,44,'단면적 80 mm²')+A(115,74,30,74)+A(365,74,450,74)+T(70,54,'4 kN')+T(410,54,'4 kN'),
 beam:B(80,21,16,105)+B(96,72,300,14)+A(392,17,392,70)+T(344,40,'250 N')+L(96,106,396,106)+L(96,100,96,112)+L(396,100,396,112)+T(246,132,'0.6 m'),
 parallel:L(113,22,359,22)+L(113,126,359,126)+L(113,22,113,67)+L(113,79,113,126)+L(94,67,132,67)+L(103,79,123,79)+T(58,78,'24 V')+[239,359].map((x,i)=>L(x,22,x,126)+B(x-35,54,70,40,i?'8 Ω':'12 Ω')).join(''),
 motor:D(127,74,60)+D(127,74,35)+D(127,74,8)+L(180,45,230,45)+T(333,50,'회전자계 1,800회/분')+L(153,94,230,94)+T(333,99,'회전자 1,746회/분'),
 wave:L(59,104,425,104)+L(59,104,59,40)+L(59,40,144,40)+L(144,40,144,104)+L(399,104,399,40)+L(399,40,430,40)+T(99,27,'2 ms')+T(229,131,'한 주기 8 ms'),
 cart:B(56,41,103,49,'3 kg')+B(312,41,103,49,'1 kg')+[78,137,334,393].map(x=>D(x,102,12)).join('')+L(22,115,458,115)+A(165,67,271,67)+T(217,48,'4 m/s')+T(365,29,'정지'),
 heat:B(10,58,106,44,'고열원')+B(186,58,106,44,'열기관')+B(366,58,104,44,'저열원')+A(116,80,184,80)+A(292,80,364,80)+A(239,58,239,15)+T(145,124,'900 kJ')+T(332,124,'540 kJ')+T(264,29,'일'),
 tank:B(44,40,146,88,'3.6 m³')+L(190,93,416,93)+D(273,93,29)+T(273,99,'펌프')+A(315,93,431,93)+T(380,69,'12분간 이송'),
 rate:B(38,17,400,37,'구분　　　　생산량　　　　불량 수')+T(235,84,'A조　　　　240개　　　　 12개')+T(235,121,'B조　　　　300개　　　　 12개')
 }[key];return svg(480,148,body)
}
for(const key of Object.keys(caps)) FIGS[key]={cap:caps[key]+' (숫자는 예시)',draw:()=>draw(key)}
function figure(key){return key?'<div class="diagram">'+FIG.figure(key)+'</div>':''}
