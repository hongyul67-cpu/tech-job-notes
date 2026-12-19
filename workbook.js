'use strict'
function openWorkbook(){
 const box=$('#excel')
 if(p.draft?.kind==='exam')return show('모의시험 진행 중','<p>시험을 제출한 뒤 채용 자료를 열 수 있어요.</p>'+btn('resume','시험 이어서 풀기','cta full'))
 const closeButton='<button class="plain exitBook" type="button">닫기</button>'
 box.innerHTML=`<div class="row between"><b class="kicker">경기기계공고 · 취업지원부</b>${closeButton}</div>
 <h2 id="bookTitle">채용 자료 엑셀 원본</h2>
 <p>2026년 채용 일정, 응시 후기와 기출 분석, 준비 기록 등 15개 시트를 열람하거나 내려받을 수 있어요.</p>
 <form><label for="bookCode"><b>이번 주 학생 코드 8자리</b></label>
 <input id="bookCode" type="password" inputmode="numeric" autocomplete="off" placeholder="선생님께 받은 코드" maxlength="9" required>
 <div class="bookError" role="alert"></div><button class="cta full">자료 열기</button></form>
 <p class="small">문제풀이는 코드 없이 이용할 수 있어요. 자료 창을 닫으면 다시 잠깁니다.</p>`
 const close=()=>box.close()
 box.querySelector('.exitBook').onclick=close
 box.onclose=()=>{box.replaceChildren();box.classList.remove('reading');window.removeEventListener('pagehide',close)}
 window.addEventListener('pagehide',close)
 box.showModal()
 const input=box.querySelector('input'),form=box.querySelector('form'),error=box.querySelector('[role=alert]'),submit=form.querySelector('button')
 input.focus()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  const code=input.value.replace(/[\s-]/g,'')
  if(!/^\d{8}$/.test(code)){error.textContent='숫자 8자리를 입력하세요.';input.select();return}
  if(typeof jobWorkbook==='undefined'||!window.crypto?.subtle){error.textContent='자료를 불러오지 못했습니다. 크롬이나 엣지에서 페이지를 새로 열어 주세요.';return}
  const today=new Date(Date.now()+32400000).toISOString().slice(0,10)
  const entry=jobWorkbook.weeks.find(([a,b])=>a<=today&&today<b)
  if(!entry){error.textContent='지원 기간 밖입니다. 기기의 날짜를 확인하고 선생님께 문의하세요.';return}
  submit.disabled=true;submit.textContent='확인 중…';error.textContent='';input.value=''
  const bytes=b=>Uint8Array.from(atob(b),s=>s.charCodeAt(0)), alg='AES-GCM',api=crypto.subtle
  async function unseal(key,b){
   const data=bytes(b)
   return api.decrypt({name:alg,iv:data.slice(0,12)},key,data.slice(12))
  }
  let data
  try{
   const material=await api.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey'])
   const wk=await api.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(jobWorkbook.salt),iterations:210000},material,{name:alg,length:256},false,['decrypt'])
   const fileKey=await api.importKey('raw',await unseal(wk,entry[2]),alg,false,['decrypt'])
   data=JSON.parse(new TextDecoder().decode(await unseal(fileKey,jobWorkbook.box)))
  }catch{
   error.textContent='코드가 맞지 않습니다. 이번 주 코드를 다시 확인하세요.'
   submit.disabled=false;submit.textContent='자료 열기';input.focus();return
  }
  if(!box.open||!form.isConnected)return
  box.classList.add('reading')
  box.innerHTML=`<div class="row between actions"><h2 id="bookTitle">2026 기술직 채용 자료</h2>
  <div class="row"><button class="cta" id="getBook">엑셀 원본 저장</button>${closeButton}</div></div>
  <div class="small caution">2026. 12. 19. 기준 접수 종료 · 다음 채용은 새 공고를 확인하세요. 저장한 파일은 코드 없이 열리니 공용 PC에 남기지 마세요.</div>
  <div class="bookTools"><select aria-label="시트 선택">${data.sheets.map((s,i)=>`<option value="${i}">${i+1}. ${esc(s.title)}</option>`).join('')}</select>
  <input type="search" placeholder="현재 시트에서 찾기" aria-label="현재 시트에서 찾기"></div>
  <section id="sheetPreview"></section>
  <div class="small">읽기 전용 미리보기 · 표를 좌우로 밀어 보세요. 서식과 수식은 엑셀 원본에 유지됩니다. 카페 원문은 로그인이 필요할 수 있어요.</div>`
  box.querySelector('.exitBook').onclick=close
  box.querySelector('#getBook').onclick=()=>{
   const a=document.createElement('a')
   const u=URL.createObjectURL(new Blob([bytes(data.raw)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
   a.download=data.name;a.href=u;box.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
  }
  const sel=box.querySelector('select'),search=box.querySelector('input'),out=box.querySelector('section')
  function draw(){
   const s=data.sheets[sel.value], [headers,...body]=s.grid,term=search.value.trim().toLowerCase()
   const rows=body.filter(row=>row.some(Boolean)&&row.flat().join(' ').toLowerCase().includes(term))
   const cell=c=>Array.isArray(c)?link(esc(c[1]),esc(c[0])):esc(c)
   const line=row=>{
    const n=row.filter(Boolean).length
    if(n<=2)return '<tr><td class="annotation" colspan="'+headers.length+'">'+row.filter(Boolean).map(cell).join('　')+'</td></tr>'
    return '<tr>'+row.map(v=>'<td>'+cell(v)+'</td>').join('')+'</tr>'
   }
   const cols=headers.map((h,i)=>Math.min(310,Math.max(100,String(h).length*14+26,...body.map(r=>String(Array.isArray(r[i])?r[i][0]:r[i]).length*11+26))))
   out.innerHTML=`<h3>${esc(s.desc)}</h3><p class="small">${esc(s.note)}</p>
    <div class="sheetScroll" tabindex="0" role="region" aria-label="${esc(s.title)} 표">
    <table style="min-width:${cols.reduce((a,b)=>a+b,0)}px"><thead><tr>${headers.map((h,i)=>`<th style="width:${cols[i]}px" scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(line).join('')}</tbody></table></div>
    ${rows.length?'':'<p role="status">'+(term?'이 시트에 검색 결과가 없습니다.':'빈 양식입니다. 원본을 저장해 기록하세요.')+'</p>'}`
  }
  sel.onchange=()=>{search.value='';draw()};search.oninput=draw;draw();sel.focus()
 }
}
