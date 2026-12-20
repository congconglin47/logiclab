const icons={
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  flask:'<path d="M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8"/>',
  stack:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  exam:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="m9 14 2 2 4-5"/>',
  search:'<circle cx="10.8" cy="10.8" r="7.4"/><path d="m16 16 5 5"/>',
  mark:'<path d="M7 3h10a2 2 0 0 1 2 2v18l-7-4.5L5 21V5a2 2 0 0 1 2-2Z"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  next:'<path d="m9 6 6 6-6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z" stroke-width="1.3" fill="currentColor"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-8z"/>',check:'<path d="m4 12 5 5L20 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',ext:'<path d="M14 3h7v7M21 3 10 14M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  pulse:'<path d="M2 16h5V8h10v8h5"/>', reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  dot:'<circle cx="12" cy="12" r="4" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14" stroke-width="4"/>',
  file:'<path d="M14 3H5v18h14V8l-5-5v5h5M9 12h6M9 16h4"/>',
  print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6Z"/>'
}
function ic(name,size=20){return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[name]}</svg>`}
function chip(){
 const grad=(id,colors,d='x2="1" y2="0"')=>`<linearGradient id="${id}" ${d}>${colors.split(' ').map((s,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${s}"/>`).join('')}</linearGradient>`
 const rect=(w,r,fill,stroke='none',sw=1)=>`<rect x="-${w}" y="-${w}" width="${w*2}" height="${w*2}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
 const plane=(y,inside)=>`<g transform="matrix(1 .52 -1 .52 357 ${y})">${inside}</g>`
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const four=fn=>many(4,i=>`<g transform="rotate(${90*i})">${fn(i)}</g>`)
 const slab=(y,w,h,side,top,r=10)=>many(h,i=>plane(y+h-i,rect(w,r,side)))+plane(y,rect(w,r,top,'#ecf7ff',1.25))
 const wires=four(i=>many(11,j=>{
   let y=(j-5)*14,dist=[55,78,30,62,35,99,54,80,35,52,116][(j+i*3)%11],end=dist+105
   let dir=(j>5?1:-1),d=[0,36,0,24,22,0,14,36,0,14,0][j]
   return `<path d="M89 ${y}H${end-d}l${d} ${d*dir}h${8+(j%3)*12}" stroke="${j%3===0?'#639afc':'#91baff'}" stroke-width="${j%3===0?1.9:1.35}" fill="none"/><circle cx="${end+8+(j%3)*12}" cy="${y+dir*d}" r="${j%3===0?3.9:3}" fill="${j%2?'#ecf6ff':'#639afc'}" stroke="#639afc" stroke-width="1.6"/>`
 }))
 const feet=four(()=>many(13,j=>`<rect x="80" y="${-74+j*12}" width="21" height="6" rx="1.8" fill="url(#silver)" stroke="#436dc7" stroke-width=".75"/>`))
 const pins=four(()=>many(13,j=>`<rect x="74" y="${-74+j*12}" width="19" height="6" rx="1.6" fill="#dbeaff" stroke="#83a9f5" stroke-width=".6"/>`))
 const caps=four(i=>many(7,j=>`<rect x="62" y="${-48+j*15}" width="7" height="10" rx="1.5" fill="url(#silver)"/><rect x="62" y="${-46+j*15}" width="7" height="6" rx=".5" fill="#79a0ee"/>`))
 const chipTop=plane(98,`${rect(53,7,'none','#b8d9ff',.8)}
 <path d="M-34 11h14v-24H0v24h20v-24h14" stroke="#fff" stroke-width="6.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
 <circle cy="44" cx="-44" r="3.1" fill="#b2d4ff"/>`)
 return `<svg class="chip" aria-hidden="true" viewBox="0 0 680 340" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 ${grad('silver','759ffc f7fcff 94b9ff f4fbff 7aa0f2','x2="0" y2="1"')}
 ${grad('side','2858c5 193992 1241c9 2968ea 1846bd 102f96','x1="0" y1="1" x2="1" y2="0"')}
 ${grad('blue','80c5ff 3685ff 1e5cfa 1945e4 1435bf','x1="0" y1="0" x2="1" y2="0.8"')}
 ${grad('metal','537ae3 b2d2ff 6098fc d7edff 8ab6ff 466dd3','x1="0" y1="1" x2="1" y2="0"')}
 ${grad('lid','fdfefe eaf6ff c2dfff f6fbff','x1="0" y1="1" x2="1" y2="0"')}
 <filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="11"/></filter>
 </defs>
 <g opacity=".82">${plane(209,wires)}</g>
 <g stroke="#4387fc" opacity=".76" stroke-width="1.55"><path d="M119 144H61l-23 23H0M99 154H66l-22 22H14M600 185h40l28 28h40M569 139h60l28 28h70M575 130h60l28 28h58"/><circle cx="119" cy="144" r="3"/><circle cx="99" cy="154" r="3"/><circle cx="569" cy="139" r="3"/><circle cx="575" cy="130" r="3"/></g>
 <g font-family="Consolas,monospace" fill="#407ee6" font-weight="600" font-size="13"><text x="89" y="71">CLK</text><text x="560" y="275">Q(t+1)</text><text x="547" y="54" opacity=".75" letter-spacing="3">0 1 1 0</text><text x="74" y="255" opacity=".8" letter-spacing="3">1 0 1 1</text></g>
 <path d="M89 99h15V82h19v17h19V82h19v17h19V82h19 M552 248h16v-17h18v17h36v-17h20" stroke="#498aff" stroke-linejoin="round" stroke-width="2.5"/>
 <path d="M88 111h111m351 146h95M89 76h110" stroke="#68a3fc" stroke-dasharray="3 5"/>
 <g filter="url(#soft)" opacity=".42">${plane(220,rect(90,18,'#1856ce'))}</g>
 ${plane(211,feet)}${many(8,i=>plane(209-i,feet))}
 ${slab(185,88,18,'url(#side)','url(#blue)')}
 ${plane(182,pins)}
 ${slab(176,83,6,'url(#metal)','url(#lid)')}
 ${plane(175,rect(78,7,'url(#metal)'))}
 ${slab(155,76,15,'url(#side)','url(#blue)')}
 ${plane(154,caps)}
 ${slab(131,79,9,'url(#metal)','url(#lid)')}
 ${plane(130,rect(74,9,'none','#7caafa'))}
 ${slab(116,66,13,'url(#metal)','url(#lid)')}
 ${slab(99,59,15,'url(#side)','url(#blue)',8)}
 ${chipTop}
 </svg>`
}
function drawing(n){
 const p=(d,extra='')=>`<path d="${d}" ${extra}/>`
 const c=(x,y,r=3,fill='currentColor')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
 const txt=(x,y,s,size=14)=>`<text x="${x}" y="${y+size*.33}" font-family="Consolas,monospace" font-weight="bold" font-size="${size}" fill="currentColor" stroke="none" text-anchor="middle">${s}</text>`
 const box=(x,y,w,h,fill='white',r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
 const g=(x,y,content)=>`<g transform="translate(${x} ${y})">${content}</g>`
 const rep=(arr,fn)=>arr.map(fn).join('')
 const gate=(x,y,or=false)=>g(x,y,or?p('M0 0Q31 -1 44 17Q31 35 0 34Q14 17 0 0Z','fill="white"')+c(48,17,4,'white'):p('M0 0H21a18 18 0 0 1 0 36H0Z','fill="white"'))
 const ff=(x,y,a='D',b='',h=60)=>g(x,y,box(0,0,54,h)+txt(13,15,a)+txt(40,15,'Q')+p(`M0 ${h/2-6}l9 6-9 6`)+(b?txt(13,h-15,b):'')+txt(40,h-15,'Q̅'))
 let a=''
 switch(n){
 case 1:a=p('M42 44h47M67 62h22M128 53h43M225 53h39M244 53v56H67V62M107 85h10V74h11v11h13V68h30')+gate(89,35)+ff(171,38)+c(42,44,3,'white')+c(244,53)+c(264,53,3,'white')+txt(30,44,'x')+txt(277,53,'Q');break
 case 2:a=p('M55 26h53M55 117h53M152 34h87M152 109h87M204 34v15L89 94v7h18M204 109V94L89 49V42h18')+gate(100,17,true)+gate(100,92,true)+c(204,34)+c(204,109)+txt(43,26,'R')+txt(43,117,'S')+txt(251,34,'Q')+txt(251,109,'Q̅')+c(55,26,3,'white')+c(55,117,3,'white')+c(239,34,3,'white')+c(239,109,3,'white');break
 case 3:a=rep(['D','JK','T'],(v,i)=>g(41+i*79,36,p('M-12 16H0M-12 50H0M60 16h12M60 50h12')+box(0,0,60,68)+p('M0 44l9 6-9 6')+txt(30,30,v,21)))+p('M68 115h164','stroke-dasharray="2 7" opacity=".5"');break
 case 4:a=rep([47,103,159,215],x=>p(`M${x} 19v100`,'opacity=".35" stroke-dasharray="4 5"'))+p('M28 45h19V25h28v20h28V25h28v20h28V25h28v20h28V25h28v20h29M28 78h50V58h98v20h96M28 111h75V91h112v20h57')+c(103,91)+c(215,111);break
 case 5:a=p('M78 82Q103 47 126 45M174 45Q202 48 222 82M206 100H94M120 53l6-8-10-4M211 80l11 2 1-11M102 93l-8 7 8 7')+rep([[69,98],[150,42],[231,98]],([x,y],i)=>c(x,y,22,'white')+txt(x,y,'S'+i,16));break
 case 6:a=box(80,37,152,78)+p('M80 76h152M118 37v78M156 37v78M194 37v78')+rep(['00','01','11','10'],(v,i)=>txt(99+i*38,24,v)+txt(99+i*38,57,[0,1,1,0][i])+txt(99+i*38,96,[0,0,1,0][i]))+box(123,43,66,27,'none',14)+box(161,42,28,67,'none',14);break
 case 7:case 10:a=p('M28 68h244')+rep(n===7?[1,0,1,1]:[1,1,0,0],(v,i)=>box(43+i*57,47,42,42)+txt(64+i*57,68,v,20))+(n===7?p('M98 106h104l-6-6m6 6-6 6'):p('M264 68v41H36V68')+p('M150 109l16-9v18Z','fill="white"')+c(146,109,4,'white'));break
 case 8:a=rep([0,1,2],(_,i)=>g(35+80*i,38,ff(0,0,'T')+p('M-15 30H0M54 15h11v15h3')));break
 case 9:a=rep([0,1,2,3],(_,i)=>g(29+64*i,26,box(0,3,50,58)+p('M25 61v25M18 61l7-9 7 9M25 3v-9')+txt(25,29,'0101'[i],21)+c(25,86)))+p('M36 112h210');break
 }
 return `<svg class="fig" viewBox="0 0 300 143" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a}</svg>`
}
function lessonFigure(i){
 const values={
  1:['輸入與回授','Input and feedback','左側的 x 與現態 Q 一起進入 AND 閘。這張示意電路的次態是 xQ。'],
  2:['NOR 型 SR 閂鎖器','NOR-based SR latch','沿著兩條交叉線追蹤回授。上方有 R，下方有 S，輸出端的小圓圈代表反相。'],
  4:['時脈與資料波形','Clock and data waveforms','由上往下是 CLK、D、Q。虛線標記正緣，Q 在第 2 個正緣取到 1，在第 4 個正緣取到 0。圖中忽略延遲。'],
  7:['右移一拍','One right shift','若左端補 0，1011 變為 0101，右端原本的 1 被移出。'],
  9:['共同時脈','Shared clock','四個正反器的時脈接在同一條線。若啟用上數，0101 會在下一拍到達 0110。'],
  10:['反相回授','Inverted feedback','末級的 0 反相成 1 送回最左邊。圖中的 1100 右移後變成 1110。']
 }
 if(!values[i])return ''
 const [title,en,caption]=values[i]
 return '<figure class="inLesson tone'+i+'">'+drawing(i)+'<figcaption><b>'+title+' <span lang="en">'+en+'</span></b>'+caption+'</figcaption></figure>'
}
