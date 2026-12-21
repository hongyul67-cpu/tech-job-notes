'use strict'
const root=document.querySelector('#app'), pop=document.querySelector('#popup'), tool=document.title
const names={M:'기계',E:'전기',F:'시설',C:'공통',X:'시험 전용'}, labels={M:'가공 · 설계 · 역학',E:'회로 · 전동기 · 제어',F:'물리 · 수리학 · 공조'}
const parts=['M','E','F'], tabs={home:'학습 홈',companies:'회사별 공부',notes:'오답노트',chart:'학습 기록'}

const $=s=>document.querySelector(s)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=x=>new Date(x).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
const duration=sec=>`${Math.floor(sec/60)}분 ${sec%60}초`
const pct=(a,b)=>b?Math.round(a*100/b):0
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const empty=name=>({name,field:'M',notes:{},scores:[],counts:{},draft:null})
const key='techJobNotebook_v1'
let persistent=true, db, page='home', filter='all', status='open', toastTimer
try{db=JSON.parse(localStorage.getItem(key))}catch{persistent=false}
if(!db)db={active:0,profiles:[empty('학생 1')]}
let p=db.profiles[db.active]
function save(){
 try{localStorage.setItem(key,JSON.stringify(db)); persistent=true}
 catch{persistent=false;notify('저장 공간을 확인하세요. 새로고침하면 기록이 사라질 수 있어요.')}
}
function notify(t){$('#msg').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#msg').textContent='',3000)}
function btn(action,label,cls='plain',extra=''){return `<button class="${cls}" data-do="${action}" ${extra}>${label}</button>`}
function link(url,label){return `<a href="${url}" rel="noopener noreferrer" target="_blank">${label} ↗</a>`}
const notes=()=>Object.values(p.notes).sort((a,b)=>b.at-a.at)
const active=()=>notes().filter(n=>!n.done)
const qids=f=>Object.keys(bank).filter(id=>id[0]===f)
const subject=id=>topics[bank[id].unit]
function stats(ids){
 const records=ids.map(id=>p.counts[id]).filter(Boolean)
 let total=records.reduce((s,x)=>s+x.n,0),ok=records.reduce((s,x)=>s+x.ok,0)
 return {attempts:total,solved:records.filter(x=>x.tries).length,accuracy:total?pct(ok,total)+'%':'—',progress:pct(records.filter(x=>x.tries).length,ids.length),open:active().filter(n=>ids.includes(n.id)).length}
}
function intro(k,t,sub='',side=''){return `<div class="intro"><div><div class="kicker">${k}</div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div>${side}</div>`}
const track=n=>`<span class="track"><i style="width:${n}%"></i></span>`
function home(){
 const f=p.field,s=stats(qids(f)),n=names[f]
 const step=(id,k,t,sub,col)=>btn(id,`<span class="symbol ${col}">${ico(k)}</span><span><b>${t}</b><small>${sub}</small></span>${ico('right')}`,'steps')
 return intro('경기기계공업고등학교　/　취업지원부','어떤 분야를 연습할까요?','기출·후기 기반 연습과 NCS 문제은행, 시험 전용 '+qids('X').length+'문항까지 총 '+Object.keys(bank).length+'문항입니다.','<div class="actions ncs-entry">'+btn('ncs','공통 NCS '+qids('C').length+'문항 '+ico('arrow'),'cta')+btn('excel',ico('book')+'채용 자료 엑셀 원본','plain book-open')+'</div>')+
 `<div class="fields">${parts.map(x=>btn('field:'+x,`<span class="row"><span class="choice">${f===x?ico('check'):''}</span><small class="count">${qids(x).length}문항</small></span><strong>${names[x]}</strong><small>${labels[x]}</small>${artwork(x)}`,'field '+x,`aria-pressed="${x===f}"`)).join('')}</div>
 <div class="cols"><section class="panel"><div class="row between"><h2>${n} 학습</h2><span class="small">전공 ${qids(f).length}문항 · 공통 ${qids("C").length}문항</span></div>
 ${step('companies','book','회사별 공부',companies.length+'곳 · 회사부터 골라 단원과 오답 이어 풀기','M')}
 ${step('learn','book','개념 배우기','핵심 공식과 풀이 예시, 출제 근거 보기','F')}
 ${step('practice','pen','단원 연습','8문항 · 한 문제씩 바로 채점하고 해설 보기','M')}
 ${step('exam','time','공기업 실전 모의시험','공기업 24곳 · 25종 · 5회 연속 중복 방지','E')}
  ${step('civil','time','공무원 고졸 경채 모의시험','9급 7종 · 10과목 1,000문항 · 5회분','F')}</section>
 <section class="panel"><div class="row between"><h2>나의 학습 현황</h2><span class="tag">${n} 전공</span></div>
 <div class="row ringbox"><div class="meter" style="--arc:${s.progress*3.6}deg"><div><b>${s.progress}%</b><span class="small">진도율</span></div></div>
 <div class="stat"><span>풀어 본 문제</span><b>${s.solved} / ${qids(f).length}</b><span>누적 정답률</span><b>${s.accuracy}</b><span>복습할 오답</span><b>${s.open}개</b></div></div>
 ${btn(s.open?'focus:'+f:'quick',s.open?`${n} 오답 다시 풀기 ${ico('arrow')}`:`${n} 8문항 바로 풀기 ${ico('arrow')}`,'cta full')}
 <div class="line small">${s.solved?'전공 진도는 한 번 이상 답한 문제를 기준으로 계산해요.':'처음이라면 개념을 살펴본 뒤 연습을 시작하세요.'}</div></section></div>
 ${ncsHome()}`

}
const paperLink=([name,id])=>link('https://www.moducbt.com/exam/solution/'+id,name)
function references(u){
 if(!u.papers)return '<p class="small">참고　'+link(u.link,u.source)+'</p>'
 const [name,url,tip]=accounts[u.review]
 return '<p class="small">관련 기출　'+u.papers.map(paperLink).join(' · ')+'</p><p class="small">후기 참고　'+link(url,name)+'</p><p>'+tip+'</p>'
}
function study(learn){
 const f=p.field
 const units=topics.filter(t=>t.field===f).concat(ncsOriginal)
 const controls='<div class="actions">'+btn('home','← 뒤로')+btn('new','추가 단원 8문항 섞어 풀기','cta')+'</div>'
 return intro(names[f]+' 분야',learn?'개념 배우기':'단원 연습',learn?'풀이 예시와 관련 기출을 보고 그림을 눌러 크게 보세요.':'8문항씩 풉니다. 고른 답은 바로 채점되며 바꿀 수 없습니다.',controls)+
 `<aside class="panel small" style="margin-bottom:16px">단원별로 8문항씩 뽑습니다. 연습에서는 덜 풀어 본 문제부터 나옵니다.${f==='F'?' 시설관리 물리와 시설직 수리학·시설운영은 기관별 시험 과목을 먼저 확인하세요.':''}</aside>
 <div class="grid">${units.map((u,seq)=>{
 const i=topics.indexOf(u)
 const s=stats(u.ids)
 return `<section class="panel ${learn?'lesson':''}"><div><div class="kicker">${u.field==='C'?'공통':names[f]+'　'+String(seq+1).padStart(2,'0')+(u.papers?' · 추가':'')}　·　${s.solved}/${u.ids.length}문항 풀이</div><h2>${u.name}</h2>
 ${learn?`<p>${u.intro}</p><div class="formula">${u.formula}</div><p>${u.example}</p>${references(u)}`:`<p>${u.papers?u.source+' · 관련 유형':u.source}</p><div style="margin:14px 0">${track(s.progress)}</div>`}
 <div class="actions">${majorButton(u.name)}${btn(u.field==='C'?'ncs':'unit:'+i,(u.field==='C'?'공통 문제은행 열기 ':'8문항 연습 ')+ico('arrow'),'cta')}</div></div>${learn?figure(u.fig):''}</section>`}).join('')}</div>`
}
function shownNotes(){
 const target=filter.startsWith('co_')?companyTarget(filter.slice(3)):null
 const wrong=target?companyRecords(target.x,target.f).wrong:null
 return notes().filter(n=>(wrong?.has(n.id)||filter==='all'||n.id[0]===filter||(n.examSubject&&(filter==='gov'||filter==='gov_'+n.examSubject)))&&(status==='all'||(status==='done')===n.done))}
const reasons=['이유 선택','개념을 몰랐음','공식·단위 혼동','계산 실수','조건을 놓침','시간 부족','추측해서 고름','기타']
function card(n){
 const q=bank[n.id],u=subject(n.id)
 return `<article class="panel mistake" data-id="${n.id}"><div class="row between actions"><span class="tag">${n.examSubject?'경채 '+esc(n.examSubject):names[n.id[0]]}${n.examSubject===u.name?'':'　·　'+u.name}　·　${n.id}</span><span class="pill ${n.done?'':'hot'}">${n.done?'복습 완료':'복습 필요'} · ${n.count}회 오답</span></div>
 <h3>${n.no}번. ${esc(q.q)}</h3>${contextHTML(q)}${figure(q.fig)}
 ${u.ncs?studyButton(u.code,'',n.id,'개념·게임과 문제은행'):majorButton(u.name,'','',n.id)}
 <div class="qa"><div class="bad">마지막 오답<b>${esc(n.mine??'미응답')}</b></div><div class="good">정답<b>${esc(q.o[0])}</b></div></div>
 <p><strong>풀이　</strong>${esc(q.e)}</p><div class="formline"><label>틀린 이유<select class="reason" data-edit="reason" aria-label="${n.id} 틀린 이유">${reasons.map(x=>`<option ${x===n.reason?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>다음에 기억할 점<textarea data-edit="memo" aria-label="${n.id} 오답 메모" maxlength="1200" placeholder="헷갈린 개념이나 다시 풀 때 쓸 식을 적어 보세요.">${esc(n.memo)}</textarea></label></div>
 <div class="printed">틀린 이유　${esc(n.reason)}　/　${esc(n.memo)}</div>
 <div class="actions between noPrint"><span class="small">${date(n.at)} 오답　·　${n.done?date(n.doneAt)+' 해결':'메모 자동 저장'}</span>${btn('one:'+n.id,'이 문제 다시 풀기 '+ico('arrow'),'mini')}</div></article>`
}
function notebook(){
 const a=shownNotes(),n=active().length
 const govAreas=[...new Set(notes().map(n=>n.examSubject).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'))
 const isGov=filter.startsWith('gov')
 const co=filter.startsWith('co_')?companyTarget(filter.slice(3)):null
 const tabsFor=(items,val,kind)=>`<div class="tabs">${Object.entries(items).map(([k,t])=>btn(kind+':'+k,t,val===k?'on':'',`aria-pressed="${k===val}"`)).join('')}</div>`
 return intro('복습할 문제 '+n+'개　/　해결한 문제 '+(notes().length-n)+'개','오답노트','틀린 문제와 미응답이 저장됩니다. 다시 맞히면 메모와 함께 복습 완료에 남아요.',a.length?`<div class="actions">${btn('csv',ico('download')+' 표 저장')}${btn('print',ico('print')+' 인쇄')}</div>`:'')+
 `<div class="row between actions">${tabsFor({all:'전체 분야',...names,...govAreas.length?{gov:'공무원 경채'}:{}},isGov?'gov':filter,'filter')}${tabsFor({open:'복습 필요',done:'복습 완료',all:'모두 보기'},status,'status')}</div>
 ${co?`<div class="note"><b>${co.x.name} · ${names[co.f]} · ${co.x.track}</b>${btn('course:'+filter.slice(3),'회사 공부로 돌아가기')}</div>`:''}
 ${isGov?tabsFor({gov:'경채 전 과목',...Object.fromEntries(govAreas.map(u=>['gov_'+u,esc(u)]))},filter,'filter'):''}
 ${a.length?`<div class="note"><b>선택한 문제 ${a.length}개</b>${btn('retry',`${Math.min(a.length,8)}문제 다시 풀기 ${ico('arrow')}`,'cta')}</div><div class="grid">${a.map(card).join('')}</div>`:blank(notes().length?'이 조건에 해당하는 문제가 없어요.':'아직 오답이 없어요.',notes().length?'다른 분야나 복습 상태를 선택해 보세요.':'연습을 끝내고 결과를 보면 틀린 문제가 여기에 모여요.')}`
}
function blank(title,hint){return `<section class="panel empty"><span class="symbol F">${ico('notes')}</span><h2>${title}</h2><p>${hint}</p>${btn('home','학습 홈으로','cta')}</section>`}
function historyPage(){
 return intro('이 기기에 저장한 나의 기록','학습 기록','제출한 회차의 점수와 풀이 시간입니다. 누적 정답률은 미응답도 포함합니다.',p.scores.length?btn('csv',ico('download')+' 기록 저장'):'')+
 `<div class="grid">${p.scores.length?`<section class="panel"><h2>분야별 누적 정답률</h2>${[...parts,'C','X'].map(f=>{const s=stats(qids(f));return `<div class="line"><div class="row between"><b>${names[f]}　${s.accuracy}</b><span class="small">누적 ${s.attempts}문항 · 복습 필요 ${s.open}개</span></div><div style="margin-top:10px">${track(parseInt(s.accuracy)||0)}</div></div>`}).join('')}</section>`+p.scores.map((r,i)=>`<section class="panel"><div class="history"><span class="small">${date(r.at)}</span><b>${r.title}</b><b>${r.score}점</b><span>${r.correct} / ${r.ids.length} 정답</span></div><div class="row between line actions"><span class="small">${duration(r.sec)} · 문항당 ${Math.round(r.sec/r.ids.length)}초</span>${btn('details:'+i,'답안 보기','mini')}</div></section>`).join(''):blank('첫 회차를 시작해 보세요.','연습과 실전, 오답 재도전 결과를 여기서 비교할 수 있어요.')}</div>`
}
function render(top=true){
 const n=active().length,d=p.draft,cur=page==='company'?'companies':tabs[page]?page:'home'
 if(page!=='company')clearCompanyRoute()
 root.innerHTML=`<header class="top"><div class="wrap">${btn('home',`<span class="logo">${ico('brand')}</span><span class="brand-title">${esc(tool)}</span>`,'brand')}
 <nav class="nav">${Object.entries(tabs).map(([id,t])=>btn(id,ico(id)+t+(id==='notes'?`<span class="pill ${n?'hot':''}">${n}</span>`:''),cur===id?'on':'')).join('')}</nav>
 ${btn('profile',`<span class="avatar">${ico('user')}</span><b>${esc(p.name)}</b>${ico('down')}`,'person','aria-label="학습자 변경"')}</div></header>
 <main class="wrap">${persistent?'':'<div class="bad">브라우저 저장 공간을 사용할 수 없습니다. 창을 닫기 전에 표로 저장하세요.</div>'}
 ${d?`<aside class="note"><b>${d.title}　·　${d.answers.filter(x=>x!=null).length}/${d.ids.length} 답변 ${d.waiting?'· 다음 교시 대기 중':d.endAt?'· 시험 시간은 계속 흐릅니다.':''}</b><div class="actions">${btn('discard','중단한 회차 지우기','small')}${btn('resume','이어서 풀기','cta')}</div></aside>`:''}
 ${page==='companies'?studyIndex():page==='company'?companyPage():page==='civil'?civilPage():page==='exams'?examPage():page==='result'?examResult():page==='home'?home():page==='ncs'?ncsPage():page==='notes'?notebook():page==='chart'?historyPage():study(page==='learn')}
 <footer class="foot"><span>경기기계공업고등학교　·　이 브라우저에 학습 기록 저장</span><div class="row">${btn('sources','문항 출처','')}${btn('profile','학습자 관리','')}</div></footer></main>`
 if(top)window.scrollTo(0,0)
}

function show(title,html){
 pop.innerHTML=`<div class="row between"><h2 id="popTitle">${title}</h2>${btn('close',ico('close'),'plain','aria-label="닫기"')}</div>${html}`
 if(!pop.open)pop.showModal()
}
function confirmBox(title,text,action,label){show(title,`<p>${text}</p><div class="actions">${btn('close','취소')}${btn(action,label,'cta')}</div>`)}
function profile(){
 show('학습자 관리',`<p>이 브라우저에 별칭별로 기록합니다. 비밀번호가 없어서 같은 기기 사용자는 다른 별칭의 기록도 볼 수 있어요. 이름 등 개인정보는 쓰지 마세요.</p>
 ${db.profiles.map((x,i)=>btn('switch:'+i,esc(x.name)+(db.active===i?'　✓':''),db.active===i?'mini full':'plain full')).join('')}
 <form id="newUser" class="line"><label>새 별칭<input id="alias" placeholder="예시  기어07" maxlength="14" autocomplete="off" required></label><button type="submit" class="cta full">추가하고 시작</button></form>
 ${btn('remove','현재 학습자 기록 삭제','plain danger full')}`)
}
function switchTo(i){db.active=i;p=db.profiles[i];filter='all';status='open';page='home';save();pop.close();render()}
function pick(ids,n){
 return shuffle(ids).sort((a,b)=>(p.counts[a]?.n||0)-(p.counts[b]?.n||0)).slice(0,n)
}
function start(kind,ids,title,plan,company,replay=false){
 if(p.draft)return show('이어 풀던 문제가 있어요',`<p>${p.draft.title} 회차를 먼저 마무리하거나 지운 뒤 새로 시작하세요.</p>${btn('resume','이어서 풀기','cta full')}${btn('discard','중단한 회차 지우기','plain full')}`)
 const now=Date.now()
 p.draft={ids,kind,title,startAt:now,endAt:kind==='exam'?now+(plan?.times[0].minutes||24)*60000:0,i:0,answers:ids.map(()=>null),order:ids.map(id=>optionOrder(bank[id]))}
 if(company)p.draft.company=company
 if(plan&&getCompany(plan.id))Object.assign(p.draft,{company:companyKey(plan,p.field),replay})
 if(plan)Object.assign(p.draft,{plan,field:p.field,stage:0,elapsed:[]})
 save();run()
}
function run(){
 const d=p.draft
 if(!d)return
 if(d.plan&&d.field)p.field=d.field
 if(d.waiting)return betweenSlots(d)
 const plan=d.plan,section=plan?.times[d.stage],minutes=section?.minutes||24
 const offset=plan?plan.times.slice(0,d.stage).reduce((n,s)=>n+slotCount(s),0):0
 const end=section?offset+slotCount(section):d.ids.length
 const items=d.ids.map((id,i)=>{
  const q=bank[id],order=d.order[i]
  return {q:esc(q.q)+contextHTML(q)+figure(q.fig),o:order.map(k=>esc(q.o[k])),a:order.indexOf(0),e:esc(q.e),subject:plan?.civil?civilLabel(plan,i):(plan?(id[0]==='C'||id.startsWith('XS')?'NCS · ':id[0]!=='X'?names[id[0]]+' · ':''):'')+subject(id).name}
 })
 const live=d.kind==='exam'
 root.inert=true
 const split=plan?.times.length>1
 let closed=false,alarm
 // 공용 시험창에는 현재 교시만 전달한다. 만료 시 마지막 저장 답안으로 마감한다.
 function expire(){
  if(closed||d!==p.draft)return
  const left=d.endAt-Date.now()
  if(left>0){alarm=setTimeout(expire,left);return}
  finish()
 }
 function finish(){
  if(closed||d!==p.draft)return
  closed=true;clearTimeout(alarm)
  d.elapsed.push(Math.min(minutes*60,Math.max(0,Math.round((Date.now()-d.startAt)/1000))))
  CBTExam.close()
  root.inert=false
  if(d.stage+1<plan.times.length){
   Object.assign(d,{stage:d.stage+1,i:0,startAt:0,endAt:0,waiting:true})
   save();render();betweenSlots(d);return
  }
  const correct=d.answers.filter((a,i)=>a===items[i].a).length
  record({answers:d.answers,correct,total:items.length,score:plan.civil?Number((correct*100/items.length).toFixed(2)):pct(correct,items.length),sec:d.elapsed.reduce((a,b)=>a+b,0)})
 }
 if(plan&&d.endAt<=Date.now())return finish()
 if(plan)alarm=setTimeout(expire,d.endAt-Date.now())
 CBTExam.start({tool:plan?plan.name+(split?' '+(d.stage+1)+'교시':''):tool,title:plan?slotTitle(section):d.title,items:items.slice(offset,end),practice:!live,minutes:live?minutes:0,pass:false,calc:!plan?.civil,who:p.name,answers:d.answers.slice(offset,end),i:d.i,startAt:d.startAt,endAt:d.endAt,
 css:'.cx-root .cx-top{background:#192f42}.cx-root .cx-btn.pri{background:#125f53;border-color:#125f53}.cx-root .cx-qtext{line-height:1.7;word-break:keep-all}.cx-root .cx-qin{max-width:950px;margin:auto}.cx-root .cx-ro li{word-break:keep-all}.cx-root .cx-top .cx-name{font-size:15px}.cx-root .cx-tool .cta{background:#126759;color:white}',
 onChange(st){
  if(closed||p.draft!==d)return
  if(plan){
   if(Date.now()>=d.endAt)return
   d.i=st.i;d.answers.splice(offset,end-offset,...st.answers)
  }else Object.assign(d,st)
  save()
 },
 onExit(){
  if(closed)return
  closed=true;clearTimeout(alarm);root.inert=false
  if(p.draft===d){p.draft=null;save()}
  if(d.kind==='progress'&&page!=='notes')return enterCompany(d.company)
  if(!plan&&page==='result'&&lastPaper?.company)return enterCompany(lastPaper.company)
  render()
 },
 onRetry(){start(d.kind,shuffle(d.ids),d.title,null,d.company)},retryText:'같은 문항 다시 풀기',
 onFinish(r){
  if(plan)return finish()
  return record(r)
 }})
 function record(r){
  if(p.draft!==d)return
  const now=Date.now(),wrong=[],missed=[],ans=[]
  let fixed=0
  d.ids.forEach((id,i)=>{
   const q=bank[id],a=r.answers[i],hit=a===items[i].a,mine=a==null?null:q.o[d.order[i][a]],old=p.notes[id]
   ans.push(mine)
   const c=p.counts[id]??={n:0,ok:0,tries:0};c.n++
   if(a!=null)c.tries++
   if(hit){
    c.ok++
    if(old&&!old.done){old.done=true;old.doneAt=now;fixed++}
   }else{
    p.notes[id]={id,no:i+1,mine,examSubject:civilLabel(plan,i)||old?.examSubject,count:(old?.count||0)+1,at:now,done:false,reason:old?.reason||reasons[0],memo:old?.memo||''}
    missed.push(id)
    wrong.push(`${i+1}번 ${q.q}  ${mine??'미응답'} → ${q.o[0]}`)
   }
  })
  const sec=live?Math.min(r.sec,plan?planMinutes(plan)*60:minutes*60):r.sec
  p.scores.unshift({at:now,title:d.title,ids:d.ids,answers:ans,score:r.score,correct:r.correct,sec,company:d.company,replay:d.replay,civil:plan?.civil,civilId:plan?.civil?plan.id:undefined,sections:plan?partStats(d,items):undefined})
  p.draft=null;save()
  function attach(el){
   if(window.ResultCollector)ResultCollector.attach(el.querySelector('#submitHere'),()=>({score:r.score,correct:r.correct,total:r.total,wrong,durationSec:sec}),{mode:tool+' — '+d.title,extra:[...new Set(d.ids.map(id=>subject(id).name))],className:'plain'})
  }
  if(plan){
   lastPaper={plan,ids:d.ids,fixed,company:d.company};page='result';render();attach(root);return
  }
  return {html:`<div class="resultTip"><div><b>${wrong.length?'오답노트에 '+wrong.length+'문제를 기록했어요.':'모두 맞혔어요!'}</b><br>이번에 해결한 오답 ${fixed}개 · 문항당 ${Math.round(sec/r.total)}초</div><button class="cta" id="toNotes">${d.kind==='progress'?'모의시험 분석으로 →':'오답노트 열기 →'}</button></div><div id="submitHere"></div>`,
   after(el){
    el.querySelector('#toNotes').onclick=()=>{
     if(d.kind==='progress')page='company'
     else{page='notes';status=missed.length?'open':fixed?'done':'open';filter=d.company?'co_'+d.company:'all'}
     CBTExam.close()
    }
    attach(el)
   }}
 }
}
function exportData(){
 const table=page==='notes'?[['분야','주제','문제 코드','최근 번호','문제','내가 고른 오답','정답','해설','이유','메모','오답 횟수','최근 오답','복습 상태'],...shownNotes().map(n=>[n.examSubject?'경채 '+n.examSubject:names[n.id[0]],subject(n.id).name,n.id,n.no,contextText(bank[n.id]),n.mine??'미응답',bank[n.id].o[0],bank[n.id].e,n.reason,n.memo,n.count,new Date(n.at).toLocaleString('ko-KR'),n.done?'완료':'필요'])]:
 [['학습일','활동','문항 수','정답 수','점수(경채는 평균)','소요 시간(초)','문항당 시간(초)','틀린 문제 코드','교시별 정답 수와 소요 시간'],...p.scores.map(r=>[new Date(r.at).toLocaleString('ko-KR'),r.title,r.ids.length,r.correct,r.score,r.sec,Math.round(r.sec/r.ids.length),r.ids.filter((id,i)=>bank[id].o[0]!==r.answers[i]).join(' '),r.sections?.map((s,i)=>(i+1)+'교시 '+s.subjects.map(g=>g.label+' '+g.hit+'/'+g.n+(r.civil?' ('+g.hit*5+'점)':'')).join(' + ')+' ('+s.sec+'초)').join(' / ')||''])]
 const quote=x=>{let v=String(x);return '"'+(/^\s*[=+\-@]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'}
 const url=URL.createObjectURL(new Blob(['\ufeff'+table.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'}))
 const a=document.createElement('a');a.href=url;a.download=tool+'_'+tabs[page]+'_'+Date.now()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function details(r){
 show(r.title,`<p>${date(r.at)} · ${r.score}점 · ${duration(r.sec)}</p>`+breakdown(r)+r.ids.map((id,i)=>{
 const q=bank[id],mine=r.answers[i],ok=mine===q.o[0]
 return `<section class="line">${r.civil&&i%20===0?'<h3 class="gov-sub">'+r.sections[0].subjects[i/20].label+' · '+(i+1)+'~'+(i+20)+'번</h3>':''}<b>${i+1}. ${esc(q.q)}</b>${contextHTML(q)}${figure(q.fig)}<div class="${ok?'good':'bad'}">내 답　${esc(mine??'미응답')}</div><p>정답　${esc(q.o[0])}<br>${esc(q.e)}</p>${btn('one:'+id,'다시 풀기','mini')}</section>`}).join(''))
}
function sources(){
 show('문항 출처와 학습 기준',`<p>총 ${Object.keys(bank).length}문항입니다. 2021~2026년 기출과 후기를 참고한 전공 ${parts.reduce((a,f)=>a+qids(f).length,0)}문항과 기술직 기본 12문항에 학교 NCS 문제은행 ${ncsLinked.items.length}문항과 합격노트에서 만든 직업기초 ${ncsPlus.length}문항을 연결했습니다. 회사별 시험에서는 발문과 자료가 같은 문제를 하나로 셉니다. 시험 전용 ${qids('X').length}문항에는 공기업용 230문항과 공무원 고졸 경채용 684문항이 있습니다. 고졸 경채는 기존 전공·한국사 문항도 함께 사용해 10과목 총 1,000문항으로 구성했습니다. 공기업 전공에는 학교 기계·전기 자작 문제 399개와 역학·계측·시설운영 연습을 연결했습니다. 각 회사의 전공 기출과 추가 후기에서 출처를 볼 수 있습니다. 공기업 한국사는 경채 한국사와 문제를 공유합니다. ${link('https://www.kwater.or.kr/web/download/info/WRqna.pdf#page=65','정수 공정 참고 자료')}</p><p>${link(ncsSite,'NCS 문제은행 원본')} · 교재 문항은 원래 도구에서 주간 코드로 열 수 있습니다.</p>
 <h3>지방직 고졸 경채</h3><p>2021~2025년 지방직과 2024년 서울시 한국사 기출 유형을 참고했습니다. 과목별 기출 링크는 각 경채 시험 카드에 있습니다.</p>
 ${[22,23,24,25].map(y=>`<p>${Object.entries(pastPapers).filter(([k])=>k.endsWith(String(y))).map(([,a])=>paperLink(a)).join(' · ')}</p>`).join('')}
 <p>2026년 10월 31일 지방직 고졸 경채 기계일반·전기이론·전기기기·물리 과목의 일부 유형을 참고했습니다. 시설운영은 점검표를 읽는 직무 응용을 포함합니다.</p>
 ${link(topics[6].link,'공식 문제')}&emsp;${link(topics[6].link.replace('6025','6026'),'최종정답')}
 <h3>응시 후기와 준비 방법</h3><p>후기는 학습 참고용입니다. 고졸 외 전형과 면접 사례도 포함하며 실제 출제 여부나 빈도를 보장하지 않습니다. 기관별 실제 문항 수와 시간은 최신 공고를 확인하세요. 단원 연습 8문항과 미니 시험 24분은 수업용 설정입니다.</p>
 ${Object.values(accounts).sort((a,b)=>a[0].localeCompare(b[0],'ko')).map(([name,url,tip])=>`<p>${link(url,name)}<br>${tip}</p>`).join('')}
 <h3>기존 단원 참고 자료</h3>
 ${topics.filter(t=>t.link&&!t.link.includes('gosi.kr')).map(t=>`<p>${link(t.link,t.source)}</p>`).join('')}<p>외부 링크는 인터넷 연결이 필요하며 일부 카페 글은 로그인이 필요합니다.</p>`)
}
function go(action){
 const [a,v]=action.split(':'),f=p.field
 if(a==='close'){pop.close();return}
 if(pop.open)pop.close()
 if(p.draft?.kind==='exam'&&['company','course','coNotes','coLearn','coRun','coBook','learn','notes','chart','sources','practice','ncs','ncsRun','common','ncsLevel','ncsSize','ncsFresh','govNotes'].includes(a))return show('실전 모의시험 진행 중',`<p>시험을 마치면 해설과 오답을 확인할 수 있어요.</p>${btn('resume','시험 이어서 풀기','cta full')}`)
 switch(a){
 case 'companies':companyFilter='all';page='companies';return render()
 case 'companyFilter':companyFilter=v;return render(false)
 case 'company':{
  const x=getCompany(v),preferred=page==='companies'&&companyFilter!=='all'?companyFilter:f
  return enterCompany(companyKey(x,x.fields.includes(preferred)?preferred:x.fields[0]))
 }
 case 'course':return enterCompany(v)
 case 'toTrend':$('#trend')?.focus();return $('#trend')?.scrollIntoView({block:'start'})
 case 'trendReview':if(!p.draft?.plan)return trendReview(v);return go('resume')
 case 'companyMistakes':selectedCompany=v;return companyAction('coNotes')
 case 'coNotes':case 'coBook':case 'coRun':case 'coLink':return companyAction(a,v)
 case 'excel':return openWorkbook()
 case 'field':
  if(p.draft?.plan&&p.field!==v)return show('실전 모의시험 진행 중','<p>직렬을 바꾸려면 진행 중인 시험을 먼저 마치거나 중단한 회차를 지워 주세요.</p>'+btn('resume','시험 이어서 풀기','cta full')+btn('discard','중단한 회차 지우기','plain full'))
  p.field=v;save();return render(false)
 case 'profile':return profile()
 case 'switch':return switchTo(+v)
 case 'remove':return confirmBox('현재 학습자 기록을 삭제할까요?',`${esc(p.name)}의 모든 풀이와 오답 메모가 삭제됩니다. 다른 학습자의 기록은 유지됩니다.`,'removed','삭제')
 case 'removed':db.profiles.splice(db.active,1);if(!db.profiles.length)db.profiles.push(empty('학생 1'));return switchTo(0)
 case 'sources':return sources()
 case 'new':return start('practice',pick(topics.filter(u=>u.field===f&&u.papers).flatMap(u=>u.ids),8),names[f]+' · 추가 단원 혼합 연습')
 case 'quick':return start('practice',pick(qids(f),8),names[f]+' · 혼합 연습')
 case 'unit':return start('practice',pick(topics[+v].ids,8),names[f]+' · '+topics[+v].name)
 case 'ncs':ncsLevel='all';ncsAmount=8;ncsFresh=false;page='ncs';return render()
 case 'ncsStudy':if(p.draft?.kind==='exam')return go('resume');return openStudy(v)
 case 'majorStudy':if(p.draft?.kind==='exam')return go('resume');return openMajorStudy(v)
 case 'ncsCheck':return start('common',pick(studyArea(v).group.examIds,8),'공통 · '+studyArea(v).group.name+' 연계 학습')
 case 'ncsLevel':ncsLevel=v;return render(false)
 case 'ncsSize':ncsAmount=Number(v);return render(false)
 case 'ncsFresh':ncsFresh=v==='fresh';return render(false)
 case 'ncsRun':return ncsRun(v)
 case 'common':return start('common',pick(qids('C'),8),'공통 · 직업기초 연습')
 case 'civil':page='civil';return render()
 case 'exam':page='exams';return render()
 case 'choose':return previewExam(v)
 case 'custom':return customForm()
 case 'begin':return startPaper(lookupExam(v))
 case 'samePaper':return startPaper(lastPaper.plan,lastPaper.ids)
 case 'newPaper':return startPaper(lastPaper.plan)
 case 'nextSlot':{
  const d=p.draft
  if(!d?.waiting)return
  d.startAt=Date.now();d.endAt=d.startAt+d.plan.times[d.stage].minutes*60000
  d.waiting=false;save();return run()
 }
 case 'resume':return run()
 case 'discard':return confirmBox('중단한 회차를 지울까요?','이 회차의 미제출 답안만 삭제됩니다.','discarded','지우기')
 case 'discarded':p.draft=null;save();return render()
 case 'filter':filter=v;return render(false)
 case 'status':status=v;return render(false)
 case 'focus':page='notes';filter=v;status='open';return render()
 case 'govNotes':page='notes';filter='gov';status='open';return render()
 case 'notes':page='notes';filter='all';status='open';return render()
 case 'one':return start('review',[v],names[v[0]]+' · 한 문제 복습')
 case 'retry':return start('review',shuffle(shownNotes().map(n=>n.id)).slice(0,8),'오답 재도전',null,filter.startsWith('co_')?filter.slice(3):null)
 case 'details':return details(p.scores[+v])
 case 'csv':return exportData()
 case 'print':return window.print()
 default:page=a;render()
 }
}
for(const host of [root,pop])host.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]')
 if(button)go(button.dataset.do)
})
pop.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='examConfig')return readConfig()
 const name=$('#alias').value.trim()
 if(!name||db.profiles.some(x=>x.name===name)){const input=$('#alias');input.setCustomValidity('다른 별칭을 입력하세요.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
 db.profiles.push(empty(name));switchTo(db.profiles.length-1)
})
root.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.edit
 if(!k)return
 const card=el.closest('[data-id]'),n=p.notes[card.dataset.id]
 n[k]=el.value;card.querySelector('.printed').textContent=`틀린 이유　${n.reason}　/　${n.memo}`;save()
})
root.addEventListener('input',event=>{
 const i=event.target.dataset.prep
 if(i===undefined||page!=='company'||selectedCompany!=='gu-M')return
 p.guPrep??=[]
 p.guPrep[i]=event.target.value
 save()
})
window.addEventListener('hashchange',syncCompanyRoute)
if((location.hash==='#companies'||(location.hash.startsWith('#study/')&&companyTarget(location.hash.slice(7))))&&p.draft?.kind!=='exam')syncCompanyRoute()
else render()
