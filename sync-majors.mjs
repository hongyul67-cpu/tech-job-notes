import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const file=p=>fs.readFileSync(p,'utf8')
const banks={}
for(const [d,tag] of [['기계요소설계 마스터','design'],['기계공작법 마스터','process']]){
 const raw=file('../'+d+'/index.html'),match=raw.match(/(?:const|var) QUESTIONS\s*=\s*\[/)
 const i=raw.indexOf('[',match.index),end=raw.indexOf('];',i)
 banks[tag]=vm.runInNewContext(raw.slice(i,end+1))
}
for(const k of ['em','power','machine','control','circuit']){
 const s=file('../공기업 전기직 마스터/learn/'+k+'.js')
 vm.runInNewContext(s,{PE:{subject:o=>{banks[k]=o.q}},window:{}})
}
// 학교 공개 자료의 자작 4지선다만 연계한다. 문항 ID는 처음 연결한 발문에 고정한다.
const rows=[],chapters={}
function clean(s){
 return s.replace(/<\/?b>/g,'').replace(/실횻값/g,'실효값').replace(/\^\{(-?\d+)\}/g,(_,a)=>[...a].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''))
 .replace(/_\{([^}]+)\}/g,(_,a)=>[...a].map(c=>({'s':'ₛ','m':'ₘ','n':'ₙ','0':'₀','1':'₁','2':'₂'}[c]||c)).join('')).trim()
}
for(const [tag,ls] of Object.entries(banks))for(const [i,r] of ls.entries()){
 // 도판 의존 문항과 고급 제어·변환 이론을 제외한다.
 const n=Number(r.sec),u=parseInt(r.unit)||r.u
 if(/이 수업|수업 예시|교과서|\\|\^\{[^0-9-]/.test(JSON.stringify(r)))continue
 if(tag==='control'&&![1,3,8].includes(n)||tag==='circuit'&&[5,7].includes(n)||tag==='em'&&[1,5].includes(n))continue
 let unit
 if(tag==='design')unit=[null,0,0,0,6,6,0,6,6,5,4,1][u]
 if(tag==='process')unit=[1,6,13].includes(u)?4:3
 if(tag==='control')unit=2
 if(tag==='machine')unit=n===8?7:[1,2,4].includes(n)?1:6
 if(tag==='power')unit=[7,8].includes(n)?6:4
 if(tag==='em')unit=5
 if(tag==='circuit')unit=[1,2].includes(n)?0:n===8?3:4
 const f=r.u||r.unit?'M':'E'
 const id=f+'L'+tag+(i+1)
 chapters[id]=tag+(f==='M'?u:n)
 assert(Number.isInteger(unit)&&r.ch.length===4&&r.a>=0&&r.a<4&&r.ex,id)
 const opts=[r.ch[r.a],...r.ch.filter((_,j)=>j!==r.a)].map(clean)
 assert.equal(new Set(opts).size,4,id)
 rows.push([id,unit,clean(r.q),...opts,clean(r.ex)])
}
const out='major-linked.js'
const data='// 학교 공개 자작 문제. sync-majors.mjs로 검증합니다.\nconst linkedMajors=[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\nconst majorChapters='+JSON.stringify(chapters,null,1)+'\n'
if(process.argv.includes('--check'))assert.equal(file(out),data)
else{
 if(fs.existsSync(out)){
  const known=vm.runInNewContext(file(out)+';linkedMajors')
  for(const [id,,q] of known)assert(rows.some(r=>r[0]===id&&r[2]===q),'기존 출제 번호 확인 '+id)
 }
 fs.writeFileSync(out,data)
}
console.log('학교 자작 전공',rows.length,rows.filter(q=>q[0][0]==='M').length,rows.filter(q=>q[0][0]==='E').length)
