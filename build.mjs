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
const full=runInNewContext([subjects,file('ncs-linked.js'),file('ncs.js'),'\n;({bank,topics,ncsLinked,ncsGroups,ncsIds})'].join('\n'))
assert.equal(full.ncsGroups.length,10)
assert.equal(full.ncsIds.length,full.ncsLinked.items.length)
assert.equal(new Set(full.ncsIds).size,full.ncsIds.length)
assert.equal(Object.keys(full.bank).length,204+full.ncsIds.length)
for(const [id,item] of Object.entries(bank))assert.equal(JSON.stringify(item),JSON.stringify(full.bank[id]),id)
for(const raw of full.ncsLinked.items){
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
const examCode=[subjects,file('ncs-linked.js'),file('ncs.js'),file('exam-extra.js'),file('civil-bank.js'),file('exams.js'),file('civil.js'),file('companies.js'),
 app.slice(app.indexOf('const names='),app.indexOf('const parts=')),
 app.slice(app.indexOf('const shuffle='),app.indexOf('const empty=')),
 app.slice(app.indexOf('const qids='),app.indexOf('function stats')),
 app.slice(app.indexOf('function pick('),app.indexOf('function start(')),
 'const p={counts:{}};',
 '({bank,topics,examCatalog,shortExam,examDraw,planMinutes,partStats,contextText,civilCatalog,civilLabel,civilPools,civilOutcome,companies,companyList,companyLessons,companyKey,companyTarget,sheetCompany})'].join('\n')
const ex=runInNewContext(examCode)
assert.equal(Object.keys(ex.bank).length,928)
const timetable={metro:[80,90],koen:[55,60],sisul:[100,120],west:[110,120],lh:[40,60],kesco:[50,60],water:[80,80],swr:[50,60],swrJul:[50,60],short:[20,24],manual:[164,240]}
assert.equal(ex.examCatalog.length,9)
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
   assert(block.every(id=>k==='n'?id.startsWith('C')||id.startsWith('XS'):k==='m'?id[0]===f:k==='w'?id.startsWith('F')||id.startsWith('XW'):id.startsWith('X'+k.toUpperCase())),x.id)
   if(k==='n'&&['koen','water','sisul'].includes(x.id)){
    const groups=block.map(id=>ex.topics[ex.bank[id].unit].code)
    for(const code of new Set(groups))assert.equal(groups.filter(c=>c===code).length,10)
   }
   pos+=n
  }
 }
}
const publicExams={
 cityM:['한국사','기계일반'],busanM:['물리','기계일반','기계제도'],
 cityE:['한국사','전기이론'],eduE:['물리','전기이론','전기기기'],
 eduF:['한국사','물리'],cityT:['물리','토목일반','측량'],cityB:['물리','건축계획','건축구조']
}
assert.equal(ex.civilCatalog.length,7)
for(const [name,pool] of Object.entries(ex.civilPools)){
 assert(new Set(pool).size>=20,name)
 for(const id of pool){
  const q=ex.bank[id]
  assert(q&&q.q&&q.e&&q.o.length===4&&new Set(q.o).size===4&&q.o.every(Boolean),id)
 }
}
for(const x of ex.civilCatalog){
 const expected=publicExams[x.id]
 assert.equal(x.times.length,1)
 assert.equal(ex.planMinutes(x),expected.length*20)
 for(let j=0;j<10;j++){
  const ids=ex.examDraw(x,x.fields)
  assert.equal(ids.length,expected.length*20)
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
}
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
