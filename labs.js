(() => {
  'use strict'
  const labs = [null,
    ['正反器', '閂鎖器與正反器', '切換輸入與時脈，觀察 Q 在什麼時候更新。', 2, ['事件','操作','輸入','CLK / E','Q']],
    ['序列偵測', '重疊 101 偵測器', '每按一個位元就前進一拍。觀察同一個 1 如何參與兩次命中。', 6, ['拍次','現態','輸入 x','輸出 y','次態']],
    ['移位暫存器', '萬用移位暫存器', '設定 S₁S₀ 與資料端，送入時脈後追蹤四個位元。', 7, ['拍次','操作','原值','移入／載入','新值']],
    ['漣波計數', '漣波計數器', '每次推進一級傳播延遲，找出計數尚未穩定時的讀值。', 8, ['拍次','經過時間','翻轉','讀值','狀態']],
    ['同步計數', '同步上下數計數器', '選擇方向和模數，觀察所有正反器在同一個時脈緣更新。', 9, ['拍次','方向','原值','新值','十進位']],
    ['環形與強生', '環形與強生計數器', '比較直接回授和反相回授，改變初值再找出每種循環的長度。', 10, ['拍次','原值','移出 Q₀','回授','新值']]
  ]
  const kinds = {D:'D 正反器', latch:'D 閂鎖器', JK:'JK 正反器', T:'T 正反器'}
  const modes = ['保持','右移','左移','平行載入']
  const make = (length, fn) => Array.from({length}, (_, i) => fn(i))
  const range = make(16, i=>i)
  const word = (n, len=4) => n.toString(2).padStart(len,'0')
  const bit = (q,i) => q>>i & 1
  const right = (q,head) => q>>1 | head<<3
  const serial = (s) => (s.q&1) ^ +(s.kind==='johnson')
  const syncNext = (s) => (s.q+s.mod+s.dir)%s.mod
  const snapshots = {}
  let n, s, timer
  const stop = () => {clearInterval(timer); timer=null}
  const initial = (before={}) => {
    let a={tick:0,q:0,log:[],note:''}
    if(n===1) {
      Object.assign(a,{ff:before.ff||'D',edge:before.edge??1,clk:0,D:1,J:1,K:0,T:1,waves:[]})
      if(a.ff==='latch'&&!a.edge) a.q=a.D
      a.waves.push({...sample(a),active:a.ff==='latch'&&!a.edge})
    }
    if(n===2) Object.assign(a,{y:null,hits:0,trace:[]})
    if(n===3) Object.assign(a,{q:11,mode:before.mode??1,SR:1,SL:0,load:6})
    if(n===4) {
      const seed=before.seed??7
      Object.assign(a,{seed,q:seed,stage:0,path:[seed]})
    }
    if(n===5) Object.assign(a,{mod:before.mod||10,dir:before.dir||1})
    if(n===6) {
      const kind=before.kind||'ring', seed=before.seed??(kind==='ring'?8:0)
      const cycle=[seed]
      for(let i=seed;;){
        i=right(i,serial({kind,q:i}))
        if(i===seed) break
        cycle.push(i)
      }
      Object.assign(a,{q:seed,seed,kind,cycle})
    }
    return a
  }
  const names=a=>a.ff==='latch'?['D']:a.ff.split('')
  const sample=a=>({clk:a.clk,D:a.D,J:a.J,K:a.K,T:a.T,Q:a.q,time:a.tick})
  const add=(...row)=>{s.log.unshift([s.tick,...row]);s.log.length=Math.min(10,s.log.length)}
  function operateFF(key) {
    const latch=s.ff==='latch', type=latch?'E':'CLK', old=s.q
    const label=key==='clk'?type+(s.clk?' ↓':' ↑'):'切換 '+key
    s[key]^=1
    s.tick++
    const active=(latch||key==='clk') && s.clk===s.edge
    if(active) {
      s.q=s.ff==='JK'?(old?1-s.K:s.J):s.ff==='T'?old^s.T:s.D
    }
    const action=s.ff==='JK'?['保持','清零','置一','翻轉'][s.J*2+s.K]:
      s.ff==='T'?(s.T?'翻轉':'保持'):'讀入 D'
    s.note=active?(latch?'閂鎖器透明，':'到達有效緣，')+action+'。Q 由 '+old+' → '+s.q+'。':
      (latch?'閂鎖器關閉':'尚未到有效緣')+'，Q 保持 '+s.q+'。'
    s.waves.push({...sample(s),active})
    if(s.waves.length>10)s.waves.shift()
    add(label,names(s).map(k=>k+'='+s[k]).join(' '),s.clk,s.q)
  }
  const hops = [[0,1],[2,1],[0,1]]
  function input(x) {
    const old=s.q
    s.q=hops[old][x]
    s.y=+(old===2&&x===1)
    s.hits+=s.y
    s.trace.push({old,x,y:s.y})
    if(s.trace.length>10)s.trace.shift()
    s.tick++
    s.note=s.y?'命中 101！最後一個 1 也是下一次的開頭，回到 S1。':
      ['結尾沒有對上，回到 S0 等待。','保留最後一個 1，現在對上了開頭。','結尾已是 10，再收到 1 就命中。'][s.q]
    add('S'+old,x,s.y,'S'+s.q)
  }
  function ripple(){
    const i=s.stage
    if(!i){s.tick++;s.path=[s.q]}
    const fall=bit(s.q,i)
    s.q^=1<<i
    s.path.push(s.q)
    s.stage=fall&&i<3?i+1:0
    s.note='Q'+i+(fall?' 下降':' 上升')+(s.stage?'，會觸發 Q'+s.stage+'。此刻讀到 '+s.q+' 只是暫態。':
      (fall?'，已到最高位。':'，沒有下一個下降緣。')+'計數穩定在 '+s.q+'。')
    add((i+1)+'τ','Q'+i+(fall?' ↓':' ↑'),word(s.q),s.stage?'暫態':'穩定')
  }
  function advance(){
    const old=s.q
    if(n===1) return operateFF('clk')
    if(n===4) return ripple()
    s.tick++
    if(n===3){
      const {mode,SR,SL,load}=s
      s.q=[old,right(old,SR),(old<<1&15)|SL,load][mode]
      const incoming=['—',SR,SL,word(load)][mode]
      s.note=[ '保持模式，輸出不變。', '由左側補入 '+SR+'，右側移出 '+(old&1)+'。','由右側補入 '+SL+'，左側移出 '+(old>>3)+'。','四個位元同時載入 '+word(load)+'。'][mode]
      add(modes[mode],word(old),incoming,word(s.q))
    }
    if(n===5){
      s.q=syncNext(s)
      const wrap=s.dir===1?s.q===0:old===0
      const changed=make(4,i=>i).filter(i=>bit(s.q^old,i)).map(i=>'Q'+i)
      s.note=(wrap?'到達循環邊界。':'')+changed.join('、')+' 在同一個有效緣翻轉，'+old+' → '+s.q+'。'
      add(s.dir===1?'上數':'下數',word(old),word(s.q),s.q)
    }
    if(n===6){
      const fb=serial(s)
      s.q=right(old,fb)
      s.note='移出 '+(old&1)+(s.kind==='ring'?'，直接送回':'，反相後送回')+'左端 '+fb+'。'+(s.q===s.seed?'回到初值，完成一個循環。':'')
      add(word(old),old&1,fb,word(s.q))
    }
  }
  const svg=(w,h,body,label)=>`<svg class="labGraph" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
  const txt=(x,y,v,c='',size=15)=>`<text x="${x}" y="${y}" class="${c}" font-size="${size}" text-anchor="middle" dy=".35em">${v}</text>`
  const path=(d,c='')=>`<path d="${d}" class="${c}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
  const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`
  const tip=(x,y,angle,c='')=>`<g transform="translate(${x} ${y}) rotate(${angle})">${path('M-6 -4L0 0L-6 4',c)}</g>`
  function wave(){
    const lanes=['clk',...names(s),'Q'], data=s.waves, h=lanes.length*48+41
    let body=''
    for(let i=0;i<10;i++){
      const x=55+i*38, rec=data[i]
      if(rec?.active)body+=box(x,10,38,h-20,4,'sample')
      if(i===data.length-1)body+=box(x+1,10,36,h-20,4,'now')
      body+=path('M'+x+' 36V'+(h-12),'grid')
      body+=txt(x+19,22,rec?.time??'·',rec?'axis':'light',13)
    }
    lanes.forEach((key,i)=>{
      const y=68+i*48
      const title=i===0?(s.ff==='latch'?'E':'CLK'):key
      body+=txt(24,y-11,title,i===lanes.length-1?'green':'',16)+path(`M55 ${y}H435M55 ${y-23}H435`,'grid')
      let d=''
      data.forEach((rec,j)=>{d+=(j?'V':'M55 ')+(y-rec[key]*23)+'h38'})
      body+=path(d,i===0?'wire':key==='Q'?'out':'on')
      const end=data.at(-1)[key]
      body+=txt(451,y-11,end,key==='Q'?'green':'blue',18)
    })
    return svg(466,h,body,'輸入、時脈與輸出波形。最近一筆為 '+names(s).map(k=>k+' '+s[k]).join('、')+'，Q '+s.q)
  }
  function machine(){
    const last=s.trace.at(-1)
    let body=''
    function edge(from,x,d,ex,ey,angle,lx,ly){
      const hit=from===2&&x===1, recent=last?.old===from&&last.x===x
      const c=recent?(hit?'out':'on'):'wire'
      body+=path(d,c)+tip(ex,ey,angle,c)+txt(lx,ly,x+'/'+(hit?1:0),recent?(hit?'green':'blue'):'axis',16)
    }
    edge(0,0,'M41 76C-15 -4 123 -4 77 76',77,76,121,58,10)
    edge(0,1,'M96 105H196',196,105,0,146,89)
    edge(1,0,'M270 105H370',370,105,0,320,89)
    edge(1,1,'M215 76C159 -4 297 -4 251 76',251,76,121,232,10)
    edge(2,1,'M378 83Q320 3 262 83',262,83,126,320,27)
    edge(2,0,'M407 141C380 211 86 211 59 141',59,141,-111,233,179)
    ;['等待','已有 1','已有 10'].forEach((v,i)=>{
      const x=59+i*174
      body+=`<circle cx="${x}" cy="105" r="36" class="${s.q===i?'active':'idle'}"/>`+
        txt(x,97,'S'+i,s.q===i?'white':'',20)+txt(x,118,v,s.q===i?'white':'axis',13)
    })
    return svg(466,204,body,'101 偵測狀態圖。現態 S'+s.q+'，最後一次輸出 '+(s.y??'尚未輸入'))
  }
  function bits(){
    let body='',direction=0
    const xs=[77,181,285,389]
    if(n===3)direction=s.mode===1?1:s.mode===2?-1:0
    if(n===4)direction=-1
    if(n===6)direction=1
    xs.forEach((x,i)=>{
      const j=3-i,v=bit(s.q,j)
      const changed=n===4&&s.path.length>1&&s.path.length-2===j
      if(n===3&&s.mode===3||n===5){
        body+=txt(x,17,'D'+j+' = '+bit(n===5?syncNext(s):s.load,j),'blue',15)+
          path(`M${x} 32V68`,'on')+tip(x,68,90,'on')
      }else if(n!==6)body+=txt(x,45,n===4?(i===3?'CLK ↓':'Q'+(j-1)+' ↓'):'Q'+j,'axis',16)
      body+=box(x-33,70,66,74,11,v?'active':'idle')+txt(x,108,v,v?'white':'',33)
      if(changed)body+=box(x-38,65,76,84,14,'flash')
      if(direction&&i<3){
        const c=n===4?(s.stage===j?'out':'wire'):'on'
        body+=path(`M${x+34} 107h36`,c)+tip(x+(direction===1?69:35),107,direction===1?0:180,c)
      }
      if(n!==4)body+=txt(x,165,'Q'+j,'axis',15)
      else body+=txt(x,171,'Q'+j,changed?'green':'',16)
    })
    if(n===3&&direction){
      body+=path('M5 107H42M424 107H461','on')+tip(direction===1?42:5,107,direction===1?0:180,'on')+tip(direction===1?461:424,107,direction===1?0:180,'on')
      body+=txt(direction===1?20:446,85,direction===1?s.SR:s.SL,'blue',18)
    }
    if(n===4)body+=path('M459 107H424',!s.stage?'out':'wire')+tip(424,107,180,!s.stage?'out':'wire')
    if(n===5) body+=path('M34 203H389V179 M77 203V179 M181 203V179 M285 203V179','wire')+txt(20,203,'CLK','axis',13)+xs.map(x=>tip(x,179,-90,'wire')).join('')
    if(n===6) {
      const invert=s.kind==='johnson'
      body+=path('M422 107H448V27H'+(invert?251:19)+(invert?' M215 27H19':'')+'V107H44','on')+tip(44,107,0,'on')
      if(invert)body+=path('M251 13V41L226 27Z','on')+'<circle cx="221" cy="27" r="5" class="idle"/>'
      body+=txt(77,48,'回授 '+serial(s),'blue',16)+txt(389,48,'移出 '+(s.q&1),'axis',16)
    }
    return svg(466,n===5?221:191,body,'由最高到最低位 '+word(s.q).split('').join('、'))
  }
  const choose=(label,id,current,values)=>`<label class="labSelect">${label}<select data-lab="${id}">${values.map(([key,v])=>`<option value="${key}" ${key==current?'selected':''}>${v}</option>`).join('')}</select></label>`
  const flip=(key,v,label=key)=>`<button class="labBit" aria-label="切換 ${label}，目前為 ${v}" aria-pressed="${!!v}" data-action="lab/flip/${key}">${label}<b>${v}</b></button>`
  const seedSelect=()=>choose('起始狀態','seed',s.seed,range.map(i=>[i,word(i)+'　('+i+')']))
  const play=()=>btn(timer?'暫停':'播放','lab/play',timer?'pause':'play')
  const primary=(label,op='step')=>btn(label,'lab/'+op,'pulse','btn primary')
  const modesView=()=>`<div class="labLoop">${(n===5?range.slice(0,s.mod):s.cycle).map((v,i)=>`<span class="${s.q===v?'selected':''}">${n===5?v:word(v)}</span>`).join('')}</div>`
  function controls(){
    let form='', actions=primary(n===4?'推進 1τ':'前進一拍')+play(), note=''
    if(n===1){
      const latch=s.ff==='latch'
      form=choose('記憶元件','ff',s.ff,Object.entries(kinds))+
        choose(latch?'透明條件':'觸發條件','edge',s.edge,[[1,latch?'高電位 E = 1':'上升緣 ↑'],[0,latch?'低電位 E = 0':'下降緣 ↓']])+
        '<div class="labInputs">'+names(s).map(k=>flip(k,s[k])).join('')+'</div>'
      actions=primary((latch?'E':'CLK')+(s.clk?' ↓':' ↑'))+play()
      note=latch?'切換 E，在透明時按 D，觀察 Q 立刻改變。':
        '一次推進半個週期。試著在兩次有效緣之間切換 '+names(s)[0]+'，檢查 Q 是否改變。'
    }
    if(n===2){
      form='<div class="labPair">'+btn('輸入 0','lab/input/0')+btn('輸入 1','lab/input/1','','btn primary')+'</div>'
      actions=btn(timer?'停止示範':'示範 10101','lab/play',timer?'pause':'play')
      note='箭頭標示「輸入／輸出」，藍色節點是更新後的狀態。按示範會從 S0 重新開始。'
    }
    if(n===3){
      form=choose('控制端 S₁S₀','mode',s.mode,modes.map((m,i)=>[i,word(i,2)+'　'+m]))
      if(s.mode===1||s.mode===2) {
        const pin=s.mode===1?'SR':'SL'
        form+='<div class="labInputs">'+flip(pin,s[pin],pin+(s.mode===1?' 左端輸入':' 右端輸入'))+'</div>'
      }else if(s.mode===3) {
        form+='<div class="labInputs load">'+make(4,i=>flip(3-i,bit(s.load,3-i),'D'+(3-i))).join('')+'</div>'
      }
      note=['保持模式，任意時脈都會保留原值。','右移時，最左端收到 SR，原本的 Q₀ 被移出。','左移時，最右端收到 SL，原本的 Q₃ 被移出。','點選四個輸入位元，下一個時脈緣一起載入。'][s.mode]
    }
    if(n===4){
      form=seedSelect()+btn('直接走到穩定值','lab/settle')
      note='外部下降緣先觸發 Q₀。假設每級延遲都是 τ，上級的下降緣會觸發下一級。播放時每步為 1τ，穩定後才送下一拍。'
    }
    if(n===5){
      form=choose('模數 M','mod',s.mod,range.slice(1).map(i=>[i+1,'MOD '+(i+1)+'　（0 ~ '+i+'）']))+
        choose('計數方向','dir',s.dir,[[1,'上數 +1'],[-1,'下數 −1']])
      note='上方 D 是即將寫入的值，下方 CLK 由四級共用。試著在 0 切到下數。改模數時會歸零。'
    }
    if(n===6){
      form=choose('回授方式','kind',s.kind,[['ring','環形 Ring'],['johnson','強生 Johnson']])+seedSelect()
      note=s.kind==='ring'?'標準環形初值恰有一個 1。試把初值設成 0000，觀察會發生什麼。':'末位先反相再回送。試把初值從 0000 改成 0101，對照兩組循環。'
    }
    return `<div class="labControls"><div class="row apart"><h3>控制面板</h3>${btn('重設','lab/reset','reset','inline')}</div>${form}<div class="labPair">${actions}</div><p class="labHelp">${note}</p></div>`
  }
  function display(){
    let stats,extra='',text=''
    if(n===1){
      const latch=s.ff==='latch'
      stats=[[latch?'致能 E':'時脈 CLK',s.clk],['輸出 Q',s.q],['事件',s.tick]]
      extra='<div class="labKey"><span>輸入</span><span>輸出</span><span>'+(latch?'透明期間':'有效緣')+'</span></div>'
      text=latch?'E 與設定的透明電位相同時，Q 跟隨 D。':'先設定輸入，再切換時脈。波形保留最近 10 個事件。'
    }
    if(n===2) {
      stats=[['現態','S'+s.q],['本拍 y',s.y??'—'],['命中',s.hits+' 次']]
      extra=`<div class="labTrace">${['x','y'].map(k=>'<div><strong>'+k+'</strong>'+make(10,i=>`<span class="${k==='y'&&s.trace[i]?.y?'hit':''}">${s.trace[i]?.[k]??'·'}</span>`).join('')+'</div>').join('')}</div>`
      text='從 S0 開始，逐拍送入位元。下方顯示最近 10 拍的輸入和輸出。'
    }
    if(n===3){
      stats=[['狀態 Q',word(s.q)],['十進位',s.q],['拍次',s.tick]]
      const next=[s.q,right(s.q,s.SR),(s.q<<1&15)|s.SL,s.load][s.mode]
      extra=`<div class="labPreview">${word(s.q)} ${ic('arrow',17)} <b>${word(next)}</b> <small>下一拍</small></div>`
      text='先預測下一拍的值，再按「前進一拍」驗證。'
    }
    if(n===4){
      stats=[['讀值',word(s.q)],[s.stage?'暫態':'穩定',s.q],['經過時間',s.path.length-1+'τ']]
      extra='<div class="labPath">'+s.path.map(q=>'<b>'+word(q)+'</b>').join(ic('next',14))+'</div>'
      text='按「推進 1τ」啟動第 1 拍，依次觀察哪些位元翻轉。'
    }
    if(n===5){
      stats=[['目前值',s.q],['下一拍',syncNext(s)],['拍次',s.tick]]
      extra=modesView()
      text='採用四個 D 正反器。模 '+s.mod+' 在 0 與 '+(s.mod-1)+' 之間循環。'
    }
    if(n===6){
      stats=[['狀態 Q',word(s.q)],['週期',s.cycle.length+' 拍'],['拍次',s.tick]]
      extra=modesView()
      const unusual=s.kind==='ring'?word(s.seed).split('1').length!==2:!s.cycle.includes(0)
      if(unusual)extra+='<div class="labWarn">'+(s.kind==='ring'?'此初值沒有恰好一個 1，未進入單一亮燈的標準循環。':'這是另一組八態循環，無法自行進入含 0000 的標準循環。')+'</div>'
      text='由右端移出，再沿著上面的線回到左端。下方列出一個週期。'
    }
    return `<div class="labDisplay"><div class="labStats">${stats.map(([k,v])=>`<span>${k}<strong>${v}</strong></span>`).join('')}</div>
      <div class="labPlot">${n===1?wave():n===2?machine():bits()}${extra}</div>
      <div class="labLive" role="status">${ic('pulse',20)}<span>${s.note||text}</span></div></div>`
  }
  function workspace(){
    return `<div class="labWorkspace panel">${controls()}${display()}</div>
      <div class="labLog panel"><div class="row apart"><h3>操作紀錄</h3><small>最新在上，保留最近 10 筆</small></div>
      ${s.log.length?table([labs[n][4],...s.log]):'<p class="muted">開始操作後，這裡會列出每一步的結果。</p>'}</div>`
  }
  function draw(){
    const el=document.getElementById('labSim')
    if(!el) return stop()
    const active=document.activeElement, action=active?.dataset.action, select=active?.dataset.lab
    el.innerHTML=workspace()
    if(action||select) Array.from(el.querySelectorAll('button,select')).find(b=>action?b.dataset.action===action:b.dataset.lab===select)?.focus({preventScroll:true})
  }
  window.stopLab=stop
  window.labPage=num=>{
    stop()
    n=Number.isInteger(num)&&num>=1&&num<=6?num:1
    s=snapshots[n]??=initial()
    const [,title,info,unit]=labs[n]
    return `<div class="labZone">${section('INTERACTIVE LABS','互動實驗室')}
      <div class="labTabs">${labs.slice(1).map(([label],i)=>`<a href="#lab/${i+1}" ${i+1===n?'aria-current="page"':''}><b>${pad(i+1)}</b>${label}</a>`).join('')}</div>
      <div class="labTitle"><div><h2>${title}</h2><p class="muted">${info}</p></div>${link('回到單元 '+pad(unit),'lesson/'+unit,'book','inline')}</div>
      <div id="labSim">${workspace()}</div></div>`
  }
  window.labAct=(op,value)=>{
    if(!s) return
    const playing=!!timer
    stop()
    if(op==='reset')s=initial(s)
    if(op==='play'&&!playing){
      if(n===2){
        s=initial()
        input(1)
        timer=setInterval(()=>{
          input(+'10101'[s.tick])
          if(s.tick>=5)stop()
          draw()
        },950)
      }else timer=setInterval(()=>{advance();draw()},900)
    }
    if(op==='step'&&n!==2) advance()
    if(op==='input'&&n===2&&['0','1'].includes(value)) input(+value)
    if(op==='settle'&&n===4){do ripple();while(s.stage)}
    if(op==='flip'){
      if(n===1&&names(s).includes(value))operateFF(value)
      if(n===3){
        if(value==='SL'||value==='SR')s[value]^=1
        else if(/^[0-3]$/.test(value))s.load^=1<<(+value)
        s.note='輸入已設定。下一個時脈緣才會寫入 Q。'
      }
    }
    if(op==='ff'&&n===1&&Object.hasOwn(kinds,value))s=initial({...s,ff:value})
    if(op==='edge'&&n===1&&[0,1].includes(+value))s=initial({...s,edge:+value})
    if(op==='mode'&&n===3&&modes[+value]){s.mode=+value;s.note='已選擇'+modes[s.mode]+'，目前 Q 不變。'}
    if(op==='seed'&&(n===4||n===6)&&range.includes(+value))s=initial({...s,seed:+value})
    if(op==='mod'&&n===5&&range.includes(+value-1)&&+value>=2)s=initial({...s,mod:+value})
    if(op==='dir'&&n===5&&[1,-1].includes(+value)){s.dir=+value;s.note='方向已切換，下一拍會到 '+syncNext(s)+'。'}
    if(op==='kind'&&n===6&&['ring','johnson'].includes(value))s=initial({kind:value})
    snapshots[n]=s
    draw()
  }
})()
