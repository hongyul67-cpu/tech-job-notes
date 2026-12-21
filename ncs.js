'use strict'
const stemCache=new Map()
// 공개 자작 문항의 원래 정답 위치와 선택지 순서를 보존하면서 합격노트의 공통 채점 구조로 변환한다.
const ncsGroups=Object.entries(ncsLinked.names).map(([code,name])=>{
 const index=topics.length, item={field:'C',name,code,ncs:true,ids:[]}
 topics.push(item)
 for(const raw of [...ncsLinked.items,...ncsPlus].filter(q=>q.area===code)){
  const {id,q,cond,table,opts,answer,why,levels}=raw
  if(bank[id])throw new Error('문항 번호 중복 '+id)
  const o=[opts[answer],...opts.filter((_,i)=>i!==answer)]
  const fixed=/[①-⑳❶-❿]|[0-9]\s*번|(?:보기|선택지|선지)\s*[(（]?[1-9]/.test([q,cond,why,JSON.stringify(table),...opts].join(' '))||opts.some(t=>/모두|없다|없음|해당 없|위 |위의|정답 없|알 수 없/.test(t))
  bank[id]={id,unit:index,q,cond,table,o,e:why,levels,originalOrder:opts.map(v=>o.indexOf(v)),fixed}
  item.ids.push(id)
 }
 // 학습 기록과 원본 연습은 보존한다. 회사 시험은 지문·자료·발문이 같은 문항 중 하나만 쓴다.
 item.examIds=[...new Map(item.ids.map(id=>[examStem(id),id])).values()]
 return item
})
const ncsSite='https://hongyul67-cpu.github.io/ncs-practice/'
const ncsLearn='https://hongyul67-cpu.github.io/ncs-master/'
const ncsOriginal=topics.find(u=>u.field==='C'&&!u.ncs)
const ncsIds=ncsGroups.flatMap(u=>u.ids)
const ncsSelections=[
 {code:'mix',name:'공통 전체',ids:[...ncsOriginal.ids,...ncsIds]},
 ...ncsGroups,
 {code:'legacy',name:'기술직 기본',ids:ncsOriginal.ids},
 {code:'table',name:'자료표 해석',ids:ncsIds.filter(id=>bank[id].table)},
 {code:'passage',name:'조건·지문',ids:ncsIds.filter(id=>bank[id].cond)}
]
const ncsLevels={all:'전체 난이도',basic:'기초',hard:'심화'}
let ncsLevel='all',ncsAmount=8,ncsFresh=false
function ncsEligible(group){
 return group.ids.filter(id=>(ncsLevel==='all'||bank[id].levels?.includes(ncsLevel))&&(!ncsFresh||!p.counts[id]?.tries))
}
function optionOrder(q){
 return q.fixed?q.originalOrder.slice():shuffle(q.o.map((_,i)=>i))
}
function contextHTML(q){
 const tb=q.table
 const lines=q.cond?'<div class="ncs-passage">'+esc(q.cond)+'</div>':''
 if(!tb)return lines
 const row=(r,tag)=>'<tr>'+r.map(v=>'<'+tag+'>'+esc(v)+'</'+tag+'>').join('')+'</tr>'
 return lines+'<div class="ncs-scroll"><table class="ncs-grid" aria-label="문제 자료"><thead>'+row(tb.head,'th')+'</thead><tbody>'+tb.rows.map(r=>row(r,'td')).join('')+'</tbody></table></div>'
}
function contextText(q){
 return [q.q,q.cond,...(q.table?[q.table.head,...q.table.rows].map(row=>row.join(' / ')):[])].filter(Boolean).join('\n')
}
function examStem(id){
 if(!stemCache.has(id))stemCache.set(id,contextText(bank[id]).normalize('NFC').replace(/\s/g,''))
 return stemCache.get(id)
}
function ncsHome(){
 const ids=qids('C'),s=stats(ids)
 return `<section class="panel ncs-home"><div><div class="kicker">공통 · NCS 문제은행 연계</div>
 <h2>직업기초능력 ${ids.length}문항</h2><p class="small">문제은행 ${ncsIds.length}문항 + 기술직 기본 ${ncsOriginal.ids.length}문항　·　${s.solved}문항 풀이</p></div>
 <div class="actions">${btn('common','공통 8문항 바로 풀기')}${btn('ncs','10개 영역 선택 '+ico('arrow'),'cta')}</div></section>`
}
function ncsPage(){
 const all=stats(qids('C'))
 const buttons=(options,sel,key)=>'<div class="tabs">'+Object.entries(options).map(([k,t])=>btn(key+':'+k,t,sel===k?'on':'','aria-pressed="'+(sel===k)+'"')).join('')+'</div>'
 function drawGroup(g,i){
  const s=stats(g.ids),eligible=ncsEligible(g),count=Math.min(ncsAmount,eligible.length)
  const extra=g.code==='legacy'?'기존 12문항 · 전체 난이도에서 선택':g.code==='mix'?'기술직 기본 포함 · 전체 난이도 기준':g.code==='table'||g.code==='passage'?'10개 영역에 포함된 문항':('누적 정답률 '+s.accuracy+'　·　복습 '+s.open+'문항')
  return `<article class="panel ncs-group"><div class="row between"><h3>${g.name}</h3><span class="small">${g.ids.length}문항</span></div>
  <p class="small">${extra}</p>${g.ncs?studyButton(g.code,'','','개념·게임과 문제은행'):''}${track(s.progress)}<div class="small">푼 문제 ${s.solved} / ${g.ids.length}</div>
  <div class="row between"><span class="small">출제 가능 ${eligible.length}개</span>${btn('ncsRun:'+g.code,count?count+'문항 풀기':'해당 문항 없음','mini',(count?'':'disabled ')+'aria-label="'+g.name+' '+(count?count+'문항 풀기':'해당 문항 없음')+'"')}</div></article>`
 }
 return intro('공통 · 국가직무능력표준(NCS)','직업기초능력 문제은행','합격노트에서 푼 문제는 오답노트와 학습 기록에 함께 저장됩니다.',btn('home','← 학습 홈으로'))+
 `<div class="panel ncs-options"><div class="row between actions"><h2>문제 고르기</h2><span class="tag">공통 ${all.solved} / ${qids('C').length}문항 풀이</span></div>
 <div class="ncs-picks">${buttons(ncsLevels,ncsLevel,'ncsLevel')}${buttons({8:'8문항',20:'20문항'},String(ncsAmount),'ncsSize')}${buttons({all:'덜 푼 순',fresh:'안 푼 문제만'},ncsFresh?'fresh':'all','ncsFresh')}</div>
 <p class="small">영역별 버튼을 누르면 바로 시작합니다. 남은 문제가 적으면 가능한 수만큼 출제합니다. 기술직 기본은 전체 난이도에서만 나옵니다.</p>
 </div>
 <div class="ncs-list ncs-first">${drawGroup(ncsSelections[0])}${ncsSelections.slice(-3).map(drawGroup).join('')}</div>
 <h2>문제은행 10개 영역</h2><p class="small">영역마다 학교 NCS 마스터에서 개념과 게임을 익히고 문제은행에서 연습할 수 있습니다. 합격노트 연습은 학교 문제은행 ${ncsLinked.items.length}문항과 신규 ${ncsPlus.length}문항을 사용합니다. 회사별 실전에서는 자료와 질문이 같은 문항을 한 번만 세어 ${ncsGroups.reduce((n,g)=>n+g.examIds.length,0)}문항 중 해당 영역에서 뽑습니다.</p>
 <div class="ncs-list">${ncsGroups.map(drawGroup).join('')}</div>
 <section class="panel ncs-other"><h3>학교 NCS 학습 자료</h3><p>개념과 게임은 ①에서, 주간 코드가 필요한 교재 문항은 ②에서 열 수 있습니다. 별도 도구에서 푼 기록은 각각 저장됩니다.</p>
 <div class="actions">${link(ncsLearn,'① 개념과 게임')}${link(ncsSite,'② NCS 문제은행 원본')}${all.open?btn('focus:C','공통 오답 '+all.open+'개 보기','mini'):''}</div></section>`
}
function ncsRun(code){
 const group=ncsSelections.find(g=>g.code===code)
 const ids=ncsEligible(group)
 if(!ids.length)return notify('다른 조건을 선택하세요.')
 start('common',pick(ids,ncsAmount),'공통 · '+group.name+' · '+ncsLevels[ncsLevel])
}
