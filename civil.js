'use strict'
// 2026년 기술계고 경채. 공고의 1·2차 병합 필기 순서대로 출제한다.
const civilSubjects={h:'한국사',physics:'물리',mechanics:'기계일반',drafting:'기계제도',circuit:'전기이론',machine:'전기기기',civil:'토목일반',survey:'측량',design:'건축계획',structure:'건축구조'}
const civilSites={
 city:['서울시','https://www.seoul.go.kr/news/news_employ.do?nttNo=459798','제2회 · 제2026-414호','서울시 공고'],
 edu:['서울시교육청','https://www.sen.go.kr/','제2회 · 제2026-04호','교육청 홈페이지'],
 busan:['부산시','https://www.busan.go.kr/depart/jobexam01/1718845','제2회 · 타 지역 연습','부산시 공고']
}
function civilPaper(id,site,fields,track,keys,note){
 const [org,url,ref,source]=civilSites[site]
 const order=keys.split(' ')
 return {id,civil:true,site,fields,track,name:org+' '+track,url,source,ref,note,
  times:[slot(order.length*20,Object.fromEntries(order.map(key=>[key,20])))]}
}
const civilCatalog=[
 civilPaper('cityM','city','M','기계시설','h mechanics','서울시 시설관리 직렬의 기계시설 직류입니다. 일반기계와 달리 한국사와 기계일반을 봅니다.'),
 civilPaper('busanM','busan','M','일반기계','physics mechanics drafting','2026년 서울시 제2회 기술계고 모집에는 일반기계가 없습니다. 부산시 공고에 따른 타 지역 연습용으로, 추천·지역 요건은 해당 공고에서 확인하세요.'),
 civilPaper('cityE','city','E','전기시설','h circuit','서울시 시설관리 직렬의 전기시설 직류입니다. 한국사와 전기이론을 봅니다.'),
 civilPaper('eduE','edu','E','일반전기','physics circuit machine','서울시교육청 공업 직렬입니다. 물리와 전기이론, 전기기기를 구분해 연습합니다.'),
 civilPaper('eduF','edu','F','시설관리','h physics','서울시교육청 제2회 기술계고 전형입니다. 제1회 시설관리와 과목이 다릅니다.'),
 civilPaper('cityT','city','F','일반토목','physics civil survey','서울시 시설 직렬입니다. 물리, 토목일반과 측량을 봅니다. 학교 추천 대상 학과를 확인하세요.'),
 civilPaper('cityB','city','F','건축','physics design structure','서울시 시설 직렬입니다. 물리, 건축계획과 건축구조를 봅니다. 학교 추천 대상 학과를 확인하세요.')
]
const civilFor=f=>civilCatalog.filter(x=>x.fields===f)
const idRange=(f,a,b)=>Array.from({length:b-a+1},(_,i)=>f+String(i+a).padStart(2,'0'))
const civilPools={
 h:[...historySet,...govHistory],
 physics:[...idRange('F',1,16),...idRange('F',25,48)],
 mechanics:[...idRange('M',1,11),...idRange('M',15,64)],
 drafting:['M12','M13','M14',...govDrawing],
 circuit:[...idRange('E',1,8),'E15','E21','E23','E24',...idRange('E',25,48)],
 machine:[...idRange('E',9,14),'E16','E18',...idRange('E',49,56),...govMachine],
 civil:govCivil,survey:govSurvey,design:govPlan,structure:govStructure
}
function civilLabel(plan,i){
 return plan?.civil?civilSubjects[Object.keys(plan.times[0].parts)[Math.floor(i/20)]]:''
}
// v10까지는 별도 전형 ID 없이 '기관명 직류 · ...' 형식의 제목만 보관했다.
function civilRecords(x){
 return p.scores.filter(r=>r.civil&&(r.civilId?r.civilId===x.id:r.title?.startsWith(x.name+' · ')))
}
function drawCivil(x){
 // 제출 기록은 최신순이다. 같은 전형에서 한 번도 안 나온 문제, 그 다음은 오래된 문제 순이다.
 const ages=rows=>{
  const m=new Map()
  rows.forEach((r,i)=>{for(const id of r.ids)if(!m.has(id))m.set(id,i)})
  return id=>m.get(id)??Number.MAX_SAFE_INTEGER
 }
 const age=ages(civilRecords(x)),shared=ages(p.scores.filter(r=>r.civil))
 return Object.entries(x.times[0].parts).flatMap(([key,count])=>{
  // 인접한 5문항은 비슷한 주제다. 같은 순위 안에서 묶음별로 하나씩 골라 단원을 분산한다.
  const pool=civilPools[key],block=new Map(pool.map((id,i)=>[id,Math.floor(i/5)]))
  const ordered=pick(pool,pool.length).sort((a,b)=>age(b)-age(a)||shared(b)-shared(a))
  const rounds=new Map(),rank=new Map()
  for(const id of ordered){
   const group=block.get(id),n=rounds.get(group)||0
   rank.set(id,n)
   rounds.set(group,n+1)
  }
  ordered.sort((a,b)=>age(b)-age(a)||rank.get(a)-rank.get(b))
  return shuffle(ordered.slice(0,count))
 })
}
function civilRotation(x){
 const seen=new Set(civilRecords(x).flatMap(r=>r.ids))
 const fresh=Object.keys(x.times[0].parts).map(k=>[civilSubjects[k],civilPools[k].filter(id=>!seen.has(id)).length])
 const n=Math.min(...fresh.map(([,count])=>Math.floor(count/20)))
 const title=n?'새 문제만으로 '+n+'회 응시 가능':fresh.some(([,count])=>count)?'남은 새 문제와 복습 문제를 함께 출제':'100문항씩 완료 · 오래전에 본 문제부터 복습'
 return '<p class="small rotation"><b>'+title+'</b><br>이 전형 미출제　'+fresh.map(([label,count])=>label+' '+count+'개').join(' · ')+'</p>'
}
const civilReferences={
 h:[[2024,114509]],physics:[[2024,32961]],mechanics:[[2025,32949],[2021,32992]],
 drafting:[[2025,32950],[2022,32982]],circuit:[[2024,32965]],machine:[[2024,32964]],
 civil:[[2025,32957],[2023,32978]],survey:[[2025,32956],[2024,32966]],design:[[2025,32946]],structure:[[2025,32948]]
}
function civilLinks(x){
 const links=Object.keys(x.times[0].parts).map(k=>'<p>'+civilSubjects[k]+'　'+civilReferences[k].map(([year,id])=>link('https://www.moducbt.com/exam/solution/'+id,year+'년 '+(k==='h'?'서울시':'지방직'))).join('　')+'</p>')
 return '<details class="small exam-evidence"><summary>과목별 참고 기출 보기 · 모두CBT</summary>'+links.join('')+'</details>'
}
function civilTable(x){
 return '<div class="exam-times civil-times">'+Object.keys(x.times[0].parts).map((k,i)=>
  `<div><small>${20*i+1}~${20*i+20}번</small><b>${civilSubjects[k]}</b><span>20문항</span></div>`).join('')+'</div>'
}
function civilPage(){
 const list=civilFor(p.field)
 return intro('2026년 · 기술계고 졸업(예정)자 9급 경력경쟁','공무원 고졸 경채 모의시험','과목별 100문항 중 20문항씩 출제합니다. 제출 후 ‘같은 조건으로 새 시험’을 고르면 같은 전형에서 5회 연속 문제가 겹치지 않아요.',btn('home','← 학습 홈'))+
 `<div class="actions between"><div class="tabs">${parts.map(f=>btn('field:'+f,names[f]+' · '+civilFor(f).length+'개',p.field===f?'on':'',`aria-pressed="${p.field===f}"`)).join('')}</div>${btn('exam','공기업 시험 보기')}</div>
 <div class="exam-list">${list.map(x=>`<article class="panel exam-panel">
 <div class="row between"><span class="kicker">${x.ref}</span><span class="tag">${x.site==='busan'?'다른 지역':x.site==='city'&&['cityT','cityB'].includes(x.id)?'시설직':x.id==='eduE'?'공업직':'시설관리직'}</span></div>
 <h2>${x.name}</h2>${civilTable(x)}${civilRotation(x)}${civilLinks(x)}
 <div class="actions between"><b>총 ${planTotal(x)}문항 · 통합 ${planMinutes(x)}분</b>${btn('choose:'+x.id,'시험 안내 '+ico('right'),'cta',`aria-label="${x.name} 시험 안내"`)}</div></article>`).join('')}</div>
 <section class="panel exam-foot"><h3>시험 구분과 채점 기준</h3>
 <p>10과목에 각각 100문항이 있습니다. 같은 기기와 브라우저의 같은 학습자로 제출하면 전형별로 처음 5회까지 서로 다른 시험지를 풉니다. 이후에는 오래전에 나온 문제부터 다시 냅니다. ‘같은 문항 다시 풀기’는 복습용이며 다른 전형과 공통 과목이 겹칠 수 있습니다.</p>
 <p>서울시의 기계시설과 전기시설은 각각 기계·전기 탭에 있습니다. 시설 탭에서는 교육청 시설관리와 서울시 시설직을 선택할 수 있습니다.</p>
 <p>학교에서 만든 연습문제입니다. 한 문제당 5점이고 과목별 100점 만점입니다. 각 과목 40점 이상, 전체 평균 60점 이상을 기준으로 확인합니다. 가산점과 실제 합격선은 반영하지 않습니다.</p>
 <p>${link(topics[6].link,'2026년 공개 기출')}&emsp;${link(topics[6].link.replace('6025','6026'),'최종 정답')}</p></section>`
}
function civilOutcome(subjects){
 const failed=subjects.filter(g=>g.hit<8).map(g=>g.label)
 const sum=subjects.reduce((v,g)=>v+g.hit*5,0)
 const low=sum<60*subjects.length
 return {failed,low,sum,ok:!low&&!failed.length}
}
function civilReport(r){
 const subjects=r.sections[0].subjects
 const {failed,low,sum,ok}=civilOutcome(subjects)
 return `<div class="civil-result ${ok?'good':'bad'}"><b>${ok?'필기 최소 기준 충족':'필기 최소 기준 미달'}</b>
 <div>총점 ${sum} / ${subjects.length*100}점 · 평균 ${r.score}점</div>
 <div>${failed.length?'과락 과목　'+failed.join(' · '):'전 과목 40점 이상'} · 평균 60점 ${low?'미만':'이상'}</div></div>
 <p class="small">원점수 기준입니다. 실제 합격 여부는 가산점과 선발 인원, 석차 등에 따라 달라집니다.</p>`
}
