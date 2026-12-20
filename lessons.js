const playlist='PLXxs-fSMcpYdwkCsnTXAkpvI2afmUkQgI'
const videos=[
 'ZLdcuhjEKVI 5-2 循序電路','LKgqv0wx7yI 5-3 閂鎖器','O9QUDRblEcA 5-4.1 正反器','L3k7h6Phxgc 5-4.2 特性方程式','EcyWblygR9w 5-4.3 非同步控制',
 'Xs9L-uOJuRI 5-5.1 時脈循序電路分析','GTUXtmJeHcU 5-5.2 正反器分析','XYF2FXymh88 5-5.3 Mealy 與 Moore 模型',
 'SMe-NLe0Hi8 5-7.1 狀態化簡','aDHLV-nqX-4 5-7.2 狀態指定','RhFTnjYqXxw 5-8.1 設計流程','7peZI4RkrXg 5-8.2 用 D 型設計','SFbAvdTyblA 5-8.3 用 JK 型設計','hH5yegIjBEk 5-8.4 用 T 型設計','WgTVG-QLdx4 5-8.5 回顧狀態指定',
 'DkfaRMx6BRQ 6-1 暫存器','W7KATThaJlc 6-2.1 移位暫存器','vbuvx_fnX2E 6-2.2 串列加法','kJTzQD0w1Ow 6-2.3 萬用移位暫存器',
 '3SIPFvHeXpc 6-3.1 計數器','bmJVlVkeOMc 6-3.2 二進位漣波計數器','UF3xn4EFGdM 6-3.3 BCD 漣波計數器',
 'vFwtUpPgDBI 6-4.1 同步二進位計數器','dp8kCCbxvj0 6-4.2 上下數計數器','CB-7Sp3UE3E 6-4.3 平行載入','Sp5Kd8EwwA4 6-4.4 同步 BCD 計數器',
 'XJjdfpwEgp4 6-5.1 未使用狀態','77U3KStaY2c 6-5.2 環形計數器','i0v9vPQzYiE 6-5.3 強生計數器','p4RCl_-psjQ 6-5.4 環形計數器比較'
]
const lessons=[null,
{
 title:'循序邏輯入門', desc:'從組合電路出發，認識記憶、回授與時脈。',ref:'5-1、5-2',min:10,vid:[1],lab:1,
 en:{"title":"Introduction to Sequential Logic","idea":"A sequential circuit remembers its past through its present state.","question":"The light is on. If x is 1 for two consecutive clock cycles, is the light on after the second cycle?","reason":"Yes. Each 1 toggles the light. It turns off on the first clock edge and back on at the second."},
 body:`# 一顆按鈕，兩種行為
按住門鈴，鬆手就不響。若把按下記為 x＝1，響鈴記為 y＝1，這個簡化模型只需 y＝x。現在換成按一下開、再按一下關的燈。即使現在都沒按，燈也可能亮或暗。要預測下一次的結果，電路得先記住燈現在是亮還是暗。
**組合電路**（combinational circuit）把當下輸入映成輸出。**循序電路**（sequential circuit）多了能保存歷史資訊的記憶元件。足以決定往後行為的資訊叫作**狀態**（state）。只需分辨亮、暗兩種情況，所以這盞燈用 1 個位元就夠。
# 先讀懂式子裡的符號
把 0、1 當作假、真。相鄰的字母表示 AND，撇號 ′ 是 NOT，加號是 OR。先反相，再算 AND，最後 OR。⊕ 是互斥或 XOR，兩個輸入不同才是 1。
@wire basics
|A|B|A′|AB|A＋B|A ⊕ B
|0|0|1|0|0|0
|0|1|1|0|1|1
|1|0|0|0|1|1
|1|1|0|1|1|0
布林加法中 1＋1＝1。要表示二進位數值相加才會有進位，例如 01 加 01 得到 10。讀計數器時，把最右邊當最低位，101₂ 就是 1×4＋0×2＋1×1＝5。
# 一拍之內，誰先做什麼
記憶元件輸出的是**現態 Q**（present state）。這條線接回組合邏輯，稱為**回授**（feedback）。組合邏輯利用 Q 和輸入 x 算出候選的**次態 Q⁺**（next state）。同步電路在指定的**時脈邊緣**（clock edge）一起寫入新狀態，邊緣之間有時間讓組合邏輯算完。非同步電路的狀態變化則不必等共同時脈。
=輸入 x、現態 Q → 組合邏輯 → 次態 Q⁺ → 記憶元件 → 新的 Q
輸出可以直接讀記憶的值，也可以由邏輯閘另外算出。Q⁺ 是「下一拍的 Q」，上標加號沒有加一的意思。
# 例題｜寫出按鍵燈的狀態表
假設按鍵已去彈跳，按一次只送出一拍的 x＝1。把燈亮記成 Q＝1。沒按就**保持**（hold），有按就**翻轉**（toggle）。先用這兩句話把表格填完。
|Q|x|Q⁺|動作 Action
|0|0|0|維持暗
|0|1|1|開燈
|1|0|1|維持亮
|1|1|0|關燈
找出 Q⁺＝1 的兩列，各寫成一個 AND 項，再用 OR 合併，就得到底下的式子。
=Q⁺ ＝ Q′x ＋ Qx′ ＝ Q ⊕ x
這個式子可以直接畫成電路。先用 XOR 算出下一拍的燈號，再用一個 D 正反器記住它。先把 D 正反器想成能存一個位元的方框，三角形是時脈輸入。每次 CLK 從 0 升到 1，右邊的 Q 就更新為左邊 D 的值。
@wire lamp
從 Q＝0 依序送入 1、0、1、1，每拍後的 Q 就是 1、1、0、1。這正是 T 型正反器的行為。到實驗室選 T 型，每次讓時脈由低變高再核對。
>遇到新的電路，先找出存了哪些位元，再把現態圈起來。兩個正反器可以表示 00、01、10、11 四種狀態，但實際路徑可能只經過其中幾種。`,
 recap:['組合電路只看現在的輸入。循序電路還要知道現態。','n 個位元最多編出 2ⁿ 個狀態。Q⁺ 表示更新後的值。','抓出次態為 1 的各列，先寫乘積項再取 OR。'],
 check:['現態為亮，連續兩拍輸入都是 1。第二拍後燈亮嗎？','亮。第一拍翻成 0，第二拍從 0 翻成 1。每拍都要使用上一拍留下的 Q。']
},
{
 title:'閂鎖器與正反器',desc:'比較 SR、D 閂鎖器與邊緣觸發的差異。',ref:'5-3、5-4',min:14,vid:[2,3,5],lab:1,
 en:{"title":"Latches and Flip-Flops","idea":"A latch can follow its input throughout an active level. A flip-flop samples its input at a clock edge.","question":"The master latch is transparent when CLK is high and the slave latch is transparent when CLK is low. On which edge does Q update?","reason":"On the falling edge. The master holds the last input as the slave opens and passes that value to Q."},
 body:`# 兩個邏輯閘怎麼記住一個位元
先看 NOR 閘，任一輸入為 1 就輸出 0，只有全 0 才輸出 1。把兩個 NOR 的輸出交叉接回對方，形成 **SR 閂鎖器**（SR latch）。上方輸出稱作 Q，下方輸出記為 Q̅。
=Q ＝ (R ＋ Q̅)′　　Q̅ ＝ (S ＋ Q)′
令 S＝1、R＝0。下方 NOR 被迫輸出 0，上方看到兩個 0，於是 Q＝1。放開 S 後，Q 的 1 仍足以使下方維持 0。這個回授讓資料留下來。R 是 reset，能做相反的事。
# 先看有效電位，再查 SR 表
每格從左往右讀作「輸入 → 輸出」（inputs → outputs）。NOR 型的輸入順序是 S、R，直接交叉耦合的 NAND 型是 S̅、R̅。兩種電路的輸出順序都是 Q、Q̅。
|操作|NOR 輸入 → 輸出|NAND 輸入 → 輸出
|保持 Hold|00 → 保持原值|11 → 保持原值
|設定 Set|10 → 10|01 → 10
|清除 Reset|01 → 01|10 → 01
|禁止 Invalid|11 → 00|00 → 11
**NOR 型**的禁止輸入是 S＝R＝1。每個 NOR 閘都收到一個 1，無論另一個回授輸入是多少，兩個輸出都被強制為 0，所以 Q＝Q̅＝0。
**NAND 型**是**低有效**（active low），禁止輸入是 S̅＝R̅＝0。每個 NAND 閘都收到一個 0，兩個輸出都被強制為 1，所以 Q＝Q̅＝1。
>為什麼叫「禁止」？正常儲存時，兩個輸出互補。禁止輸入持續有效時，標為 Q 和 Q̅ 的兩個輸出腳卻同值。若同時解除兩個有效輸入，電路會回到保持模式，但哪一個閘先反應取決於實際延遲，因此無法預先確定最後儲存的是 0 還是 1。
# D 閂鎖器的透明區間
先看一顆 **D 閂鎖器**（D latch）的電路符號。由左往右讀，左上角的 D 是你想存的資料，左下角的**致能 E**（enable）決定現在能不能寫入，右邊的 Q 是目前存的值。圖上的方框代表整個元件。
@wire latch
方框裡面是什麼？可以從剛剛的**高有效**（active high）SR 閂鎖器做起。把 D 分成兩路，用兩個 AND 閘產生 S＝ED、R＝ED′。圖上的三角形加小圓圈是反相器（NOT gate），它把 D 變成 D′。
@wire gates
試著從左邊送入 D＝1、E＝1。上路 D′＝0，所以 R＝0。下路 D＝1，所以 S＝1。查上一張 SR 表就知道 Q 會設為 1。接著把 E 改為 0，兩個 AND 的輸出都變成 0，SR 便保持剛才的 1。即使再改 D，記住的資料也不會變。
=Q⁺ ＝ ED ＋ E′Q
**電位敏感**（level-sensitive）的 D latch 在整段 E＝1 期間都透明。如果 D 在這段期間變了三次，Q 也可能跟著變三次。再看下面三個方框的左下角。畫在方框內側、緊貼時脈腳的小三角形代表**邊緣觸發**（edge-triggered）。它和上圖獨立接在導線上的 NOT 閘用途不同。
@wire symbols
# 主從結構｜D 變了，為什麼 Q 還沒變？
上一節的 D 閂鎖器在開啟時，輸出會跟著輸入變，這就叫「透明」。關閉時，它會記住剛才的值。現在把兩個 D 閂鎖器前後串起來，做成一個 D **正反器**（flip-flop, FF）。
=輸入 D → 主級 → 中間值 M → 從級 → 輸出 Q
**主級**（master latch）的 Q 腳接到**從級**（slave latch）的 D 腳。把這條線叫做 M，從級的 Q 才是整個正反器的輸出。兩顆都沿用上面的高有效 D latch，圖中省略了沒用到的 Q̅ 腳。
先接負緣觸發。把 CLK 直接接到主級的 E₁，再從同一條 CLK 分一路，經過反相器接到從級的 E₂。這樣 E₁＝CLK，E₂＝CLK′，在理想情況下兩級就會輪流開啟。
@edgeDemo
先選「負緣 ↓」，從第 1 格的 D＝M＝Q＝0 開始。下面三個步驟依序對應圖中的第 2、3、4 格。這裡先忽略閘的延遲。
**第一步，CLK 升到 1。** 主級開啟，從級關閉。這時 D 還是 0，所以 M 和 Q 也都是 0。
**第二步，CLK 還是 1，D 變成 1。** 主級開著，M 跟著變成 1。從級關著，Q 仍是 0。此時新資料只走到中間。
**第三步，CLK 從 1 降到 0。** 主級關閉，記住 M＝1。從級打開，讀到這個 1，Q 才變成 1。之後即使 D 在低電位期間改變，主級也會守住 M，Q 就跟著維持原值。
所以從外面看，Q 只在**下降緣**（falling edge，↓）取用新資料。這叫負緣觸發。若把兩級的開啟條件對調，主級在低電位跟著 D，從級在高電位讀 M，Q 就改在**上升緣**（rising edge，↑）更新，這叫正緣觸發。
# 例題｜同一個 D，哪個 Q 先變？
沿用上面的輸入，讓 D 在 CLK 高電位中途變成 1，並保持到下一個上升緣。表中三欄都是各元件的輸出 Q。先找出每一欄第一次出現 1 的位置。
|事件|高有效 D latch|負緣 D FF ↓|正緣 D FF ↑
|CLK ↑，D＝0|0|0|0
|CLK＝1，D 變 1|1|0|0
|CLK ↓，D＝1|1|1|0
|下一次 CLK ↑，D＝1|1|1|1
閂鎖器最先跟著 D 變。負緣正反器等到 ↓，正緣正反器再等到 ↑。**取樣**（sampling）就是在指定的時刻讀取 D。若讀到的值和原本的 Q 相同，波形會維持水平。
# PRE 與 CLR｜什麼時候可以不等時脈？
剛才假設兩個非同步控制腳都沒有啟動。**預置**（preset, PRE）可以直接讓 Q＝1，**清除**（clear, CLR）可以直接讓 Q＝0。「非同步」表示它們生效時不必等時脈邊緣。
以下假設 PRE、CLR 的符號都有反相小圓圈或上橫線，所以接 0 就啟動，接 1 就解除。
@wire control
|PRE 腳|CLR 腳|Q 會怎樣？
|1|1|照原本的有效邊緣取樣 D，其餘時間保持
|0|1|直接設為 1
|1|0|直接清為 0
|0|0|一般題目列為禁止，實際依元件規格判斷
例如正緣 D FF 目前 Q＝1，D 也一直是 1。CLK 停在 0 時，把 CLR 拉到 0，PRE 維持 1，Q 就會清為 0。再把 CLR 放回 1，Q 仍為 0。等到下一個上升緣，正反器才讀到 D＝1，讓 Q 回到 1。這裡假設 CLR 在上升緣之前已提早解除。
>畫波形時，先標出 PRE 或 CLR 生效的區間。其餘時間只圈出有效邊緣，在每個圈裡讀 D，再把 Q 畫到下一次更新。`,
 recap:['SR 閂鎖器的禁止組合（輸入 → 輸出）為 NOR 型 11 → 00、低有效 NAND 型 00 → 11。同時解除後，最後儲存的值無法預先確定。','高有效 D latch 整段高電位透明，正緣 D FF 只在上升緣取樣。','非同步控制優先於時脈。上橫線與小圓圈都提示低有效。'],
 check:['高電位透明的主級接低電位透明的從級，外部 Q 在哪一緣更新？','下降緣。主級鎖住下降前的值，從級此時才開啟。']
},
{
 title:'特性表與激發表',desc:'推導 D、JK、T 的次態方程式與轉換方法。',ref:'5-4、5-8',min:16,vid:[4,12,13,14],lab:1,
 en:{"title":"Characteristic and Excitation Tables","idea":"A characteristic table predicts the next state. An excitation table tells you which inputs can produce a desired transition.","question":"Must J and K both be 0 to keep a JK flip-flop in state 1?","reason":"No. When Q is 1, K must be 0, but J can be either 0 or 1. Write X0 in the excitation table."},
 body:`# 同一個元件，有兩種提問方向
已知目前 Q＝0、J＝1、K＝1，下一拍會變成什麼？這是**分析**（analysis），查**特性表**（characteristic table）。換一個問題，如果我要讓 Q 從 0 變成 1，應該怎麼接 J、K？這是**設計**（design），查**激發表**（excitation table）。
# 往前算，從輸入求次態
D 型複製 D。T 是 toggle，T＝0 保持，T＝1 翻轉。JK 在 00 時保持、01 清除、10 設定。當兩個輸入都是 1，JK 會翻轉，這一列正好與 SR 的禁止條件不同。
|輸入 JK|原 Q＝0 時 Q⁺|原 Q＝1 時 Q⁺|動作
|00|0|1|保持 Hold
|01|0|0|清除 Reset
|10|1|1|設定 Set
|11|1|0|翻轉 Toggle
如何讀出**特性方程式**（characteristic equation）？直著看 Q＝0 這一欄，Q⁺ 只跟 J 一樣。再看 Q＝1 這一欄，Q⁺ 剛好等於 K 的反相。用 Q′、Q 各自選出對應情形，再把結果合起來，就得到 JK 的特性式。
=D 型　Q⁺ ＝ D
=JK 型　Q⁺ ＝ JQ′ ＋ K′Q
=T 型　Q⁺ ＝ T ⊕ Q ＝ TQ′ ＋ T′Q
=高有效 SR　Q⁺ ＝ S ＋ R′Q，且 SR ＝ 0
手邊只有 D 型，想讓它像 T 型一樣工作，就把 T 型的次態式 T ⊕ Q 接到 D 腳。這也解釋了第 1 單元的按鍵燈為什麼能翻轉。
@wire tFromD
# 反過來，為每一種轉移找輸入
例如 0 → 1，可以用 JK＝10 設定，也能用 11 翻轉。共同條件是 J 必須為 1，K 任意，所以寫 1X。**無關項 X**（don’t care）代表兩種值都符合需求，可以選有利於化簡的值。
|Q → Q⁺|D|T|J K|S R（高有效）
|0 → 0|0|0|0 X|0 X
|0 → 1|1|1|1 X|1 0
|1 → 0|0|1|X 1|0 1
|1 → 1|1|0|X 0|X 0
**D 看目的地，T 看有沒有變，JK 看出發點。** 從 0 出發只管 J，從 1 出發只管 K。給定狀態表時，每一個狀態位元都要獨立查一次。
# 例題｜用 JK 做出 D 型行為
手上的元件是 JK，外部輸入是 D，所以要找兩條線 J(D,Q)、K(D,Q)。先列目標 Q⁺＝D，再用剛才的表反推。
|Q|D|目標 Q⁺|J|K
|0|0|0|0|X
|0|1|1|1|X
|1|0|0|X|1
|1|1|1|X|0
J 在有要求的兩列都等於 D，另外兩格任意，直接接 D 即可。同理，K 接 D′。代回 JK 式，Q⁺＝DQ′＋DQ＝D，無論原 Q 為何都符合。
@wire jk
反向轉換時，手上是 D 型，要讓它像 JK。因為 D 型會照抄輸入，只要把 JQ′＋K′Q 算好送入 D 即可。若改用 T 型實現 JK，則由 T＝Q ⊕ Q⁺ 得 T＝JQ′＋KQ。
@wire reverseJK
# 例題｜由狀態字串回推激發
若 AB 要從 01 走到 10，兩位元都必須翻轉。使用 T 型就接 TₐTᵦ＝11。使用 JK 型，A 從 0 到 1，需要 JₐKₐ＝1X，B 從 1 到 0，需要 JᵦKᵦ＝X1。這只是整張設計表的一列，還要做完其他列才能化簡接線。
>JK 的特性式裡 K 要反相，激發表中要求 1 → 0 時 K 要填 1。把兩個方向混用，是轉換題最容易丟分的地方。`,
 recap:['D＝Q⁺，T＝Q ⊕ Q⁺。JK 型的 Q⁺＝JQ′＋K′Q。','Q＝0 只看 J，Q＝1 只看 K′。X 可以自由選成 0 或 1。','JK 接成 D 時 J＝D、K＝D′。接成 T 時 J＝K＝T。'],
 check:['要讓 JK 型從 1 保持在 1，一定要接成 00 嗎？','不用。K＝0 就能保證結果為 1，J＝0 是保持，J＝1 是設定。因此激發條件是 X0。']
},
{
 title:'時序圖與傳播延遲',desc:'逐拍畫出波形，檢查建立時間與保持時間。',ref:'5-4',min:15,vid:[3,5],lab:1,
 en:{"title":"Timing Diagrams and Propagation Delay","idea":"Data must be stable before and after the sampling edge. The output changes after a delay.","question":"The rising edge occurs at 35 ns. The setup and hold times are 2 ns and 1 ns, respectively. Which requirement is violated if D changes at 35.5 ns?","reason":"The hold time is violated. D must stay stable until 36 ns, but it changes 0.5 ns too early."},
 body:`# 看清楚一拍有多長
CLK 從 0 變 1 是**正緣**（rising edge） ↑，從 1 變 0 是**負緣**（falling edge） ↓。相鄰兩個正緣的時間差叫**週期 T**（clock period），**頻率 f**（frequency）＝1/T。週期為 10 ns，就代表每秒一億拍，也就是 100 MHz。除非題目說雙緣觸發，否則一個週期只取樣一次。
# 例題｜負緣 JK 的波形
先找時脈腳的三角形和反相圈，在所有下降緣畫直線。假設 Q 初值 0，資料在取樣附近都穩定。正緣處的 J、K 即使改變，也不用另填一列。
|負緣編號|J|K|取樣前 Q|動作|更新後 Q
|1|1|0|0|設定|1
|2|1|1|1|翻轉|0
|3|0|0|0|保持|0
|4|1|1|0|翻轉|1
|5|0|1|1|清除|0
@wire jkTrace
若忽略延遲，就從每條直線開始畫新值，兩條直線間保持水平。若 tCQ＝2 ns，負緣在 10 ns，Q 的變化要畫在 12 ns。若第三、四個負緣之間有低有效 CLR 被拉低，即使沒到負緣，也要先把 Q 清成 0。
# 資料必須在哪段時間穩定
**建立時間 tsetup**（setup time） 是取樣前要穩定多久，**保持時間 thold**（hold time） 是取樣後還要穩定多久。正緣在 20 ns，建立時間 3 ns、保持時間 1 ns，D 就必須在 17 至 21 ns 保持同一個值。若 D 在 19 ns 才變，這一拍的結果無法保證，可能出現**亞穩態**（metastability）。
=取樣前穩定區 → 有效緣 → 取樣後穩定區
@wire setup
tCQ 指的是時脈觸發到輸出反應的延遲。建立與保持時間是對輸入的要求，**傳播延遲**（propagation delay）描述的是何時能看到輸出。
# 進階｜同一時脈下的兩個正反器
第一顆送出資料，經過組合邏輯，到第二顆的 D。先忽略**時脈偏移**（clock skew）與抖動。資料最慢的那條路徑要在下一拍前提早 tsetup 抵達。最快的路徑又不能太早覆蓋同一緣正在採樣的舊值。
@wire timingPath
=T ≥ tCQ,max ＋ tlogic,max ＋ tsetup
=tCQ,min ＋ tlogic,min ≥ thold
上式的 max 取最晚穩定時間，min 取最早可能變動時間。若有多條並行路徑，要逐條檢查。串接的延遲才在同一路徑上相加。
# 例題｜時脈降速能解決什麼
給定最大 tCQ 為 2 ns、最長邏輯延遲 7 ns、建立時間 1 ns。最短週期至少 2＋7＋1＝10 ns，光看建立條件，時脈上限為 100 MHz。
再看最早變化。如果最小 tCQ 為 0.4 ns、最短邏輯延遲 0.3 ns，保持時間需要 1 ns，則 0.4＋0.3＝0.7 ns，還差 0.3 ns。即使把週期調為 20 ns，這條短路徑仍然不滿足保持條件，可考慮加延遲再重查最長路徑。
>讀時序題先寫下初值、有效緣和非同步腳位。題目若沒有給取樣先後，又把 D 和 CLK 畫在同一瞬間改變，要註明假設或標示結果不確定。`,
 recap:['正緣看 ↑，負緣看 ↓。先套用非同步控制，再逐拍代入舊 Q。','建立看最長路徑，保持看最短路徑。加長週期無法修正同緣的保持違規。','無時脈偏移時，Tmin＝tCQ,max＋tlogic,max＋tsetup。頻率上限（MHz）＝1000／Tmin（ns），仍須通過保持檢查。'],
 check:['上升緣在 35 ns，建立 2 ns、保持 1 ns。D 在 35.5 ns 改變，有何問題？','D 應在 33 至 36 ns 穩定。35.5 ns 離取樣只有 0.5 ns，違反保持時間，不能保證取到預期值。']
},
{
 title:'循序電路分析',desc:'從接線找出次態，畫狀態圖，讀懂電路如何偵測輸入。',ref:'5-5、5-6',min:19,vid:[6,7,8],lab:2,
 en:{"title":"Sequential Circuit Analysis","idea":"Use the present state and current input to compute both the output and the next state before updating the flip-flops.","question":"In the first D flip-flop circuit, AB starts at 10. What output sequence does y produce for two consecutive zeros?","reason":"The output sequence is 1, 0. With x = 0, y equals A OR B. The first zero changes AB from 10 to 00, so the second zero produces 0."},
 body:`# 沿著接線找出三種方程式
拿到電路圖，先找共用時脈的正反器。把兩個 Q 端分別命名為 A、B，用 AB 表示現態。從每個 D、J、K 或 T 端沿著線往回看，遇到一個邏輯閘就寫下運算，直到碰到外部輸入或 Q 端為止。回到 Q 就可以停，因為它的值已由上一拍決定。
**輸入方程式**（flip-flop input equation）描述接到正反器腳位的值。把它代入特性方程式，得到預測下一拍的**狀態方程式**（state equation）。另外沿著外部輸出 y 往回找，得到**輸出方程式**（output equation）。
# 例題｜兩個 D 正反器在記什麼
講義的電路把 Ax 和 Bx 做 OR 送入第一級，另一級收到 A 的反相與 x 的 AND。輸出端則把 A、B 做 OR，再與 x′ 做 AND。
=Dₐ ＝ Ax ＋ Bx　　Dᵦ ＝ A′x　　y ＝ (A＋B)x′
先找右側兩個 D 正反器，分別把它們的 Q 叫作 A 和 B。再往左找同名的 A 和 B。為了看清各條路，圖中用同名標籤表示相連的導線。兩個 CLK 也接在同一條時脈線上。
@wire mealy
因為 D 型在有效緣直接抄入資料，所以 A⁺＝(A＋B)x，B⁺＝A′x。這張**狀態表**（state table）用兩個狀態位元配一個輸入，共有 2³＝8 列。先看 x＝0 的四列，兩個 D 都是 0，y 取決於 A 或 B 有沒有 1。再看 x＝1 的四列，y 一律是 0。
|現態 Present state AB|x|Dₐ|Dᵦ|次態 Next state A⁺B⁺|y
|00|0|0|0|00|0
|00|1|0|1|01|0
|01|0|0|0|00|1
|01|1|1|1|11|0
|10|0|0|0|00|1
|10|1|1|0|10|0
|11|0|0|0|00|1
|11|1|1|0|10|0
# 從表格畫出狀態圖
這種只有有限個狀態的模型稱為**有限狀態機**（finite state machine, FSM）。畫**狀態圖**（state diagram）時，先畫四個圓圈，分別寫 00、01、10、11。每列從現態畫箭頭到次態，箭頭上記「輸入／輸出」。例如 01 有兩條出路，標 0/1 的箭頭回到 00，標 1/0 的箭頭走向 11。從 10 出發接到 1 時要畫自迴圈。
@wire mealyMap
=00 →（1/0）01 →（1/0）11 →（0/1）00 →（1/0）01
從 00 送入 1101，輸出是 0010。觀察所有箭頭，只要剛讀過 1，狀態就不會是 00。接著第一個 0 會讓 y 變成 1，並把狀態帶回 00。這個電路能找出一串 1 後面的第一個 0。
# JK 與 T 要多做哪一步
若第一個正反器改用 JK，另給 Jₐ＝B、Kₐ＝Bx′，先套用特性式。把 K 整項加上括號再反相。
=A⁺ ＝ JₐA′ ＋ Kₐ′A ＝ BA′ ＋ (Bx′)′A
例如 AB＝11、x＝0，Jₐ、Kₐ 都是 1，所以 A 由 1 翻到 0。若 x 改為 1，Kₐ 變成 0，A 會維持在 1。
再看另一個電路，Tₐ＝Bx、Tᵦ＝x、y＝AB。每位把 T 與舊值做 XOR。
=A⁺ ＝ A ⊕ Bx　　B⁺ ＝ B ⊕ x
@wire moore
x＝0 時四個狀態各自保持。x＝1 時 B 每拍翻轉，只有舊的 B＝1 才讓 A 一起翻轉。因此從 00 依序到 01、10、11 再回 00。
# 怎麼分辨 Mealy 和 Moore
前面的 D 電路是 **Mealy**。在同一個現態 01，改變 x 就能改變 y，所以把輸出寫在箭頭上。輸入在兩個時脈緣之間變動時，輸出也可能跟著改變。
T 電路是 **Moore**。y 只看現態，只有 11 的輸出是 1。把節點寫成 11/1，箭頭只要標 x。判斷模型時看輸出方程式，兩者的次態都可以受 x 影響。
# 用 Verilog 對照第一張表
這段行為描述用**同步重置**（synchronous reset），rst＝1 時要等上升緣才清零。assign 讓 y 隨組合邏輯更新。
~module detect(input clk, rst, x, output y);
~  reg A, B;
~  always @(posedge clk) begin
~    if (rst) begin
~      A <= 1'b0;
~      B <= 1'b0;
~    end else begin
~      A <= (A | B) & x;
~      B <= ~A & x;
~    end
~  end
~  assign y = (A | B) & ~x;
~endmodule
時脈區塊用**非阻塞指派**（nonblocking assignment），寫作 <=，先算右側，再排定更新。組合邏輯的 always @* 常用阻塞指派（=），後面的敘述能讀到剛寫入的值。若用結構描述，就實例化兩個 D 正反器模組，將 AND、OR 和反相器的結果接到對應的 D 端。
>試著把兩行更新改成阻塞指派。原本 AB＝01、x＝1，A 先變成 1，B 若用這個新 A 計算就得 0，錯成 10。對照表格，兩個正反器同時取樣應得到 11。`,
 recap:['先讀腳位的輸入式，再套正反器特性式，最後單獨求輸出。','Mealy 在邊上標輸入／輸出。Moore 在節點標狀態／輸出。','同一拍都用舊值計算。Verilog 時脈區塊用非阻塞指派。'],
 check:['第一個 D 電路在 AB＝10 時連續收到兩個 0，兩拍的 y 各是多少？','依序為 1、0。第一個 0 到來時舊狀態是 10，y＝1。更新到 00 後，下一個 0 得到 y＝0。']
},
{
 title:'狀態化簡與電路設計',desc:'用等價分組和卡諾圖，做出能辨認重疊 101 的電路。',ref:'5-7、5-8',min:22,vid:[9,10,11,12,13,14,15],lab:2,
 en:{"title":"State Reduction and Circuit Design","idea":"Two states are equivalent if every possible input sequence produces the same output sequence from either state.","question":"Starting in S0, at which clock cycles does the detector recognize 101 in the input stream 110101? Allow overlapping matches.","reason":"Cycles 4 and 6. The last 1 of the first match also starts the second match, so the detector returns to S1."},
 body:`# 什麼情況可以合併兩個狀態
如果從兩個狀態出發，送入任何相同的輸入序列，觀察到的輸出序列都相同，就稱它們為**等價狀態**（equivalent states）。合併它們可以減少表格的列數。怎麼知道未來的輸出也相同？把狀態先依輸出分組，再比較箭頭指向哪一組。
|現態|x＝0 次態|x＝1 次態|輸出
|A|B|C|0
|B|D|B|0
|C|B|A|0
|D|A|D|1
先把輸出 0 的 A、B、C 放一起，D 自成一組。看 x＝0，只有 B 會走到輸出 1 的 D，所以把 B 拆出來。再看 A、C，輸入 0 都到 B，輸入 1 則彼此交換，仍在同一組。兩者可以合併成 P。把所有指向 A、C 的箭頭改指 P。
|現態|x＝0 次態|x＝1 次態|輸出
|P|B|P|0
|B|D|B|0
|D|P|D|1
反覆檢查，直到各組都不用再拆。若題目是 Mealy，第一輪要把每個輸入對應的輸出排成一列，例如 (0,1) 與 (1,0) 必須分開。
# 編碼會影響實作成本
為每個狀態分配唯一的碼，這一步稱為**狀態指定**（state assignment）。有 m 個狀態，二進位編碼最少要找出使 2ⁿ ≥ m 的整數 n。剛才由 4 態減為 3 態，仍要兩個正反器。若從 5 態減為 4 態，就能從三個減為兩個。
編碼也會改變邏輯式。可讓有相似去向的狀態只差一位，試算化簡成本。另一種做法是 one-hot，例如 001、010、100，每個狀態各占一個正反器，直接讀某一位就能辨認當前狀態。
# 設計例題｜每次看見 101 就輸出 1
這個**序列偵測器**（sequence detector）的規格是每拍讀入一個 x，當下這一位剛好湊齊 101 就讓 y＝1。題目寫 **允許重疊**（overlap allowed），因此輸入 10101 應在第 3 拍與第 5 拍命中。用 Mealy 模型，讓現態記住讀到新位元之前，已經對上的最長開頭。
**S0** 沒有對上。讀到 0 繼續等待，讀到 1 就進入 S1。**S1** 已有 1。讀到 0 得到 10，進入 S2。讀到另一個 1，最新的 1 仍可當開頭，留在 S1。
**S2** 已有 10。若讀到 0，結尾 100 接不上 101 的任何非空開頭，回 S0。若讀到 1，命中一次。最後的 1 還能開啟下一次比對，所以回到 S1。
|現態|編碼 AB|x＝0 次態／y|x＝1 次態／y
|S0|00|00/0|01/0
|S1|01|10/0|01/0
|S2|10|00/0|01/1
|未使用|11|00/0|00/0
@wire detectorMap
先按輸出分組，S2 與另兩態不同。S0、S1 遇到 0 分別去 S0、S2，也可以區分。三個狀態都得留下。這裡特別指定誤入 11 時不報命中，下一拍回 S0。
# 從次態表填卡諾圖
選兩個 D 正反器，Dₐ、Dᵦ 分別抄下次態的左、右位元。先化簡 Dᵦ。**卡諾圖**（Karnaugh map, K-map）每格代表一組 ABx。橫向 Bx 採 00、01、11、10 的格雷碼順序，讓左右鄰格只差一位。第一欄與最後一欄也相鄰。
|A ／ Bx|00|01|11|10
|0|0|1|1|0
|1|0|1|0|0
例如 A＝0、Bx＝11，代表現態 01、輸入 1，次態 01 的右位是 1，所以這格填 1。圈出含 1、2、4 或 8 格的矩形，避免圈到 0，盡量圈大並蓋住每個 1。對角線不相鄰，同一格可重複使用。
第一列的兩個 1 有共同的 A＝0、x＝1，消去會變的 B，得到 A′x。再把 Bx＝01 這欄的兩個 1 圈起來，消去 A，得到 B′x。兩圈取 OR。
@wire mapGroups
=Dᵦ ＝ A′x ＋ B′x ＝ (A′＋B′)x
Dₐ 只在 AB＝01、x＝0 時為 1。輸出 y 只在 AB＝10、x＝1 時為 1。直接按變數的 0、1 寫出反相或原值。
=Dₐ ＝ A′Bx′　　y ＝ AB′x
>若規格允許把 11 視為無關項，能化簡成 Dₐ＝Bx′、Dᵦ＝x、y＝Ax。但這時 11 遇到 1 會誤報命中，不能保證剛才指定的復原行為。
# 接回電路，再用輸入驗證
兩個 D 正反器共用時脈，重置為 00。把 A、B 回授到上面三組邏輯，前兩組接 D 端，最後一組直接送到 y。若改用 T 型，逐位取現態與次態的 XOR。若改用 JK 型，依激發表填 J、K。例如 01 → 10 要求 TₐTᵦ＝11，或 Jₐ＝1、Kᵦ＝1，另外兩端可任選。
@wire detector
|拍次|現態|x|y|次態
|1|S0|1|0|S1
|2|S1|0|0|S2
|3|S2|1|1|S1
|4|S1|0|0|S2
|5|S2|1|1|S1
到實驗室逐位送入 10101。若只在第 3 拍命中，先檢查命中後是否誤回 S0。再試 1101，看看第一個多出來的 1 有沒有讓電路錯過後面的 101。`,
 recap:['等價狀態對每個輸入都有相同輸出，並轉往相同或等價的次態。','先寫規格和狀態表，再化簡、編碼、選正反器、求輸入與輸出式，最後驗證。','重疊偵測要保留仍可當開頭的結尾。101 命中後回 S1。'],
 check:['從 S0 開始輸入 110101，哪幾拍會偵測到 101？','第 4、6 拍。第二個 1 讓電路留在 S1，第 4 拍命中後也回到 S1，所以後面的 01 又能湊出一次 101。']
},
{
 title:'暫存器與串列運算',desc:'逐拍搬移資料，用一個全加器完成多位元加法。',ref:'6-1、6-2、6-6',min:18,vid:[16,17,18,19],lab:3,
 en:{"title":"Registers and Serial Arithmetic","idea":"A serial adder processes one bit pair per clock cycle and stores the carry for the next cycle.","question":"Registers A and B initially contain 1011 and 0010. Both shift right, with the old A₀ fed into the leftmost bit of each. What are their contents after two shifts?","reason":"After one shift, A = 1101 and B = 1001. The next bit shifted out of A is also 1, so A = 1110 and B = 1100."},
 body:`# 四個位元如何同時寫入
一個 D 型正反器能存一個位元。把四個正反器的 CLK 接在一起，就能在同一個有效邊緣把四位元資料 P₃P₂P₁P₀ 寫進**暫存器**（register）。以下把左端 A₃ 當**最高位**（most significant bit, MSB），右端 A₀ 當**最低位**（least significant bit, LSB）。
若要在時脈持續跳動時保住資料，可以在每個 D 端前放一個二選一**多工器**（multiplexer, MUX）。Load＝1 就選外部資料，Load＝0 就把自己的輸出接回來。第 i 位的接線可寫成
=Dᵢ ＝ Load · Pᵢ ＋ Load′ · Aᵢ
@wire load
# 通用移位暫存器的四條路
在**通用移位暫存器**（universal shift register）中，讓每個 D 端也可以選左鄰或右鄰的舊值。四選一多工器用兩條控制線決定資料來源。取 A＝1010、右移補入 R＝1、左移補入 L＝0、並列輸入 P＝0011。每列都從相同的 A 開始。
|模式 Mode|動作 Action|新的 A₃A₂A₁A₀|結果
|00|保持 Hold|A₃ A₂ A₁ A₀|1010
|01|右移 Shift right|R A₃ A₂ A₁|1101
|10|左移 Shift left|A₂ A₁ A₀ L|0100
|11|平行載入 Parallel load|P₃ P₂ P₁ P₀|0011
@wire shiftMux
**右移**（shift right）時最右位移出，從左補一位。**左移**（shift left）則相反。若要把整個字清成 0000，另用清除訊號。不同電路的模式編號可能不同，考試先讀題目的控制表。
# 例題｜只用一條資料線複製四個位元
A、B 都右移，把 A 的輸出 A₀ 同時接回 A 左端和 B 左端。每拍先圈出**舊 A₀**，再把這個值填進兩個暫存器的最高位，其餘各位一起往右一格。
@wire copySerial
|拍數|本拍送出的位元|A|B
|初值|—|0110|1001
|1|0|0011|0100
|2|1|1001|1010
|3|1|1100|1101
|4|0|0110|0110
四拍後 A 繞一圈回到原值，B 已取得原本的 A。傳 N 位元，這種**串列傳輸**（serial transfer）需要 N 拍。若有 N 條資料線可以同時取樣，**平行傳輸**（parallel transfer）只要一拍。
# 例題｜用四拍算 0111 ＋ 0011
兩個暫存器從最低位開始送出 a、b。每拍重用同一個**全加器**（full adder），將和 s 從左端移回 A，並用一個 D 型正反器保留進位 c，起始 c＝0。三個輸入中有奇數個 1，和位就是 1。至少有兩個 1，下一拍就要進位。
=s ＝ a ⊕ b ⊕ c　　c⁺ ＝ ab ＋ ac ＋ bc
@wire serial
|拍數|a、b、舊 c|和 s|新 c|移位後 A
|1|1、1、0|0|1|0011
|2|1、1、1|1|1|1001
|3|1、0、1|0|1|0100
|4|0、0、1|1|0|1010
依時間讀到 0、1、0、1，最早送出的是最低位，寫回一般高位在左的格式就是 1010，即十進位 10。若最後 c＝1，算無號數的完整結果時要把它放在最左端。
# 讀懂 Verilog 的移位
以下片段用行為模型描述四種動作。假設 q 是四位元 reg，p 是四位元輸入，r、l 是兩側的串列輸入。
~always @(posedge clk or negedge clr_n)
~  if (!clr_n) q <= 4'b0000;
~  else case (sel)
~    2'b01: q <= {r, q[3:1]};
~    2'b10: q <= {q[2:0], l};
~    2'b11: q <= p;
~    default: q <= q;
~  endcase
負緣清除可立即歸零。其餘操作在正緣更新，大括號把位元串接，q[3:1] 取舊資料的高三位。若改用結構模型，可把四個多工器各接一個 D 正反器，接線就照模式表逐欄決定。
>在時脈觸發的區塊使用非阻塞指派 <=。同一個邊緣先讀各級舊值，再一起更新。這也是手算移位表時要整列算完才換列的原因。`,
 recap:['N 位元暫存器使用 N 個正反器。平行載入需 1 拍，逐位串列傳輸需 N 拍。','右移從左補，左移從右補。先找舊的移出位，再看它接到哪裡。','串列加法先算最低位，重用全加器並用正反器保存進位。'],
 check:['A＝1011、B＝0010 同時右移，舊 A₀ 送到兩者左側。兩拍後各為何？','第一拍送出 1，得到 1101、1001。第二拍舊 A₀ 仍為 1，所以 A＝1110、B＝1100。']
},
{
 title:'漣波計數器',desc:'從負緣觸發推算除頻、逐級延遲與 BCD 計數。',ref:'6-3、6-6',min:16,vid:[20,21,22],lab:4,
 en:{"title":"Ripple Counters","idea":"In a ripple counter, a change at one stage can trigger the next stage. The delays add up along the chain.","question":"A six-stage binary ripple counter advances from 011111 to 100000. Each stage has a propagation delay of 15 ns. How long does the last stage take to settle?","reason":"All six stages must toggle in sequence. The total delay is 6 × 15 ns = 90 ns."},
 body:`# 想像里程表進位
個位由 9 轉到 0，才帶動十位進一格。二進位只有 0 和 1，當最低位由 1 回到 0，左邊一位就要翻轉。沿用這條規則，就能把幾個只會翻轉的正反器接成**漣波計數器**（ripple counter）。
把每級 T 固定為 1，或把 JK 的 J、K 都設成 1。假設全是負緣觸發，外部 CLK 只進入最低位 Q₀，Q₀ 接到 Q₁ 的時脈端，Q₁ 再接到 Q₂ 的時脈端。各級由不同訊號觸發，因此稱為**非同步計數器**（asynchronous counter）。
@wire ripple
|外部下降緣次數|Q₂Q₁Q₀ 穩定值|這一拍的動作
|0|000|先清零
|1|001|Q₀ 上升
|2|010|Q₀ 下降，觸發 Q₁ 上升
|3|011|Q₀ 上升
|4|100|Q₀、Q₁ 先後下降，Q₂ 上升
接下來是 101、110、111、000。每級收到兩次有效邊緣才完成一個高低週期。若外部是 8 MHz，則 Q₀、Q₁、Q₂ 依序為 4、2、1 MHz。這種**逐級除二**（divide by two at each stage）適用於完整的二進位循環。
# 例題｜上數還是下數
把前級 Q 改接成 Q′，保留負緣觸發。Q′ 下降就等於 Q 上升。由 000 開始，第一拍 Q₀ 上升帶動 Q₁ 上升，再帶動 Q₂ 上升，穩定後是 111。第二拍只把 Q₀ 降到 0，得到 110。這正是二進位向下數。
>先確認時脈腳有沒有小圓圈，再追前一級接的是 Q 還是 Q′。若換成正緣觸發，以上兩種接法的方向會對調。
# 例題｜為什麼會短暫讀到錯誤數字
假設每級從接到有效邊緣到輸出改變都要 12 ns。四位元上數器即將由 7 進到 8，觀察同一個外部下降緣後的變化。
|相對時間|Q₃Q₂Q₁Q₀|發生的事
|觸發前|0111|穩定在 7
|12 ns|0110|Q₀ 歸零
|24 ns|0100|Q₁ 歸零
|36 ns|0000|Q₂ 歸零
|48 ns|1000|Q₃ 變成 1
中途的 0000 可能讓「偵測零」的**解碼器**（decoder）誤發脈波。若只考慮正反器且每級延遲相同，最壞穩定時間為 n × tₚ。七級各 12 ns 就要 84 ns，並非每一拍都要等這麼久。
# 讓每一位只數到 9
**BCD**（binary-coded decimal） 用四位元代表一個十進位數字。十種狀態需要四級，因為 2³＜10≤2⁴。要從 1001 回到 0000，可在四位元漣波上數器加低有效**非同步清除**（asynchronous clear）。以 Q₃ 為最高位，Q₀ 為最低位。
=CLR_n ＝ (Q₃ · Q₁)′
@wire asyncBcd
從 0000 出發，第一次讓 Q₃ 和 Q₁ 同時為 1 的值是 1010。NAND 輸出立刻變低，四級一起清零。因此 1010 只在清除過程短暫出現，不算第十一個穩態。實體電路還得確認清除脈寬足夠。也可用 JK 回授直接控制各級翻轉，參見 Q4 113 非選第 4 題。
將個位、十位、百位各做成一個 BCD 計數器，低位數字每次從 9 回到 0 才觸發高一位。這樣 099 的下一拍是 100，999 的下一拍是 000，共 1000 種穩定組合。
# 用 Verilog 看出觸發關係
假設 q0、q1 是兩個一位元 reg，以下兩級都有低有效非同步清除。
~always @(negedge clk or negedge clr_n)
~  if (!clr_n) q0 <= 0; else q0 <= ~q0;
~always @(negedge q0 or negedge clr_n)
~  if (!clr_n) q1 <= 0; else q1 <= ~q1;
第二段等的是 q0 下降，所以第一級先變，第二級才有機會翻轉。這個模型沒有指定元件的實際延遲，模擬中的邏輯先後不會直接顯示上例的 12 ns。`,
 recap:['負緣觸發且前級 Q 接下級時脈，二進位向上數。改接 Q′ 則向下數。','沿最長的觸發路徑加總延遲，中間編碼可能造成短暫誤判。','BCD 每位穩態只用 0000 到 1001。串接時，低一位回捲才讓高一位加一。'],
 check:['六級完整二進位漣波上數器由 011111 變為 100000。若每級延遲 15 ns，幾 ns 後最後一級才穩定？','90 ns。外部邊緣先觸發第一級，後面還有五次逐級傳遞，共需 6 × 15 ns。']
},
{
 title:'同步計數器設計',desc:'找出進位和借位條件，再加入載入、保持與十進位回捲。',ref:'6-4、6-6',min:18,vid:[23,24,25,26],lab:5,
 en:{"title":"Synchronous Counter Design","idea":"All flip-flops share a clock. The control logic determines which bits will toggle at the next active edge.","question":"A four-bit up counter is at 1111. Count = 1, Load = 1, P = 0011, and Clear = 0. Using the control table, find the next state and the carry request.","reason":"Load takes priority over Count. The counter loads 0011, and the carry request is 0 because no count occurs."},
 body:`# 把進位條件放在時脈邊緣之前
觀察 0111 加一成為 1000。最低位每拍都要翻，其餘某一位只有在它右邊全是 1 時才會收到**進位**（carry）。若先用 AND 閘判斷哪些位元該翻轉，再用同一條 CLK 觸發所有正反器，就得到**同步計數器**（synchronous counter）。
以下把狀態由左到右寫成 A₃A₂A₁A₀，**計數致能**（count enable）為 E。用 T 正反器時，T＝1 就翻轉。若改用 JK，將 J 和 K 一起接到同一個 T 條件即可。
|控制端|向上數|向下數
|T₀|E|E
|T₁|E A₀|E A₀′
|T₂|E A₁ A₀|E A₁′ A₀′
|T₃|E A₂ A₁ A₀|E A₂′ A₁′ A₀′
@wire syncUp
向下數時，只有右邊全是 0 才需要向該位**借位**（borrow）。用 U＝1 表示向上，U＝0 表示向下，可在兩欄之間選擇。以第二高位為例，將兩種情況各自寫出再取 OR。
=T₂ ＝ E(U A₁ A₀ ＋ U′ A₁′ A₀′)　　A₂⁺ ＝ A₂ ⊕ T₂
把上圖的 T₂ 單獨拿出來。若想讓它既能上數也能下數，可以把原本接到 T₂ 的 AND 閘換成下圖。最右邊的線接回原來的 T₂ 腳，時脈接法保持不變。
@wire direction
# 例題｜從 1011 走一拍
E＝1、U＝1。右邊兩位都是 1，所以 T₀、T₁、T₂ 都是 1。但 A₂＝0 擋住了往最高位的進位，故 T₃＝0。把四位元的翻轉條件一次算完，再與現態做 XOR。
=1011 ⊕ 0111 ＝ 1100
反過來從 1100 向下數，最低兩位為 00，T₃T₂T₁T₀ 又是 0111，恰好回到 1011。同步接法省去逐級傳遞時脈的等待，仍需留時間給組合邏輯計算。
# 載入、計數與保持，誰優先
一個四位元上數器可以用多工器選擇下一筆資料。下表假設 Clear 高有效且非同步，**平行載入**（parallel load）優先於計數，也就是 Load 優先於 Count。X 代表這條輸入在該列不影響結果。
|Clear|Load|Count|動作
|1|X|X|立即清零
|0|1|X|下個正緣載入 P
|0|0|1|下個正緣加一
|0|0|0|保持
例如目前為 1111，P＝0101。Load、Count 同時為 1 時，下一拍先載入 0101。此後放開 Load，保持 Count＝1，再下一拍才是 0110。若想在真正回捲時通知高一級，應同時檢查計數有效和目前全 1。
=進位請求 ＝ Clear′ Load′ Count A₃ A₂ A₁ A₀
# 例題｜把模 16 改成同步 BCD
先寫 0 → 1 → … → 9 → 0 的狀態表，再逐位比較現態與次態。只要兩位不同，對應的 T 就填 1。以下挑出最容易漏的幾列，假設每拍都計數。
|現態|次態|T₃T₂T₁T₀
|0001|0010|0011
|0111|1000|1111
|1000|1001|0001
|1001|0000|1001
由 9 進到 0 時，A₁ 必須保持為 0，最高位則得翻轉。限制在有效 BCD 狀態時，一組符合需求的接法如下。
=T₀ ＝ 1　　T₁ ＝ A₃′ A₀
=T₂ ＝ A₁ A₀　　T₃ ＝ A₀(A₃ ＋ A₂ A₁)
>同步 BCD 在現態為 9 時就準備好下一拍的 0。若沿用非同步清除電路的想法，等到現態 10 才決定歸零，會多數一拍。
# 用 Verilog 指定控制優先序
以下是四位元同步上數的片段。q 與 p 各四位元，clear 可非同步清零，其餘操作等正緣。
~always @(posedge clk or posedge clear)
~  if (clear)      q <= 4'd0;
~  else if (load)  q <= p;
~  else if (count) q <= q + 4'd1;
若沒有任何條件成立，q 保留原值。要改成能自行回復的 BCD 版本，可將計數那一行的右式換成 (q >= 4'd9) ? 4'd0 : q + 4'd1。如此即使曾載入 10 到 15，下次有效計數也能回到 0。`,
 recap:['共用 CLK。向上數看低位是否全 1，向下數看低位是否全 0。','先看清除與載入優先序，再算翻轉。T＝Q ⊕ Q⁺，也可令 J＝K＝T。','同步 BCD 在現態 1001 時準備 0000，次態直接回到 0。'],
 check:['四位元上數器目前為 1111，Count＝1、Load＝1、P＝0011、Clear＝0。按本課控制表，下一拍狀態及本拍進位請求為何？','狀態載入 0011，進位請求為 0。雖然四位全為 1，Load＝1 使這一拍沒有執行計數。']
},
{
 title:'環形與強生計數器',desc:'比較三種時序訊號產生法，學會兩輸入解碼與無效狀態修正。',ref:'6-5、6-6',min:18,vid:[27,28,29,30],lab:6,
 en:{"title":"Ring and Johnson Counters","idea":"A ring counter feeds the last bit back directly. A Johnson counter feeds back its complement.","question":"A Johnson counter starts at ABCE = 0000. What is its state after six clock pulses? Which two-input AND gate detects this state in the normal cycle?","reason":"The counter reaches 1111 after four pulses, then 0111 and 0011. Only 0011 has B = 0 and C = 1 in this cycle, so use B′C."},
 body:`# 先找出重複的路徑
計數器是一種按預定順序轉換狀態的暫存器。只要依序走過 N 個不同狀態再回到起點，就稱為**模 N**（modulo N） 計數器。狀態編碼可以跳號。例如 000 → 010 → 011 → 110 → 100 → 000，共五種狀態，從 000 走七拍等於先繞一圈再走兩拍，停在 011。
若每圈只在某一狀態發出一次脈波，輸入頻率 f 就變成 f／N。這就是**除頻**（frequency division）。輸出每 N 拍亮一拍，高電位所占比例稱為**工作週期**（duty cycle），此處為 1／N。
# 環形計數器讓一個 1 輪流移動
想讓四盞指示燈每拍換下一盞亮，可以用**環形計數器**（ring counter）。用四個共用 CLK 的 D 正反器，按 A、B、C、E 順序串接，把最後一級的 E 直接接回 A 的輸入。啟動時預設 A＝1，其餘清為 0。
@wire ring
=ABCE　1000 → 0100 → 0010 → 0001 → 1000
每次恰有一位為 1，稱為**獨熱碼**（one-hot）。每一位就能直接控制一盞燈。k 級有 k 個正常狀態，不需要再解碼。若全部清為 0，每次送回的仍是 0，燈就不會亮。
# 強生計數器改用反相回授
現在把最後一級的 E′ 接回第一級，得到**強生計數器**（Johnson counter），也稱**扭環計數器**（twisted ring counter）。以 0000 起步，每拍把 E 的反相值補在最左端，其餘各位右移。
@wire johnson
=A⁺ ＝ E′　　B⁺ ＝ A　　C⁺ ＝ B　　E⁺ ＝ C
|拍數|現態 ABCE|下拍補入 E′|只在本列為 1 的解碼式
|0|0000|1|A′E′
|1|1000|1|AB′
|2|1100|1|BC′
|3|1110|1|CE′
|4|1111|0|AE
|5|0111|0|A′B
|6|0011|0|B′C
|7|0001|0|C′E
先用四拍填滿 1，再用四拍填滿 0，第八拍回到 0000。一般 k 級的正常循環長度為 2k。看第 3 拍的 1110，從左向右第一次由 1 轉到 0 的地方在 C 和 E 之間。只要一個兩輸入 AND 計算 CE′ 就能辨認這一拍。
全 0 和全 1 沒有相鄰的轉折，改看首尾兩位。在這八列中，只有 0000 的首尾都是 0，只有 1111 的首尾都是 1。
# 為什麼會卡在錯誤循環
四位元有 16 種編碼，正常強生循環只用 8 種，其餘 8 種為**未使用狀態**（unused states）。若誤入 0100，套用原方程會得到另一圈。
=0100 → 1010 → 1101 → 0110 → 1011 → 0101 → 0010 → 1001 → 0100
這時 CE′ 對 0010 也會亮，原先的解碼條件就失去唯一性。除了啟動時確實清零，也能修改 C 級的輸入，讓電路自行返回正常循環。
=C⁺ ＝ (A ＋ C)B
@wire repair
只有 A、B、C＝010 時，新式子才會把原本應移入的 1 改成 0。正常八列沒有這個組合，故完全不受影響。異常的 0100 則會直接回到 1000。用 Verilog 表示修正後的一拍，可在時脈區塊中寫成
~{a,b,c,e} <= {~e, a, (a | c) & b, c};
# 例題｜需要八個輪流有效的時序訊號
|做法|正反器|解碼方式
|二進位計數|3 個|3 對 8 解碼器
|獨熱環形|8 個|直接取各級輸出
|強生計數|4 個|8 個兩輸入 AND
二進位用最少的儲存位元，環形省下解碼，強生則每個時序輸出只需檢查兩條線。上表假設可直接取得各級的正反相輸出。
>題目若改成 12 個時序訊號，強生需要 6 個正反器和 12 個解碼閘。二進位則需要 4 個正反器另加模 12 控制，否則會多出四個計數值。`,
 recap:['獨熱環形直接回授，k 級有 k 個正常狀態，先放入一個 1。','強生反相回授，從全 0 進入 2k 個正常狀態，用相鄰轉折或首尾解碼。','正常狀態之外也要驗算次態，才能判斷電路是否能自行回復。'],
 check:['ABCE 從 0000 開始做強生計數。第六拍是什麼狀態？哪個兩輸入 AND 可辨認它？','第 4 拍先填滿為 1111，第 5 拍 0111，第 6 拍 0011。只有這一列 B＝0 且 C＝1，解碼式是 B′C。']
}
];
