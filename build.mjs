import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const file=p=>read(p,'utf8')
const original=runInNewContext(file('bank.js')+'\n;bank')
const subjects=file('bank.js')+'\n'+file('more.js')
const {bank,topics,accounts}=runInNewContext(subjects+'\n;({bank,topics,accounts})')
for(const [id,item] of Object.entries(original))assert.equal(JSON.stringify(item),JSON.stringify(bank[id]),id)
assert.equal(topics.length,25)
assert.equal(Object.keys(bank).length,204)
assert.equal(new Set(Object.values(bank).map(q=>q.q.replace(/\s/g,''))).size,204)
for(const f of ['M','E','F','C'])for(let n=1;n<=(f==='C'?12:64);n++)assert(bank[f+String(n).padStart(2,'0')])
for(const [index,u] of topics.entries()){
 assert.equal(u.ids.length,u.field==='C'?12:8)
 assert(u.ids.every(id=>bank[id].unit===index))
 assert(u.fig&&file('art.js').includes(u.fig+':'),u.name)
 if(u.papers)assert(u.papers.every(a=>a&&a[1])&&accounts[u.review],u.name)
}
for(const q of Object.values(bank)){
 assert(q.q&&q.e&&q.o.every(Boolean)&&new Set(q.o).size===4,q.id)
 assert(!q.fig||file("art.js").includes(q.fig+':'))
}
const full=runInNewContext([subjects,file('ncs-linked.js'),file('ncs-plus.js'),file('ncs.js'),'\n;({bank,topics,ncsPlus,ncsLinked,ncsGroups,ncsIds})'].join('\n'))
assert.equal(full.ncsGroups.length,10)
assert.equal(full.ncsPlus.length,300)
assert.equal(full.ncsIds.length,full.ncsLinked.items.length+full.ncsPlus.length)
assert.equal(new Set(full.ncsIds).size,full.ncsIds.length)
assert.equal(Object.keys(full.bank).length,204+full.ncsIds.length)
for(const [id,item] of Object.entries(bank))assert.equal(JSON.stringify(item),JSON.stringify(full.bank[id]),id)
for(const raw of [...full.ncsLinked.items,...full.ncsPlus]){
 assert(raw.q&&raw.why&&raw.opts[raw.answer]&&raw.levels.length,raw.id)
 if(raw.table)assert(raw.table.rows.every(r=>r.length===raw.table.head.length),raw.id)
 const q=full.bank[raw.id]
 assert.equal(q.o[0],raw.opts[raw.answer],q.id)
 assert.equal(q.e,raw.why)
 assert.equal(JSON.stringify(q.originalOrder.map(i=>q.o[i])),JSON.stringify(raw.opts))
 assert.equal(full.topics[q.unit].code,raw.area)
 assert([4,5].includes(q.o.length)&&q.o.length===new Set(q.o).size,q.id)
 assert.equal(q.cond,raw.cond)
 assert.equal(JSON.stringify(q.table),JSON.stringify(raw.table))
}
// 실제 출제 함수로 각 직렬의 모든 시간표와 문항 중복, 미응답 합산을 검사한다.
const app=file('app.js')
const examCode=[subjects,file('ncs-linked.js'),file('ncs-plus.js'),file('ncs.js'),file('exam-extra.js'),file('civil-bank.js'),file('company-bank.js'),file('exams.js'),file('major-linked.js'),file('major-extra.js'),file('civil.js'),file('civil-extra.js'),file('company-plus.js'),file('companies.js'),
 app.slice(app.indexOf('const names='),app.indexOf('const parts=')),
 app.slice(app.indexOf('const shuffle='),app.indexOf('const empty=')),
 app.slice(app.indexOf('const qids='),app.indexOf('function stats')),
 app.slice(app.indexOf('function pick('),app.indexOf('function start(')),
 file('progress.js'),file('ncs-study.js'),file('major-study.js'),app.slice(app.indexOf('const pct='),app.indexOf('const shuffle=')),
 'const p={counts:{},scores:[],notes:{}};',
 '({p,majorLibrary,majorTarget,majorLessons,majorChapters,studyArea,studyTarget,ncsGroups,examProgress,poolFor,examStem,companyPools,rotationHint,bank,topics,examCatalog,specialPool,areasFor,shortExam,examDraw,planMinutes,partStats,contextText,civilCatalog,civilLabel,civilPools,civilOutcome,civilRotation,civilReferences,companies,companyList,companyLessons,companyKey,companyTarget,sheetCompany})'].join('\n')
const ex=runInNewContext(examCode)
assert.equal(Object.keys(ex.bank).length,2767)
for(const [prefix,n] of Object.entries({M:365,E:293,F:354,X:914,C:841})){
 const items=Object.values(ex.bank).filter(q=>q.id[0]===prefix)
 assert.equal(items.length,n,prefix)
 if(prefix==='C')continue
 assert.equal(new Set(items.map(q=>ex.contextText(q).replace(/\s/g,''))).size,n,prefix)
 for(const q of items){
  assert(ex.topics[q.unit].ids.includes(q.id),q.id)
  assert(q.q&&q.e&&q.o.length===4&&new Set(q.o).size===4&&q.o.every(Boolean),q.id)
 }
}
for(const [id,q] of Object.entries(ex.bank))if(/^X[RPGO]/.test(id)){
 assert(q.q&&q.e&&q.o.length===4&&new Set(q.o).size===4&&q.o.every(Boolean),id)
}
const timetable={metro:[80,90],koen:[55,60],sisul:[100,120],west:[110,120],lh:[40,60],kesco:[50,60],water:[80,80],swr:[50,60],swrJul:[50,60],kospo:[120,130],energy:[50,60],east:[100,110],kps:[100,100],kepco:[50,60],heat:[100,100],komipo:[130,120],khnp:[80,90],gas:[100,110],kosha:[50,60],rail:[60,70],oil:[80,100],kgs:[130,130],mint:[50,70],kogasTech:[100,120],seoulEnergy:[90,110],short:[20,24],manual:[164,240]}
assert.equal(ex.examCatalog.length,25)
assert.equal(new Set(ex.examCatalog.map(x=>x.name)).size,24)
assert(!ex.examCatalog.some(x=>x.id==='gu'))
const plans={
 kospo:'70:n65a5/60:m50',energy:'60:n50',east:'60:n50/50:m40h10',kps:'50:n50/50:m50',
 kepco:'60:n40m10',heat:'100:n40m50j10',komipo:'50:n70/70:m45j15',khnp:'90:k4h1m25n50',
 gas:'60:n50/50:m50',kosha:'60:n50',rail:'70:n50r10',oil:'50:n35h4o1/50:m40',
 kgs:'80:n80/50:g50',mint:'70:n50',kogasTech:'120:n50m50',seoulEnergy:'60:n50/50:m40'
}
for(const [id,expected] of Object.entries(plans)){
 const x=ex.examCatalog.find(x=>x.id===id)
 assert(x.basis&&x.url&&x.refs.length&&x.note,id)
 assert.equal(x.times.map(s=>s.minutes+':'+Object.entries(s.parts).map(([k,n])=>k+n).join('')).join('/'),expected,id)
}
for(const x of [...ex.examCatalog,{...ex.shortExam,fields:'MEF'},{id:'manual',fields:'MEF',times:[{parts:{n:100,m:64},minutes:240}]}]){
 for(const f of x.fields)for(let i=0;i<5;i++){
  const ids=ex.examDraw(x,f)
  assert.deepEqual([ids.length,ex.planMinutes(x)],timetable[x.id])
  assert.equal(new Set(ids.map(id=>ex.contextText(ex.bank[id]).replace(/\s/g,''))).size,ids.length)
  const d={plan:x,elapsed:x.times.map(s=>s.minutes*60),answers:ids.map((_,i)=>i%3===0?null:i%3===1?0:1)}
  const stats=ex.partStats(d,ids.map(()=>({a:0}))).flatMap(s=>s.subjects)
  assert.equal(stats.reduce((n,g)=>n+g.blank,0),Math.ceil(ids.length/3))
  assert.equal(stats.reduce((n,g)=>n+g.hit,0),d.answers.filter(a=>a===0).length)
  let pos=0
  for(const s of x.times)for(const [k,n] of Object.entries(s.parts)){
   const block=ids.slice(pos,pos+n)
   const pool=ex.specialPool(k,x,f)
   if(pool)assert(block.every(id=>pool.includes(id)),x.id)
   else assert(block.every(id=>k==='n'?id.startsWith('C')||id.startsWith('XS'):ex.poolFor(k,x,f)?.includes(id)),x.id)
   if(k==='n'&&x.quota){
    const counts=Array.from(ex.areasFor(x,f),g=>block.filter(id=>g.ids.includes(id)).length)
    assert.deepEqual(counts,Array.from(x.quota))
   }
   if(k==='n'&&['koen','water','sisul'].includes(x.id)){
    const groups=block.map(id=>ex.topics[ex.bank[id].unit].code)
    for(const code of new Set(groups))assert.equal(groups.filter(c=>c===code).length,10)
   }
   pos+=n
  }
 }
}
// 실전 시험의 모든 영역을 5회분까지 채울 수 있어야 한다. 보기 순서나 번호가 달라도 같은 발문과 자료는 중복이다.
let routes=0,draws=0,studyLinks=0,majorLinks=0,majorNotes=0
const lessonsUsed=new Set()
assert.equal(Object.keys(ex.majorChapters).length,399)
for(const [i,t] of ex.topics.entries()){
 const item=ex.majorTarget(i)
 if(['M','E','F'].includes(t.field))assert(item,t.name)
 if(!item)continue
 assert(item.summary.every(Boolean),t.name)
 assert(item.ids.length&&item.action==='')
 for(const lesson of item.lessons){
  assert(lesson.title&&/^https:\/\/hongyul67-cpu\.github\.io\//.test(lesson.url),t.name)
  lessonsUsed.add(lesson.url)
 }
 for(const id of t.ids){
  ex.p.notes[id]={done:false}
  const retry=ex.majorTarget(i,'','',id)
  assert.equal(retry.action,'one:'+id)
  if(ex.majorChapters[id])assert.equal(retry.lessons[0].key,ex.majorChapters[id],id)
  delete ex.p.notes[id]
  majorNotes++
 }
}
assert.equal(lessonsUsed.size,Object.keys(ex.majorLibrary).length)
assert.equal(ex.majorTarget(0,'kesco-M'),null)
assert.equal(ex.majorTarget(0,'','','E01'),null)
console.log('Verified',majorNotes,'major question returns and',lessonsUsed.size,'school lessons.')
assert.equal(ex.studyArea('legacy'),null)
for(const a of ex.ncsGroups){
 const area=ex.studyTarget(a.code,'','')
 assert.equal(area.learn,'https://hongyul67-cpu.github.io/ncs-master/?area='+a.code)
 assert.equal(area.practice,'https://hongyul67-cpu.github.io/ncs-practice/?area='+a.code)
 assert.equal(area.action,'ncsCheck:'+a.code)
 const id=a.ids[0]
 ex.p.notes[id]={done:false}
 assert.equal(ex.studyTarget(a.code,'',id).action,'one:'+id)
 delete ex.p.notes[id]
}
const ncsUnique=full.ncsGroups.flatMap(g=>g.examIds)
assert.equal(ncsUnique.length,797)
assert.equal(new Set(ncsUnique.map(ex.examStem)).size,ncsUnique.length)
for(const x of ex.examCatalog)for(const f of x.fields){
 const key=ex.companyKey(x,f),pools=ex.companyPools(x,f)
 const eligible=pools.flatMap(row=>row.ids)
 assert.equal(new Set(eligible.map(ex.examStem)).size,eligible.length,key+' overlapping pools')
 for(const row of pools)assert(row.ids.length>=row.limit*5,key+' insufficient '+row.k)
 const history=[]
 const perExam=x.times.reduce((n,s)=>n+Object.values(s.parts).reduce((sum,v)=>sum+v,0),0)
 const hint=ex.rotationHint(x,f)
 assert(hint.includes('5회'),key)
 for(let i=0;i<10;i++){
  const ids=ex.examDraw(x,f),current=ids.map(ex.examStem)
  assert.equal(new Set(current).size,perExam,key)
  const recent=new Set(history.slice(-4).flat())
  assert(!current.some(stem=>recent.has(stem)),key+' duplicate in window '+(i+1))
  const blockSizes=pools.map(row=>ids.filter(id=>row.ids.includes(id)).length)
  assert.equal(blockSizes.reduce((sum,n)=>sum+n,0),perExam,key)
  pools.forEach(({k,limit},j)=>{
   const n=blockSizes[j]
   if(k!=='n'||x.quota||x.id==='lh')assert.equal(n,limit,key+' '+k)
   else assert(n===limit||n===limit-1,key+' NCS allocation')
  })
  let pos=0
  for(const s of x.times)for(const [type,n] of Object.entries(s.parts)){
   const group=new Set(pools.filter(row=>row.k===type).flatMap(row=>row.ids))
   assert(ids.slice(pos,pos+n).every(id=>group.has(id)),key+' order '+type)
   pos+=n
  }
  history.push(current)
  const marks=ids.map((id,j)=>j%10<=i?0:j%2?1:null)
  const answers=ids.map((id,j)=>marks[j]==null?null:ex.bank[id].o[marks[j]])
  const sections=ex.partStats({plan:x,elapsed:[1,1],answers:marks},ids.map(()=>({a:0})))
  ex.p.scores.unshift({company:key,sections,ids,answers})
  const report=ex.examProgress(x,f)
  assert.equal(report.total,i+1)
  assert.equal(report.first,Math.max(1,i-3))
  assert.equal(report.all.n,Math.min(i+1,5)*perExam)
  assert.equal(report.all.ids.length,report.all.n-report.all.hit)
  const expected=new Set(ex.p.scores.slice(0,5).filter(r=>r.company===key).flatMap(r=>r.ids.filter((id,j)=>ex.bank[id].o[0]!==r.answers[j])))
  assert.deepEqual(new Set(report.all.ids),expected)
  assert.equal(report.subjects.reduce((n,g)=>n+g.n,0),report.all.n)
  for(const g of report.subjects){
   const results=report.papers.map(r=>r.sections.flatMap(s=>s.subjects).find(s=>s.label===g.name))
   assert.equal(g.hit,results.reduce((v,s)=>v+s.hit,0))
   assert.equal(g.blank,results.reduce((v,s)=>v+s.blank,0))
   assert.equal(g.n,g.areas.reduce((v,s)=>v+s.n,0))
   assert.deepEqual(new Set(g.ids),new Set(g.areas.flatMap(a=>a.ids)))
   assert.deepEqual(Array.from(g.scores),Array.from(results,s=>Math.round(s.hit*100/s.n)))
   assert(g.ids.every(id=>expected.has(id)))
   assert(g.areas.every((a,j)=>!j||a.n<5&&g.areas[j-1].n>=5||g.areas[j-1].pct<=a.pct))
  }
  for(const id of ids)(ex.p.counts[id]??={n:0}).n++
  if(!i)assert.notEqual(ex.rotationHint(x,f),hint)
  draws++
 }
 console.log(key,perExam+' items x 10, every 5-paper window unique')
 const last=ex.p.scores[0],before=ex.examProgress(x,f)
 for(const group of before.subjects)for(const a of group.areas){
  const code=ex.topics.findIndex(t=>t.name===a.name)
  const item=ex.majorTarget(code,key,String(a.index))
  if(!['전공','직무','공조냉동·가스','직무 상황','발전 상식'].includes(group.name)){assert.equal(item,null);continue}
  assert(item&&item.title===a.name,key+' '+a.name)
  assert(item.ids.every(id=>eligible.includes(id)&&ex.topics[ex.bank[id].unit].name===a.name))
  assert.equal(item.action,a.ids.length?'trendReview:'+key+','+a.index:'')
  assert(a.ids.every(id=>item.ids.includes(id)))
  assert.equal(ex.majorTarget(code,key,'0'),null)
  majorLinks++
 }
 for(const area of ex.ncsGroups){
  const item=ex.studyTarget(area.code,key,'')
  const row=before.subjects.find(s=>s.name==='NCS')?.topics.get(area.name)
  if(!row){assert.equal(item,null,key);continue}
  assert.equal(item.group.name,area.name)
  assert.equal(item.action,row.ids.length?'trendReview:'+key+','+row.index:'coRun:ncs-'+area.code)
  assert(row.ids.every(id=>area.ids.includes(id)))
  studyLinks++
 }
 ex.p.scores.unshift({...last,replay:true},{...last,sections:undefined},last)
 const id=before.all.ids[0]
 ex.p.notes[id]={done:true}
 const after=ex.examProgress(x,f)
 assert.equal(after.total,10)
 ex.p.scores.unshift({...last,title:x.name+' · '+({M:'기계',E:'전기',F:'시설'})[f]+' · 2026 '+x.track+' · 모의시험',company:undefined,replay:false})
 assert.equal(ex.examProgress(x,f).total,11)
 ex.p.scores.shift()
 assert.deepEqual(after.all.ids,before.all.ids)
 assert.equal(after.all.left.length,before.all.ids.length-1)
 delete ex.p.notes[id]
 ex.p.scores.splice(0,3)
 routes++
}
assert.equal(routes,44)
assert.equal(draws,440)
console.log('Verified 10 NCS study areas and',studyLinks,'company-specific study links with matching retry targets.')
console.log('Verified',majorLinks,'company major study links with matching retry targets.')
console.log('Verified rolling progress, subject scores, topic counts, retries and unresolved answers for all 44 routes.')
// 구버전에서 보기가 다른 동일 문항을 이미 푼 경우도 최근 기록에서 제외한다.
const oldForm=ex.examCatalog.find(x=>x.id==='komipo')
assert.equal(ex.examStem('C20'),ex.examStem('C77'))
ex.p.scores=[{company:ex.companyKey(oldForm,'M'),sections:[{}],ids:['C20']}]
assert(ex.rotationHint(oldForm,'M').includes('NCS 390 / 391개'))
assert(!ex.examDraw(oldForm,'M').includes('C77'))
ex.p.scores=[];ex.p.counts={}
console.log('Verified',draws,'full exams on',routes,'company routes. No repeats in any five consecutive papers.')
const publicExams={
 cityM:['한국사','기계일반'],busanM:['물리','기계일반','기계제도'],
 cityE:['한국사','전기이론'],eduE:['물리','전기이론','전기기기'],
 eduF:['한국사','물리'],cityT:['물리','토목일반','측량'],cityB:['물리','건축계획','건축구조']
}
assert.equal(ex.civilCatalog.length,7)
const govIds=Object.values(ex.civilPools).flat()
assert.equal(new Set(govIds).size,1000)
assert.equal(new Set(govIds.map(id=>ex.contextText(ex.bank[id]).replace(/\s/g,''))).size,1000)
assert.equal(govIds.filter(id=>id.startsWith('XZ')).length,532)
for(const [name,pool] of Object.entries(ex.civilPools)){
 assert.equal(new Set(pool).size,100,name)
 assert.equal(pool.length,100,name)
 assert(ex.civilReferences[name].length)
 for(const id of pool){
  const q=ex.bank[id]
  assert(q&&q.q&&q.e&&q.o.length===4&&new Set(q.o).size===4&&q.o.every(Boolean),id)
 }
}
for(const x of ex.civilCatalog){
 const expected=publicExams[x.id]
 const papers=[]
 assert(ex.civilRotation(x).includes('5회'))
 assert.equal(x.times.length,1)
 assert.equal(ex.planMinutes(x),expected.length*20)
 for(let j=0;j<10;j++){
  const ids=ex.examDraw(x,x.fields)
  assert.equal(ids.length,expected.length*20)
  const recent=new Set(papers.slice(-4).flat())
  assert(!ids.some(id=>recent.has(id)),x.id+' duplicate at '+j)
  papers.push(ids)
  // 첫 회차를 이전 버전 형식으로 남겨 기존 기록도 반영되는지 확인한다.
  ex.p.scores.unshift({civil:true,civilId:j?x.id:undefined,title:x.name+' · 2026 고졸 경채',ids})
  if(j<4)assert(ex.civilRotation(x).includes((4-j)+'회'))
  if(j===4)assert(ex.civilRotation(x).includes('오래전에 본 문제부터 복습'))
  assert.equal(new Set(ids.map(id=>ex.bank[id].q)).size,ids.length)
  ids.forEach((id,i)=>{
   const k=Object.keys(x.times[0].parts)[Math.floor(i/20)]
   assert(ex.civilPools[k].includes(id),id)
   assert.equal(ex.civilLabel(x,i),expected[Math.floor(i/20)])
   assert(!id.startsWith('C'))
  })
  const answers=ids.map((_,i)=>i%20<12?0:null)
  const stats=ex.partStats({plan:x,answers,elapsed:[60]},ids.map(()=>({a:0})))[0].subjects
  assert(stats.every((g,i)=>g.label===expected[i]&&g.hit===12&&g.blank===8))
  assert(ex.civilOutcome(stats).ok)
 }
 assert.equal(new Set(papers.slice(0,5).flat()).size,expected.length*100)
 console.log(x.id,'10 papers, no duplicates within any five consecutive papers')
}
ex.p.scores=[]
// 서로 다른 전형을 순서대로 한 번씩 풀어도 공통 과목을 가능한 한 분산한다.
for(const x of ex.civilCatalog){
 const ids=ex.examDraw(x,x.fields)
 const prior=new Set(ex.p.scores.flatMap(r=>r.ids))
 assert(!ids.some(id=>prior.has(id)),x.id+' shared subject')
 ex.p.scores.unshift({civil:true,civilId:x.id,ids})
}
ex.p.scores=[]
const checkMarks=(...hits)=>ex.civilOutcome(hits.map((hit,i)=>({label:'과목'+i,hit})))
assert(checkMarks(8,16).ok&&checkMarks(8,8,20).ok)
assert(!checkMarks(7,20).ok&&!checkMarks(7,20).low)
assert(checkMarks(11,12,12).low&&!checkMarks(11,12,12).failed.length)
console.log('Verified 7 civil service exams, subject boundaries and minimum scores.')
assert.equal(ex.companies.length,25)
assert.equal(new Set(ex.companyList.map(x=>x.id)).size,ex.companyList.length)
let studyCount=0
for(const x of ex.companyList)for(const f of x.fields){
 const key=ex.companyKey(x,f)
 assert(ex.companyTarget(key).x===x)
 assert(ex.sheetCompany(x.name).name===x.name)
 const lessons=ex.companyLessons(x,f)
 assert(lessons.length>0)
 assert.equal(new Set(lessons.map(r=>r.key)).size,lessons.length)
 for(const row of lessons)assert(row.ids.length&&row.ids.every(id=>ex.bank[id]),key)
 for(const row of lessons.filter(r=>r.topic))assert(ex.majorTarget(ex.topics.indexOf(row.topic),key),key+' '+row.label)
 if(x.times){
  const possible=new Set(lessons.flatMap(r=>r.ids))
  assert(ex.examDraw(x,f).every(id=>possible.has(id)),key)
 }
 studyCount++
}
assert(!ex.companyTarget('kesco-M'))
assert.equal(ex.sheetCompany('서울물재생시설공단\n기능인재').id,'swrJul')
console.log('Verified 25 companies and',studyCount,'study routes.')
const page=file('index.html').replace(/\?v=\d+(?=")/g,'').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+file('style.css')+'</style>')
.replace(/<script src="([^"]+)"([^>]*)><\/script>/g,(_,src,attrs)=>{
 let js=file(src==='resource.js' && process.argv[2]==='--demo'?'preview/resource.js':src)
 if(src.endsWith('/collector.js')){
  // 단일 파일 실행 시 로컬 rubric.json 요청을 하지 않는다. 배포용 설정은 그대로 유지한다.
  js=js.replace("var RUBRIC = null, rubricPromise = null;",'var RUBRIC = '+JSON.stringify(JSON.parse(file('rubric.json')))+', rubricPromise = Promise.resolve(RUBRIC);')
 }
 return '<script'+attrs+'>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'
})
assert(!/^<script src=/m.test(page))
mkdirSync('preview',{recursive:true})
write(process.argv[2]==='--demo'?'preview/demo.html':'preview/index.html',page)
if(process.argv[2] && process.argv[2]!=='--demo')write(process.argv[2],page,{flag:'wx'})
console.log('Verified '+Object.keys(ex.bank).length+' items and '+ex.topics.length+' topics. Bytes: '+Buffer.byteLength(page))
