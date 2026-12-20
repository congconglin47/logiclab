'use strict';
let practiceIDs=[],practiceAt=0
const letter=k=>String.fromCharCode(65+k)
const figure=s=>s?`<div class="diagram">${s}</div>`:''
const answerText=(q,v)=>q.options&&Number.isInteger(v)?letter(v)+'　'+q.options[v]:String(v??'').trim()||'未作答'
const accepted=(q,k)=>!q.void&&(q.accept||[q.key]).includes(k)
const labelFor=q=>esc(q.src)+(q.points?'　·　'+q.points+' 分':'')+(q.void?'　·　不計分':'')
const correctLabel=q=>q.void?'原卷無可確定的正解':(q.accept||[q.key]).map(letter).join(' 或 ')
const promptHTML=q=>`<div class="prompt">${esc(q.q)}</div>${table(q.table)}${figure(q.svg)}`
function solution(q){
 return `<section class="solution"><b>考點　${esc(q.topic)}</b><h3>參考答案</h3><p class="answer">${esc(q.answer)}</p>${table(q.answerTable)}${figure(q.answerSvg)}<h3>解題步驟</h3><ol>${q.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol><div class="trap"><b>易錯提醒</b>　${esc(q.trap)}</div>${link('複習單元 '+pad(q.lesson)+'　'+lessons[q.lesson].title,'lesson/'+q.lesson,'book','inline')}</section>`
}
function choices(q,id,selected,locked=false,inExam=false){
 return q.options.map((val,k)=>`<button class="choice ${k===selected?'picked':''} ${locked?(accepted(q,k)?'right':!q.void&&k===selected?'bad':''):''}" data-action="${inExam?'pick':'try'}/${id}/${k}" aria-pressed="${k===selected}" ${locked?'disabled':''}><span>${letter(k)}</span>${esc(val)}</button>`).join('')
}
function practice(id,v=null){
 const q=bank[id],given=v!==null,ok=accepted(q,v)
 return `<div class="pract" data-id="${id}"><small class="muted">${labelFor(q)}</small>${promptHTML(q)}
 ${q.options?choices(q,id,v,given):!given?'<textarea aria-label="練習答案" placeholder="先寫出你的解法，畫圖題可在紙上完成。"></textarea>'+btn('核對答案','try/'+id+'/open','check','btn primary'):''}
 ${given?`${q.options?'<strong class="'+(q.void?'muted':ok?'green':'red')+'">'+(q.void?'本題有疑義，不計分。':ok?'答對了！':'再想一想，正確選項為 '+correctLabel(q))+'</strong>':'<p class="your">你的作答　'+esc(v)+'</p>'}${solution(q)}
 <div class="actions">${q.options?btn('再做一次','redo/'+id,'reset'):btn('答對了','rate/'+id+'/1','check','btn primary')+btn('加入錯題本','rate/'+id+'/0','mark')}</div>`:''}</div>`
}
function openPractice(ids,at=0){
 practiceIDs=ids;practiceAt=at
 if(!ids.length)return
 showModal('題目練習　'+(at+1)+' / '+ids.length,practice(ids[at])+(ids.length>1?`<div class="actions">${at?btn('上一題','goq/'+(at-1),'back'):''}${at<ids.length-1?btn('下一題','goq/'+(at+1),'arrow','btn primary'):btn('結束練習','close','check')}</div>`:''))
}
function remember(id,ok){
 db.wrong=db.wrong.filter(i=>i!==id)
 if(!ok)db.wrong.push(id)
 save()
}
function mistakes(){
 return section('RETRY','錯題本','收集答錯、未作答或自評需要重練的題目。再做一次答對，就會自動移除。')+
 (db.wrong.length?`<div class="actions bottomGap">${btn('重練全部 '+db.wrong.length+' 題','retry','reset','btn primary')}${link('回模擬考','exam','back')}</div><div class="panel">${questionList(db.wrong)}</div>`:`<div class="panel empty">目前沒有錯題。<div class="actions" style="justify-content:center">${link('前往模擬考','exam','exam','btn primary')}</div></div>`)
}
function questionList(ids){
 return ids.map(id=>`<button class="video qrow" data-action="openq/${id}"><small>${labelFor(bank[id])}</small>${esc(bank[id].topic)}${ic('next',16)}</button>`).join('')
}
const years=[...new Set(papers.map(p=>p.year))].sort((a,b)=>b-a)
let selected=papers.findIndex(p=>p.year===years[0])
const names=['考古題精選卷','自編模擬考']
const spec=i=>i<2?{title:names[i],ids:i?examIDs:archive,minutes:i?40:120}:{...papers[i-2],ids:paperIDs[i-2],minutes:papers[i-2].type==='期末'?100:50}
const maxPoints=q=>q.void?0:q.points??1
const totalPoints=ids=>ids.reduce((s,id)=>s+maxPoints(bank[id]),0)
function chooseYear(year){
 const which=papers.findIndex(p=>p.year===year&&p.type===papers[selected].type)
 setArchiveFilter(which<0?papers.findIndex(p=>p.year===year):which)
}
function setArchiveFilter(value){
 selected=+value;db.paper=selected;save()
 $('#yearPanel').innerHTML=picker()
}
function picker(){
 const p=papers[selected],ids=paperIDs[selected],mc=p.items.filter(q=>q.options).length
 const opts=papers.map((x,k)=>x.year===p.year?'<option value="'+k+'" '+(k===selected?'selected':'')+'>'+(x.type==='期末'?'期末考':x.type+' 小考')+'</option>':'').join('')
 const history=db.history.findIndex(h=>h.paper===selected)
 return `<div class="row apart"><h2>${ic('file',22)}　歷屆整卷練習</h2><small class="muted">13 份試卷　·　249 題</small></div>
 <div class="yearPicker"><label>年度<select id="paperYear">${years.map(y=>'<option value="'+y+'" '+(p.year===y?'selected':'')+'>'+y+' 年度</option>').join('')}</select></label>
 <label>考別<select id="examSource">${opts}</select></label>
 ${btn('整卷作答','start/'+(selected+2),'exam','btn primary')}${btn('逐題練習','paperPractice/'+selected,'book')}</div>
 <div class="paperSummary"><div><h3>${p.title}</h3>
 <div class="paperInfo">${ids.length} 題　·　單選 ${mc} 題　·　自評 ${ids.length-mc} 題　·　卷面 ${p.items.reduce((s,o)=>s+o.points,0)} 分</div></div>
 ${history>=0?link('最近成績　'+score(db.history[history]).text,'result/'+history,'next','inline'):''}</div>
 ${notice(p,ids)}
 <details class="directory"><summary>查看題號與考點（${ids.length} 題）</summary><div id="archive">${questionList(ids)}</div></details>`
}
function notice(p,ids){
 const voids=ids.filter(id=>bank[id].void)
 return (p.notice?'<p class="caution">'+p.notice+'</p>':'')+(voids.length?'<p class="caution">原卷'+voids.map(id=>bank[id].type+'第 '+bank[id].no+' 題').join('、')+'有疑義，保留練習但不扣分，按其餘 '+totalPoints(ids)+' 分換算。</p>':'')
}
function examPage(){
 if(Number.isInteger(db.paper)&&papers[db.paper])selected=db.paper
 const d=db.draft,history=db.history
 return section('MOCK EXAMS','模擬考','選擇年度和考別，依原題順序作答。逐題練習可立即看詳解，整卷作答則在交卷後對答案。')+
 (d?`<section class="panel summary row apart bottomGap"><div><h3>尚未完成的${esc(d.title)}</h3>已作答 ${answered(d)} / ${d.ids.length} 題</div>${link('繼續作答','run','arrow','btn primary')}</section>`:'')+
 `<section id="yearPanel" class="panel">${picker()}</section>
 <div class="row apart topGap"><h2>綜合練習</h2>${link('錯題本（'+db.wrong.length+'）','mistakes','mark','inline')}</div>
 <div class="vgrid">${[archive,examIDs].map((ids,i)=>`<section class="panel paper"><div class="eyebrow">PAPER　${i?'B':'A'}</div><h2>${names[i]}</h2><p>${i?'以新的數值、條件與設計情境，檢查能否獨立運用每個單元的觀念。':'保留原版 48 題跨年度精選，適合集中練習常見題型。'}</p><div class="paperInfo">${ic('exam',18)}${ids.filter(j=>bank[j].options).length} 題單選${i?'':' ＋ '+ids.filter(j=>!bank[j].options).length+' 題自評'}　${ic('time',18)}建議 ${i?40:120} 分鐘</div>${btn('開始模擬考','start/'+i,'arrow','btn primary')}</section>`).join('')}</div>
 <div class="row apart topGap"><h2>學習紀錄</h2><small class="muted">最近 30 次</small></div>
 <div class="panel">${history.length?history.map((r,i)=>link(`<span>${esc(r.title)}<small class="muted">　${new Date(r.end).toLocaleDateString('zh-TW')}</small></span><b>${score(r).text}</b>`,'result/'+i,'','video history')).join(''):'<span class="muted">交卷後會在這裡保留成績和逐題詳解。</span>'}</div>`
}
function startDialog(i){
 const d=db.draft,p=spec(i)
 showModal(p.title,`<p>${p.ids.length} 題。${i>=2?'依題目配分計分。原卷若只列大題總分，則按小題均分。問答題可依詳解給部分分數。':'每題等權計分。'}單選自動批改，畫圖題可用紙筆完成，並在答案欄註明。作答自動儲存。</p>
 ${notice(p,p.ids)}
 <label>計時方式　<select id="duration"><option value="0">自由作答（正計時）</option><option value="${p.minutes}">限時 ${p.minutes} 分鐘</option></select></label>
 <p class="muted">限時為練習建議時間。離開頁面仍計時，到時自動交卷。關閉分頁後會在下次開啟時檢查。</p>
 ${d?'<p class="red">新試卷會取代尚未交卷的「'+esc(d.title)+'」。</p>':''}
 <div class="actions">${btn(d?'取代舊卷並開始':'確認開始','begin/'+i,'arrow','btn primary')}${btn('取消','close')}</div>`)
}
function begin(i){
 const t=Date.now(),limit=+$('#duration').value,p=spec(i)
 db.draft={title:p.title,ids:p.ids,at:0,start:t,limit,answers:{},flag:[],manual:{},...(i>=2?{paper:i-2}:{})}
 save();modal.close();if(location.hash==='#run')render();else location.hash='run'
}

function valid(v){return typeof v==='number'||!!v?.trim()}
function answered(d){return Object.values(d.answers).filter(valid).length}
function numPad(d){
 return d.ids.map((_,i)=>`<button class="num ${i===d.at?'curr':''} ${valid(d.answers[i])?'filled':''} ${has(d.flag,i)?'flagged':''}" data-action="turn/${i}" aria-label="第 ${i+1} 題${valid(d.answers[i])?'已答':''}${has(d.flag,i)?'已標記':''}">${i+1}</button>`).join('')
}
function showCount(){
 const d=db.draft
 if(!d||!$('#pad'))return
 $('#pad').innerHTML=numPad(d);$('#answered').textContent=answered(d)
}
function timeStr(ms){
 const s=Math.max(0,Math.floor(ms/1000));return pad(Math.floor(s/60))+':'+pad(s%60)
}
function updateClock(){
 const d=db.draft
 if(!d)return
 const elapsed=Date.now()-d.start, ms=d.limit?d.limit*60000-elapsed:elapsed
 if(ms<=0&&d.limit){submit(true);return}
 if($('#clock'))$('#clock').textContent=(d.limit?'剩餘 ':'已用 ')+timeStr(ms)
}
function running(){
 const d=db.draft
 if(!d)return examPage()
 const i=d.at,id=d.ids[i],q=bank[id],v=d.answers[i],flag=has(d.flag,i)
 return `<div class="row apart bottomGap"><h1 class="examTitle">${esc(d.title)}</h1><b id="clock"></b>${link('儲存並離開','exam','back','inline')}</div>
 <div class="study testlayout"><div class="panel sheet"><div class="row apart"><b class="accent">第 ${i+1} / ${d.ids.length} 題　${q.options?'單選':'自評'}</b>${btn(flag?'取消標記':'稍後檢查','flag','mark','inline '+(flag?'marked':''))}</div>
 <small class="muted">${labelFor(q)}</small>${promptHTML(q)}
 ${q.options?choices(q,id,v,false,true):`<textarea id="response" aria-label="問答作答" placeholder="輸入答案與推導。畫圖題可在紙上完成後，在這裡註明。">${esc(v)}</textarea>`}
 <div class="actions apart">${i?btn('上一題','turn/'+(i-1),'back'):'<span></span>'}${i===d.ids.length-1?btn('檢查並交卷','finish','check','btn primary'):btn('下一題','turn/'+(i+1),'arrow','btn primary')}</div></div>
 <aside class="panel numbers"><h3>已答 <span id="answered">${answered(d)}</span> / ${d.ids.length}</h3><div id="pad">${numPad(d)}</div><p class="muted">淺藍為已答，橘點為待檢查。</p>${btn('交卷','finish','exam')}</aside></div>`
}
function verdict(d,i){
 const q=bank[d.ids[i]],v=d.answers[i]
 if(q.void)return 'void'
 if(q.options)return accepted(q,v)
 const value=d.manual[i]??(valid(v)?null:false)
 return typeof value==='number'?value===maxPoints(q):value
}
function score(d){
 let earned=0,pending=0,correct=0,count=0
 const total=totalPoints(d.ids)
 d.ids.forEach((id,i)=>{
  const v=verdict(d,i)
  if(v==='void')return
  count++
  if(v===null)pending++
  if(v===true){earned+=maxPoints(bank[id]);correct++}
  else if(typeof d.manual[i]==='number')earned+=d.manual[i]
 })
 return {correct,pending,count,total,earned,text:pending?'待自評 '+pending+' 題':Math.round(earned*100/total)+' 分'}
}
function submit(timeout=false){
 const d=db.draft
 if(!d)return
 d.end=timeout?d.start+d.limit*60000:Date.now()
 d.timeout=timeout
 d.ids.forEach((id,i)=>{
  const v=verdict(d,i)
  if(v!==null&&v!=='void'){db.wrong=db.wrong.filter(x=>x!==id);if(!v)db.wrong.push(id)}
 })
 db.history=[d,...db.history].slice(0,30)
 db.draft=null;save();modal.close()
 if(location.hash==='#result/0')render()
 else location.hash='result/0'
}
function report(d){
 const sc=score(d)
 return `<div class="row apart"><div><h2>${sc.text}</h2>${d.paper!=null?'得分 '+sc.earned+' / '+sc.total+'　':''}全對 ${sc.correct} / ${sc.count} 題　用時 ${timeStr(d.end-d.start)}${d.timeout?'　時間到自動交卷':''}</div>
 <div class="actions">${link('錯題本（'+db.wrong.length+'）','mistakes','mark')}${link('回模擬考','exam','back')}</div></div>
 <p class="muted">${sc.pending?'展開待自評題，對照詳解給分。全部自評後顯示百分制成績。':d.paper!=null?'依各題分值換算百分制，未答為 0 分。部分得分題也可到錯題本重練。':'每題配分相同，未作答計為答錯。分數四捨五入至整數。'}</p>`
}
function statusText(d,i){
 const ok=verdict(d,i)
 if(ok==='void')return '<b class="muted">不計分</b>'
 if(d.paper!=null&&typeof d.manual[i]==='number')return '<b class="'+(ok?'green':'red')+'">'+d.manual[i]+' / '+bank[d.ids[i]].points+' 分</b>'
 return ok===null?'<b class="amber">待自評</b>':ok?'<b class="green">正確</b>':'<b class="red">'+(valid(d.answers[i])?'再練習':'未作答')+'</b>'
}
function manualButtons(d,i){
 if(d.paper!=null){
  const max=bank[d.ids[i]].points
  return '<label>自評分數　<select aria-label="自評分數">'+Array.from({length:max+1},(_,j)=>max-j).map(n=>'<option value="'+n+'" '+(d.manual[i]===n?'selected':'')+'>'+n+' / '+max+'</option>').join('')+'</select></label>'+btn('確認給分','manual/'+i+'/score','check','btn primary')+btn('需重練（0 分）','manual/'+i+'/0','reset')
 }
 return [true,false].map((ok,j)=>btn(j?'需要重練':'答對了','manual/'+i+'/'+(+ok),j?'reset':'check','btn '+(ok===d.manual[i]?'primary':''))).join('')
}
function results(){
 const d=db.history[+param]
 if(!d)return examPage()
 return section('RESULTS',esc(d.title)+'詳解')+'<div id="report" class="panel summary">'+report(d)+'</div>'+
 `<div class="actions topGap">${btn('全部題目','view/all')}${btn('只看錯題','view/wrong')}${d.ids.some(id=>!bank[id].options)?btn('待自評','view/manual'):''}</div><p hidden class="panel topGap" id="none">這個分類目前沒有題目。</p>`+
 d.ids.map((id,i)=>{
 const q=bank[id]
 return `<details class="panel result" data-pos="${i}"><summary><span>${pad(i+1)}　${esc(q.topic)}</span><span class="grade">${statusText(d,i)}</span></summary><small class="muted">${labelFor(q)}</small>
 ${promptHTML(q)}${q.options?'<div class="reviewOpts">'+q.options.map((s,k)=>'<p class="'+(accepted(q,k)?'green':'')+'">'+letter(k)+'　'+esc(s)+'</p>').join('')+'</div>':''}
 <p class="your">你的答案　${esc(answerText(q,d.answers[i]))}</p>${q.options?'<p class="green">正確選項　'+correctLabel(q)+'</p>':''}
 ${solution(q)}
 ${!q.options?'<div class="actions self">'+manualButtons(d,i)+'</div>':''}</details>`
 }).join('')
}
function examAct(a,b,c,el){
 const n=+b,d=db.draft
 switch(a){
 case 'paperPractice':openPractice(paperIDs[n]);break
 case 'practice':openPractice(lessonIDs(n));break
 case 'retry':openPractice([...db.wrong]);break
 case 'openq':openPractice([n]);break
 case 'goq':openPractice(practiceIDs,n);break
 case 'try':{
  const block=el.closest('.pract'),v=c==='open'?block.querySelector('textarea').value||'紙上作答':+c
  if(c!=='open'&&!bank[n].void)remember(n,accepted(bank[n],v))
  block.outerHTML=practice(n,v)
  break
 }
 case 'rate':remember(n,!!+c);el.parentElement.innerHTML=(+c?'已標記答對。':'已存入錯題本。')+btn('再做一次','redo/'+n,'reset');break
 case 'redo':el.closest('.pract').outerHTML=practice(n);if(modal.open)modal.scrollTop=0;else $('#quick').scrollIntoView();break
 case 'start':startDialog(n);break
 case 'begin':begin(n);break
 case 'flag':d.flag=toggle(d.flag,d.at);save();render(false);break
 case 'turn':d.at=n;save();render();break
 case 'pick':d.answers[d.at]=+c;save();document.querySelectorAll('.sheet .choice').forEach((e,i)=>{e.classList.toggle('picked',i===+c);e.setAttribute('aria-pressed',i===+c)});showCount();break
 case 'finish':{
  const blanks=d.ids.map((_,i)=>i).filter(i=>!valid(d.answers[i])&&!bank[d.ids[i]].void)
  showModal('確認交卷',`<p>已答 ${answered(d)} / ${d.ids.length} 題，尚有 ${d.flag.length} 題標記待檢查。交卷後將顯示詳解，無法更改原答案。</p>
  ${blanks.length?'<p class="red">未作答的 '+blanks.length+' 道計分題將以 0 分計。</p>':''}
  <div class="actions">${blanks.length?btn('前往未答題','turn/'+blanks[0]):''}${d.flag.length?btn('查看標記','turn/'+d.flag[0]):''}${btn('確認交卷','submit','check','btn primary')}</div>`)
  break
 }
 case 'submit':submit();break
 case 'manual':{
  const h=db.history[+param]
  h.manual[n]=c==='score'?Number(el.parentElement.querySelector('select').value):h.paper!=null?0:!!+c
  remember(h.ids[n],verdict(h,n)===true)
  el.closest('.result').querySelector('.grade').innerHTML=statusText(h,n)
  el.parentElement.innerHTML=manualButtons(h,n)
  $('#report').innerHTML=report(h)
  if($('#report')&&document.querySelector('.topGap [data-action^="view/"].primary')){
   const filter=document.querySelector('.topGap [data-action^="view/"].primary')
   filter.click()
  }
  toast(score(h).text);break
 }
 case 'view':{
  let shown=0
  document.querySelectorAll('.result').forEach(x=>{
   const v=verdict(db.history[+param],+x.dataset.pos)
   x.hidden=b==='wrong'?v!==false:b==='manual'?v!==null:false
   if(!x.hidden)shown++
  })
  $('#none').hidden=shown!==0
  el.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('primary',x===el))
  break
 }
 }
}
setInterval(updateClock,1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock()})
