'use strict'
// 저장된 교시와 과목 경계로 읽어 직무·법령·안전 자료가 다른 과목에 섞이지 않도록 한다.
function progressHistory(x,f){
 const seen=new Set(),key=companyKey(x,f),prefix=x.name+' · '+names[f]+' · 2026 '+x.track+' · '
 return p.scores.slice().reverse().filter(r=>{
  if(!r.sections||!(r.company===key||(!r.company&&r.title?.startsWith(prefix))))return false
  if(r.replay)return false
  // 구버전은 같은 시험지 다시 풀기 표시가 없으므로 동일한 문항 순서를 대조한다.
  if(r.replay===false)return true
  const signature=r.ids.join('|')
  if(seen.has(signature))return false
  seen.add(signature);return true
 })
}
function examProgress(x,f){
 const history=progressHistory(x,f),papers=history.slice(-5),total=history.length
 const byLabel=new Map(),groups=[]
 const make=name=>{
  const g={name,index:groups.length,n:0,hit:0,blank:0,wrong:new Map(),scores:[],topics:new Map()}
  groups.push(g);return g
 }
 const all=make('전체 과목')
 papers.forEach((r,i)=>{
  let offset=0
  for(const section of r.sections)for(const {label,n,hit} of section.subjects){
   if(!byLabel.has(label))byLabel.set(label,make(label))
   const group=byLabel.get(label)
   group.scores[i]=pct(hit,n)
   for(let end=offset+n;offset<end;offset++){
    const id=r.ids[offset],answer=r.answers[offset],q=bank[id]
    if(!q)continue
    const name=subject(id).name
    if(!group.topics.has(name))group.topics.set(name,make(name))
    for(const g of [all,group,group.topics.get(name)]){
     g.n++
     if(answer===q.o[0])g.hit++
     else{
      if(answer==null)g.blank++
      g.wrong.set(id,answer)
     }
    }
   }
  }
 })
 for(const g of groups){
  g.pct=g.n?Math.round(g.hit*1000/g.n)/10:0
  g.ids=[...g.wrong.keys()]
  g.left=g.ids.filter(id=>!p.notes[id]?.done)
  g.areas=[...g.topics.values()].sort((a,b)=>
   Number(a.n<5)-Number(b.n<5)||a.hit/a.n-b.hit/b.n||(b.n-b.hit)-(a.n-a.hit))
 }
 const primary=['NCS','전공','직무','공조냉동·가스']
 const subjects=[...byLabel.values()].sort((a,b)=>Number(primary.includes(b.name))-Number(primary.includes(a.name)))
 return {total,papers,subjects,groups,all,f,key:companyKey(x,f),first:total-papers.length+1}
}
function scorePlot(g,report){
 const points=report.papers.map((_,i)=>g.scores[i])
 const n=points.length,latest=points[n-1],delta=latest-points[0]
 const change=n<2||!Number.isFinite(delta)?'비교 전':delta===0?'변화 없음':Math.abs(delta)+'점 '+(delta>0?'상승':'하락')
 const x=i=>(i+.5)*100/n
 const y=v=>82-v*.61
 const path=points.map((v,i)=>v==null?'':(points[i-1]==null?'M':'L')+x(i)+' '+y(v)).join(' ')
 const labels=points.map((v,i)=>`<div style="left:${x(i)}%"><span>${report.first+i}회</span>
 ${v==null?'':`<b style="bottom:${106-y(v)}%">${v}점</b><i style="top:${y(v)}%"></i>`}</div>`).join('')
 return `<div class="trend-head"><h3>${g.name==='전공'?names[report.f]+' 전공':g.name}</h3>
 <strong>${latest==null?'—':latest+'점'}</strong><span class="${delta>0?'rise':delta<0?'fall':''}">${change}</span></div>
 <div class="trend-plot" role="img" aria-label="${g.name} 점수 ${points.map((v,i)=>(report.first+i)+'회 '+(v==null?'미실시':v+'점')).join(', ')}">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <path d="M0 21H100 M0 51.5H100 M0 82H100" stroke="#d5dfe5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>
 <path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>${labels}</div>`
}
function trendPanel(g,report){
 const review=(item,text,cls='mini')=>btn('trendReview:'+report.key+','+item.index,text,cls,`aria-label="${g.name} ${item===g?'':item.name+' '}${text}"`)
 const areaRow=a=>`<div class="trend-area">
 <div><b>${a.name}</b><div class="small">${a.hit}/${a.n} 정답${a.blank?' · 미응답 '+a.blank:''}${a.n<5?' · 표본 적음':''}</div>
 ${g.name==='NCS'?studyButton(ncsGroups.find(u=>u.name===a.name)?.code,report.key,'',a.ids.length?'취약 영역 학습':'영역 학습'):majorButton(a.name,report.key,a.index,'',a.ids.length?'취약 영역 학습':'영역 학습')}</div>
 <div class="trend-rate">${a.pct}%${track(a.pct)}</div>
 ${a.ids.length?review(a,'오답 '+a.ids.length+'개'):'<span class="good">모두 정답</span>'}</div>`
 const low=g.areas.filter(a=>a.hit<a.n).slice(0,3),rest=g.areas.filter(a=>!low.includes(a))
 return `<article class="panel trend-panel ${g.name==='NCS'?'trend-ncs':''}">
 ${scorePlot(g,report)}
 <div class="trend-meta"><span>누적 정답률 <b>${g.pct}%</b> · ${g.hit}/${g.n}문항</span><span>미응답 ${g.blank}개</span></div>
 ${low.length?`<div class="trend-sub"><b>우선 복습할 영역</b><small>정답률</small></div>${low.map(areaRow).join('')}`:'<p class="good">모든 문제를 맞혔어요.</p>'}
 ${rest.length?`<details><summary>나머지 ${rest.length}개 영역 보기</summary>${rest.map(areaRow).join('')}</details>`:''}
 ${g.ids.length?review(g,'오답만 다시 풀기 · '+g.ids.length+'개','plain full'):''}</article>`
}
function progressPanel(x,f){
 const report=examProgress(x,f),{total,papers,subjects,all,key,first}=report
 if(!total)return '<p class="small trend-empty">첫 실전 모의시험을 제출하면 여기에 최근 5회 과목별 점수와 취약 영역이 표시됩니다.</p>'
 const title=total<5?'모의시험 분석 · '+total+' / 5회':'최근 5회 모의시험 분석'
 const main=subjects.slice(0,2),more=subjects.slice(2)
 const grid=arr=>'<div class="trend-grid">'+arr.map(g=>trendPanel(g,report)).join('')+'</div>'
 return `<section class="trend" id="trend" tabindex="-1"><div class="actions between">
 <div><div class="kicker">${x.name} · ${names[f]} · ${x.track}</div><h2>${title}</h2></div>
 <div class="actions">${page==='company'?btn('choose:'+x.id,'실전 모의시험','plain'):''}
 ${all.ids.length?btn('trendReview:'+key+',0','전체 오답 다시 풀기 · '+all.ids.length+'개','cta'):'<b class="good">오답 없음</b>'}</div></div>
 <div class="trend-guide">${total>1?first+'회 → '+total+'회 점수 변화':'2회부터 점수 변화 표시'} · 과목별 100점 만점 · 미응답 포함 · 미해결 오답 ${all.left.length}개</div>
 ${grid(main)}
 ${more.length?`<details class="trend-more"><summary>추가 과목 분석　${more.map(g=>g.name+' '+g.scores.at(-1)+'점').join(' · ')}</summary>${grid(more)}</details>`:''}
 <details class="trend-more"><summary>회차별 총점과 답안 보기</summary>
 ${papers.map((r,i)=>`<div class="actions between line"><b>${first+i}회 · ${r.score}점</b><span class="small">${date(r.at)} · ${r.correct}/${r.ids.length} 정답</span>${btn('details:'+p.scores.indexOf(r),'답안 보기','mini')}</div>`).join('')}</details>
 <p class="small">같은 전형·직렬에서 제출한 새 시험만 집계합니다. 5문항 이상인 영역부터 정답률이 낮은 순으로 최대 3개를 추천합니다. 오답 복습은 시험 점수에 영향을 주지 않습니다.</p></section>`
}
function trendReview(v){
 const [key,index,choice]=v.split(','),{x,f}=companyTarget(key)
 const g=examProgress(x,f).groups[+index]
 if(!g?.ids.length)return
 const answered=g.ids.filter(id=>g.wrong.get(id)!=null),blank=g.ids.filter(id=>g.wrong.get(id)==null)
 const rows={left:g.left,all:g.ids,answered,blank}
 if(choice){
  const ids=choice==='short'?pick(g.left,8):shuffle(rows[choice])
  if(!ids.length)return
  return start('progress',ids,x.name+' · '+names[f]+' · '+g.name+' 오답 복습',null,key)
 }
 const option=(k,label,n,cls='plain')=>n?btn('trendReview:'+v+','+k,label+' · '+n+'개',cls+' full'):''
 show(g.name+' 오답 다시 풀기',`<p>${x.name} · ${names[f]} · ${x.track}</p>
 <p>최근 모의시험에서 틀리거나 답을 고르지 않은 문제만 모았습니다. 맞히면 오답노트에서도 복습 완료로 바뀝니다.</p>
 ${g.left.length>8?option('short','미해결 먼저 풀기',8,'cta'):''}
 ${g.left.length<g.ids.length?option('left','미해결만 풀기',g.left.length,g.left.length<=8?'cta':'plain'):''}
 ${option('all','오답 전체 풀기',g.ids.length,g.left.length<=8&&(g.left.length===g.ids.length||!g.left.length)?'cta':'plain')}
 ${answered.length&&blank.length?option('answered','답을 골랐지만 틀린 문제',answered.length)+option('blank','미응답만 풀기',blank.length):''}
 <p class="small">전체에는 복습을 완료한 ${g.ids.length-g.left.length}개도 포함됩니다. 복습 상태는 다른 학습과 공유합니다.</p>`)
}
