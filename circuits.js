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
 const examples={latch,gates,symbols,control,jk,load,ripple,ring:()=>ring(false),johnson:()=>ring(true)}
 return {figure:key=>examples[key](),pair,zoom}
})()
