'use strict'
// 공고에 있는 고졸 채용 회차와 전공·직업기초 연습을 연결한다.
const springSheet='기관 3~6월',summerSheet='기관 7~8월',fallSheet='기관 9~12월',localSheet='서울 추가 6건'
const companyTips={
 metro:[localSheet,'차량은 기계와 전기 중 자신 있는 과목으로 연습하세요. NCS와 전공 사이에 시간을 어떻게 나눌지 정한 뒤 90분 시험을 봅니다.'],
 koen:[summerSheet,'자원관리에서 작업 시간과 자재 수량을 표에 적어 보세요. 전공 계산에서는 초와 분, W와 kW를 먼저 통일합니다.'],
 sisul:[localSheet,'기계는 기어비와 힘의 평형, 전기는 회로와 전동기 슬립을 먼저 복습하세요. 직렬을 바꾸면 직업기초 영역도 달라집니다.'],
 west:[fallSheet,'한국사 사건을 시간순으로 정리하고, 인공지능의 예측 결과에서 실제 불량을 놓친 경우를 찾아보세요.'],
 lh:[springSheet,'안전 점검표의 전체 건수와 중복 건수를 구분하세요. 전공보다 자료 해석과 조건에 맞는 판단을 먼저 연습합니다.'],
 kesco:[springSheet,'전기이론의 합성저항과 교류 전력부터 시작한 뒤 전동기와 변압기 손실을 연습하세요. 법령은 공고에서 별도로 확인하세요.'],
 water:[fallSheet,'물이 정수장을 통과하는 순서를 그려 보고, 유량과 농도 단위를 바꿔 계산해 보세요.'],
 swr:[localSheet,'인수인계 일지에서 빠진 정보를 찾고 작업자가 서로 다른 지시를 받았을 때의 대응을 연습하세요.'],
 swrJul:[localSheet,'여러 현장의 점검 시간과 이동 순서를 표로 정리하고 어느 부서에 먼저 보고할지 판단해 보세요.']
}
const extraCompanies=[
 ['kospo','한국남부발전','ME',fallSheet,304839,'하반기','발전설비의 에너지 변환과 동력 전달 과정을 설명해 보세요.','power'],
 ['energy','한국에너지공단','ME',springSheet,297748,'고졸 기술','대인관계 사례는 요청한 사람과 해결해야 할 일을 구분하고 수리 자료의 단위를 확인하세요.','power'],
 ['east','한국동서발전','ME',fallSheet,307149,'2027년 상반기 채용','발전 원리와 회전 기기의 특성을 연결해 공부하고 한국사도 복습하세요.','power'],
 ['kps','한전KPS','ME',fallSheet,305973,'하반기 G2','정비 업무를 떠올리며 기계요소와 회전기에서 이상이 생기는 원인을 정리하세요.','repair'],
 ['kepco','한국전력공사','E',springSheet,301166,'배전·송변전','단상과 3상 전력을 구분하고 변압기의 전압비와 전류비를 비교하세요.','power'],
 ['heat','한국지역난방공사','ME',springSheet,301381,'고졸 7급','열교환과 펌프 운전 조건에 따른 소비전력의 관계를 복습하세요.','heat'],
 ['komipo','한국중부발전','ME',summerSheet,302314,'4직급 고졸','같은 설비의 동력 전달 경로와 전기 회로를 각각 그림으로 표현해 보세요.','power'],
 ['khnp','한국수력원자력','ME',summerSheet,302994,'제4차 고졸 일반','열에너지가 회전 운동과 전기에너지로 바뀌는 순서를 그려 보세요.','power'],
 ['gas','한국가스공사','ME',summerSheet,303318,'7급 채용형 인턴','펌프와 압축기의 유량, 전동기 회전수와 슬립을 계산해 보세요.','heat'],
 ['kosha','한국산업안전보건공단','ME',summerSheet,303583,'산업안전','안전 점검 자료에서 비율·건수·기간을 구분하고 설비의 기능을 정리하세요.','repair'],
 ['rail','한국철도공사','MEF',summerSheet,303642,'고졸 제한경쟁','열차 시각표와 요금 자료로 시간 계산을 연습하세요. 철도법령은 면허와 공사의 사업을 구분하세요.','rail'],
 ['oil','한국석유공사','ME',summerSheet,303892,'고졸 8급','설비 계측값을 읽고 유체의 압력과 유량, 전력의 단위를 점검하세요.','heat'],
 ['gu','관악구시설관리공단','M',fallSheet,'https://recruit.incruit.com/gwanakgongdan/','기능인재','면접 연습으로 기계실의 주요 설비와 역할을 1분 동안 설명해 보세요.','repair'],
 ['kgs','한국가스안전공사','MF',fallSheet,304810,'7급 기술원','기체의 압력과 온도, 냉동 사이클을 확인하고 설비 점검 기록을 읽어 보세요.','heat'],
 ['mint','한국조폐공사','E',fallSheet,305144,'2027년 채용 · 전자기술','의사소통과 수리부터 시작한 뒤 대인관계와 디지털 자료 해석을 연습하세요.','ncs'],
 ['kogasTech','한국가스기술공사','ME',fallSheet,305190,'7급 고졸','기계 장치의 작동 원리와 전동기 제어를 설비 점검 경험에 연결하세요.','repair'],
 ['seoulEnergy','서울에너지공사','E',localSheet,'https://recruit.incruit.com/i-se/job/2610050001','하반기 8급','회로의 전력 계산에서 시작해 변압기와 전동기의 효율로 넘어가세요.','power']
].map(([id,name,fields,sheet,url,track,tip,focus])=>({id,name,fields,sheet,url:typeof url==='number'?alio(url):url,track,tip,focus}))
// 공고에 없는 값은 후기의 전형과 연도를 명시한다. 점수 비율을 문항 수로 환산하지 않는다.
const joinSource=id=>'https://www.shutupnsucceed.com/board/read.jsp?code=pass2&id='+id
const plans2026={
 kospo:{times:[slot(70,{n:65,a:5}),slot(60,{m:50})],areas:'comm math problem resource ethic',
  basis:'공고 + 고졸 후기',note:'직무능력 70문항 중 영역별 1개씩 총 5개는 AI 활용입니다. 시간은 2026년 상반기 고졸 기계·전기 후기를 따릅니다.',refs:[['고졸 기계',2758399],['고졸 전기',2754843]]},
 energy:{times:[slot(60,{n:50})],areas:'comm math problem resource relation',
  basis:'다른 전형 참고',note:'고졸 기술직은 공고의 5개 영역만 연습합니다. 문항 수와 시간은 같은 기관의 2026년 형평 전형 후기 기준이며 해당 고졸 회차는 미확인입니다.',refs:[['형평 전형 후기',2844214],['2025 일반 전형',joinSource(1938082)]]},
 east:{times:[slot(60,{n:50}),slot(50,{m:40,h:10})],areas:'comm math problem info',
  basis:'공고 + 고졸 후기',note:'공고의 2교시 50문항을 2026년 고졸 기계 후기처럼 전공 40개와 한국사 10개로 나눕니다. 90점과 10점은 배점입니다.',refs:[['고졸 기계',2766045],['고졸 발전 전기',2765202]]},
 kps:{times:[slot(50,{n:50}),slot(50,{m:50})],areas:'comm math problem resource tech',
  basis:'후기 기준',note:'G2 공고의 NCS 100점과 전공 50점은 배점입니다. 문항 수와 시간은 2026년 전기 후기와 2025년 합격 수기 기준이며 교시당 50분씩 연습합니다.',refs:[['전기 필기',2782370],['2025 합격 수기',joinSource(1938286)]]},
 kepco:{times:[slot(60,{n:40,m:10})],areas:'comm math problem resource',
  basis:'공고 + 고졸 후기',note:'배전·송변전의 기술능력은 전기 전공으로 연습합니다. 고졸 배전 후기의 준비 10분은 제외하고 한 번에 60분을 사용합니다.',refs:[['고졸 배전',2793476],['고졸 합격 수기',joinSource(1955055)]]},
 heat:{times:[slot(100,{n:40,m:50,j:10})],areas:'comm ethic math problem info org tech',
  basis:'공고 + 고졸 후기',note:'고졸 기계 후기의 총 100분을 통합 적용합니다. 직무 60문항 중 10개는 공고 첨부 예시처럼 공사 업무와 연계한 자료 해석입니다. 전기에도 같은 시간을 적용했습니다.',refs:[['고졸 기계',2795801],['고졸 사무',2795882]]},
 komipo:{times:[slot(50,{n:70}),slot(70,{m:45,j:15})],areas:{M:'comm problem resource tech',E:'comm problem math tech'},
  basis:'공고 + 전기 후기',note:'직무지식 60문항은 전공 45개와 직무 상황 15개입니다. 2026년 전기 후기의 시간을 기계에도 적용합니다. 기계는 자원관리, 전기는 수리가 포함됩니다.',refs:[['2026 전기 시간표',2806042]]},
 khnp:{times:[slot(90,{k:4,h:1,m:25,n:50})],areas:'comm math problem resource tech',
  basis:'이전 고졸 회차 참고',note:'공고는 직업기초 50개와 전공·상식 30개입니다. 2022년 고졸 후기의 90분과 전공 25개를 적용하고 상식 5개는 발전 상식 4개와 한국사 1개로 구성했습니다. 올해 세부 배분과 시간은 미확인입니다.',refs:[['2022 고졸 특채',2254997],['양수발전 원리','https://uj.khnp.co.kr/main/contents.do?key=218']]},
 gas:{times:[slot(60,{n:50}),slot(50,{m:50})],areas:'comm math problem resource tech',
  basis:'공고 + 고졸 후기',note:'2026년 8월 고졸 기계 후기의 시간표입니다. 전기 후기도 직업기초 60분과 전공 문항 수가 같습니다. 기계는 열·유체, 전기는 전동기와 제어를 점검하세요.',refs:[['고졸 기계',2814753],['고졸 전기',2814700]]},
 kosha:{times:[slot(60,{n:50})],areas:'comm math problem relation info',
  basis:'공고 + 후기',note:'6급 고졸은 전공 시험이 없습니다. 공고의 5개 영역을 2026년 후기처럼 각 10문항씩 60분 동안 풉니다.',refs:[['기계 필기',2837500],['영역별 시간 후기',joinSource(1968571)]]},
 rail:{times:[slot(70,{n:50,r:10})],areas:'comm math problem',
  basis:'공고 명시',note:'고졸 차량·전기통신·토목은 전공 없이 통합 70분입니다. 시설 탭은 토목 대비입니다. 3개 법률과 철도사업법 시행령 일부를 연습합니다. 다른 시행령 범위는 공고에서 확인하세요.',refs:[['고졸 차량',2821307],...['철도산업발전기본법','한국철도공사법','철도사업법','철도사업법 시행령'].map(l=>[l,'https://www.law.go.kr/법령/'+l])]},
 oil:{times:[slot(50,{n:35,h:4,o:1}),slot(50,{m:40})],areas:'comm math problem tech',quota:[10,10,10,5],
  basis:'공고 + 고졸 후기',note:'8급 기계 후기의 공통 40문항 중 NCS 35개, 한국사·공사법 5개입니다. 이 중 4개와 1개의 배분은 학교 설정입니다. 8급 사무 후기도 각 50분으로 확인됩니다.',refs:[['고졸 기계',2825525],['8급 사무',2831106],['한국석유공사법','https://www.law.go.kr/법령/한국석유공사법']]},
 kgs:{times:[slot(80,{n:80}),slot(50,{g:50})],areas:'comm math problem self relation info ethic',quota:[10,20,20,10,5,10,5],
  basis:'공고 명시',note:'기계·시설 모두 7급 검사·점검 연습입니다. 수리·문제해결 각 20개, 의사소통·자기관리·디지털 각 10개, 대인관계·윤리 각 5개입니다. 전공은 공조냉동과 가스 기능사 범위의 기초 문제입니다.',refs:[['공고 세부 시간표','https://www.saramin.co.kr/zf_user/jobs/view?rec_idx=54991053'],['2026 기계 후기',2842145]]},
 mint:{times:[slot(70,{n:50})],areas:'comm math problem relation info',
  basis:'공고 명시',note:'전자기술 고졸 전형은 직업공통 5개 영역만 평가합니다. 일반 기계기술 후기의 별도 전공 시험은 포함하지 않습니다.',refs:[['기계기술 비교용 후기',2848206]]},
 kogasTech:{times:[slot(120,{n:50,m:50})],areas:'problem math resource tech org',
  basis:'공고 + 고졸 후기',note:'공고의 7급은 기능사 수준 전공과 직업공통 각 50개입니다. 고졸 전기 수기의 총 120분과 6급 전기 후기의 통합 방식을 적용했습니다. 실제 5지선다와 달리 학교 문제에는 4지선다도 있습니다.',refs:[['7급 고졸 전기',joinSource(1943832)],['6급 전기 시간 운영',joinSource(1943830)]]},
 seoulEnergy:{times:[slot(60,{n:50}),slot(50,{m:40})],areas:'problem comm math resource relation ethic',
  basis:'다른 전형 참고',note:'8급 전기는 직업기초 50개와 기능사 수준 전기일반 40개입니다. 시간은 같은 날 전기 7급 후기를 참고했습니다. 8급 별도 시간은 미확인입니다.',refs:[['하반기 전기 필기',2856494],['모집 직급과 과목','https://jlab.incruit.com/jobs/2610070004033']]}
}
for(const x of extraCompanies){
 if(x.id==='gu')continue
 if(!plans2026[x.id])throw Error('전형 누락 '+x.name)
 Object.assign(x,plans2026[x.id])
 if(['east','kosha','kgs','mint'].includes(x.id) && x.areas.split(' ').includes('info'))x.note+=' 디지털은 정보능력으로 연습합니다.'
 if(x.id==='kgs')x.note+=' 자기관리는 자기개발로 연습합니다.'
}
const companyList=[...examCatalog.map(x=>({...x,sheet:companyTips[x.id][0],tip:companyTips[x.id][1]})),...extraCompanies]
examCatalog.push(...extraCompanies.filter(x=>x.times))
function examEvidence(x){
 if(!x.refs)return ''
 return '<details class="exam-evidence"><summary>근거 보기 · '+x.basis+'</summary><p class="small">'+x.refs.map(([label,url])=>link(typeof url==='number'?post(url):url,label)).join(' · ')+'</p><p class="small">응시 후기는 개인 기록입니다. 카페 글은 로그인이 필요할 수 있습니다. 실제 응시 시 해당 회차 수험표를 우선하세요.</p></details>'
}
const getCompany=id=>companyList.find(x=>x.id===id)
const companies=companyList.filter((x,i,all)=>all.findIndex(y=>y.name===x.name)===i)
const companyReviews={
 sisulM:[['2025 서울시설공단 기계 필기',2688843]],sisulE:[['2026 서울시설공단 전기 필기 ①',2751059],['같은 시험 후기 ②',2751049]],
 koenM:[['2026 한국남동발전 기계 필기',2821368]],westM:[accounts.west],waterF:[accounts.env,accounts.water],
 gasM:[['2026 한국가스공사 기계 필기',2814753]],gasE:[['2026 한국가스공사 전기 필기',2814700],accounts.gas],
 eastE:[['2026 한국동서발전 전기 필기',2765202]],komipoE:[['2026 한국중부발전 전기 필기',2806042],accounts.mid],
 kpsM:[accounts.g2,accounts.kps],railE:[accounts.rail],railM:[['2026 한국철도공사 차량 필기',2821307]],
 oilM:[['2026 한국석유공사 기계 필기',2825525]],koshaM:[['2026 한국산업안전보건공단 기계 필기',2837500]],kgsM:[['2026 한국가스안전공사 합격 수기',2864162]]
}
function sheetCompany(value){
 const clean=String(value||'').replace(/\s/g,'')
 if(clean.length>34)return
 if(clean.startsWith('서울물재생시설공단')&&clean.includes('기능인재'))return getCompany('swrJul')
 return companies.find(x=>clean.startsWith(x.name))
}
function companyLessons(x,f){
 const rows=[]
 const add=(key,label,ids,topic)=>rows.push({key,label,ids,topic})
 const topicsForField=topics.filter(t=>t.field===f)
 const types=x.times?x.times.flatMap(s=>Object.keys(s.parts)):[]
 const byTopic=t=>add('unit'+topics.indexOf(t),t.name,t.ids,t)
 if(types.includes('m')||x.id==='gu'){
  const priority={
   M:{power:[7,2,6],repair:[0,3,4],heat:[2,5,7],metro:[0,6,4],sisul:[0,2,6],koen:[2,5,1],west:[2,3,4]},
   E:{power:[4,1,6],repair:[1,3,2],heat:[1,2,3],metro:[0,1,4],sisul:[0,1,6],koen:[0,4,1],west:[1,0,4],kesco:[0,1,6]},
   F:{heat:[5,7,2]}
  }
  const first=priority[f][x.id]||priority[f][x.focus]||[0,1,2]
  const units=[...new Set([...first,...topicsForField.map((_,i)=>i)])].map(i=>topicsForField[i])
  const eligible=new Set(majorIds(x,f))
  const selected=x.times?units.filter(t=>t.ids.some(id=>eligible.has(id))):units.slice(0,3)
  add('major',names[f]+' 전공 혼합',selected.flatMap(t=>t.ids))
  selected.forEach(byTopic)
 }
 if(types.includes('w')){
  add('water','정수 공정·수질·설비 혼합',waterPool)
  topicsForField.filter(t=>['시설운영과 점검표','수리학과 상하수도','펌프·배관·계측','수처리와 수질 분석'].includes(t.name)).forEach(byTopic)
 }
 if(types.includes('g'))topics.filter(t=>['펌프·배관·계측','냉동 장치와 열교환','기체 성질과 가스 설비'].includes(t.name)).forEach(byTopic)
 if(types.includes('h')||x.id==='east')add('history','한국사',companyHistory)
 if(types.includes('a'))add('ai','인공지능 이해·활용',aiSet)
 if(x.id==='lh'||x.id==='kosha')add('safety','안전 자료 해석',safetySet)
 for(const type of types){
  const pool=specialPool(type,x,f)
  if(pool&&type!=='w')add('special-'+type,paperNames[type],pool)
  if(pool&&['w','j','g','k'].includes(type)){
   for(const t of new Set(pool.map(subject))){
    if(rows.some(r=>r.topic===t)||!Object.hasOwn(majorLessons,t.name))continue
    add('unit'+topics.indexOf(t),t.name,pool.filter(id=>subject(id)===t),t)
   }
  }
 }
 const areas=types.includes('n')?areasFor(x,f):[]
 if(areas.length){
  add('ncs','NCS 혼합',areas.flatMap(a=>a.examIds))
  areas.forEach(a=>add('ncs-'+a.code,a.name,a.examIds))
 }
 return rows
}
let selectedCompany='',companyFilter='all'
const companyKey=(x,f)=>x.id+'-'+f
function companyTarget(key){
 const [id,f]=String(key||'').split('-'),x=getCompany(id)
 return x&&f&&f.length===1&&x.fields.includes(f)&&companyKey(x,f)===key?{x,f}:null
}
function companyRecords(x,f){
 const key=companyKey(x,f),title=x.name+' · '+names[f]+' · 2026 '+x.track+' · '
 const records=p.scores.filter(r=>r.company===key||(!r.company&&r.title.startsWith(title)))
 const wrong=new Set(),done=new Set()
 for(const r of records)r.ids.forEach((id,i)=>{
  if(r.answers[i]!=null)done.add(id)
  if(r.answers[i]!==bank[id].o[0])wrong.add(id)
 })
 return {records,wrong,done,open:active().filter(n=>wrong.has(n.id))}
}
function studyIndex(){
 const shown=companies.filter(x=>companyFilter==='all'||x.fields.includes(companyFilter))
 const group=(title,list)=>list.length?`<section class="co-section"><h2>${title} <small>${list.length}곳</small></h2><div class="co-list">${list.map(x=>btn('company:'+x.id,`<span><b>${x.name}</b><small>${[...x.fields].map(f=>names[f]).join(' · ')}${x.id==='swr'?'　7월 / 11월':''}</small></span>${ico('right')}`,'co-button')).join('')}</div></section>`:''
 return intro('지원 기관 선택','회사별 공부','회사를 선택하면 최근 5회 모의시험의 과목별 점수와 취약 영역을 확인하고 오답만 다시 풀 수 있어요.',btn('home','← 학습 홈'))+
 '<div class="tabs">'+Object.entries({all:'전체',...Object.fromEntries(parts.map(f=>[f,names[f]]))}).map(([k,v])=>btn('companyFilter:'+k,v,companyFilter===k?'on':'',`aria-pressed="${companyFilter===k}"`)).join('')+'</div>'+
 group('실전 모의시험과 단원 연습',shown.filter(x=>x.times))+
 group('서류·면접 전형',shown.filter(x=>!x.times))+
 '<p class="small">공고의 고졸 전형을 기준으로 연습합니다. 시간이 공개되지 않은 곳은 응시 후기를 참고했습니다. 각 기관에서 근거와 적용 범위를 확인하세요.</p>'
}
const interviewItems=[
 ['직무 이해','기계실 담당자가 첫 근무일에 확인할 설비와 기록을 설명해 보세요.','설비의 역할, 점검표와 인수인계 내용을 연결했나요?'],
 ['전문지식과 응용','순환펌프의 유량이 전날보다 줄었습니다. 어떤 기록을 비교하겠습니까?','운전 조건과 계측값을 구분하고 담당자에게 보고할 근거를 제시했나요?'],
 ['의사표현','냉방이 약하다는 이용자의 요청을 받았습니다. 확인 계획을 설명해 보세요.','불편 사항을 정확히 요약하고 확인 순서와 회신 방법을 말했나요?'],
 ['태도와 성실성','교대 직전 본인의 점검 기록이 누락된 것을 발견했습니다. 어떻게 하겠습니까?','추측해 쓰지 않고 누락 사실의 보고와 확인·보완 절차를 설명했나요?'],
 ['발전 가능성','실습 중 반복되는 기록 오류를 줄인 경험 또는 개선 방안을 말해 보세요.','문제 원인과 본인의 행동, 개선을 확인할 지표가 들어갔나요?']
]
function interviewPractice(){
 const data=p.guPrep||[]
 return '<h3>기계실 모의면접</h3><p class="small">공고의 평정 요소 5개를 바탕으로 만든 학교 연습 질문입니다. 실제 면접은 요소별 10점입니다. 답변 요점은 개인정보 없이 이 기기에만 기록하세요.</p>'+
 interviewItems.map(([label,q,hint],i)=>`<details class="exam-evidence"><summary>${i+1}. ${label}${data[i]?.trim()?' · 기록 있음':''}</summary><p>${q}</p><textarea rows="3" maxlength="800" data-prep="${i}" aria-label="${label} 답변 요점" placeholder="말할 내용을 정리해 보세요.">${esc(data[i]||'')}</textarea><p class="small">${hint}</p></details>`).join('')+'<small>입력한 내용은 자동 저장됩니다.</small>'
}
function companyPage(){
 const {x,f}=companyTarget(selectedCompany),rows=companyLessons(x,f),{records,open,done}=companyRecords(x,f)
 const reviews=(companyReviews[x.id+f]||[]).filter(([,url])=>!x.refs?.some(([,ref])=>url===ref)),last=records[0]
 const variants=companyList.filter(v=>v.name===x.name)
 const options=variants.flatMap(v=>[...v.fields].map(k=>btn('course:'+companyKey(v,k),variants.length>1?v.track:names[k],selectedCompany===companyKey(v,k)?'on':'',`aria-pressed="${selectedCompany===companyKey(v,k)}"`))).join('')
 const links=reviews.map(([name,url])=>link(typeof url==='number'?post(url):url,name)).join(' · ')
 const refs=x.id==='water'?['w','wp','wp2']:x.id==='kgs'?['g','cool']:x.times?.some(s=>s.parts.m)?(f==='M'?['m','me','sw','sp','design','cut']:['e','ee','ep','elec']):[]
 const reading=refs.length?'<details class="exam-evidence"><summary>전공 기출과 추가 후기</summary><p class="small">'+refs.map(k=>{const [label,url]=studySources[k];return link(url,label)}).join(' · ')+'</p><p class="small">다른 기관·직급 자료는 출제 주제를 고를 때 참고했습니다. 실제 시험 문항과 다릅니다.</p></details>':''
 function row(r){
  const count=Math.min(8,r.ids.length),n=r.ids.filter(id=>done.has(id)).length
  return `<div class="co-row"><div><b>${r.label}</b><small>풀어 본 문제 ${n} / ${r.ids.length}</small></div><div class="actions">
  ${r.key.startsWith('ncs-')?studyButton(r.key.slice(4),selectedCompany):majorButton(r.topic?.name,selectedCompany)}
  ${btn('coRun:'+r.key,count+'문항 풀기','mini',`aria-label="${r.label} ${count}문항 풀기"`)}</div></div>`
 }
 const group=(t,list)=>list.length?`<section class="panel co-lessons"><h2>${t}</h2>${list.map(row).join('')}</section>`:''
 return intro('회사별 공부　/　'+names[f]+' · '+x.track,x.name,x.times?'모의시험 · '+planTotal(x)+'문항 · '+planMinutes(x)+'분':'기능인재 기계 대체인력 · 서류와 면접으로 선발하며 필기시험은 없습니다.',btn('companies','← 회사 목록'))+
 `<div class="actions between"><div class="tabs">${options}</div>${btn('coLink','학습 링크 복사','plain')}</div>
 ${x.times?progressPanel(x,f):''}
 <div class="co-overview"><section class="panel"><h2>이렇게 준비하세요</h2><p>${x.tip}</p>
 ${x.times?`<p class="small">${x.note}</p>${timetable(x)}${rotationHint(x,f)}${examEvidence(x)}${reading}`:interviewPractice()}
 <div class="actions">${x.times&&!progressHistory(x,f).length?btn('choose:'+x.id,'실전 모의시험 '+ico('arrow'),'cta'):''}
 ${link(x.url,'채용 공고')}${btn('coBook',ico('book')+' 이 회사 엑셀 자료','plain')}</div>
 ${links?'<p class="small">후기 참고　'+links+'<br>다른 전형·직렬의 경험도 포함합니다. 카페 로그인이 필요할 수 있어요.</p>':''}</section>
 <section class="panel"><h2>이 전형의 학습 기록</h2>
 <div class="co-numbers"><div>푼 문제<b>${done.size}개</b></div><div>학습 횟수<b>${records.length}회</b></div><div>남은 오답<b>${open.length}개</b></div></div>
 ${last?`<p class="small">최근　${date(last.at)} · ${last.correct} / ${last.ids.length} 정답</p><p>${btn('details:'+p.scores.indexOf(last),'최근 답안 보기','mini')}</p>`:'<p class="small">아래에서 연습을 시작하세요. 덜 풀어 본 문제부터 나옵니다.</p>'}
 ${btn('coNotes','이 전형 오답노트 · '+open.length+'개','plain full',records.length?'':'disabled')}
 <p class="small">이 회사에서 푼 연습과 모의시험을 집계합니다. 같은 문제의 오답 메모와 복습 상태는 다른 학습과 공유됩니다.</p></section></div>
 <div class="exam-list co-groups">${group(x.id==='gu'?'면접 대비 기계 기초':'전공과 추가 과목',rows.filter(r=>!r.key.startsWith('ncs')))}${group('직업기초능력(NCS)',rows.filter(r=>r.key.startsWith('ncs')))}</div>
 <div class="actions">${rows.some(r=>r.key==='ncs')?link(ncsLearn,'NCS 개념과 게임')+'　'+link(ncsSite,'학교 NCS 문제은행'):''}</div>`
}
function enterCompany(key,navigate=true){
 const target=companyTarget(key)
 if(!target||p.draft?.kind==='exam')return
 selectedCompany=key;p.field=target.f;page='company';save()
 if(navigate&&location.hash!=='#study/'+key)location.hash='study/'+key
 render()
}
function companyAction(a,v){
 const {x,f}=companyTarget(selectedCompany)
 if(a==='coLink'){
  const url='https://hongyul67-cpu.github.io/tech-job-notes/#study/'+selectedCompany
  const fallback=()=>show('회사별 학습 링크','<p>선택한 직렬과 전형이 함께 열립니다.</p><input aria-label="학습 링크" readonly value="'+url+'">')
  if(!navigator.clipboard)return fallback()
  return navigator.clipboard.writeText(url).then(()=>notify('회사별 공부 링크를 복사했어요.')).catch(fallback)
 }
 if(a==='coBook')return openWorkbook(x)
 if(a==='coNotes'){
  page='notes';filter='co_'+selectedCompany;status=companyRecords(x,f).open.length?'open':'all';return render()
 }
 const r=companyLessons(x,f).find(u=>u.key===v)
 if(!r)return
 const pool=r.key==='ncs'&&x.times?examDraw(x,f).filter(id=>id.startsWith('C')):r.ids
 const seen=new Set()
 const ids=pick(pool,pool.length).filter(id=>{
  const t=contextText(bank[id]).replace(/\s/g,'')
  if(seen.has(t))return false
  seen.add(t);return true
 }).slice(0,8)
 start('practice',ids,x.name+' · '+names[f]+' · '+x.track+' · '+r.label,null,selectedCompany)
}
function syncCompanyRoute(){
 const key=location.hash.match(/^#study\/([A-Za-z]+-[MEF])$/)?.[1]
 if(p.draft?.kind==='exam'||pop.open||$('#excel').open||$('#ncsRoom').open||window.CBTExam?.isOpen())return
 if(location.hash==='#companies'){companyFilter='all';page='companies';render();return}
 if(companyTarget(key)){
  if(page!=='company'||selectedCompany!==key)enterCompany(key,false)
 }else if(page==='company'){page='companies';render()}
}
function clearCompanyRoute(){
 if(location.hash.startsWith('#study/')||(location.hash==='#companies'&&page!=='companies')){
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 }
}
