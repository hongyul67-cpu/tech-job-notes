'use strict'
// 학교 프로그램의 공개 단원 주소만 사용한다. 학생 정보, 점수, 문항 번호는 보내지 않는다.
const majorLibrary=(()=>{
 const library={}
 function add(key,title,path){library[key]={key,title,url:'https://hongyul67-cpu.github.io/'+path}}
 function book(tag,title,path,labels){
  labels.split('|').forEach((label,i)=>{
   if(label)add(tag+(i+1),title+' · '+label,path(i+1))
  })
 }
 book('design','기계요소설계',n=>'machine-element-master/index.html?learn='+n,'기계요소의 종류|나사|키·핀·코터·리벳|축과 축이음|베어링|기어|벨트·체인·로프|스프링·브레이크|관과 밸브|재료와 안전율|공차와 끼워맞춤')
 book('process','기계공작법',n=>'machining-master/index.html?learn='+n,'가공 개론|절삭 이론|칩과 구성인선|공구 수명|절삭유제|공구 재료|선반|밀링|연삭|드릴링 등|정밀·특수 가공|측정과 치공구|주조와 소성 가공')
 for(const [tag,title,labels] of [
  ['em','전기자기학','|정전계 Ⅰ|정전계 Ⅱ|정전 에너지||자계|인덕턴스|전자 유도'],
  ['circuit','회로이론','직류|교류 회로|교류 전력|다상 교류||비정현파||과도 현상'],
  ['power','전력공학','전력 수요|송전과 배전|선로 정수|전압과 역률|고장 전류|송전 전력과 안정도|보호 계전|발전과 에너지'],
  ['machine','전기기기','직류기 유기 기전력|직류 전동기|동기기와 병렬 운전|변압기 등가 회로|변압기 효율과 운전|유도 전동기 슬립|기동과 속도 제어|정류기와 전력 변환'],
  ['control','자동제어','제어의 기초||블록 선도|||||제어기와 보상']
 ])book(tag,title,n=>'public-elec-master/learn.html#'+tag+'/'+String(n).padStart(2,'0'),labels)
 book('fluid','공유압',n=>'pneumatic-master/index.html?view=learn&u='+n,'|공압과 유압|실린더|방향 제어 밸브|속도 제어|압력 제어|공기압 회로||유압 회로')
 for(const [k,t] of [[11,'압력과 유체 기초'],[14,'유압 펌프와 동력'],[21,'도면과 척도'],[22,'투상법'],[23,'단면과 치수'],[24,'나사·배관·용접 기호'],[35,'전기 측정']])
  add('written'+k,'공유압 필기 · '+t,'pneumatic-master/written.html?s='+Math.floor(k/10)+'&u='+k%10)
 add('hardness','금속재료시험 · 경도 시험','metal-materials-master/hardness.html?w=3#worksheet')
 add('tensile','금속재료시험 · 인장 곡선','metal-materials-master/tensile-impact.html?w=5#worksheet')
 add('hold','시퀀스 · 자기유지','sequence-master/hold-sheet.html?w=6#slides')
 add('ohm','전기기능사 · 옴의 법칙','electrician-written-exam/circuit-units.html?w=3#quick-3')
 add('watts','전기기능사 · 전력과 전기 에너지','electrician-written-exam/circuit-units.html?w=6#quick-6')
 add('ratio','전기기능사 · 명판과 권수비','electrician-written-exam/device-choice.html?w=8#quick-8')
 add('diode','전자회로 · 다이오드 방향','electronic-circuit-master/component-map.html?w=4#practice')
 add('signal','전자회로 · 다이오드 입출력','electronic-circuit-master/output-predict.html?w=10#practice')
 add('sensor','전자 기계 · 센서와 신호','jeonja-gigye-master/signal-chain.html?w=3#practice')
 add('flow','공유압 · 유량과 속도','pneumatic-master/pressure-flow.html?w=3#slides')
 add('force','공유압 · 압력과 힘','pneumatic-master/pressure-flow.html?w=4#slides')
 add('cool','공조냉동 · 냉매 순환','gongjo-master/refrigerant-path.html?w=5#practice')
 add('exchange','공조냉동 · 열교환','gongjo-master/refrigerant-path.html?w=6#practice')
 add('pressure','공조냉동 · 고압부와 저압부','gongjo-master/refrigerant-path.html?w=7#practice')
 add('air','공기조화설비 · 공조 장치 기능','hvac-master/airflow-map.html?w=2#practice')
 add('heat','공기조화설비 · 열과 공기 흐름','hvac-master/airflow-map.html?w=3#practice')
 add('cause','공기조화설비 · 현상과 원인','hvac-master/inspection-order.html?w=14#practice')
 add('inspection','공기조화설비 · 설비 확인 순서','hvac-master/inspection-order.html?w=15#practice')
 add('meter','가스기능사 · 계측 지점','gas-craftsman-master/equipment-label.html?w=8#practice')
 add('gas','가스기능사 · 장치별 점검표','gas-craftsman-master/equipment-label.html?w=11#practice')
 add('gauge','가스기능사 · 계기압과 절대압','gas-craftsman-master/equipment-label.html?slide=5#slides')
 return library
})()

// 단원별 기본 순서. 연계 문항은 원래 출제된 장도 추가한다.
const majorLessons={
 '기어와 기계요소':'design6 design2 design3 design1',
 '재료와 도면':'design11 design10 written22 written23 tensile',
 '힘과 열·유체':'written11 force flow heat',
 '절삭과 정밀 측정':'process2 process12 process7 process8 process9',
 '금속 재료와 제작법':'process13 hardness tensile process6 design10',
 '유압과 공압 회로':'fluid2 fluid7 fluid9 fluid3 fluid4 fluid5 fluid6',
 '축과 동력 전달':'design4 design5 design7 design8',
 '열기관과 에너지 변환':'',
 '직류와 교류 회로':'circuit1 circuit2 ohm',
 '전동기와 변압기':'machine2 machine6 machine4 ratio',
 '전자와 제어':'control1 hold machine8 diode sensor',
 '회로 해석과 계측':'written35 circuit1 circuit8 ohm',
 '교류와 3상 전력':'circuit4 circuit3 power4 watts',
 '전기장과 자기장':'em2 em6 em8 em7',
 '회전기와 변압기 특성':'machine6 machine5 machine3 machine7',
 '반도체와 신호 변환':'diode signal machine8 sensor',
 '운동과 힘':'',
 '열과 전자기':'em8 heat diode',
 '시설운영과 점검표':'inspection cause meter flow',
 '파동과 빛':'',
 '운반 설비와 에너지':'',
 '기체와 열수지':'fluid2 gauge exchange',
 '수리학과 상하수도':'written11 flow written14',
 '공조 설비와 운전 기록':'air heat inspection cause',
 '펌프·배관·계측':'written14 design9 meter flow written11',
 '수처리와 수질 분석':'',
 '냉동 장치와 열교환':'cool exchange pressure heat',
 '기체 성질과 가스 설비':'gauge fluid2 meter gas',
 '정수 공정·수질·설비':'',
 '발전 상식':'power8 machine3',
 '수력·발전 설비 상식':'power8 machine3 watts',
 '공조냉동·가스 전공':'cool exchange pressure gauge gas',
 '운전·정비 상황':'inspection cause meter',
 '기계 직무 상황':'written14 design11 design6 exchange',
 '전기 직무 상황':'circuit3 written35 watts machine6',
 '지역난방 직무 자료':'exchange heat inspection',
 '기계제도':'written22 written21 written23 written24 design11',
 '전기기기':'machine1 machine2 machine3 machine4 machine5 machine6 machine7 machine8',
 '물리':'em8 circuit1 heat',
 '측량':'','토목일반':'','건축계획':'','건축구조':''
}

// 시험 전용 단원에는 기본 카드가 없어서 풀이에 쓸 기준과 별도 예를 둔다.
const majorExamples={
 '정수 공정·수질·설비':['공정 순서와 수질 수치를 구분하세요. 응집은 작은 입자를 뭉치게 하고 침전은 무거워진 입자를 가라앉힙니다.','제거율 = (처리 전 농도 − 처리 후 농도) ÷ 처리 전 농도 × 100%','같은 유량에서 부유물질 농도가 50 mg/L에서 5 mg/L로 내려가면 제거율은 45 ÷ 50 × 100 = 90%입니다.'],
 '발전 상식':['양수발전은 전기로 물을 높은 곳에 올려 두었다가 물을 내려보내며 전기를 만듭니다.','왕복 효율 = 발전 전력량 ÷ 양수에 쓴 전력량 × 100%','양수에 80 MWh를 쓰고 60 MWh를 얻었다면 왕복 효율은 75%입니다.'],
 '수력·발전 설비 상식':['수차에서 이용할 수 있는 높이 차를 구할 때는 수로를 지나는 동안의 손실을 뺍니다.','유효 낙차 = 총낙차 − 손실 수두','총낙차가 48 m이고 손실 수두가 3 m이면 수차가 이용하는 유효 낙차는 45 m입니다.'],
 '공조냉동·가스 전공':['냉동기는 낮은 온도에서 흡수한 열에 압축기의 일을 더해 높은 온도에서 방출합니다.','냉동 성적계수 = 냉동 능력 ÷ 소비 동력','냉동 능력 15 kW, 소비 동력 5 kW일 때 성적계수는 3입니다. 단위는 붙이지 않습니다.'],
 '운전·정비 상황':['점검표의 기준값과 비교 부호를 먼저 표시하고 연속 횟수를 확인합니다.','기록 시각 → 측정값 → 조건 충족 여부','가상 점검표에서 3회 연속 40 초과가 조건이면 41, 40, 42는 해당하지 않습니다. 가운데 값은 40과 같습니다.'],
 '기계 직무 상황':['같은 기준면에서 측정했는지 확인하고 축과 구멍의 지름을 같은 단위로 맞춥니다.','지름 기준 틈새 = 구멍 지름 − 축 지름','구멍이 30.03 mm이고 축이 29.99 mm라면 지름 차는 0.04 mm입니다.'],
 '전기 직무 상황':['유효전력과 피상전력의 단위를 각각 확인한 뒤 비율을 구합니다.','역률 = 유효전력(kW) ÷ 피상전력(kVA)','유효전력이 32 kW이고 피상전력이 40 kVA라면 역률은 0.8, 즉 80%입니다.'],
 '지역난방 직무 자료':['공급수와 환수의 온도를 짝지어 보고 유량과 열량의 단위를 확인하세요.','전달한 열량 = 물의 질량 × 비열 × 온도 차','물 10 kg의 온도가 5 ℃ 떨어지면 비열을 4.2 kJ/(kg·℃)로 가정할 때 210 kJ을 전달합니다.'],
 '기계제도':['투상도를 비교할 때 정면도와 공유하는 길이를 먼저 찾으세요.','평면도와 정면도는 폭, 측면도와 정면도는 높이가 대응합니다.','제3각법에서 우측면도는 정면도 오른쪽에 놓습니다. 두 그림의 위아래 높이부터 맞춰 봅니다.'],
 '전기기기':['변압기의 1차와 2차에 같은 순서로 번호를 붙이고 권수와 전압을 대응시킵니다.','이상 변압기에서 1차 전압 ÷ 2차 전압 = 1차 권수 ÷ 2차 권수','권수가 500회와 100회이고 1차 전압이 220 V이면 2차 전압은 44 V입니다.'],
 '물리':['구하려는 물리량과 단위를 적은 뒤 무엇이 일정한지 확인하세요.','일정한 힘을 운동 방향으로 가할 때 일 = 힘 × 이동 거리','대차를 수평으로 15 N의 힘으로 4 m 밀면 이 힘이 한 일은 60 J입니다.'],
 '측량':['축척의 분모를 곱하기 전에 도상 거리와 실제 거리의 단위를 맞춥니다.','실제 거리 = 도상 거리 × 축척의 분모 (분자가 1일 때)','축척 1/500 도면에서 6 cm라면 실제 거리는 3,000 cm, 즉 30 m입니다.'],
 '토목일반':['수로를 흐르는 물의 양을 구할 때는 물이 차 있는 단면적과 평균 유속을 사용합니다.','유량 = 통수 단면적 × 평균 유속','폭 2 m인 직사각형 수로에 수심 0.5 m, 평균 유속 1.2 m/s이면 유량은 1.2 m³/s입니다.'],
 '건축계획':['도면에서 공간의 배치와 이동 경로를 먼저 읽고, 높이와 층간 관계를 대조합니다.','평면도는 동선과 배치 · 단면도는 높이와 층간 관계','실습실 입구에서 준비실까지의 경로는 평면도로, 준비실의 천장 높이는 단면도로 확인합니다.'],
 '건축구조':['힘이 작용하는 방향과 지점이 막아 주는 움직임을 표시합니다.','평면 구조에서 힌지 지점은 두 방향의 이동을 막고 회전을 허용합니다.','수평 바닥 위의 마찰 없는 롤러 지점은 바닥에 수직인 방향으로만 반력을 받습니다.']
}
function majorButton(name,company='',index='',source='',label='전공 학습'){
 if(!Object.hasOwn(majorLessons,name))return ''
 const code=topics.findIndex(t=>t.name===name)
 const description=name.endsWith(' 전공')&&label==='전공 학습'?name+' 학습':name+' '+label
 return btn('majorStudy:'+[code,company,index,source].join(','),ico('book')+label,'area-study',`aria-label="${description}"`)
}
// 원 단원 정보가 없는 자체 출제 문항은 그 영역의 관련 수업 안에서만 추천한다.
const majorHints=[
 ['written14',/펌프|양정|수동력/],['meter',/계측|유량계/],['gauge',/계기압|절대압|압력계/],['fluid2',/이상기체|보일|기체의 부피/],
 ['exchange',/열교환|응축기|증발기/],['cool',/냉동|냉매/],['flow',/유량|유속/],['design9',/밸브|배관/],
 ['design6',/기어|잇수/],['design2',/나사|볼트/],['design5',/베어링/],['design7',/벨트|체인/],
 ['design11',/끼워맞춤|공차/],['process12',/측정|게이지/],['written22',/투상|각법/],['written23',/단면도|치수/],
 ['machine6',/슬립|유도 전동기|유도전동기/],['machine4',/변압기/],['machine5',/변압기/],['machine3',/동기기|동기 발전기/],
 ['machine2',/직류전동기/],['circuit4',/3상|삼상/],['circuit3',/역률|피상전력/],['circuit2',/교류/],
 ['em8',/유도기전력|자속/],['em6',/자기장|자계/],['diode',/다이오드/],['sensor',/센서/]
]
function majorTarget(code,company='',index='',source=''){
 const u=topics[code]
 if(!u||!Object.hasOwn(majorLessons,u.name))return null
 const target=companyTarget(company)
 if(company&&!target||index&&!target||source&&company)return null
 const units=topics.filter(t=>t.name===u.name)
 let ids=units.flatMap(t=>t.ids),recent
 let context=names[u.field]+' · 단원 학습'
 if(target){
  const {x,f}=target
  context=x.name+' · '+names[f]+' · '+x.track
  const report=examProgress(x,f)
  const group=report.subjects.find(g=>g.topics.has(u.name)&&(!index||g.topics.get(u.name).index===+index))
  if(index&&!group)return null
  recent=group?.topics.get(u.name)
  const allowed=new Set(x.times?companyPools(x,f).filter(r=>!group||paperNames[r.k]===group.name).flatMap(r=>r.ids):companyLessons(x,f).flatMap(r=>r.ids))
  ids=ids.filter(id=>allowed.has(id))
 }
 if(!ids.length||source&&(!ids.includes(source)||!p.notes[source]))return null
 const chapters=new Set([...(majorLessons[u.name].split(' ')),...ids.map(id=>majorChapters[id])].filter(Boolean))
 const priority=new Map()
 const focus=source?[source]:recent?.left.length?recent.left:recent?.ids||[]
 for(const id of focus){
  const key=majorChapters[id]||majorHints.find(([k,re])=>chapters.has(k)&&re.test(bank[id].q))?.[0]
  if(key&&chapters.has(key))priority.set(key,(priority.get(key)||0)+1)
 }
 const lessons=[...chapters].map(k=>({...majorLibrary[k],count:priority.get(k)||0})).sort((a,b)=>b.count-a.count)
 let label='단원 '+Math.min(8,ids.length)+'문항 풀기',action=''
 if(source){
  context='오답노트 · '+source
  label='이 문제 다시 풀기';action='one:'+source
 }else if(recent?.ids.length){
  label='시험 오답 '+recent.ids.length+'개';action='trendReview:'+company+','+recent.index
 }
 const summary=majorExamples[u.name]||[u.intro,u.formula,u.example]
 const hint=source&&majorChapters[source]?'이 문제의 출제 단원입니다.':priority.size?(recent?.left.length?'미해결 오답':'오답')+'에 맞춰 수업을 추천합니다.':'관련 단원을 선택하세요.'
 return {title:u.name,context,lessons,hint,summary,ids,company,action,label,unit:u}
}
function openMajorStudy(value){
 const item=majorTarget(...value.split(','))
 if(!item)return
 const pages=item.lessons.length?{learn:'학교 수업',summary:'핵심 정리'}:{summary:'개념과 예제'}
 openStudyRoom(item,pages,()=>{
  if(item.action)return go(item.action)
  start('practice',pick(item.ids,8),item.context+' · '+item.title,null,item.company)
 })
}
