'use strict'
// 한 줄이 한 교시다. 같은 줄 안의 과목은 한 타이머를 공유한다.
const alio=id=>'https://job.alio.go.kr/recruitview.do?idx='+id
const post=id=>'https://cafe.naver.com/f-e/cafes/21737991/articles/'+id
const slot=(minutes,parts)=>({minutes,parts})
const examCatalog=[
 {id:'metro',name:'서울교통공사',track:'11월 기능인재',fields:'ME',
  times:[slot(90,{n:40,m:40})],url:'https://seoulmetro1.incruit.com/hire/viewhire.asp?projectid=106',
  note:'차량·기계 분야의 선택 전공 또는 전기 분야를 연습합니다. NCS 10개 영역에서 고르게 뽑습니다.'},
 {id:'koen',name:'한국남동발전',track:'하반기 고졸 일반',fields:'ME',areas:'comm resource problem',
  times:[slot(60,{n:30,m:25})],url:alio(303429),
  note:'의사소통·자원관리·문제해결 각 10문항과 기능사 수준의 기술능력 25문항입니다.'},
 {id:'sisul',name:'서울시설공단',track:'2차 고졸 7급(보)',fields:'ME',
  areas:{M:'comm problem resource relation ethic',E:'comm problem math info tech'},
  times:[slot(60,{m:50}),slot(60,{n:50})],url:post(2823575),
  note:'기계는 기계일반·설계, 전기는 전기이론·기기 중심입니다. 직렬에 따라 NCS 5개 영역을 다르게 뽑습니다.'},
 {id:'west',name:'한국서부발전',track:'하반기 고졸 4직급',fields:'ME',areas:'comm math problem tech resource',
  times:[slot(60,{m:50,h:10}),slot(60,{n:45,a:5})],url:alio(305554),
  note:'직무지식에 한국사, 직업기초에 인공지능(AI) 이해·활용이 포함됩니다. 두 교시 모두 마쳐야 해설이 열립니다.'},
 {id:'lh',name:'한국토지주택공사',track:'6급 일반 · 건축군',fields:'ME',areas:'comm problem math',
  times:[slot(60,{n:40})],url:alio(299031),
  note:'기계·전기 모두 NCS만 평가합니다. 공고에 명시된 세 영역 위주로 구성하고 안전 자료 해석을 연습용으로 4문항 넣었습니다.'},
 {id:'kesco',name:'한국전기안전공사',track:'고졸 제한경쟁 · 기술',fields:'E',
  times:[slot(60,{m:50})],url:alio(298522),
  note:'전공 단독입니다. 전기이론·전기기기 중심으로 연습합니다. 실제 범위에 포함된 전기관련 법령은 이 시험에서 다루지 않습니다.'},
 {id:'water',name:'한국수자원공사',track:'하반기 고졸 시설운영직',fields:'F',areas:'comm math problem resource',
  times:[slot(40,{n:40}),slot(40,{w:40})],url:alio(305296),
  note:'의사소통·수리·문제해결·자원관리 각 10문항입니다. 직무는 정수 공정, 수질, 설비운영과 수리학을 연습합니다.'},
 {id:'swr',name:'서울물재생시설공단',track:'11월 관리운영직 · 시설운영',fields:'F',areas:'comm math problem info relation',
  times:[slot(60,{n:50})],url:post(2845013),
  note:'NCS만 평가합니다. 디지털능력은 학교 문제은행의 정보능력으로 연습합니다.'},
 {id:'swrJul',name:'서울물재생시설공단',track:'7월 기능인재 · 시설관리',fields:'F',areas:'comm math problem resource org',
  times:[slot(60,{n:50})],url:post(2788896),
  note:'NCS만 평가합니다. 11월과 달리 자원관리·조직이해를 포함합니다.'}
]
const shortExam={id:'short',name:'수업용 미니 시험',times:[slot(24,{m:16,n:4})],note:'기존 수업용 분량으로 빠르게 연습합니다.'}
const paperNames={n:'NCS',m:'전공',w:'직무',a:'AI',h:'한국사',j:'직무 상황',g:'공조냉동·가스',o:'한국석유공사법',r:'철도법령',k:'발전 상식'}
const slotCount=s=>Object.values(s.parts).reduce((a,b)=>a+b,0)
const slotTitle=s=>Object.entries(s.parts).map(([k,v])=>(paperNames[k]||civilSubjects[k])+' '+v+'문항').join(' + ')
const planTotal=x=>x.times.reduce((n,s)=>n+slotCount(s),0)
const planMinutes=x=>x.times.reduce((n,s)=>n+s.minutes,0)
const catalogFor=f=>examCatalog.filter(x=>x.fields.includes(f))
function areasFor(x,f){
 const list=typeof x.areas==='object'?x.areas[f]:x.areas
 return list?list.split(' ').map(k=>ncsGroups.find(g=>g.code===k)):ncsGroups
}
// 같은 회사·회차·직렬의 제출 기록을 먼저 본다. 연습 기록은 같은 순위의 문항을 고를 때만 사용한다.
function examHistory(x,f){
 const key=companyKey(x,f)
 return p.scores.filter(r=>r.sections&&r.company===key)
}
function majorIds(x,f){
 const pool=qids(f)
 return f==='E'&&['sisul','kesco'].includes(x.id)?pool.filter(id=>!['전자와 제어','반도체와 신호 변환'].includes(subject(id).name)):pool
}
function poolFor(type,x,f){
 if(type==='a')return aiSet
 if(type==='h')return companyHistory
 return type==='m'?majorIds(x,f):specialPool(type,x,f)
}
// 나머지 문항을 배분할 때 어느 영역이든 한 문제를 더 받을 수 있으므로 최대치로 검증한다.
function companyPools(x,f){
 return x.times.flatMap(s=>Object.entries(s.parts).flatMap(([k,n])=>{
  if(k!=='n')return [{k,ids:poolFor(k,x,f),limit:n}]
  const areas=areasFor(x,f),safe=x.id==='lh'?4:0
  const rows=areas.map((a,i)=>({k,ids:a.examIds,limit:x.quota?.[i]??Math.ceil((n-safe)/areas.length)}))
  if(safe)rows.push({k,ids:safetySet,limit:safe})
  return rows
 }))
}
function recentPapers(x,f){
 const age=new Map()
 examHistory(x,f).forEach((r,i)=>{
  for(const id of r.ids){
   if(!bank[id])continue
   const key=examStem(id)
   if(!age.has(key))age.set(key,i)
  }
 })
 return age
}
function rotationHint(x,f){
 if(x.civil)return civilRotation(x)
 if(!x.track)return ''
 const age=recentPapers(x,f),totals={}
 for(const {k,ids} of companyPools(x,f)){
  const stat=totals[k]??={fresh:0,total:0}
  stat.total+=ids.length
  stat.fresh+=ids.filter(id=>!age.has(examStem(id))).length
 }
 const left=Object.entries(totals).map(([k,v])=>paperNames[k]+' '+v.fresh+' / '+v.total+'개')
 return '<p class="small rotation"><b>같은 전형에서 5회 연속 중복 없이</b><br>미출제 / 전체　'+left.join(' · ')+'<br>제출 후 ‘같은 조건으로 새 시험’을 선택하세요. 영역별로 새 문제부터 뽑고, 소진하면 오래전에 나온 순서로 다시 냅니다.</p>'
}
function examDraw(x,f){
 if(x.civil)return drawCivil(x)
 const used=new Set(),age=x.track?recentPapers(x,f):new Map()
 // 최근 문제일수록 뒤로 보낸다. 같은 순위 안에서는 단원별 출제 기회를 나눈다.
 function take(pool,size,weights){
  const ids=[],rounds=new Map(),rank=new Map()
  const ordered=pick(pool,pool.length)
  if(weights)for(const id of ordered){
   const u=bank[id].unit,n=rounds.get(u)||0
   rank.set(id,(n+0.5)/(weights.get(u)||1))
   rounds.set(u,n+1)
  }
  const recency=id=>age.get(examStem(id))??Number.MAX_SAFE_INTEGER
  ordered.sort((a,b)=>recency(b)-recency(a)||(weights?rank.get(a)-rank.get(b):0))
  for(const id of ordered){
   const key=examStem(id)
   if(used.has(key))continue
   used.add(key);ids.push(id)
   if(ids.length===size)return ids
  }
  throw Error('문항 부족 '+x.name)
 }
 function sample(type,count){
  const pool=specialPool(type,x,f)
  if(pool)return shuffle(take(pool,count))
  if(type==='n'){
   if(x.quota)return areasFor(x,f).flatMap((g,i)=>take(g.examIds,x.quota[i]))
   const safe=x.id==='lh'?take(safetySet,4):[]
   const groups=shuffle(areasFor(x,f)),n=count-safe.length
   const ids=groups.flatMap((g,i)=>i<n?take(g.examIds,Math.floor(n/groups.length)+(i<n%groups.length?1:0)):[])
   return shuffle([...ids,...safe])
  }
  if(type==='m'&&x.track){
   const weights=new Map()
   const units=companyLessons(x,f).filter(r=>r.topic)
   units.forEach((r,i)=>weights.set(topics.indexOf(r.topic),i<3?2:1))
   return shuffle(take(majorIds(x,f),count,weights))
  }
  return shuffle(take(poolFor(type,x,f)||qids(f),count))
 }
 return x.times.flatMap(s=>Object.entries(s.parts).flatMap(([k,n])=>sample(k,n)))
}
function timetable(x){
 if(x.civil)return civilTable(x)
 return '<div class="exam-times">'+x.times.map((s,i)=>`<div><span>${x.times.length>1?'<small>'+(i+1)+'교시</small> ':''}${slotTitle(s)}</span><b>${s.minutes}분</b></div>`).join('')+'</div>'
}
function examPage(){
 const f=p.field,list=catalogFor(f)
 return intro('2026년 공고와 응시 후기','공기업별 실전 모의시험','같은 회사·전형·직렬에서 제출하면 직업기초와 전공을 포함해 5회 연속 같은 문항이 나오지 않아요. 기관 이름을 누르면 회사별 공부로 연결됩니다.',btn('home','← 학습 홈'))+
 `<div class="actions between"><div class="tabs">${parts.map(k=>btn('field:'+k,names[k]+' · '+catalogFor(k).length+'개',k===f?'on':'',`aria-pressed="${k===f}"`)).join('')}</div>
 <div class="actions">${btn('civil','공무원 고졸 경채')}${btn('choose:short','수업용 20문항 · 24분')}${btn('custom','직접 설정')}</div></div>
 <div class="exam-list">${list.map(x=>`<article class="panel exam-panel">
 <div class="row between"><span class="kicker">${x.track}</span><span class="tag">${x.times.length===2?'교시별':Object.keys(x.times[0].parts).length>1?'통합':'단일'}</span></div>
 <h2>${btn('company:'+x.id,x.name+' '+ico('right'),'co-name',`aria-label="${x.name} ${x.track} 회사별 공부"`)}</h2>${timetable(x)}
 ${x.basis?'<small class="exam-basis">'+x.basis+'</small>':''}
 <div class="actions between"><b>총 ${planTotal(x)}문항 · ${planMinutes(x)}분</b>${btn('choose:'+x.id,'시험 안내 '+ico('right'),'cta',`aria-label="${x.name} ${x.track} 시험 안내"`)}</div></article>`).join('')}</div>
 <section class="panel exam-foot"><h3>시험 전에 확인하세요</h3><p>공고에 공개되지 않은 수치에는 같은 기관의 응시 후기를 참고했습니다. 시험 안내에서 적용 회차를 확인하세요. 문제는 학교 연습용이며, 실제 난이도·세부 배분·교시 순서가 다를 수 있습니다. 인성검사와 쉬는 시간은 제외합니다. 연습 점수는 전체 정답률이며 가산점과 조정점수를 적용하지 않습니다.</p></section>`
}
let customPlan
function customForm(){
 const max=qids(p.field).length
 show('시험 직접 설정',`<form id="examConfig" class="exam-form"><p>NCS는 최대 100문항, 전공은 최대 ${max}문항입니다. 한 과목만 볼 때는 다른 과목에 0을 입력하세요.</p>
 <label>시간 배분<select id="timing"><option value="all">통합 시간</option><option value="nm">NCS → 전공</option><option value="mn">전공 → NCS</option></select></label>
 ${[['n','NCS 문항 수',40,100],['m',names[p.field]+' 전공 문항 수',40,max],['all','전체 시간(분)',90,240],['nt','NCS 시간(분)',40,180],['mt','전공 시간(분)',40,180]].map(([k,title,val,cap])=>`<label>${title}<input id="ex-${k}" type="number" required min="${k==='n'||k==='m'?0:1}" max="${cap}" value="${val}"></label>`).join('')}
 <span class="bad" id="configError" hidden></span><button class="cta">설정 확인</button></form>`)
 const timing=$('#timing')
 timing.onchange=()=>{
  for(const k of ['all','nt','mt']){
   const input=$('#ex-'+k)
   input.disabled=input.parentElement.hidden=(k==='all')!==(timing.value==='all')
  }
 }
 timing.onchange()
}
function readConfig(){
 const val=k=>$('#ex-'+k).valueAsNumber,mode=$('#timing').value,n=val('n'),m=val('m')
 if(!n&&!m){
  $('#configError').hidden=false;$('#configError').textContent='한 과목 이상 문항 수를 입력하세요.';return
 }
 const parts={...n?{n}:{},...m?{m}:{}}
 const times=mode==='all'?[slot(val('all'),parts)]:[...mode].filter(k=>parts[k]).map(k=>slot(val(k+'t'),{[k]:parts[k]}))
 customPlan={name:'직접 설정',id:'manual',times,note:'학생이 정한 문항 수와 시간입니다.'}
 previewExam('manual')
}
const lookupExam=id=>id==='manual'?customPlan:id==='short'?shortExam:[...examCatalog,...civilCatalog].find(x=>x.id===id)
function previewExam(id){
 const x=lookupExam(id),f=p.field
 const split=x.times.length>1
 const groups=x.times.some(s=>s.parts.n)?'<p class="small">NCS 연습 범위　'+areasFor(x,f).map(g=>g.name).join(' · ')+'</p>':''
 const source=x.url?link(x.url,x.source|| (x.url.includes('cafe.naver')?'공준모 공유 공고 · 로그인 필요 시 네이버 이용':'채용 공고')):''
 show(x.name,`<p>${x.civil?'2026년 '+x.ref+' · 9급 경채 · ':names[f]+' · '}${!x.civil&&x.track?'2026년 공고 · '+x.track+' · ':''}총 ${planTotal(x)}문항 · ${planMinutes(x)}분</p>
 ${timetable(x)}<p>${x.note}</p>${groups}${examEvidence(x)}${rotationHint(x,f)}
 ${x.civil?'<p class="small">학교 자작 4지선다 · 각 과목 100점 만점 · 통합 '+planMinutes(x)+'분. 계산기는 제공하지 않습니다.'+(x.site==='edu'?'<br>교육청 홈페이지에서 ‘지방공무원시험안내’ → 제2026-04호 및 붙임 1을 확인하세요.':'')+'</p>':''}
 <p class="good">${split?'교시별로 시간이 흐릅니다. 제출한 교시는 수정할 수 없고 다음 교시 시작을 누르면 새로 시간을 잽니다.':'제출 전까지 답을 바꿀 수 있습니다.'} 시간이 끝나면 자동 제출됩니다. 미응답은 오답으로 기록됩니다.</p>
 <div class="actions between">${source||btn(id==='manual'?'custom':'close','돌아가기')}${btn('begin:'+id,split?'1교시 시작':'시험 시작','cta')}</div>`)
}
function startPaper(x,ids){
 const f=p.field
 const title=x.name+' · '+(x.civil?'2026 고졸 경채':names[f])+(!x.civil&&x.track?' · '+(x.track.startsWith('2027')?'':'2026 ')+x.track:'')+' · '+planTotal(x)+'문항 '+planMinutes(x)+'분'
 start('exam',ids||examDraw(x,f),title,x,null,!!ids)
}
function betweenSlots(d){
 const s=d.plan.times[d.stage]
 show(d.stage+'교시 제출 완료',`<p>앞 교시의 답안이 저장되었습니다. 모든 교시를 마친 뒤 점수와 해설을 볼 수 있습니다.</p>${timetable({times:[s]})}<p>시작을 누르면 ${s.minutes}분 동안 풉니다.</p>${btn('nextSlot',(d.stage+1)+'교시 시작','cta full')}`)
}
function partStats(d,items){
 let i=0
 return d.plan.times.map((s,j)=>({
  minutes:s.minutes,sec:d.elapsed[j],subjects:Object.entries(s.parts).map(([k,n])=>{
   const from=i;i+=n
   const answers=d.answers.slice(from,i)
   return {label:paperNames[k]||civilSubjects[k],n,hit:answers.filter((a,t)=>a===items[from+t].a).length,blank:answers.filter(a=>a==null).length}
  })
 }))
}
function breakdown(r){
 if(!r.sections)return ''
 return (r.civil?civilReport(r):'')+r.sections.map((s,i)=>`<div class="line"><b>${r.sections.length>1?(i+1)+'교시':'전체'} · ${duration(s.sec)} / ${s.minutes}분</b>${s.subjects.map(g=>`<div class="row between"><span>${g.label}　${g.hit} / ${g.n} 정답</span><small>미응답 ${g.blank} · ${r.civil?g.hit*5+'점'+(g.hit<8?' (과락)':''):pct(g.hit,g.n)+'%'}</small></div>${track(pct(g.hit,g.n))}`).join('')}</div>`).join('')
}
let lastPaper
function examResult(){
 const r=p.scores[0]
 return intro('실전 모의시험 결과',r.title,r.civil?'과목당 20문항 · 한 문제 5점 · 평균은 소수 둘째 자리까지 표시합니다.':'전체 문항을 같은 비중으로 계산한 연습 점수입니다.',btn(r.civil?'civil':'exam','다른 시험 보기'))+
 `<div class="grid"><section class="panel"><div class="row between"><h2>${r.civil?'평균 ':''}${r.score}점</h2><b>${r.correct} / ${r.ids.length} 정답 · ${duration(r.sec)}</b></div>${breakdown(r)}</section>
 <section class="panel"><h2>답안과 해설</h2><p class="line">오답과 미응답 ${r.ids.length-r.correct}문제 · 이번에 해결한 오답 ${lastPaper.fixed}개</p>${rotationHint(lastPaper.plan,p.field)}
 <div class="actions">${btn('details:0','전체 답안 보기','cta')}${lastPaper.company&&r.correct<r.ids.length?btn('companyMistakes:'+lastPaper.company,'이 전형 오답노트') :btn(r.civil&&r.correct<r.ids.length?'govNotes':'notes',r.civil&&r.correct<r.ids.length?'경채 오답노트 열기':'오답노트 열기')}</div>
 <div class="actions line">${btn('samePaper','같은 문항 다시 풀기')}${btn('newPaper','같은 조건으로 새 시험')}${lastPaper.company?btn('course:'+lastPaper.company,'이 회사 공부하기')+btn('toTrend','최근 5회 분석과 오답 복습','mini'):''}</div><div id="submitHere"></div></section></div>
 ${lastPaper.company?progressPanel(lastPaper.plan,companyTarget(lastPaper.company).f):''}`
}
