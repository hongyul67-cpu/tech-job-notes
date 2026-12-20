'use strict'
// 시험이 있는 회차는 출제 설정을 공유하고, 나머지는 공고와 연습 단원만 연결한다.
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
 ['energy','한국에너지공단','ME',springSheet,297748,'기술','설비의 입력과 출력을 구분하고 운전 시간에 따른 에너지 사용량을 계산하세요.','power'],
 ['east','한국동서발전','ME',fallSheet,307149,'2027년 상반기 채용','발전 원리와 회전 기기의 특성을 연결해 공부하고 한국사도 복습하세요.','power'],
 ['kps','한전KPS','ME',fallSheet,305973,'하반기 G2','정비 업무를 떠올리며 기계요소와 회전기에서 이상이 생기는 원인을 정리하세요.','repair'],
 ['kepco','한국전력공사','E',springSheet,301166,'배전·송변전','단상과 3상 전력을 구분하고 변압기의 전압비와 전류비를 비교하세요.','power'],
 ['heat','한국지역난방공사','ME',springSheet,301381,'고졸 7급','열교환과 펌프 운전 조건에 따른 소비전력의 관계를 복습하세요.','heat'],
 ['komipo','한국중부발전','ME',summerSheet,302314,'4직급 고졸','같은 설비의 동력 전달 경로와 전기 회로를 각각 그림으로 표현해 보세요.','power'],
 ['khnp','한국수력원자력','ME',summerSheet,302994,'제4차 고졸 일반','열에너지가 회전 운동과 전기에너지로 바뀌는 순서를 그려 보세요.','power'],
 ['gas','한국가스공사','ME',summerSheet,303318,'7급 채용형 인턴','펌프와 압축기의 유량, 전동기 회전수와 슬립을 계산해 보세요.','heat'],
 ['kosha','한국산업안전보건공단','ME',summerSheet,303583,'산업안전','안전 점검 자료에서 비율·건수·기간을 구분하고 설비의 기능을 정리하세요.','repair'],
 ['rail','한국철도공사','MEF',summerSheet,303642,'고졸 제한경쟁','열차 시각표와 요금 자료로 시간 계산을 연습하세요. 철도 법령은 공고를 따로 확인하세요.','rail'],
 ['oil','한국석유공사','ME',summerSheet,303892,'고졸 8급','설비 계측값을 읽고 유체의 압력과 유량, 전력의 단위를 점검하세요.','heat'],
 ['gu','관악구시설관리공단','M',fallSheet,'https://recruit.incruit.com/gwanakgongdan/','기능인재','면접 연습으로 기계실의 주요 설비와 역할을 1분 동안 설명해 보세요.','repair'],
 ['kgs','한국가스안전공사','MF',fallSheet,304810,'7급 기술원','기체의 압력과 온도, 냉동 사이클을 확인하고 설비 점검 기록을 읽어 보세요.','heat'],
 ['mint','한국조폐공사','E',fallSheet,305144,'2027년 채용 · 전자기술','의사소통과 수리부터 시작한 뒤 대인관계와 디지털 자료 해석을 연습하세요.','ncs'],
 ['kogasTech','한국가스기술공사','ME',fallSheet,305190,'7급 고졸','기계 장치의 작동 원리와 전동기 제어를 설비 점검 경험에 연결하세요.','repair'],
 ['seoulEnergy','서울에너지공사','E',localSheet,'https://recruit.incruit.com/i-se/job/2610050001','하반기 8급','회로의 전력 계산에서 시작해 변압기와 전동기의 효율로 넘어가세요.','power']
].map(([id,name,fields,sheet,url,track,tip,focus])=>({id,name,fields,sheet,url:typeof url==='number'?alio(url):url,track,tip,focus}))
const companyList=[...examCatalog.map(x=>({...x,sheet:companyTips[x.id][0],tip:companyTips[x.id][1]})),...extraCompanies]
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
 if(types.includes('m')||(!x.times&&!['ncs','rail'].includes(x.focus))){
  const priority={
   M:{power:[7,2,6],repair:[0,3,4],heat:[2,5,7],metro:[0,6,4],sisul:[0,2,6],koen:[2,5,1],west:[2,3,4]},
   E:{power:[4,1,6],repair:[1,3,2],heat:[1,2,3],metro:[0,1,4],sisul:[0,1,6],koen:[0,4,1],west:[1,0,4],kesco:[0,1,6]},
   F:{heat:[5,7,2]}
  }
  const first=priority[f][x.focus||x.id]||[0,1,2]
  const units=[...new Set([...first,...topicsForField.map((_,i)=>i)])].map(i=>topicsForField[i])
  const selected=x.times?units:units.slice(0,3)
  add('major',names[f]+' 전공 혼합',selected.flatMap(t=>t.ids))
  selected.forEach(byTopic)
 }
 if(types.includes('w')){
  add('water','정수 공정·수질·설비',waterSet)
  topicsForField.filter(t=>['시설운영과 점검표','수리학과 상하수도'].includes(t.name)).forEach(byTopic)
 }
 if(types.includes('h')||x.id==='east')add('history','한국사',historySet)
 if(types.includes('a'))add('ai','인공지능 이해·활용',aiSet)
 if(x.id==='lh'||x.id==='kosha')add('safety','안전 자료 해석',safetySet)
 const codes={rail:'comm math problem resource',ncs:'comm math problem relation info',power:'math problem comm',repair:'problem comm resource',heat:'math problem resource'}
 const areas=types.includes('n')?areasFor(x,f):x.times||x.id==='gu'?[]:codes[x.focus].split(' ').map(c=>ncsGroups.find(g=>g.code===c))
 if(areas.length){
  add('ncs','NCS 혼합',areas.flatMap(a=>a.ids))
  areas.forEach(a=>add('ncs-'+a.code,a.name,a.ids))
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
 return intro('지원 기관 선택','회사별 공부','회사를 누르면 관련 단원, 직업기초능력과 내 오답이 한곳에 모입니다.',btn('home','← 학습 홈'))+
 '<div class="tabs">'+Object.entries({all:'전체',...Object.fromEntries(parts.map(f=>[f,names[f]]))}).map(([k,v])=>btn('companyFilter:'+k,v,companyFilter===k?'on':'',`aria-pressed="${companyFilter===k}"`)).join('')+'</div>'+
 group('실전 모의시험과 단원 연습',shown.filter(x=>x.times))+
 group('기초 연습과 채용 자료',shown.filter(x=>!x.times).sort((a,b)=>a.name.localeCompare(b.name,'ko')))+
 '<p class="small">2026년 채용 자료를 기준으로 정리했습니다. 기초 연습은 학교 추천 단원이며 실제 필기 과목이나 지원 가능 여부는 해당 공고에서 확인하세요.</p>'
}
function companyPage(){
 const {x,f}=companyTarget(selectedCompany),rows=companyLessons(x,f),{records,open,done}=companyRecords(x,f)
 const reviews=companyReviews[x.id+f]||[],last=records[0]
 const variants=companyList.filter(v=>v.name===x.name)
 const options=variants.flatMap(v=>[...v.fields].map(k=>btn('course:'+companyKey(v,k),variants.length>1?v.track:names[k],selectedCompany===companyKey(v,k)?'on':'',`aria-pressed="${selectedCompany===companyKey(v,k)}"`))).join('')
 const links=reviews.map(([name,url])=>link(typeof url==='number'?post(url):url,name)).join(' · ')
 function row(r){
  const count=Math.min(8,r.ids.length),n=r.ids.filter(id=>done.has(id)).length
  return `<div class="co-row"><div><b>${r.label}</b><small>풀어 본 문제 ${n} / ${r.ids.length}</small></div><div class="actions">
  ${r.topic?btn('coLearn:'+r.key,'개념','mini',`aria-label="${r.label} 개념"`):''}
  ${btn('coRun:'+r.key,count+'문항 풀기','mini',`aria-label="${r.label} ${count}문항 풀기"`)}</div></div>`
 }
 const group=(t,list)=>list.length?`<section class="panel co-lessons"><h2>${t}</h2>${list.map(row).join('')}</section>`:''
 return intro('회사별 공부　/　'+names[f]+' · '+x.track,x.name,x.times?'2026년 필기 기준 · '+planTotal(x)+'문항 · '+planMinutes(x)+'분':'학교 추천 기초 연습 · 실제 시험 과목과 다를 수 있습니다.',btn('companies','← 회사 목록'))+
 `<div class="actions between"><div class="tabs">${options}</div>${btn('coLink','학습 링크 복사','plain')}</div>
 <div class="co-overview"><section class="panel"><h2>이렇게 준비하세요</h2><p>${x.tip}</p>
 ${x.times?`<p class="small">${x.note}</p>${timetable(x)}`:''}
 <div class="actions">${x.times?btn('choose:'+x.id,'실전 모의시험 '+ico('arrow'),'cta'):''}
 ${link(x.url,'채용 공고')}${btn('coBook',ico('book')+' 이 회사 엑셀 자료','plain')}</div>
 ${links?'<p class="small">후기 참고　'+links+'<br>다른 전형·직렬의 경험도 포함합니다. 카페 로그인이 필요할 수 있어요.</p>':''}</section>
 <section class="panel"><h2>이 전형의 학습 기록</h2>
 <div class="co-numbers"><div>푼 문제<b>${done.size}개</b></div><div>학습 횟수<b>${records.length}회</b></div><div>남은 오답<b>${open.length}개</b></div></div>
 ${last?`<p class="small">최근　${date(last.at)} · ${last.correct} / ${last.ids.length} 정답</p><p>${btn('details:'+p.scores.indexOf(last),'최근 답안 보기','mini')}</p>`:'<p class="small">아래에서 연습을 시작하세요. 덜 풀어 본 문제부터 나옵니다.</p>'}
 ${btn('coNotes','이 전형 오답노트 · '+open.length+'개','plain full',records.length?'':'disabled')}
 <p class="small">이 회사에서 푼 연습과 모의시험을 집계합니다. 같은 문제의 오답 메모와 복습 상태는 다른 학습과 공유됩니다.</p></section></div>
 <div class="exam-list co-groups">${group('전공과 추가 과목',rows.filter(r=>!r.key.startsWith('ncs')))}${group('직업기초능력(NCS)',rows.filter(r=>r.key.startsWith('ncs')))}</div>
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
 if(a==='coLearn'){
  const u=r.topic
  return show(u.name,`<p>${u.intro}</p><div class="formula">${u.formula}</div><p>${u.example}</p>${figure(u.fig)}${references(u)}${btn('coRun:'+r.key,'8문항 연습','cta full')}`)
 }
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
 if(p.draft?.kind==='exam'||pop.open||$('#excel').open||window.CBTExam?.isOpen())return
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
