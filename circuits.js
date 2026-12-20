'use strict'
// Inline vector schematics. Blue carries data, orange carries control, green is feedback.
const circuits=(()=>{
 const ink='#193553',blue='#215acb',amber='#aa5009',green='#08765e',white='#fff'
 const path=(d,color=ink,fill='none',sw=2.5)=>`<path d="${d}" stroke="${color}" fill="${fill}" stroke-width="${sw}"/>`
 const text=(x,y,s,color=ink,size=18,anchor='middle')=>`<text x="${x}" y="${y+size*.34}" text-anchor="${anchor}" font-size="${size}" font-weight="600" fill="${color}">${s}</text>`
 const dot=(x,y,c=ink,r=4,f=c)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="2" fill="${f}"/>`
 const rect=(x,y,w,h,c=ink,bg=white)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" stroke-width="2.5" fill="${bg}" rx="3"/>`
 const inv=(x,y,c)=>path(`M${x} ${y-15}l30 15-30 15Z`,c,white)+dot(x+35,y,c,5,white)
 const clock=(x,y,neg=false)=>path(`M${x} ${y-9}l14 9-14 9`,amber)+(neg?dot(x-6,y,amber,6,white):'')
 const svg=(name,w,h,content)=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}" stroke-linecap="round" stroke-linejoin="round" font-family="Segoe UI, Microsoft JhengHei, sans-serif"><title>${name}</title>${content}</svg>`
 const ff=(x,y,w=82,pin='D',neg=false)=>rect(x,y,w,84)+text(x+17,y+20,pin,blue)+text(x+w-17,y+20,'Q',blue)+clock(x,y+64,neg)
 const zoom='<button type="button" class="wireZoom" data-action="wireZoom" aria-pressed="false">放大電路圖</button>'
 function frame(name,english,caption,w,h,content){
  return `<figure class="wireFigure"><div class="wireHead"><b>${name}<span lang="en">${english}</span></b>${zoom}</div><div class="wireView" tabindex="0">${svg(name,w,h,content)}</div><figcaption>${caption}</figcaption></figure>`
 }
 function latch(){
  return frame('先認識 D 閂鎖器','D latch','藍線傳資料，橘線控制開關。E＝1 時，Q 跟著 D 變。E＝0 時，Q 保留原值。右下角的 Q̅ 是反相輸出，簡圖常省略這一腳。',520,190,
   rect(186,23,148,144)+text(260,95,'D latch',ink,20)+
   path('M36 58H186M334 58H484M334 132H484',blue)+path('M36 132H186',amber)+
   text(207,58,'D',blue,21)+text(207,132,'E',amber,21)+text(312,58,'Q',blue,21)+text(312,132,'Q̅',blue,21)+
   text(96,38,'資料輸入',blue)+text(96,112,'致能 Enable',amber)+text(410,38,'輸出',blue)+text(410,112,'反相輸出',blue))
 }
 function gates(){
  const and=y=>path(`M197 ${y-26}h32a26 26 0 0 1 0 52h-32Z`,ink,white)+text(223,y,'AND',ink,14)
  const nor=y=>path(`M342 ${y-29}q53 0 76 29q-23 29-76 29q21-29 0-58Z`,ink,white)+dot(424,y,ink,6,white)+text(379,y,'OR',ink,15)
  return frame('把 D latch 拆開看','Gated D latch · AND + NOR','上路用 D′ 和 E 得到 R，下路用 D 和 E 得到 S。右邊兩個 OR 閘的輸出各加一個小圓圈，就成了前面學過的 NOR 型 SR 閂鎖器。實心圓點表示分接，跨過去的線沒有接在一起。',560,279,
   text(24,203,'D',blue,21)+path('M42 203H197M70 203V43H95M135 43H197',blue)+dot(70,203,blue)+inv(95,43,blue)+text(115,17,'NOT',blue,14)+text(160,24,'D′',blue)+
   text(24,250,'E',amber,21)+path('M42 250H166V212a9 9 0 0 1 0-18V71H197M166 175H197',amber)+dot(166,175,amber)+
   and(57)+and(189)+path('M255 57H302V43H352M255 189H302V203H352',blue)+
   text(282,21,'R = ED′',blue,17)+text(284,227,'S = ED',blue,17)+
   path('M430 57H509M430 189H509',green)+path('M471 57V85L322 155V175H352',green)+
   path('M471 189V161L322 91V71H352',white,'none',8)+path('M471 189V161L322 91V71H352',green)+
   dot(471,57,green)+dot(471,189,green)+nor(57)+nor(189)+text(531,57,'Q',green,21)+text(531,189,'Q̅',green,21)+text(395,21,'NOR',ink,15)+text(395,225,'NOR',ink,15))
 }
 function symbols(){
  return frame('看控制腳辨認元件','Latch vs. flip-flop','左圖的 E 沒有三角形，整段高電位都能傳資料。中圖的三角形表示在上升緣取樣。右圖在三角形前多一個小圓圈，改在下降緣取樣。',570,171,
   [0,1,2].map(i=>{
    const x=48+190*i
    return text(x+48,21,['D latch','正緣 D FF','負緣 D FF'][i])+path(`M${x-28} 63h28M${x+96} 63h25`,blue)+path(`M${x-28} 107h28`,amber)+
     (i?ff(x,43,96,'D',i===2):rect(x,43,96,84)+text(x+17,63,'D',blue)+text(x+79,63,'Q',blue)+text(x+17,107,'E',amber))+
     text(x+48,149,['E＝1','CLK ↑','CLK ↓'][i],amber,17)
   }).join(''))
 }
 // Active-high latches in both modes. Only the inverted enable changes sides.
 function pair(rising,state){
  const {clk,m,d,q,masterOpen}=state
  const block=(x,name,on)=>rect(x,46,140,108,on?green:ink,on?'#e4f8ef':'#f4f7fb')+
   text(x+70,23,name,ink,17)+text(x+19,71,'D',blue)+text(x+121,71,'Q',blue)+text(x+19,127,'E',amber)+
   text(x+71,99,'D latch',ink,17)+text(x+83,130,on?'開啟':'保持',on?green:ink,16)
  const net=path('M18 221H43V181H76M126 181H137V127H153M43 221H266M316 221H371V127H399',amber)+dot(43,221,amber)+
   (rising?inv(81,181,amber)+path('M76 181H81M121 181H126M266 221H316',amber):inv(271,221,amber)+path('M76 181H126M266 221H271M311 221H316',amber))
  return svg('兩顆高有效 D latch 串接成'+(rising?'正':'負')+'緣 D 正反器',616,276,
   block(153,'主級 Master',masterOpen)+block(399,'從級 Slave',!masterOpen)+
   path('M30 71H153M293 71H399M539 71H606',blue)+text(85,50,'D＝'+d,blue,20)+text(346,50,'M＝'+m,blue,20)+text(573,50,'Q＝'+q,blue,20)+
   net+text(48,252,'CLK＝'+clk,amber,18)+text(rising?101:291,rising?154:193,'NOT',amber,15)+
   text(220,252,'E₁＝'+(rising?'CLK′':'CLK')+'＝'+Number(masterOpen),amber,17)+text(469,252,'E₂＝'+(rising?'CLK':'CLK′')+'＝'+Number(!masterOpen),amber,17))
 }
 function control(){
  return frame('找出非同步控制腳','Preset and clear','上方 PRE 和下方 CLR 都帶有小圓圈，接 0 就生效。左下方 CLK 腳只有三角形，代表正常取樣發生在上升緣。',500,252,
   rect(168,52,164,148)+text(250,72,'PRE',amber)+text(250,180,'CLR',amber)+
   path('M250 13V40M250 212V239M72 157H168',amber)+dot(250,46,amber,6,white)+dot(250,206,amber,6,white)+clock(168,157)+
   text(271,21,'0 → Q＝1',amber,16,'start')+text(271,230,'0 → Q＝0',amber,16,'start')+
   text(192,101,'D',blue)+text(309,101,'Q',blue)+text(250,126,'D FF')+path('M72 101H168M332 101H428',blue)+text(50,101,'D',blue)+text(448,101,'Q',blue)+text(44,157,'CLK',amber))
 }
 function jk(){
  return frame('把 JK 接成 D 型','JK to D conversion','D 在實心圓點分成兩路。上路直接接 J，下路通過反相器再接 K。試著代入 D＝1，這時 J＝1、K＝0，下一個上升緣會把 Q 設成 1。',500,215,
   path('M44 58H287M87 58V158H141M181 158H287M397 58H455',blue)+dot(87,58,blue)+inv(141,158,blue)+
   text(22,58,'D',blue)+text(192,36,'J = D',blue)+text(229,137,'K = D′',blue)+text(160,187,'NOT',blue,14)+
   rect(287,28,110,160)+text(307,58,'J')+text(307,158,'K')+text(377,58,'Q')+text(476,58,'Q',blue)+text(353,108,'JK FF',ink,16)+
   clock(287,108)+path('M203 108H287',amber)+text(171,108,'CLK',amber))
 }
 function load(){
  return frame('一個位元如何載入或保持','Register with parallel load','多工器 MUX 選擇要送進 D 的資料。Load＝1 選藍線的 Pᵢ，Load＝0 選綠線的舊 Aᵢ。沿綠線繞回輸入 0，就能看出保持的原因。',540,236,
   path('M53 102H135M223 126H325M431 126H492',blue)+text(30,102,'Pᵢ',blue)+text(514,126,'Aᵢ',blue)+text(271,104,'Dᵢ',blue)+
   path('M466 126V23H85V93a9 9 0 0 1 0 18V150H135',green)+dot(466,126,green)+text(257,45,'回授 Feedback',green,16)+
   path('M135 65L223 90V162L135 187Z',ink,white)+text(151,102,'1',blue)+text(151,150,'0',green)+text(179,126,'MUX',ink,16)+
   path('M179 175V198M283 170H325',amber)+text(179,215,'Load',amber)+text(251,170,'CLK',amber)+ff(325,106,106))
 }
 function ripple(){
  return frame('三級漣波上數器','Three-stage ripple counter','左邊是最低位 Q₀。橘色線從前一級 Q 接到下一級的時脈腳。每個 T 都固定為 1，因此只有收到下降緣的那一級會翻轉。',580,183,
   path('M55 116H84M178 72H203V116H249M343 72H368V116H414',amber)+text(28,116,'CLK',amber,16)+
   path('M508 72H537',blue)+text(557,72,'Q₂',blue)+
   [96,261,426].map((x,i)=>ff(x,52,82,'T',true)+path(`M${x-20} 72h20`,blue)+text(x-33,72,'1',blue)+
   text(x+41,157,['÷ 2','÷ 4','÷ 8'][i],ink,16)+(i<2?text(x+105,51,['Q₀','Q₁'][i],amber):'')).join(''))
 }
 function ring(johnson){
  const name=johnson?'強生計數器':'環形計數器'
  return frame(name+'的回授路徑',johnson?'Johnson counter':'Ring counter',
   (johnson?'沿綠線從右往左看，E 先通過反相器，第一級收到 E′。':'綠線把末級 E 直接送回第一級的 D。')+'四個時脈腳共用同一條橘線，每到上升緣一起移位。',620,238,
   path('M587 95V29H339M279 29H33V95H68',green)+
   (johnson?path('M339 29H330M290 29H279',green)+path('M330 14L300 29L330 44Z',green,white)+dot(295,29,green,5,white):path('M339 29H279',green))+
   text(105,49,johnson?'E′ → D':'E → D',green,16)+
   path('M39 201H450',amber)+text(38,220,'CLK',amber,16)+
   [68,202,336,470].map((x,i)=>ff(x,75,82)+path(`M${x-20} 201V139H${x}`,amber)+(i<3?dot(x-20,201,amber):'')+
    path(`M${x+82} 95H${i===3?587:x+134}`,blue)+text(x+104,76,'ABCE'[i],blue)).join(''))
 }
 // A gate starts at (x,y) on the centreline and ends 72 units to the right.
 const logic=(x,y,op='AND')=>{
  const shape=op==='AND'?path('M0 -29H43a29 29 0 0 1 0 58H0Z',ink,white):
   path('M-9 -29Q48 -29 72 0Q48 29 -9 29Q13 0 -9 -29Z',ink,white)+(op==='XOR'?path('M-17 -29Q5 0 -17 29'):'')
  return `<g transform="translate(${x} ${y})">${shape+text(32,0,op,ink,15)}</g>`
 }
 // Repeated A, B, Q, ... labels denote the same net. A small circle inverts an input.
 const pins=(x,y,labels,op='AND')=>labels.map((s,i)=>{
  const v=y+(i-(labels.length-1)/2)*(labels.length===2?28:18)
  const neg=s.endsWith('′'),name=s.replace('′','')
  const c=['x','J','K','T','1','E','U'].includes(name)?blue:green
  const tip=op==='AND'?x:x+2-11*((v-y)/29)**2
  return text(x-64,v,name,c,17,'end')+path(`M${x-54} ${v}H${tip}`,c)+(neg?dot(tip-5,v,c,5,white):'')
 }).join('')+logic(x,y,op)
 const wire=(x,y,X,Y,bend,c=blue)=>path(`M${x} ${y}H${bend}V${Y}H${X}`,c)
 function basics(){
  return frame('讀圖先找輸入和輸出','Basic logic gates','從左往右看。AND 和 OR 的差別在左邊那條邊。XOR 比 OR 多一道弧線。NOT 只有一個輸入，尖端的小圓圈代表反相。',580,249,
   ['AND','OR','XOR','NOT'].map((op,i)=>{
    const x=86+286*(i%2),y=50+123*Math.floor(i/2)
    const single=i===3
    return (single?text(x-47,y,'A',blue)+path(`M${x-28} ${y}h44`,blue)+inv(x+16,y,ink)+path(`M${x+56} ${y}h16`,blue):
      text(x-47,y-14,'A',blue)+text(x-47,y+14,'B',blue)+path(`M${x-28} ${y-14}h32M${x-28} ${y+14}h32`,blue)+logic(x,y,op))+
     path(`M${x+72} ${y}h40`,blue)+text(x+127,y,['AB','A＋B','A ⊕ B','A′'][i],blue,18,'start')+
     text(x+32,y+49,['且 AND','或 OR','互斥或 XOR','反相 NOT'][i],ink,16)
   }).join(''))
 }
 function toggleLamp(t=false){
  return frame(t?'用 D 正反器實現 T 型':'按一下就翻轉的燈',t?'D flip-flop as a T flip-flop':'Toggle circuit with feedback',
   t?'T＝0 時，XOR 送回原來的 Q。T＝1 時，XOR 送回 Q′。D 正反器在下一個上升緣把結果存起來。':'藍線是按鍵脈波 x。沿綠線把燈現在的值 Q 送回 XOR。燈亮時按一下，兩個輸入都是 1，於是 D＝0，下一個上升緣燈就熄了。',535,209,
   text(29,56,t?'T':'x',blue,22)+path('M51 56H151',blue)+path('M420 70V171H85V84H151',green)+
   logic(147,70,'XOR')+path('M219 70H299M391 70H480',blue)+dot(420,70,green)+
   text(259,47,t?'Q ⊕ T':'Q ⊕ x',blue,17)+ff(299,50,92)+text(504,70,'Q',blue,22)+
   text(345,27,'D FF')+text(224,114,'CLK',amber)+path('M253 114H299',amber)+text(251,190,'Q 回授',green,16))
 }
 function reverseJK(){
  return frame('把 D 接成 JK 型','D flip-flop as a JK flip-flop','兩個標成 Q 的輸入都接右邊的 Q。上路的小圓圈反相 Q，下路的小圓圈反相 K。以 Q＝0 為例，下路一定是 0，上路等於 J，所以 D＝J。',586,243,
   pins(101,61,['J','Q′'])+pins(101,181,['K′','Q'])+
   wire(173,61,285,107,238)+wire(173,181,285,135,238)+logic(283,121,'OR')+
   text(205,43,'JQ′',blue)+text(205,199,'K′Q',blue)+path('M355 121H422',blue)+path('M516 121H552',green)+
   ff(422,101,94)+text(566,121,'Q',green)+text(469,77,'D FF')+text(387,98,'D',blue)+
   text(344,165,'CLK',amber)+path('M375 165H422',amber))
 }
 const guide=(x,top,bottom)=>`<path d="M${x} ${top}V${bottom}" stroke="#8b9db5" stroke-dasharray="4 5" stroke-width="1.6"/>`
 function jkTrace(){
  const edges=[124,228,332,436,540]
  const wave=(name,y,init,changes,c)=>{
   let bit=init,d='M78 '+(y-24*bit)
   for(const x of changes){bit=1-bit;d+='H'+x+'V'+(y-24*bit)}
   return text(42,y-12,name,c)+path(d+'H606',c,'none',3)
  }
  return frame('沿五個下降緣讀 JK','Falling-edge sampling','先遮住最下方的 Q。在每條虛線讀取 J、K，再用前一次的 Q 決定這一次的值。第 3 緣 J＝K＝0，所以 Q 維持低電位。圖中忽略傳播延遲。',630,260,
   edges.map((x,i)=>guide(x,32,221)+text(x,17,'↓ '+(i+1),amber,16)+text(x,238,['設定','翻轉','保持','翻轉','清除'][i],ink,16)).join('')+
   wave('CLK',68,1,edges.flatMap(x=>[x,x+52]),amber)+wave('J',114,1,[280,384,488],blue)+
   wave('K',160,0,[176,280,384],blue)+wave('Q',206,0,[124,228,436,540],green))
 }
 function setup(){
  return frame('20 ns 取樣，D 何時要穩定？','Setup and hold times','藍色區間是取樣前的 3 ns，綠色區間是取樣後的 1 ns。圖中 D 提早在 16 ns 變成 1，直到 22 ns 才變回 0，符合要求。若把第一次變化移到 19 ns，就違反建立時間。',604,216,
   rect(204,48,192,122,'none','#e3eeff')+rect(396,48,64,122,'none','#daf6ed')+
   [140,204,396,460,524].map((x,i)=>guide(x,45,178)+text(x,191,[16,17,20,21,22][i],ink,16)).join('')+
   text(299,26,'Setup · 3 ns',blue,17)+text(468,26,'Hold · 1 ns',green,17)+
   text(43,84,'CLK',amber)+text(43,143,'D',blue)+text(568,191,'ns',ink,16)+
   path('M85 101H396V67H568',amber,'none',3)+path('M85 159H140V126H524V159H568',blue,'none',3))
 }
 function timingPath(){
  return frame('從第一顆 Q 追到第二顆 D','Register-to-register path','沿藍線把送出端的 tCQ 和中間邏輯的 tlogic 加起來，再替接收端保留 tsetup。最慢路徑決定週期下限，最快路徑用來檢查 thold。',602,212,
   ff(93,73,88)+ff(464,73,88)+rect(244,61,148,64,blue,'#edf5ff')+
   text(318,93,'組合邏輯',blue)+text(137,23,'送出 Launch',ink,16)+text(508,23,'接收 Capture',ink,16)+
   text(137,49,'tCQ',blue)+text(318,37,'tlogic',blue)+text(501,49,'tsetup',green)+
   path('M47 93H93M181 93H244M392 93H464M552 93H581',blue)+path('M23 185H433V137H464M68 185V137H93',amber)+dot(68,185,amber)+text(245,164,'共用 CLK',amber,16))
 }
 // Labels on the left are nets from the two Q terminals on the right.
 function stateLogic(mode){
  const detect=mode==='detector',toggle=mode==='toggle'
  const rows=detect?[['A′','B','x′'],['A′','B′'],['A','B′','x']]:toggle?[['B','x'],null,['A','B']]:[['A','B'],['A′','x'],['A','B']]
  const names=detect?['重疊 101 偵測器','Overlapping 101 detector','圖中的 A、B 都來自右邊同名的 Q 腳，輸入旁的小圓圈表示反相。把 AB＝10、x＝1 代入，最下方三個條件都成立，y＝1。上面兩條路得到 01，保留剛讀到的 1。']:
    toggle?['用兩個 T 正反器分析計數','Moore machine with T flip-flops','上路用 B 和 x 控制 A 是否翻轉，下路的 x 直接控制 B。輸出 y 只接 A 和 B。試著固定 AB＝11，改變 x，當下的 y 仍是 1。']:
    ['把兩個 D 正反器接回方程式','Mealy machine with D flip-flops','同名的 A、B 就是同一條線，來自右邊的 Q 腳。上路把 Ax＋Bx 提出 x，接成 (A＋B)x。中路的小圓圈把 A 反相。下路的 y 直接受 x 影響，不必等下一拍。']
  const out=(y,name)=>path(`M530 ${y}H546`,green)+text(566,y,name,green,21)
  const stage=(y,i)=>{
   const two=detect?i===1:!toggle&&i!==1
   const start=two?119:278
   let drawing=two?pins(start,y-14,rows[i],'OR')+path(`M191 ${y-14}H278`,blue)+
    text(206,y+14,'x',blue)+path(`M224 ${y+14}H278`,blue)+(i===2?dot(273,y+14,blue,5,white):'')+logic(278,y):
    rows[i]?pins(start,y,rows[i]):text(215,y,'x',blue)+path(`M235 ${y}H350`,blue)
   if(i===2)return drawing+path(`M350 ${y}H546`,blue)+text(566,y,'y',blue,21)
   const pin=toggle?'T':'D'
   return drawing+path(`M350 ${y}H448`,blue)+text(397,y-20,pin+(i?'ᵦ':'ₐ'),blue,17)+
    ff(448,y-20,82,pin)+path(`M394 ${y+44}H448`,amber)+text(366,y+44,'CLK',amber,15)+out(y,i?'B':'A')
  }
  return frame(...names,600,330,stage(64,0)+stage(178,1)+stage(286,2))
 }
 const state=(x,y,s)=>dot(x,y,ink,30,'#edf4ff')+text(x,y,s,ink,20)
 const arc=(d,x,y,angle,tx,ty,s,c=blue)=>path(d,c)+
   `<g transform="translate(${x} ${y}) rotate(${angle})">${path('M0 0L-11 -5V5Z',c,c,1)}</g>`+text(tx,ty,s,c,17)
 function mealyMap(){
  return frame('八列狀態表變成八支箭頭','Mealy state diagram','箭頭標示 x／y。讀 1101 時，從 00 出發，依序走到 01、11、00、01。第 3 步經過綠色的 0/1，讀出唯一的 1。',600,284,
   state(104,89,'00')+state(490,89,'01')+state(490,215,'11')+state(104,215,'10')+
   arc('M134 89H460',460,89,0,299,72,'1/0')+
   arc('M469 67Q297 -10 125 67',125,67,156,297,15,'0/1',green)+
   arc('M490 119V185',490,185,90,517,152,'1/0')+
   arc('M460 215H134',134,215,180,297,239,'1/0')+
   arc('M104 185V119',104,119,-90,78,152,'0/1',green)+
   arc('M462 204L132 100',132,100,197,302,132,'0/1',green)+
   arc('M80 71C8 17 8 158 80 107',80,107,-35,50,88,'0/0')+
   arc('M80 197C8 144 8 284 80 233',80,233,-35,50,216,'1/0'))
 }
 function detectorMap(){
  return frame('最後的 1 可以再利用','Overlapping sequence detection','S0 代表還沒對上，S1 代表結尾是 1，S2 代表結尾是 10。綠色箭頭讀到 1 時輸出 1，回到 S1。再輸入 01 又能命中。箭頭標示輸入／輸出。',590,255,
   state(88,127,'S0')+state(294,127,'S1')+state(502,127,'S2')+
   arc('M118 127H264',264,127,0,191,107,'1/0')+arc('M324 127H472',472,127,0,399,107,'0/0')+
   arc('M481 148Q398 217 315 148',315,148,219,399,202,'1/1',green)+
   arc('M502 157C502 267 88 267 88 157',88,157,-90,202,207,'0/0')+
   [88,294].map((x,i)=>arc(`M${x-18} 103c-60 -88 96 -88 36 0`,x+18,103,124,x,17,i?'1/0':'0/0')).join(''))
 }
 function mapGroups(){
  return frame('卡諾圖裡的兩組 1','Karnaugh map for Dᵦ','藍圈內 A＝0、x＝1，B 可以改變。綠圈內 B＝0、x＝1，A 可以改變。左上方交疊的 1 同時參加兩圈，結果是 Dᵦ＝A′x＋B′x。',563,232,
   text(51,36,'A ／ Bx',ink,16)+['00','01','11','10'].map((code,i)=>text(145+102*i,36,code)).join('')+
   [[0,1,1,0],[0,1,0,0]].map((row,j)=>text(53,89+58*j,j)+row.map((v,i)=>rect(94+102*i,60+58*j,102,58,'#ccd9ec',v?'#f0f8ff':white)+text(145+102*i,89+58*j,v)).join('')).join('')+
   '<rect x="207" y="68" width="181" height="42" rx="19" fill="none" stroke="#215acb" stroke-width="3"/><rect x="220" y="64" width="54" height="105" rx="23" fill="none" stroke="#08765e" stroke-width="3"/>'+
   text(196,205,'直向 B′x',green)+text(365,205,'橫向 A′x',blue))
 }
 function shiftMux(){
  return frame('只看 A₂ 這一格，資料從哪裡來？','Universal shift register · one stage','四條線各接一個候選值。控制碼 01 選左鄰 A₃，所以位元往右移。10 選右鄰 A₁，位元往左移。所有級共用控制碼和時脈，邊界改接串列輸入。',580,249,
   path('M188 19L305 51V170L188 202Z',ink,white)+
   ['保持　A₂','右移　A₃','左移　A₁','載入　P₂'].map((name,i)=>text(106,48+41*i,name,i===0?green:blue,18,'end')+
    path(`M120 ${48+41*i}H188`,i===0?green:blue)+text(210,48+41*i,['00','01','10','11'][i],ink,16)).join('')+
   text(259,110,'MUX',ink,17)+path('M305 110H404M494 110H538',blue)+ff(404,90,90)+
   text(354,90,'D₂',blue)+text(556,110,'A₂',blue)+path('M247 186V215M370 154H404',amber)+
   text(247,231,'模式 S₁S₀',amber,16)+text(341,154,'CLK',amber,16))
 }
 function serial(){
  return frame('一顆全加器怎麼算四個位元？','Serial adder','從 A₀、B₀ 讀出最低位 a、b。上方綠線把和 s 移回 A 的最高位，下面的 D 正反器保存進位 c⁺，下一拍從 Q 讀回 c。三個儲存元件共用 CLK，這裡省略暫存器的時脈線。',625,332,
   rect(74,62,142,61)+rect(74,151,142,61)+text(145,92,'A　→ 右移',ink,17)+text(145,181,'B　→ 右移',ink,17)+
   rect(303,72,137,156,blue,'#f1f6ff')+text(370,122,'全加器',blue,18)+text(370,152,'Full adder',blue,16)+
   path('M216 92H303M216 181H260V151H303',blue)+text(263,72,'a',blue)+text(282,133,'b',blue)+
   path('M440 99H487V28H36V92H74',green)+text(275,45,'s',green,19)+path('M65 86L74 92L65 98',green)+
   ff(482,189,86)+path('M440 209H482',blue)+text(461,187,'c⁺',blue)+
   path('M568 209H597V297H262V209H303',green)+text(331,274,'舊進位 c',green,16)+
   path('M439 253H482',amber)+text(407,253,'CLK',amber,16)+text(526,166,'進位',ink,16))
 }
 function asyncBcd(){
  const stages=[81,236,391,546]
  return frame('數到 1010 時，誰把它清成 0？','BCD ripple counter · asynchronous clear','最左側是 Q₀。綠線只取 Q₁ 和 Q₃ 送入 NAND。兩者同為 1，橘色 CLR_n 就變成 0，從下方同時清除四級。上數從 0000 開始時，第一次符合的是 1010。',691,319,
   stages.map((x,i)=>ff(x,51,80,'T',true)+text(x-31,71,'1',blue,16)+path(`M${x-20} 71H${x}`,blue)+
    text(x+(i===1?82:100),42,['Q₀','Q₁','Q₂','Q₃'][i],green,17)+
    (i===3?path(`M${x+80} 71h24`,green):path(`M${x+80} 71h24v44h39`,amber))+
    dot(x+40,141,amber,6,white)+path(`M${x+40} 147V178`,amber)+dot(x+40,178,amber,3)).join('')+
   text(31,115,'CLK',amber,16)+path('M52 115H69M121 178H654V254H510',amber)+
   path('M340 71V18H8V240H426M650 71H675V292H392V268H426',green)+dot(340,71,green)+
   text(269,218,'Q₁',green)+text(620,275,'Q₃',green)+text(559,228,'CLR_n',amber)+
   logic(426,254)+dot(504,254,ink,6,white)+text(466,300,'NAND',ink,15))
 }
 function syncUp(){
  return frame('四級同步上數器','Synchronous binary up counter','每條橘線都接同一個 CLK。左側的 A₀、A₁、A₂ 來自右側同名的輸出。從下往上讀，T₃ 需要 E 和三個低位全為 1，T₀ 只需要 E。',548,398,
   path('M201 371H273V83',amber)+
   text(166,371,'CLK',amber)+
   ['₀','₁','₂','₃'].map((sub,i)=>{
    const y=39+i*95
    return (i?pins(137,y,['E','A₀','A₁','A₂'].slice(0,i+1)):text(70,y,'E',blue)+path('M89 39H209',blue))+
     path(`M209 ${y}H265${i?'a8 8 0 0 1 16 0':''}H326`,blue)+text(235,y-19,'T'+sub,blue,16)+ff(326,y-20,92,'T')+
     path(`M418 ${y}H474`,green)+text(501,y,'A'+sub,green,20)+
     path(`M273 ${y+44}H326`,amber)+dot(273,y+44,amber,3)
   }).join(''))
 }
 function direction(){
  return frame('同一個 T₂ 如何選擇上數或下數？','Up/down selection logic','上路檢查 U、A₁、A₀ 是否全為 1。下路把三個輸入都反相，檢查是否全為 0。兩路取 OR，最後再由致能 E 決定能不能翻轉。',558,240,
   pins(109,56,['U','A₁','A₀'])+pins(109,184,['U′','A₁′','A₀′'])+
   wire(181,56,256,106,215)+wire(181,184,256,134,215)+logic(254,120,'OR')+
   path('M326 120H395M365 168V148H395M467 134H508',blue)+logic(395,134)+
   text(364,184,'E',blue)+text(530,134,'T₂',blue,20)+text(314,34,'上數 U＝1',ink,16)+text(304,204,'下數 U＝0',ink,16))
 }
 function repair(){
  return frame('只修改強生計數器的 C 級','Johnson counter · self-correction','原來 B 直接送到 C 級。現在先檢查 A 或 C 是否為 1，再讓 B 通過 AND。若 ABCE＝0100，即使 B＝1，兩個 OR 輸入都是 0，所以下一拍 C 會變成 0。其餘三級沿用原接線。',573,227,
   pins(108,75,['A','C'],'OR')+path('M180 75H244M90 165H211V103H244',green)+
   text(69,165,'B',green)+text(209,54,'A＋C',green,16)+logic(244,89)+
   path('M316 89H394',blue)+text(354,68,'C⁺',blue)+ff(394,69,88)+
   path('M482 89H528V195H22V121H76V89H108',green)+dot(76,89,green)+dot(528,89,green)+text(549,89,'C',green,20)+
   text(322,133,'CLK',amber,16)+path('M352 133H394',amber)+text(443,46,'C 級',ink,16))
 }
 function copySerial(){
  const cells=(y,reg,values)=>[0,1,2,3].map(i=>{
   const x=128+i*100
   return rect(x,y,76,57,ink,'#f4f8ff')+text(x+38,y+28,values[i],blue,24)+text(x+38,y-17,reg+'₃₂₁₀'[i],ink,16)+
    (i<3?path(`M${x+76} ${y+28}h24m-8 -6l8 6-8 6`,blue):'')
  }).join('')
  return frame('A₀ 這一位同時送到哪裡？','Serial transfer with recirculation','這是移位前的內容。兩條綠色路徑都從 A₀ 出發，把舊的 0 送到 A₃ 和 B₃，其他位元同時右移。因此第一拍後 A＝0011、B＝0100。圖中省略共用的 CLK。',610,283,
   cells(75,'A','0110')+cells(201,'B','1001')+
   path('M504 103H550V23H66V229H128M66 103H128M120 97L128 103L120 109M120 223L128 229L120 235',green)+
   dot(66,103,green)+text(554,131,'舊 A₀',green,16)+text(554,229,'移出',ink,16)+path('M504 229H527',blue))
 }
 const examples={latch,gates,symbols,control,jk,load,ripple,ring:()=>ring(false),johnson:()=>ring(true),
  basics,lamp:()=>toggleLamp(),tFromD:()=>toggleLamp(true),reverseJK,jkTrace,setup,timingPath,
  mealy:()=>stateLogic('mealy'),mealyMap,moore:()=>stateLogic('toggle'),detectorMap,mapGroups,detector:()=>stateLogic('detector'),
  shiftMux,serial,asyncBcd,syncUp,direction,repair,copySerial}
 return {figure:key=>examples[key](),pair,zoom}
})()
