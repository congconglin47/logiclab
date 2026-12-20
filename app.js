'use strict';
const $=s=>document.querySelector(s)
const main=$('main'), modal=$('#modal')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const has=(arr,n)=>arr.includes(n)
const toggle=(arr,n)=>has(arr,n)?arr.filter(v=>v!==n):[...arr,n]
const dataKey='logiclab-tw-1'
let db={done:[],marks:[],wrong:[],last:1,history:[],draft:null,notes:{}}, error=false
try {Object.assign(db, JSON.parse(localStorage.getItem(dataKey)||'{}'))}catch{error=true}
let toastTimer
function toast(msg){
 $('#toast').textContent=msg
 $('#toast').classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2450)
}
function save(){
 try{localStorage.setItem(dataKey,JSON.stringify(db))}catch{error=true;toast('瀏覽器無法保存紀錄，請勿關閉分頁。')}
}
const chapters=['同步循序邏輯','暫存器與計數器']
const allIDs=Array.from({length:10},(_,i)=>i+1)
const past=[...window.q3,...window.q4,...window.finals]
const bank=[...past,...window.original]
const examIDs=bank.map((_,i)=>i).filter(i=>i>=past.length&&(i-past.length)%3!==0)
const archive=past.map((_,i)=>i)
const paperIDs=papers.map(p=>p.items.map(q=>bank.push(q)-1))
const completeIDs=paperIDs.flat()
const lessonIDs=n=>completeIDs.filter(i=>bank[i].lesson===n)
const table=rows=>!rows?'':`<div class="scroll"><table>${rows.map((row,i)=>'<tr>'+row.map(t=>i?'<td>'+esc(t)+'</td>':'<th scope="col">'+esc(t)+'</th>').join('')+'</tr>').join('')}</table></div>`
function section(tag,title,desc=''){return `<div class="pageHead"><div class="eyebrow">${tag}</div><h1>${title}</h1>${desc?'<p>'+desc+'</p>':''}</div>`}
const btn=(label,action,icon='',style='btn')=>`<button class="${style}" data-action="${action}">${icon?ic(icon,18):''}${label}</button>`
const link=(label,to,icon='',style='btn')=>`<a class="${style}" href="#${to}">${icon?ic(icon,18):''}${label}</a>`
const iconBtn=(name,action,label,cls='')=>`<button title="${label}" aria-label="${label}" class="circle ${cls}" data-action="${action}">${ic(name)}</button>`
const markBtn=n=>iconBtn('mark','mark/'+n,has(db.marks,n)?'移除收藏':'收藏單元',has(db.marks,n)?'marked':'')
const videoLink=n=>{const [id,...s]=videos[n-1].split(' ');return `<a class="video" href="https://www.youtube.com/watch?v=${id}&list=${playlist}&index=${n+39}" target="_blank" rel="noopener noreferrer">${ic('play',18)}${s.join(' ')}${ic('ext',15)}</a>`}
const entireList=`<a class="inline" href="https://www.youtube.com/playlist?list=${playlist}" target="_blank" rel="noopener noreferrer">吳順德老師・數位邏輯設計 ${ic('ext',15)}</a>`
function showModal(title,html){
 modal.innerHTML=`<div class="row apart"><h2>${title}</h2>${iconBtn('close','close','關閉')}</div>${html}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.addEventListener('click',ev=>{if(ev.target===modal&&(!ev.target.getBoundingClientRect||ev.clientY<modal.getBoundingClientRect().top||ev.clientY>modal.getBoundingClientRect().bottom||ev.clientX<modal.getBoundingClientRect().left||ev.clientX>modal.getBoundingClientRect().right))modal.close()})
let route='home',param='',filter=0
modal.addEventListener('close',()=>{
 if(route==='mistakes'&&!modal.open)main.innerHTML=mistakes()
})
function nav(){
 const items=[['home','book','課程總覽'],['lab','flask','互動實驗室'],['review','stack','考前複習'],['exam','exam','模擬考']]
 let curr=({lesson:'home',sources:'home',run:'exam',result:'exam',mistakes:'exam'})[route]||route
 $('.top').innerHTML=`<a href="#home" class="brand"><img src="mark.svg" alt="">LogicLab</a><nav>${items.map(([to,icon,t])=>`<a href="#${to}" ${curr===to?'aria-current="page"':''}>${ic(icon,19)}${t}</a>`).join('')}</nav>
 <div class="tools">${iconBtn('search','search','搜尋教材 (Ctrl + K)')}<i></i><a href="#saved" class="${curr==='saved'?'active':''}" aria-label="我的收藏">${ic('mark')}<span>我的收藏</span></a></div>`
}
function cards(ids){
 return ids.map(n=>{
 const l=lessons[n],done=has(db.done,n)
 return `<article class="card"><a href="#lesson/${n}"><div class="cover tone${n}"><small>${done?ic('check',14)+' 已完成':'UNIT '+pad(n)}</small>${drawing(n)}</div>
 <div class="cardbody"><h3>${l.title}${english(l.en.title,"unitEn")}</h3><p>${l.desc}</p>
 <div class="meta">${ic('time',16)}${l.min} 分鐘<b></b>${ic('play',16)}${l.vid.length} 部影片 ${ic('arrow',19)}</div></div></a>${markBtn(n)}</article>`
 }).join('')
}
function overview(){
 const next=has(db.done,db.last)?allIDs.find(i=>!has(db.done,i))||1:db.last
 return `<div class="hero"><div class="gridbg"></div>${chip()}<div class="heroCopy">
 <div class="eyebrow">DIGITAL LOGIC DESIGN</div>
 <h1>數位邏輯設計</h1><p>從同步循序邏輯到暫存器與計數器，逐步掌握電路設計。</p>
 <div class="actions">${link((db.done.length===10?'重新複習':db.done.length||db.last!==1?'繼續學習':'開始學習')+ic('arrow',19),'lesson/'+next,'','btn primary')}${link('課程影片','sources','play')}</div>
 </div></div>
 <section class="shelf"><div class="shelfTop"><h2>課程單元</h2><div class="filters">${['全部','第 5 章','第 6 章'].map((t,i)=>`<button data-action="filter/${i}" aria-pressed="${i===filter}">${t}</button>`).join('')}</div>
 <div class="progress"><span>學習進度</span><div class="track"><i style="width:${db.done.length*10}%"></i></div><strong>${db.done.length} / 10</strong></div></div>
 <div class="cards" id="cards">${cards(allIDs.filter(i=>!filter||(filter===1?i<7:i>6)))}</div></section>`
}
function saved(){
 return section('BOOKMARKS','我的收藏','隨時回到收藏的單元，或重練答錯的題目。')+`<div class="actions bottomGap">${link('錯題本（'+db.wrong.length+'）','mistakes','exam')}${link('所有單元','home','book')}</div>`+(db.marks.length?'<div class="cards">'+cards(db.marks)+'</div>':'<div class="panel empty">還沒有收藏。點選課程卡片上的書籤，就能把單元存到這裡。</div>')
}
const english=(s,cls='enLine')=>'<span lang="en" class="'+cls+'">'+esc(s)+'</span>'
function vocabulary(l){
 const rows=Array.from(l.body.matchAll(/\*\*([^*\n]+)\*\*（([a-zA-Z][^）\n]*)）/g),([,zh,en])=>'<div><dt lang="en">'+esc(en)+'</dt><dd>'+esc(zh)+'</dd></div>')
 return '<details class="terms"><summary>中英術語對照（'+rows.length+'）</summary><dl>'+rows.join('')+'</dl></details>'
}
// Each step changes one input. The two latches have complementary enables.
const edgeTrace=[
 [0,0,'初始狀態'],[1,0,'CLK ↑，D 仍為 0'],[1,1,'CLK 保持 1，D 變成 1'],
 [0,1,'CLK ↓，D 仍為 1'],[1,1,'CLK ↑，D 仍為 1'],
 [1,0,'CLK 保持 1，D 變成 0'],[0,0,'CLK ↓，D 仍為 0']
]
function latchState(at,rising){
 let m=0,q=0
 for(const [clk,d] of edgeTrace.slice(0,at+1)){
  if(clk!==rising)m=d
  else q=m
 }
 const [clk,d,event]=edgeTrace[at]
 return {clk,d,event,m,q,masterOpen:clk!==rising}
}
function edgeFrame(at,rising){
 const {clk,d,event,m,q,masterOpen}=latchState(at,rising)
 const previous=latchState(Math.max(0,at-1),rising)
 const note=masterOpen
  ? '主級讀入 D，M＝'+m+'。從級關閉，所以 Q 保持 '+q+'。'
  : '主級鎖住 M＝'+m+'。從級讀取 M，Q '+(q===previous.q?'仍為 '+q:'由 '+previous.q+' 變成 '+q)+'。'
 return `<div class="row apart"><b>${at+1} / ${edgeTrace.length}　${event}</b><span>CLK＝${clk}</span></div>
 <div class="wireView" tabindex="0">${circuits.pair(rising,{clk,d,m,q,masterOpen})}</div>
 <div class="edgeNote">${rising?'正緣 ↑':'負緣 ↓'}　${note}</div>`
}
function edgeDemo(){
 return `<div class="edgeDemo" role="group" aria-label="主從式 D 正反器示範" data-at="0" data-rising="0">
 <div class="wireHead"><b>兩顆 D latch 接成 D flip-flop</b>${circuits.zoom}</div>
 <small>藍線傳資料，橘線送時脈。兩顆都是 E＝1 才開啟，綠底表示正在傳資料。找找看哪一條橘線經過 NOT。</small>
 <div class="edgeModes"><button data-action="edge/down" aria-pressed="true">負緣 ↓</button><button data-action="edge/up" aria-pressed="false">正緣 ↑</button></div>
 <div class="edgeFrame" aria-live="polite" aria-atomic="true">${edgeFrame(0,0)}</div>
 <div class="row apart"><button class="btn" data-action="edge/back" disabled>上一步</button><button class="btn primary" data-action="edge/next">下一步</button></div>
 <small>試著走到第 4 步再切換正、負緣。觀察 NOT 換到另一級後，同一段輸入會讓 Q 變成多少。</small></div>`
}
function changeEdge(action,el){
 const box=el.closest('.edgeDemo'),last=edgeTrace.length-1
 let at=+box.dataset.at
 if(action==='next')at=at===last?0:at+1
 if(action==='back')at=Math.max(0,at-1)
 if(action==='up'||action==='down')box.dataset.rising=action==='up'?'1':'0'
 const rising=+box.dataset.rising
 box.dataset.at=at
 box.querySelector('[data-action="edge/back"]').disabled=at===0
 box.querySelector('[data-action="edge/next"]').textContent=at===last?'從頭看':'下一步'
 box.querySelector('[data-action="edge/down"]').setAttribute('aria-pressed',!rising)
 box.querySelector('[data-action="edge/up"]').setAttribute('aria-pressed',!!rising)
 const left=box.querySelector('.wireView').scrollLeft
 box.querySelector('.edgeFrame').innerHTML=edgeFrame(at,rising)
 box.querySelector('.wireView').scrollLeft=left
}
function rich(body){
 const lines=body.trim().split('\n').map(x=>x.trimEnd()).filter(Boolean)
 const emph=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/（([a-zA-Z][^）\n]*)）/g,'（<span lang="en">$1</span>）')
 let html='',j=0
 for(let i=0;i<lines.length;i++){
  const s=lines[i],start=s[0]
  if(start==='#') html+='<h2 id="topic'+(++j)+'">'+emph(s.slice(1).trim())+'</h2>'
  else if(s==='@edgeDemo') html+=edgeDemo()
  else if(s.startsWith('@wire ')) html+=circuits.figure(s.slice(6))
  else if(start==='>') html+='<aside class="tip"><b>考試提醒</b>'+emph(s.slice(1).trim())+'</aside>'
  else if('|~='.includes(start)){
   const group=[s.slice(1)]
   while(lines[i+1]?.[0]===start)group.push(lines[++i].slice(1))
   html+=start==='|'?table(group.map(line=>line.split('|'))):start==='~'?'<pre><code>'+esc(group.join('\n'))+'</code></pre>':'<div class="formula">'+emph(group.join('\n'))+'</div>'
  }else html+='<p>'+emph(s)+'</p>'
 }
 return html
}
const outline=l=>l.body.split('\n').filter(s=>s.startsWith('#')).map((s,i)=>btn(s.slice(1).trim(),'jump/topic'+(i+1),'','jump')).join('')
function lesson(n){
 const l=lessons[n];db.last=n;save()
 const done=has(db.done,n)
 const id=past.length+(n-1)*3
 return `<div class="crumb">${link('課程總覽','home','back','inline')}<span>/</span> 第 ${n<7?5:6} 章　${chapters[+(n>6)]}</div>
 <div class="study"><article class="lesson"><div class="row apart"><div class="eyebrow">UNIT ${pad(n)}　·　講義 ${l.ref}</div>${markBtn(n)}</div>
 <h1>${l.title}${english(l.en.title,"unitEn")}</h1><p class="lead">${l.desc}${english(l.en.idea)}</p>${lessonFigure(n)}<div class="prose">${rich(l.body)}</div>
 <section class="panel soft" id="test"><h2>先自己想一遍</h2><p>${english(l.en.question,"enPrompt")}${l.check[0]}</p>
 <details><summary>查看推理</summary><p>${l.check[1]}${english(l.en.reason)}</p></details></section>
 <div id="quick"><h2>隨堂練習</h2>${practice(id)}</div>
 <div class="panel summary" id="key"><h2>帶走這三個重點</h2>${points(l.recap)}${vocabulary(l)}
 <div class="actions">${link('動手模擬','lab/'+l.lab,'flask','btn primary')}${lessonIDs(n).length?btn('練習相關考古題','practice/'+n,'exam'):''}</div></div>
 <section id="watch"><h2>搭配影片</h2><div class="videolist">${l.vid.map(videoLink).join('')}</div></section>
 <section class="notes" id="notes"><h2>我的筆記</h2><textarea aria-label="單元筆記" data-note="${n}" placeholder="記下還不熟的觀念或自己的解法，內容會自動儲存在此瀏覽器。">${esc(db.notes[n])}</textarea></section>
 <div class="row apart finish">${btn(done?'已完成・取消標記':'標記為完成','done/'+n,'check',done?'btn marked':'btn')}${link((n<10?'下一單元':'考前複習')+ic('arrow',18),n<10?'lesson/'+(n+1):'review','','btn primary')}</div>
 </article><aside class="sidebar"><div class="panel"><strong>本單元導覽</strong>${outline(l)}${btn('隨堂練習','jump/quick','','jump')}${btn('複習重點','jump/key','','jump')}${btn('搭配影片','jump/watch','','jump')}${btn('我的筆記','jump/notes','','jump')}<hr>${link('到互動實驗室','lab/'+l.lab,'flask','inline')}</div>
 <label>切換單元<select id="selectLesson">${allIDs.map(i=>`<option value="${i}" ${i===n?'selected':''}>${pad(i)}　${lessons[i].title}</option>`).join('')}</select></label></aside></div>`
}
function points(items){return '<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'}
function sources(){
 return section('RESOURCES','課程影片與教材','依講義章節整理 '+entireList+' 的 30 部對應影片，點選後在 YouTube 開啟。')+
 `<div class="vgrid">${[0,1].map(i=>`<section class="panel"><h2>第 ${i+5} 章　${chapters[i]}</h2><p class="muted">chapter_${i+5}_2012.ppt</p>${videos.map((_,j)=>i===+(j>=15)?videoLink(j+1):'').join('')}</section>`).join('')}</div>
 <section class="panel topGap"><h2>歷屆試卷與考點</h2><p>依 13 份檔案逐卷整理，共 249 題，子題合列，跨年重複題保留。113 期末原檔缺 Part 2，收錄可見的 85 分。部分題幹翻譯或精簡，圖表重繪或以等價接線、波形序列表示。解答依題意推導，設計題可有其他等價解，非教師官方解答。</p>
 ${table([['原卷','涵蓋主題'],...q3Coverage,...q4Coverage,...finalCoverage])}${link('前往模擬考','exam','exam','btn primary')}</section>`
}
let flash=0
function flashBody(){
 const l=lessons[flash+1]
 return `<div class="row apart"><b class="accent">快速自測　${pad(flash+1)} / 10</b><div class="row">${iconBtn('back','flash/-1','上一張')}${iconBtn('arrow','flash/1','下一張')}</div></div><h2>${english(l.en.question,"enPrompt")}${l.check[0]}</h2><details><summary>揭曉答案</summary><p>${l.check[1]}${english(l.en.reason)}</p>${link('回到單元','lesson/'+(flash+1),'book','inline')}</details>`
}
function review(){
 return section('EXAM REVIEW','考前複習','先遮住答案試著回想，再用下方速查表檢查。')+`
 <div id="flash" class="summary panel">${flashBody()}</div>
 <div class="row apart topGap"><h2>核心公式速查</h2>${btn('列印重點','print','print')}</div>
 <div class="vgrid"><div class="panel"><h3>激發表 <span lang="en">Excitation table</span></h3>${table([['Q → Q⁺','D','T','JK','SR'],['0 → 0','0','0','0X','0X'],['0 → 1','1','1','1X','10'],['1 → 0','0','1','X1','01'],['1 → 1','1','0','X0','X0']])}<p class="muted">X 可任選 0 或 1。此處 SR 為高有效。</p></div>
 <div class="panel"><h3>分析與設計的順序</h3>${points(['看電路求輸出時，先寫正反器輸入，再代入特性式求次態。','由規格設計電路時，畫狀態圖、化簡、編碼，再依激發表求輸入並化簡。','畫波形先找初值與有效緣，分清楚非同步控制的有效電位。','計數器要逐一檢查所有未用狀態，看能否回到正常循環。'])}</div></div>
 <div class="row apart topGap"><h2>逐單元複習</h2>${link('錯題本（'+db.wrong.length+'）','mistakes','exam','inline')}</div><div class="vgrid review">${allIDs.map(i=>`<section class="panel"><h3>${link(pad(i)+'　'+lessons[i].title+ic('next',18),'lesson/'+i,'','inline')}${english(lessons[i].en.title,'unitEn')}</h3>${points(lessons[i].recap)}${vocabulary(lessons[i])}${lessonIDs(i).length?btn('考古練習・'+lessonIDs(i).length+' 題','practice/'+i,'exam','inline'):''}</section>`).join('')}</div>`
}
function searchResults(s){
 const normalize=x=>x.toLowerCase().replace(/[\s’'‐‑-]/g,'')
 const k=normalize(s)
 const match=x=>normalize(x).includes(k)
 return allIDs.filter(i=>match(JSON.stringify(lessons[i]))).map(i=>link('<span>'+pad(i)+'　'+lessons[i].title+english(lessons[i].en.title,'unitEn')+'</span>','lesson/'+i,'book','video')).join('')+(k?completeIDs.filter(i=>match(bank[i].q+bank[i].topic+bank[i].src)).map(i=>btn(esc(bank[i].src)+' · '+esc(bank[i].topic),'openq/'+i,'exam','video')).join(''):'')||'<p>沒有符合的項目。可以試試「激發表」或「計數器」。</p>'
}
function render(reset=true){
 if(modal.open)modal.close()
 stopLab()
 ;[route,param]=location.hash.slice(1).split('/')
 if(!route)route='home'
 if(route==='lesson'&&!allIDs.includes(+param))route='home'
 const pages={home:overview,lesson:()=>lesson(+param),review,exam:examPage,run:running,result:results,lab:()=>labPage(+param||1),saved,sources,mistakes}
 nav()
 main.innerHTML=(Object.hasOwn(pages,route)?pages[route]:overview)()
 document.title=(main.querySelector('h1')?.textContent||'數位邏輯設計')+'｜LogicLab'
 if(reset){window.scrollTo(0,0);main.focus({preventScroll:true})}
 if(route==='run')updateClock()
}
function doAction(action,el){
 const [a,b,c]=action.split('/'),n=+b
 switch(a){
 case 'close':modal.close();break
 case 'search':showModal('搜尋教材與考古題','<input type="search" aria-label="搜尋" id="query" placeholder="輸入中英文術語或試卷年份"><div id="hits">'+searchResults('')+'</div>');$('#query').focus();break
 case 'filter':filter=n;document.querySelectorAll('.filters button').forEach((e,i)=>e.setAttribute('aria-pressed',i===filter));$('#cards').innerHTML=cards(allIDs.filter(i=>!n||(n===1?i<7:i>6)));break
 case 'mark':db.marks=toggle(db.marks,n);save();if(route==='saved')render(false);else el.outerHTML=markBtn(n);toast(has(db.marks,n)?'已加入我的收藏':'已移除收藏');break
 case 'done':db.done=toggle(db.done,n);save();el.outerHTML=btn(has(db.done,n)?'已完成・取消標記':'標記為完成','done/'+n,'check',has(db.done,n)?'btn marked':'btn');toast('已完成 '+db.done.length+' / 10 個單元');break
 case 'jump':$('#'+b)?.scrollIntoView({behavior:'smooth'});break
 case 'edge':changeEdge(b,el);break
 case 'wireZoom':{
  const box=el.closest('.wireFigure,.edgeDemo')
  const large=box.classList.toggle('magnified')
  el.setAttribute('aria-pressed',large)
  el.textContent=large?'縮回原圖':'放大電路圖'
  box.querySelector('.wireView').scrollLeft=0
  break
 }
 case 'print':window.print();break
 case 'flash':flash=(flash+n+10)%10;$('#flash').innerHTML=flashBody();break
 case 'lab':labAct(b,c);break
 default:examAct(a,b,c,el)
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]')
 if(el&&!el.disabled)doAction(el.dataset.action,el)
 const a=e.target.closest('a[href^="#"]')
 if(a){modal.close();if(a.hash===location.hash){e.preventDefault();window.scrollTo(0,0)}}
})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='query')$('#hits').innerHTML=searchResults(t.value)
 if(t.dataset.note){db.notes[t.dataset.note]=t.value;save()}
 if(t.id==='response'&&db.draft){db.draft.answers[db.draft.at]=t.value;save();showCount()}
})
document.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='selectLesson')location.hash='lesson/'+t.value
 if(t.dataset.lab)labAct(t.dataset.lab,t.value)
 if(t.id==='examSource')setArchiveFilter(t.value)
 if(t.id==='paperYear')chooseYear(+t.value)
})
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();doAction('search')}})
window.addEventListener('hashchange',()=>render())
render()
if(error)toast('瀏覽器未開放儲存功能，學習紀錄只在此分頁內保留。')
