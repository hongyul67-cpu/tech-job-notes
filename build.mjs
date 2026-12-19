import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const file=p=>read(p,'utf8')
const {bank,topics}=runInNewContext(file('bank.js')+'\n;({bank,topics})')
assert.equal(topics.length,10)
assert.equal(new Set(Object.values(bank).map(q=>q.q)).size,84)
for(const u of topics)assert.equal(u.ids.length,u.field==='C'?12:8)
for(const q of Object.values(bank)){
 assert(q.q&&q.e&&q.o.every(Boolean)&&new Set(q.o).size===4,q.id)
 assert(!q.fig||file("art.js").includes(q.fig+':'))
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
console.log('Verified 84 unique items and '+topics.length+' topics. Bytes: '+Buffer.byteLength(page))
