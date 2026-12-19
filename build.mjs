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
console.log('Verified '+Object.keys(full.bank).length+' items and '+full.topics.length+' topics. Bytes: '+Buffer.byteLength(page))
