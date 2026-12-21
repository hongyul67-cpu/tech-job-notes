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
 openStudyRoom({...item,title:item.group.name},{learn:'개념·게임',practice:'문제은행'},()=>go(item.action))
}
function openStudyRoom(item,parts,finish){
 const box=$('#ncsRoom'),title=item.title,keys=Object.keys(parts)
 const lessons=item.lessons
 box.innerHTML=`<div class="room-head"><div><div class="room-meta">${item.context}</div><h2 id="roomTitle">${title}</h2></div>
 <button type="button" class="room-close" data-return>합격노트로 ${ico('close')}</button></div>
 <div class="room-steps ${keys.length===1?'short':''}">${Object.entries(parts).map(([key,name],i)=>`<button type="button" data-step="${key}"><b>${i+1}</b>${name}</button>`).join('')}
 <button type="button" data-finish><b>${keys.length+1}</b>${item.label}</button></div>
 <div class="room-info">${lessons?.length?`<select aria-label="학교 수업 단원">${lessons.map((l,i)=>`<option value="${i}">${esc(l.title)}${l.count>0&&item.company?' · 관련 오답 '+l.count+'개':''}</option>`).join('')}</select>`:''}
 <span></span><a target="_blank" rel="noopener noreferrer"></a></div>
 <div class="room-view"></div>`
 const view=box.querySelector('.room-view'),outside=box.querySelector('a')
 const info=box.querySelector('.room-info span'),menu=box.querySelector('select')
 function select(step){
  for(const b of box.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(b.dataset.step===step))
  const local=step==='summary',lesson=menu&&lessons[menu.selectedIndex]
  if(menu)menu.hidden=local
  outside.hidden=local
  info.textContent=local?'예제를 확인한 뒤 마지막 단계에서 다시 풀어 보세요.':lessons?
    (menu.selectedIndex===0?item.hint:'같은 영역의 다른 수업입니다.')+' 학교 수업은 인터넷이 필요하며 기록은 별도입니다.':'1·2단계는 각 도구에 따로 기록됩니다. 3단계로 가거나 닫기 전에 연습을 채점하세요.'
  if(!local){
   outside.href=lesson?lesson.url:item[step]
   outside.textContent=parts[step]+' 새 창 ↗'
  }
  // 탭을 오가도 이미 열었던 수업과 문제은행의 풀이 상태를 유지한다.
  const pageKey=local?step:lesson?.key||step
  let frame=view.querySelector('[data-page="'+pageKey+'"]')
  if(!frame){
   if(local){
    const [intro,rule,example]=item.summary
    frame=document.createElement('section')
    frame.className='room-summary'
    frame.innerHTML=`<article><div class="kicker">전공 핵심 정리</div><h2>${title}</h2><p>${intro}</p>
      <div class="formula">${rule}</div><h3>풀이 예제</h3><p>${example}</p>
      ${item.unit.intro?figure(item.unit.fig)+references(item.unit):''}</article>`
   }else{
    frame=document.createElement('iframe')
    frame.referrerPolicy='no-referrer'
    frame.title=lesson?lesson.title:title+' '+parts[step]
    frame.src=outside.href
   }
   frame.dataset.page=pageKey
   view.append(frame)
  }
  for(const child of view.children)child.hidden=child!==frame
 }
 if(menu)menu.onchange=()=>select('learn')
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||!b.matches('[data-step],[data-finish],[data-return]'))return
  if(b.dataset.step)return select(b.dataset.step)
  box.close()
  if(b.hasAttribute('data-finish'))finish()
 }
 box.onclose=()=>{if(!box.open){box.replaceChildren();box.onclick=null}}
 box.showModal()
 select(keys[0])
}
