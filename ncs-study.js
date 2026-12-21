'use strict'
// 두 학습도구에는 공개 영역 코드만 전달한다. 교재 잠금과 학습 기록은 각 도구가 관리한다.
function studyArea(code){
 const group=ncsGroups.find(g=>g.code===code)
 if(!group)return null
 return {group,learn:ncsLearn+'?area='+code,practice:ncsSite+'?area='+code}
}
function studyButton(code,company='',source='',label='NCS 학습'){
 const item=studyArea(code)
 if(!item)return ''
 return btn('ncsStudy:'+code+','+company+','+source,ico('book')+label,'area-study',`aria-label="${item.group.name} ${label}"`)
}
function studyTarget(code,company,source){
 const area=studyArea(code)
 if(!area)return null
 const target=companyTarget(company)
 if(company&&(!target||!target.x.times||!companyLessons(target.x,target.f).some(row=>row.key==='ncs-'+code)))return null
 const {group}=area
 const context=target?target.x.name+' · '+names[target.f]+' · '+target.x.track:'공통 직업기초능력'
 const recent=target?examProgress(target.x,target.f).subjects.find(g=>g.name==='NCS')?.topics.get(group.name):null
 let action=target?'coRun:ncs-'+code:'ncsCheck:'+code,label='연계 8문항 풀기'
 if(source&&group.ids.includes(source)&&p.notes[source]){
  action='one:'+source;label='이 문제 다시 풀기'
 }else if(recent?.ids.length){
  action='trendReview:'+company+','+recent.index;label='시험 오답 '+recent.ids.length+'개'
 }
 return {...area,context,action,label}
}
function openStudy(value){
 const [code,company,source]=value.split(',')
 const item=studyTarget(code,company,source)
 if(!item)return
 const box=$('#ncsRoom'),title=item.group.name
 const parts={learn:'개념·게임',practice:'문제은행'}
 box.innerHTML=`<div class="room-head"><div><div class="room-meta">${item.context}</div><h2 id="roomTitle">${title}</h2></div>
 <button type="button" class="room-close" data-return>합격노트로 ${ico('close')}</button></div>
 <div class="room-steps">${Object.entries(parts).map(([key,name],i)=>`<button type="button" data-step="${key}"><b>${i+1}</b>${name}</button>`).join('')}
 <button type="button" data-finish><b>3</b>${item.label}</button></div>
 <div class="room-info"><span>1·2단계는 각 도구에 따로 기록됩니다. 3단계로 가거나 닫기 전에 연습을 채점하세요.</span><a target="_blank" rel="noopener noreferrer"></a></div>
 <div class="room-view"></div>`
 const view=box.querySelector('.room-view'),outside=box.querySelector('a')
 function select(step){
  for(const b of box.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(b.dataset.step===step))
  outside.href=item[step]
  outside.textContent=parts[step]+' 새 창 ↗'
  // 영역 간 이동 없이 개념을 다시 보더라도 문제은행의 진행 중인 답안이 남도록 한다.
  let frame=view.querySelector('[data-page="'+step+'"]')
  if(!frame){
   frame=document.createElement('iframe')
   frame.dataset.page=step
   frame.referrerPolicy='no-referrer'
   frame.title=title+' '+parts[step]
   frame.src=item[step]
   view.append(frame)
  }
  for(const child of view.children)child.hidden=child!==frame
 }
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.step)return select(b.dataset.step)
  box.close()
  if(b.hasAttribute('data-finish'))go(item.action)
 }
 box.onclose=()=>{if(!box.open){box.replaceChildren();box.onclick=null}}
 box.showModal()
 select('learn')
}
