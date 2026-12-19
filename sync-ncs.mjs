// 학교 NCS 문제풀이 연습의 공개 자작 자료만 사용한다. 기존 문항 번호는 다시 배정하지 않는다.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const path='ncs-linked.js', prefix='const ncsLinked='
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n')
const src=['ncs-data.js','ncs-data-자작.js'].map(f=>read('../NCS 문제풀이 연습/'+f)).join('\n')
const env={console};env.window=env
const areas=runInNewContext(src+'\n;AREAS',env,{timeout:4000})
const keys=['comm','math','problem','resource','self','relation','info','tech','org','ethic']
const old=existsSync(path)?JSON.parse(read(path).trim().slice(prefix.length)):null
const signature=q=>JSON.stringify([q.q,q.opts.slice().sort(),q.cond||'',q.table||null])
const saved=new Map(old?.items.map(q=>[signature(q),q.id]))
const seen=new Map(),names={}
let serial=old?Math.max(...old.items.map(q=>Number(q.id.slice(1)))):12
for(const area of keys){
 const a=areas[area]
 names[area]=a.name
 const groups=Object.entries(a.games||{}).filter(([k])=>k!=='order').map(([,v])=>v).concat(a.cbt||{})
 for(const group of groups)for(const level of ['basic','hard'])for(const q of group[level]||[]){
  if(!q?.opts||typeof q.answer!=='number')continue
  assert(q.q&&q.why&&[4,5].includes(q.opts.length)&&new Set(q.opts).size===q.opts.length&&q.opts[q.answer],q.q)
  if(q.table)assert(q.table.head.length&&q.table.rows.every(r=>r.length===q.table.head.length),q.q)
  const key=signature(q),prior=seen.get(key)
  if(prior){
   assert.equal(prior.area,area)
   assert.equal(prior.opts[prior.answer],q.opts[q.answer],q.q)
   if(!prior.levels.includes(level))prior.levels.push(level)
   continue
  }
  seen.set(key,{id:saved.get(key)||'C'+(++serial),area,levels:[level],q:q.q,cond:q.cond,table:q.table,opts:q.opts,answer:q.answer,why:q.why})
 }
}
for(const [sig,id] of saved)assert(seen.has(sig),id+' 원문 변경 또는 삭제. 학습 기록을 보존할 수 있도록 대조 후 갱신하세요.')
const items=[...seen.values()].sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)))
assert.equal(new Set(items.map(q=>q.id)).size,items.length)
assert(items.length>=529)
const output=prefix+JSON.stringify({names,items},null,0).replaceAll('},{"id":"C','},\n{"id":"C')+'\n'
if(process.argv.includes('--check'))assert.equal(read(path),output,'공개 문항과 연계본이 다릅니다. node sync-ncs.mjs 실행 후 내용을 검수하세요.')
else writeFileSync(path,output)
console.log('Verified NCS public materials',items.length,keys.map(k=>names[k]+' '+items.filter(q=>q.area===k).length).join(', '))
