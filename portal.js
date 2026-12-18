"use strict"

const portalFetch = (...args) => window.speFetch ? window.speFetch(...args) : window.fetch(...args)

const views = new Map([...document.querySelectorAll("[data-panel]")].map(view => [view.dataset.panel, view]))
const navigationLinks = document.querySelectorAll(".launcher-tabs [data-view], .portal-sidebar [data-view]")
const pagesOrigin = "https://survival-project-einherjar.github.io"
const portalUrl = new URL("https://spe.tailc3f34e.ts.net/register/portal/")
const pagesHome = location.origin === pagesOrigin && ["/", "/index.html"].includes(location.pathname)
window.speLocalPortal = location.origin.startsWith("http://127.0.0.1:") && location.pathname.startsWith("/portal/")
const publicMemberPortal = location.origin === portalUrl.origin && location.pathname.startsWith(portalUrl.pathname)

const portalNews = {
  announcements: [
    {
      slug: "chest-fusion-reward-events", date: "2026-12-05", title: "寶箱隨機事件、合成公告、怪物獎勵浮動與拍賣場上線",
      body: ["以下內容已於 2026-12-05 上線。",
        "寶箱隨機事件：每開一個寶箱都會獨立抽一次倍率，結果只會是其中一種，不疊加。2 倍彩金 25%、2.5 倍彩金 10%、3 倍彩金 1%、10 倍彩金 0.1%，其餘 63.9% 為原本的彩金。開出 10 倍時全頻道公告「『系統』玩家：xxxx，開出10倍彩金寶箱！」。",
        "裝備合成公告：等級合成成功到 8 等或 9 等時全頻道公告，格式為「『系統』玩家：玩家名稱，成功合成水魔8！」。目前兩種公告都以系統公告的顏色顯示，綠字與紅字的區分會在之後的更新加入。公告中的裝備簡稱為火魔、水魔、土魔、風魔，以及火、水、土、風開頭的劍、杖、斧、弓、甲、垂、鞋、盾。",
        "怪物獎勵調整：關卡小怪的獎勵改為在同一段內隨機浮動，每隻有高有低。前半段與後半段各自的總額不變，頭目不受影響，多人時仍依各玩家造成的傷害比例分配。",
        "拍賣場：大廳的個人商店搜尋開放上架與購買。上架 7 天、無需手續費、每人最多 10 件，兩個伺服器共用同一份清單。",
        "各項機率與規則可在「生態」分頁查看。"],
    },
    {
      slug: "portal-access", date: "2026-12-02", title: "會員資訊與免費裝備",
      body: ["使用遊戲登入帳號與密碼登入官網，同一瀏覽器可保留登入狀態 7 天。左側會顯示遊戲 ID、公會、職稱及四色精靈卡數量。",
        "每個帳號可在會員頁免費領取一套 SP 裝備與寵物。魔法、武器與防具固定 Lv.9、黃金力量 365 天。四張卡片都無法轉讓。領取後若已在遊戲中，重新進入頻道即可更新背包。"],
    },
    {
      slug: "website-navigation", date: "2026-12-01", title: "官網導覽與社群入口",
      body: ["上方可切換首頁、公會、會員、商城與贊助。左側提供遊戲下載、裝備卡圖鑑與 Discord，方便查詢遊戲資料或加入社群。"],
    },
  ],
  updates: [
    {
      slug: "spe-0-1-8", date: "2026-12-18", title: "0.1.8｜05 關獎勵調整，關底王佔 90%",
      summary: "地牢、森林、火焰的 05 關，前段小怪佔 4%、後段小怪佔 6%，剩下 90% 集中在關底王。",
      body: [
        "地牢、森林、火焰的 05 關，從新手到史詩難度都適用。整關的怪物經驗與彩金，前段小怪合計佔 4%、後段小怪合計佔 6%，關底王佔 90%。寶箱和精靈卡另外計算。",
        "以整關 250,000 彩金為例，前段小怪共 10,000，後段小怪共 15,000，擊倒關底王可分配 225,000。這是全隊分配前的金額，個人加成、等級壓縮與上限另計。",
        "組隊時，每隻怪物分開計算。所有關卡的一般怪，有打到的隊員按有效傷害比例分 80%，沒打到的隊員平分 20%。05 關的關底王則改為 90% 和 10%。如果全員都有輸出，就按有效傷害比例分配全部獎勵。",
        "例如 8 人打火龍，5 人有造成傷害、3 人沒打到。以上面的 225,000 彩金計算，5 人按傷害比例分 202,500，其餘 3 人每人分到 7,500。",
        "客戶端更新｜請關閉遊戲和啟動器，再開啟 SPE.exe 自動更新。確認啟動器右下角顯示 0.1.8，即可進入遊戲。",
        "公會加成｜只要還有另一位會友在線，經驗與彩金就各增加 20%。不同頻道也算，多位會友在線不會重複加成。",
        {
          type: "field-quota",
          title: "交流房精靈卡｜每小時領取上限",
          intro: "為了減少單人開房後上鎖的情況，鼓勵大家一起交流，房內有 2 人就適用多人上限。",
          columns: ["房內實際人數", "一般玩家", "持有花豬"],
          rows: [
            ["單人（1 人）", "所有房型皆為 180 張", "350 張"],
            ["多人（2～8 人）", "6 人房 200 張、8 人房 220 張", "400 張"],
          ],
          example: "以一般玩家為例，8 人房只有自己時，上限為 180 張。第 2 人加入後，上限就提高到 220 張，不用等到滿房。",
          note: "同一小時內，換房或切換頻道都會共用配額。可至「遊戲生態」查看綁定與可交易張數。",
        }
      ],
    },
    {
      slug: "spe-0-1-7-r8", date: "2026-12-17", title: "0.1.7-r8 更新",
      summary: "寵物會自動追交流房精靈、交流房精靈卡改為每分鐘入帳一次、寵物每波最多吃 3 隻精靈、對戰擊殺當下獲得精靈卡、花豬加倍範圍擴大、付費加值後的新手黃金力量裝備可交易。",
      body: [
        "請關閉遊戲後重新啟動 SPE 更新。如果自動更新未完成，可從下載頁重新安裝最新版。本次保留帳號、背包與任務進度。",
        "交流房的寵物現在會自動追蹤並拾取場地上的精靈。寵物與人物共用同一套精靈卡規則與上限，同一隻精靈只會計算一次。",
        "交流房精靈卡改為每分鐘入帳一次：每個帳號約每 60 秒入帳一次，由人物或寵物先拾取到的那隻精靈給卡，小、中、大、巨型分別為 3、4、5、5 張，持有花豬加倍（最多 10 張）。冷卻期間拾取的精靈不會給卡，也不會累積到下一次，離開交流房同樣不會累積。每小時上限維持單人 200、多人 220、花豬 400 張。寵物每一波最多吃 3 隻精靈，吃滿後會回到主人身邊，把剩下的留給其他人（需更新到最新客戶端）。",
        "開服禮包的 7 日黃金力量卡用在裝備上後，該裝備在黃金天數期間不能交易，天數用完即恢復可交易。若之後付費加值天數（商店加值或使用購買的黃金力量卡），從使用 7 日黃金力量卡的那一刻起滿 7 天即可交易，不必等加值的天數用完。",
        "對戰擊殺玩家時，當下頭上會顯示並獲得 2 張隨機屬性的精靈卡，每場每人最多 20 張。這些卡是從該場完成獎勵的精靈卡預先發放，結算時會扣除已領取的部分。AI 對戰房不適用。",
        "花豬加倍調整：持有花豬時，任務關卡擊殺怪物與對戰擊殺玩家獲得的精靈卡皆為 2 倍，頭上直接顯示 x2，且加倍的部分不受關卡獎勵上限限制。",
        "遊戲 ID「GM」保留給官方使用，無法註冊。",
        "尚未更新的 r7 客戶端仍可登入遊玩，但寵物不會自動追蹤精靈，建議儘快更新。"
      ],
    },
    {
      slug: "spe-0-1-7-r7", date: "2026-12-16", title: "0.1.7-r7 更新",
      summary: "交流房精靈拾取即時入帳、我的卡片精靈卡可交易數量提示、寶箱隱形修正。",
      body: [
        "請關閉遊戲後重新啟動 SPE 更新。如果自動更新未完成，可從下載頁重新安裝 r7。本次保留帳號、背包與任務進度。",
        "交流房精靈改為拾取當下入帳，拾到什麼屬性就得到該屬性的精靈卡。小、中、大、巨型分別為 1、2、3、5 張，持有花豬加倍。取消 90 秒結算與隨機配額，每小時上限維持單人 200、多人 220、花豬 400 張。",
        "交流房內不再顯示登記與入帳訊息。離開交流房回到大廳後，系統頻道會顯示一次本次獲得的精靈卡總數。",
        "拾取精靈時，頭上依張數顯示 1 至 5 張卡片，超過 5 張時顯示卡片與倍數。",
        "「我的卡片」將滑鼠移到水、火、土、風精靈卡圖示上，會顯示可交易與綁定的張數。",
        "修正部分寶箱在特定方向下沒有圖像、看不到也打不到的問題。",
        "系統頻道的過關獎勵訊息過長時會自動縮短，避免顯示不完整。",
        "交易規則調整：用綁定彩金或綁定精靈卡購買、合成的裝備不再綁定，可以交易；先前因此被綁定的裝備已解除。綁定彩金本身仍不能直接與玩家交易。",
        "使用綁定的黃金力量卡後，該裝備在黃金力量期間不能交易，黃金力量結束後恢復可交易。",
        "GM 系統禮物贈送的精靈卡為綁定，可用於合成與商店消費，不能交易。",
        "300 關任務暫時關閉超時後的死亡階段。",
        "超級銀幣調整：經驗加成改為 1.5 倍，彩金維持 3 倍並受關卡上限限制，不再增加任務精靈卡。",
        "金豬調整：彩金為原始彩金的 3 倍且不受關卡上限限制；同時持有超級銀幣時，兩者的彩金相加。",
        "尚未更新的 r6 客戶端仍可登入遊玩，但不會顯示精靈卡提示與新的拾取卡片顯示，建議儘快更新。"
      ],
    },
    {
      slug: "spe-0-1-7-r6", date: "2026-12-15", title: "0.1.7-r6 更新",
      summary: "火焰 04 王房三箱、300 任務過門與寶箱、交流房精靈卡及裝備合成更新。",
      body: [
        "請關閉遊戲後重新啟動 SPE 更新。如果自動更新未完成，可從下載頁重新安裝 r6。本次保留帳號、背包與任務進度。",
        "火焰 04 三種王房版型都保留左、上、右三個固定寶箱。王房寶箱維持 1 倍彩金。",
        "300 任務的第 5、15、25 關，依此類推至第 295 關，單人也會出現八個寶箱。調整傳送門重複觸發與換關計時，降低換關異常的機會。",
        "交流房每 30 秒出現一波精靈，拾取登記後每 90 秒結算一次。多倍精靈出現率下調，每小時卡片上限維持不變。",
        "所有裝備的金卡從 +6 升到 +7，成功率由 40% 提高至 50%。黑卡維持 20%。",
        "Chat 新增全服在線人數，包含商店中的玩家。系統頻道的過關獎勵與任務等級提升訊息改為繁體中文。",
        "官網「生態」可查目前的合成機率、交流房精靈和擊殺獎勵。儲值頁會自動更新訂單狀態，Gank 仍需回填交易編號並等候核對。"
      ],
    },
    {
      slug: "spe-0-1-7-r5", date: "2026-12-15", title: "0.1.7-r5 更新",
      summary: "請重新下載主程式。更新暗黑妖精登入封面，修正大亂鬥獎勵、COIN 顯示及永久寵物卡。",
      body: [
        "請先關閉遊戲與啟動器，再從下載頁重新下載並安裝主程式。",
        "登入畫面與轉場同步換上暗黑妖精與獨眼巨人的封面。",
        "生存模式的經驗顯示與實際入帳一致，保留每人每 60 秒最多計入 15 次擊殺的限制。死亡競技擊倒敵方可獲得經驗與彩金。",
        "修正結算時將 CASH 餘額顯示為 COIN 的問題。永久活動寵物不再顯示 6000 天。"
      ],
    },
    {
      slug: "spe-0-1-7-r4", date: "2026-12-15", title: "0.1.7-r4 更新",
      summary: "暗黑妖精登入封面、商城降價、生存模式計分調整與跨頻道公會名單。",
      body: [
        "換上暗黑妖精與森林巨人的登入封面，修正部分合成費用顯示及額滿頻道的進入提示。",
        "調降多項商城商品的 CASH 售價，金豬維持 100,000 CASH。",
        "生存模式採原始計分，每位玩家每分鐘最多計入 15 次擊殺。",
        "更新 AI 對戰的名稱顯示、配裝及觀戰處理，公會名單可顯示跨頻道在線狀態。",
        "開服禮包的黃金力量卡加上閃爍金框，精靈卡加上銀框。"
      ],
    },
    {
      slug: "spe-0-1-7-r3", date: "2026-12-15", title: "0.1.7-r3 更新",
      summary: "0.1.7-r3：聊天視窗新增「即時」頻道與頻道顯示設定、造型幣圖字統一為 COIN、修正彩金禮物金額、顯示方式預設改為 GDI。",
      body: [
        "聊天視窗新增「即時」頻道：你所在房間與關卡內的對話會顯示在這裡，離開房間後自動清空；隊伍訊息只有同隊看得到。",
        "聊天設定新增每個頻道的「顯示」開關，可以隱藏不想看的頻道（預設全部顯示）；隱藏的頻道仍會接收訊息，但不亮紅點、不響鈴。",
        "聊天視窗的所有設定（隱藏頻道、透明度、時間顯示、通知、視窗大小與位置、上次所在頻道）都會記住，下次開啟不用重設。",
        "介面上原本寫「造型幣」的圖字統一改為 COIN：玩家資訊、頻道移動、無限模式結算、活動圖示與商店的 COIN 購買鍵；COIN 不足時的訊息改為「COIN 不足○枚。」。",
        "修正收到彩金禮物時，視窗金額固定顯示 4364 的問題，現在顯示實際收到的金額。",
        "遊戲顯示方式預設改為 GDI，解決部分電腦開啟遊戲黑屏的問題；更新後第一次啟動會自動切換一次，之後仍可用 SPE-Display-Mode.bat 改回 Auto。",
        "支援不同體型的場地精靈與 30 秒顯示。",
        "已安裝的玩家開啟啟動器即可自動更新；全新安裝請下載 0.1.7-r3 主程式。"
      ],
    },
    {
      slug: "spe-0-1-7-r2", date: "2026-12-15", title: "0.1.7-r2 更新",
      summary: "0.1.7-r2：造型卡賣出改顯示 COIN、寵物卡不能賣給商店、等級合成顯示真實成功率，並調整合成機率、開房房號與真人對戰中離規則。",
      body: [
        "賣出造型卡時，確認視窗第二行改為「可獲得○○ COIN。」，數字就是這次賣出實際拿到的 COIN。",
        "寵物卡不能賣給商店：卡片資訊裡的 SELL 按鈕會變成灰色，按了不會有任何反應。玩家之間的交易、個人商店、拍賣、裝備與出戰都不受影響。",
        "卡片商店的賣卡說明同步更新，不再把寵物卡列為可賣出的卡片。",
        "修正大廳玩家名單「公會」分頁最上方的公會名稱，中文公會名不再顯示成亂碼。",
        "等級合成視窗的「升等級」改為顯示這張卡真正的成功率（黑卡與金卡不同，+6 以上不再一律顯示 100%）。",
        "等級合成失敗時，公告改為「等級合成失敗，卡片等級不變。」，並顯示這次退回的精靈數量。",
        "等級合成機率恢復原廠設定：+6 升 +7 為黑卡 20%、金卡 40%，+7 升 +8 為 10%／20%，+8 升 +9 為 5%／10%；+5 以下仍是 100%。+6 以上失敗時退回這次花費的一半精靈。",
        "開房間時，一律使用目前最小的空房號。",
        "修正王者之路一開局就當機的問題；國王離開時由還站著、席位最前面的玩家接任。",
        "單人 AI 對戰完賽後可正常獲得 COIN。",
        "修正賣卡被拒絕時畫面卡住、無法操作的問題。",
        "公會名單會列出同一頻道所有在線的成員（在房間或對戰中也算）；成員登出時會從名單移除並顯示離開通知。",
        "真人對戰中離規則：第一次中途離開會收到提醒；10 分鐘內第二次中途離開，1 小時內無法加入或建立真人對戰。因有人中離而結束的對戰不發 COIN，中離的玩家記一敗。任務、大亂鬥與 AI 對戰不受影響。",
        "本次更新隨伺服器維護一起上線。已安裝的玩家開啟啟動器即可自動更新；全新安裝請下載 0.1.7-r2 主程式。"
      ],
    },
    {
      slug: "spe-0-1-7-r1", date: "2026-12-14", title: "0.1.7-r1 更新",
      summary: "0.1.7-r1：活動商店新增惡魔豬與超級神猴，造型卡賣回改為取得造型幣，並修正多項顯示問題。",
      body: [
        "活動商店新增兩隻寵物：惡魔豬（武器卡與防具卡技能發動率提升 10%）、超級神猴（對戰中定時攻擊附近的對手）。",
        "造型卡賣回改為取得造型幣，金額為造型幣售價的兩成；確認視窗與完成訊息會顯示實際取得的數量。",
        "以 CASH 購買造型卡的頁面加上紅字說明，並移除已不適用的贈送說明。",
        "寵物卡的卡片資訊可以切換分頁查看能力。",
        "修正公會佔領伺服器通知，以及數則公會相關系統訊息中的公會名稱亂碼。",
        "登入畫面的帳號欄位可以複製與貼上；登入畫面的官網按鈕改為直接開啟註冊與忘記密碼頁面。",
        "大廳跑馬燈改為遊戲提示。",
        "角色選擇頭像改為滿版顯示，並調整 Aurelli 在玩家資訊中的頭像。",
        "世界聊天視窗新增提醒設定。",
        "修正部分對戰模式的出生位置。",
        "已安裝 0.1.6-r8 的玩家開啟啟動器即可自動更新；全新安裝請下載 0.1.7-r1 主程式。"
      ],
    },
    {
      slug: "spe-0-1-6-r8", date: "2026-12-13", title: "0.1.6-r8 更新",
      summary: "AI 對戰多人同步修正，造型商店購買按鈕與說明文字整理。",
      body: [
        "AI 對戰：多人同房時，AI 角色的位置與擊倒狀態在每位玩家的畫面上保持一致。",
        "造型商店：統一 COIN／CASH 購買按鈕，聖誕魔法帽的能力說明補上中文。",
        "卡片商店：個人商店 II 移到銀卡的組合卡片分頁。",
        "已安裝 r7 的玩家開啟啟動器即可更新；全新安裝請下載 r8 主程式。"
      ],
    },
    {
      slug: "spe-0-1-6-r7", date: "2026-12-12", title: "0.1.6-r7 更新",
      summary: "指南針新增敵方 NPC 指向，修正自由對戰箭頭及五類裝備命中效果。",
      body: [
        "指南針：修正自由對戰中敵方玩家的方向箭頭，並加入敵方戰鬥 NPC 的指向。",
        "裝備技能：修正近戰、遠程武器命中玩家時的混亂、停止回復與禁止移動，以及魔法命中玩家時的毒傷害與攻擊遲鈍。",
        "全新安裝已採用新連線網址。從 r6 升級會保留原連線設定，若尚未搬遷，請至遊戲下載頁執行連線網址更新工具。"
      ],
    },
    {
      slug: "scroll-presets-guide", date: "2026-12-07", title: "卷軸組合使用方式",
      summary: "卷軸商店的 A、B、存按鈕可以把常用卷軸存成兩組，一鍵換上。",
      body: [
        { image: "assets/scroll-presets.png", alt: "卷軸商店視窗，右上角有 A、B、存三顆按鈕", width: 809, height: 558 },
        "卷軸組合，使用方式：",
        "點擊「存」，選擇要儲存的卷軸。",
        "再次點擊 A，即儲存為 A 組。",
        "B 組以此類推。",
        "之後在卷軸商店點擊 A 或 B，就會換上該組已儲存的卷軸。完整說明可在「生態」分頁的「SPE 獨創功能」查看。",
      ],
    },
    {
      slug: "spe-0-1-6-r6", date: "2026-12-11", title: "0.1.6-r6 更新",
      summary: "AI 對戰加入受擊與擊退反應；裝備技能以顏色標示等級；寵物名稱、說明與商城價格調整；公會公告多行文字修正；遊戲內文字欄位可輸入中文。",
      body: [
        "AI 對戰：攻擊 AI 時會有受擊與擊退反應；AI 的名牌與進出房間訊息顯示正確的名字。",
        "裝備技能：最高等級的技能與 36% 發動率以極光綠顯示，次一級的技能與 33% 至 35% 發動率以亮橘色顯示；新取得或合成的武器不會再出現「--傷害」負面技能。",
        "寵物：花豬、魔法企鵝等寵物的名稱與說明改為繁體中文並補上基本特性。持有花豬即可讓取得的精靈變為 2 倍，不必出戰；魔法企鵝在魔法施放失敗時有 50% 不扣 MP。",
        "寵物商店：火龍 2800、雪人 20000、花豬 40000、魔法企鵝 40000、金豬 100000 CASH，排列順序調整。",
        "造型商店：以 CASH 購買的造型卡調整為 40000（髮型與臉部維持 4000）。角色大師卡與角色組下架。",
        "撞牆傷害：改為在受擊數字旁另外顯示一個數字，並會依護甲減傷。火焰地形的岩漿牆與地面噴火傷害減半，岩漿牆與火牆的反彈減少三分之一。",
        "公會公告：修正公告第二行之後的中文顯示成亂碼的問題；每 10 分鐘限發一次的提示改為中文。",
        "遊戲內的文字輸入欄位（房間名稱、送禮收件者等）可輸入與顯示中文。",
        "世界頻「系統」分頁會顯示房間內的系統訊息。",
        "對戰中途離開的確認視窗改為只詢問是否強制退出。",
        "取消 F1 快捷鍵與大廳功能列的 F1 按鈕。",
      ],
    },
    {
      slug: "spe-0-1-6-r5", date: "2026-12-11", title: "0.1.6-r5 更新",
      summary: "修正火焰 04 進入王關時遊戲關閉的問題；卡片商店新增技能合成卡與造型卡的 CASH 購買；新增公會公告指令、怪物撞牆傷害與性別標記。",
      body: [
        "火焰 04：修正進入王關時遊戲關閉的問題，王關怪物等級上限為 32 級。",
        "銀卡商店：第二排上架第 1-1、2-1、2-2 項技能合成卡，各 15000 CASH、每次購買 10 次；等級合成卡 +1 為 30000 CASH，購買多張時各佔一格。",
        "造型商店：第一排以 COIN 購買，第二排以 CASH 購買（近戰、遠程武器 4000，頭盔 2500，盔甲 2800，靴子 2500，髮型與臉部 4000）。「阿凡達」統一稱為「造型」。",
        "公會公告：公會長在聊天列輸入「/公會公告」可開啟公告視窗，同頻道在線的公會成員會收到公告。",
        "任務擊倒怪物的通知改為顯示實際入帳的經驗與彩金。",
        "撞牆傷害：觸發速度降為 50，撞牆後保留原本的反彈，同一次擊退只計一次傷害，其他玩家也看得到傷害數字；怪物被擊退撞牆同樣會受傷，最多為最大 HP 的四分之一，BOSS 為 3%。",
        "重擊停頓：觸發速度降為 75，同一角色停頓後 1 秒內不會再次停頓。",
        "性別標記：大廳與玩家資訊會顯示正確的性別標記，現有會員先一律設為男性，之後開放自行選擇。",
        "字條的收件者與內文可正常輸入與顯示中文；公會公告視窗、造型角色說明、時間獎勵提示改為繁體中文。",
        "角色與怪物名稱統一，我的角色名字條改為「中文名 English」。",
        "墜飾第二技能加入進階指南針；活動系列卡升級時不會重抽技能。",
      ],
    },
    {
      slug: "spe-0-1-6-r4", date: "2026-12-10", title: "0.1.6-r4 調整",
      summary: "撞牆傷害與重擊停頓的觸發速度降低，撞牆受傷時不再出現受擊動作；啟動器按鈕圓角修正，世界頻新增提示音音量。",
      body: [
        "撞牆傷害：觸發速度由 400 降為 200，速度越快傷害越高，最多仍為最大 HP 的四分之一。",
        "撞牆受傷時只扣 HP，不再出現受擊硬直、受擊特效與轉向；HP 歸零時才會倒地。",
        "重擊停頓：觸發的擊退速度由 700 降為 350，停頓長度仍為 0.08 至 0.12 秒。",
        "啟動器：「設定」「開始」與關閉按鈕的圓角外側不再出現深色方角。",
        "世界頻：提醒設定新增「提示音音量」，可調整 0% 至 100%，每個頻道各自記住。",
        "尚未更新的玩家仍使用舊的觸發速度，並可能看到撞牆時的受擊動作；更新至 0.1.6-r4 後即一致。",
      ],
    },
    {
      slug: "spe-0-1-6-r3", date: "2026-12-10", title: "0.1.6-r3 修正與新機制",
      summary: "修正足球中途卡住與倒地不起、對戰準備與中途離開、大亂鬥生存的 10 倍角色；擊退上限提高並加入重擊停頓與撞牆傷害，盾與鎧甲新增第二技能，拍賣場搜尋與寬螢幕畫面調整。",
      body: [
        "對戰模式：房主可以先準備，由最後一位準備的玩家觸發，所有人同時進入地圖；對戰進行中離開的玩家會正常回到大廳。",
        "足球：被擊倒的角色約 4 秒後在開球位置復活，比賽不再因為擊倒而提前結束；賽程分為上半場、下半場、補時與加時賽，整場最長 300 秒。",
        "大亂鬥生存：帶有倍率的角色可以被攻擊，擊倒時依倍率（最高 10 倍）給予分數；經驗與彩金不變。",
        "擊退：速度上限由 700 提高至 2000。擊退速度超過 700 時，被擊中的角色會短暫停頓（0.08 至 0.12 秒）。",
        "撞牆傷害：玩家被擊飛後，以超過 400 的速度撞上牆面會受到傷害，速度越快傷害越高，最多為最大 HP 的四分之一；每次擊飛只計算一次，擊倒算在擊飛者身上。",
        "盾牌與鎧甲的第二技能新增「不動如山」（減少被擊退的幅度，並將攻擊者推開）與「反彈近戰傷害 60%、70%、80%、90%」（自己少受該比例的傷害，攻擊者承受該比例，不會致死）。兩者只在被玩家攻擊時有效；盾牌須在防禦中，鎧甲須在非防禦時。",
        "盾牌第二技能移除沒有作用的技能；已持有這些技能的盾牌已重新抽取第二技能，發動機率與第一技能不變。",
        "卡片文字：「擊退距離」「擊退力」統一為「擊退幅度」。",
        "拍賣場：卡片類型新增「全部」並設為預設，原本空白的選項改為「功能卡」；搜尋間隔由 10 秒縮短為 0.5 秒。",
        "寬螢幕解析度：畫面維持 4:3，兩側改以模糊的遊戲畫面填滿，不再是黑邊。",
        "世界頻：設定新增「提醒效果」，可選擇閃爍（預設）或紅點，會記住選擇。",
        "啟動器：顯示連線延遲與掉包率；遊戲異常關閉時會留下一份記錄（不含帳號與聊天內容），回報問題時可提供給管理員。",
        "穩定性：修正回到選擇頻道畫面時可能閃退的問題，以及伺服器長時間運作後部分資料可能未寫入的問題。",
        "任務進度說明：跟隨其他玩家挑戰較高關卡時，自己的任務進度不會推進；只有通過自己目前進度的關卡才會解鎖下一關。",
      ],
    },
    {
      slug: "spe-0-1-6-r2", date: "2026-12-09", title: "0.1.6-r2 修正與調整",
      summary: "任務怪物等級重訂並加入王房加成、任務改為全員準備才開始，修正大亂鬥生存復活、離線玩家的遊戲 ID、擺攤與阿凡達卡文字，世界頻新增提示音設定。",
      body: [
        "任務怪物等級：01 至 05 關，新手為 17、19、21、23、25 級，英雄為 21、23、25、27、29 級，史詩為 28、29、30、31、32 級；關底王周圍的怪物再加 2 級。",
        "任務開始條件：房間內所有玩家（含房主）都準備後才會進入關卡，由最後一位準備的玩家觸發。",
        "擊殺回復：所有怪物被擊殺都會回復 HP、MP 與 BP；會重複復活的怪物不提供獎勵，但仍有回復。",
        "大亂鬥生存：角色死亡後約 5 秒復活；擊殺 NPC 不再顯示負數的經驗與彩金。",
        "盾牌與鎧甲的第一技能改為各自的技能池；已持有且技能不在新技能池的卡片已重新抽取第一技能，發動機率與第二技能不變。",
        "遊戲 ID：離線的好友與密語對象會顯示自己的遊戲 ID，不再顯示為「玩家」。",
        "伺服器人數通報改由「系統」發出，只通報開放中的伺服器；系統訊息會同步顯示在世界頻。",
        "世界頻：Chat 按鈕尺寸與遊戲內分頁按鈕一致；各頻道的鈴鐺改為開啟提醒設定，可切換提醒紅點、播放提示音與自選提示音（WAV）。",
        "啟動器：設定與開始按鈕在各種狀態下維持圓角。",
        "房間內的房名過長時改以「...」結尾，不再變寬蓋住右側按鈕。",
        "擺攤：招牌上的攤位名稱放大、「開啟商店」按鈕文字重繪，價格與「刪除」按鈕不再重疊。",
        "阿凡達卡：包包的卡片資訊、贈禮與拍賣場購買提示中的名稱與能力值改為繁體中文。",
        "公會徽章：上傳含透明背景的圖片時，遊戲內會保留透明。",
      ],
    },
    {
      slug: "spe-0-1-6", date: "2026-12-08", title: "0.1.6 更新",
      summary: "啟動器新增五種解析度與記憶視窗大小、世界頻改為新的 Chat 按鈕，並修正擺攤、拍賣場、阿凡達價格與模式說明的文字顯示。",
      body: [
        "啟動器設定：解析度可選 1280×960、1600×1200（預設）、1920×1080、2560×1440、3840×2160；寬螢幕尺寸會維持 4:3 畫面並在兩側留黑邊。",
        "記憶視窗大小：選好解析度後再按下「記憶視窗大小」，遊戲會先以該解析度開啟，之後沿用你拖曳調整後的視窗大小與位置；取消後恢復為所選解析度。",
        "世界頻：開啟按鈕改為新的 Chat 按鈕，展開聊天室時顯示為按下狀態，有未讀訊息時右上角會出現紅點。",
        "擺攤與拍賣場：售價、單位與彩金餘額的文字顯示修正。",
        "阿凡達商店：卡片詳情的價格統一顯示為「COIN」。",
        "文字輸入：輸入「%」會顯示為全形「％」；遇到無法顯示的字時會保留前面已輸入的內容。",
        "建立房間時，無限生存Ⅱ、無限封印石、無限王者與英雄模式的說明改為繁體中文。",
        "擊殺回復：任務 300 與其他有怪物的模式，擊殺怪物後會回復 HP、MP 與 BP（練習模式除外）。",
        "AI 團隊對戰：AI 對手改用新的名稱，開場時隨機配備四組頂級裝備之一。",
        "關卡獎勵：新手、英雄、史詩三種難度各有獎勵表，每場上限 300,000（含超銀與寵物加成）。",
        "房間道具：房主設定「禁止道具」的房間，戰鬥中無法使用卷軸。",
        "擊殺通知的彩金改為顯示實際入帳的數字。",
      ],
    },
    {
      slug: "spe-0-1-5-r9", date: "2026-12-07", title: "0.1.5-r9 更新",
      summary: "伺服器整併到第三頻道「艾恩海爾」、新增關卡難度（新手／英雄／史詩）與新的關卡獎勵規則，並修正卷軸商店與佔領公會名稱顯示。",
      body: [
        "頻道調整：伺服器整併為「比約恩」，並移到選頻畫面右側的第三頻道「艾恩海爾」；左側與中間的頻道暫不開放。原有的角色、公會與佔領資料不變。",
        "關卡難度：地宮、森林、火焰任務 1 至 5 的房間，房主可在「開始」右側選擇新手、英雄、史詩。切換難度後其他玩家需重新準備，開始後不可更改。獎勵倍率為新手 100%、英雄 120%、史詩 140%。任務 300 與終關禮包房不開放難度。",
        "關卡獎勵改版：任務 1 至 5 改為每場總額制，由該關全部怪物（含頭目）分配，頭目分得較多，多人時仍依傷害比例分配。任務 1 新手每場總額約 100,000 至 110,000 經驗與彩金，每場略有不同。",
        "元素卡：每人每局有自己的卡池，任務 1 為 25 張，隨關卡進度取得；四種屬性的比例每局不同，各約 15% 至 30%。",
        "怪物等級：任務 1 新手的怪物固定為 15 等，英雄再加 5 等，史詩為 32 等，不再隨房主等級變動。",
        "卷軸商店：A、B 組合可以正常存檔與叫出（先按「存」再按 A 或 B）；卷軸說明改為繁體中文並對齊位置。",
        "修正選頻畫面伺服器清單中，佔領公會名稱顯示為亂碼的問題。",
      ],
    },
    {
      slug: "spe-0-1-5-r8", date: "2026-12-07", title: "0.1.5-r8 更新",
      summary: "商城寵物改價並新增三種寵物、拍賣場取消手續費、新增 AI 團隊對戰房，並修正預設角色更變會退回登入畫面的問題。",
      body: [
        "商城寵物改價：一般寵物 2800、雪人 10000，新增火龍 2500、花豬 15000、企鵝 15000；聖誕老人維持 900。寵物與展示卡只收 CASH。商城價格數字放大，較容易閱讀。",
        "拍賣場（自動商店）取消手續費，賣家實收全部售價。",
        "新增 AI 團隊對戰：開房間選擇對戰、團隊，房名輸入 AI，系統會依玩家人數在對手隊伍加入相同數量的 NPC。此模式不發放經驗與彩金。",
        "修正從頻道退回選頻畫面後，使用「預設角色更變」會被退回登入畫面的問題。",
        "開寶箱開到 2 倍、2.5 倍、3 倍彩金時，自己會看到「開出 N 倍彩金！！」的系統訊息。",
        "合成成功與 10 倍寶箱的公告改用綠色「系統」標籤，與 GM 公告區分。",
        "金豬寵物的擊殺獎勵通知改為顯示實際入帳的 3 倍彩金。",
        "遠程攻擊同時飛行的數量上限由每人 10 發提高為 25 發，連射時較早射出的箭不再提前消失。",
        "大廳的公會排行改為自動更新；佔領公會更換時，名稱與徽章會同時更新。",
      ],
    },
    {
      slug: "spe-0-1-5-r7", date: "2026-12-06", title: "0.1.5-r7 更新",
      summary: "活動商店寵物說明改為繁體中文、新增裝備升等卡，並修正多個對戰與 Enjoy 模式及擺地攤的顯示。",
      body: [
        "活動商店的貓熊、狸貓、神雞、金豬，名稱與基本特性改為繁體中文。",
        "「免費等級合成」改名為「裝備升等卡」：使用後可對一張裝備卡進行一次等級合成，不需彩金與精靈，無條件升級一等。每張可使用 1 次。",
        "大亂鬥生存、自動分隊與死鬥模式修正開局後無法進場的問題。",
        "生存、幸運、幸運魔法、車輪戰、王者之路與無限生存修正玩家之間無法互相攻擊的問題。",
        "打地鼠的獎勵改為結算時依兩隊最後得分分配，結算畫面會顯示獲得的經驗與彩金；分數列改為繁體中文。",
        "擺地攤修正卡片等級、技能與黃金天數顯示錯誤的問題。",
      ],
    },
    {
      slug: "spe-0-1-5-r6", date: "2026-12-06", title: "0.1.5-r6 更新",
      summary: "活動商店改版並新增四種寵物、對戰模式規則修正、公會依頻道佔領，以及會員 SP 裝備改為永久。",
      body: [
        "活動商店改版：新增貓熊、狸貓、神雞與金豬四種寵物，並保留「免費等級合成」卡；原有的其他活動卡已下架。需更新至 0.1.5-r6 才會顯示新的活動商店。",
        "對戰模式修正：擊倒後進入下一回合、各模式的開始條件與隊伍分配、足球進球與戰績記錄已調整，涵蓋開房選單的全部模式。",
        "公會貢獻改為依頻道分別計算，選頻畫面顯示各頻道的佔領公會；原有的公會貢獻已歸零重新累計。",
        "進入大廳時會顯示各頻道目前的線上人數。",
        "會員 SP 裝備改為永久，可隨時在官網更換；會員寵物改為對應顏色的活動史萊姆，同樣為永久。這些卡片無法交易或賣給商店。",
        "世界頻的密語訊息可點選 ID，自動填入密語對象。",
      ],
    },
    {
      slug: "spe-0-1-5-r5", date: "2026-12-06", title: "0.1.5-r5 更新",
      summary: "道具使用視窗改為繁體中文、擴充卡改名、世界頻持續顯示，以及任務關卡中途加入。",
      body: [
        "卡片欄位擴充卡的名稱改為「+6 擴充卡」「+12 擴充卡」，使用時的確認與結果視窗改為繁體中文。",
        "商城道具使用時的其他提示訊息（擴充上限、交易或開店中的限制、刪除卡片、續期確認、造型幣不足等）改為繁體中文。",
        "世界頻的聊天泡泡與聊天室在切換到其他視窗時會持續顯示，遊戲視窗最小化時才會隱藏。",
        "合作關卡開始後，進度在 50% 以內仍可中途加入；超過 50% 後停止加入。Mission 300 維持開始後即停止加入。",
        "管理端新增系統禮物功能，活動獎勵會以遊戲內的禮物視窗發送。"
      ]
    },
    {
      slug: "spe-0-1-5-r4", date: "2026-12-05", title: "0.1.5-r4 更新",
      summary: "拍賣場開放、寶箱隨機倍率、合成公告、怪物獎勵浮動、公會徽章顯示與介面文字更新。",
      body: [
        "個人商店搜尋（拍賣場）開放：可上架卡片與精靈、搜尋、購買與下架；登錄視窗的規則說明與所有提示訊息改為繁體中文。",
        "寶箱彩金加入隨機倍率：2 倍 25%、2.5 倍 10%、3 倍 1%、10 倍 0.1%，開出 10 倍時全頻道公告。",
        "等級合成成功到 8 等或 9 等時全頻道公告。",
        "任務關卡小怪的獎勵改為在同一段內隨機浮動，各段總額不變。",
        "已在官網設定徽章的公會，徽章會顯示在遊戲內的佔領公會與排行位置。",
        "頻道選擇畫面「我的情報」的階級、公會、職稱標籤改用新的點陣字體。"
      ]
    },
    {
      slug: "spe-0-1-5-r3", date: "2026-12-05", title: "0.1.5-r3 更新",
      summary: "聊天泡泡與中文標籤排版、個人商店登錄視窗文字，啟動器公告改為即時同步。",
      body: [
        "房間與戰鬥中的聊天泡泡、關卡提示泡泡改為依中文字寬決定外框大小，文字不再被擠在過窄的框裡。",
        "多處中文標籤不再被過度壓縮，放不下時以刪節號結尾。",
        "個人商店登錄視窗的韓文改為繁體中文，出售金額的數字放大並加上千分位。",
        "啟動器公告改為開啟時向伺服器取得最新內容，不必等下一次更新。",
        "登入畫面的標籤改為跟隨管理端設定。"
      ]
    },
    {
      slug: "spe-0-1-5-r2", date: "2026-12-05", title: "0.1.5-r2 更新",
      summary: "任務擊殺獎勵修正與關卡獎勵分配、加速器卡特效、多處韓文說明翻譯與介面重繪。",
      body: [
        "任務中一擊打倒怪物或寶箱時，原本可能拿不到獎勵，現在會正常發放。",
        "任務關卡的獎勵改為依關卡總額分配：後半段的怪物比前半段多，關底頭目另外計算；每關總額與之前相同。",
        "多人任務的獎勵仍依各玩家造成的傷害比例分配；最後一擊超出怪物剩餘血量的部分不再計入（頭目除外）。",
        "寶箱只發放彩金，不再計入經驗。",
        "骷髏、星星、月亮加速器卡在房間內會送出持有狀態，讓移動特效可以顯示。",
        "卡片商店的宣傳文字、套組名稱與卡片資訊視窗中殘留的韓文說明改為繁體中文。",
        "重繪大廳的公會分頁按鈕、教學模式的通知視窗與按鈕；房間列表的模式字樣右移，不再與房號重疊。",
        "大廳標題列改為依序顯示「佔領公會」、公會徽章與公會名稱；伺服器佔領排行視窗移除升降箭頭，並在公會名稱前顯示徽章。",
        "頻道移動視窗的數值靠右對齊。"
      ]
    },
    {
      slug: "spe-0-1-5", date: "2026-12-05", title: "0.1.5 更新",
      summary: "任務 300 休息關、商城套組贈品、等級合成卡上架，阿凡達改以 COIN 計價。",
      body: [
        "不可能任務 300 加入休息關換關，全員準備後才能開始；進房提示改由伺服器送出。",
        "大廳房間列表會顯示正確的人數與進行中狀態。",
        "任務中重生的怪物只有第一次擊倒會發放獎勵。",
        "商城的個人商店 II 套組與擴充卡套組，購買後會發放內容卡、贈送的合成卡與四色精靈；套組名稱與說明改為繁體中文。",
        "等級合成卡在商城套組分頁上架，售價 20000 彩金，每張可使用 2 次。",
        "阿凡達商品改以 COIN 計價，價格欄顯示 CO。COIN 的取得方式之後開放，在此之前阿凡達商品暫時無法購買。",
        "黃金力量加值確認視窗改為繁體中文，等級合成視窗的數字放大並靠右對齊，聊天區系統訊息補上繁體中文。",
        "購買套組後，精靈數量會在重新登入後更新。"
      ]
    },
    {
      slug: "spe-0-1-4-r2", date: "2026-12-04", title: "0.1.4-r2 更新",
      summary: "同步官網與會員入口下載，修正重複啟動提示。",
      body: [
        "啟動器偵測到同一桌面已開啟彩虹冒險時，會先顯示繁體中文提示，可切回既有視窗繼續遊玩。",
        "官網與會員入口已同步提供 0.1.4-r2 主程式及 Launcher 更新檔。"
      ]
    },
    {
      slug: "spe-0-1-4", date: "2026-12-04", title: "0.1.4 更新",
      summary: "修正不可能任務 300 多人換關，更新遊戲原生泡泡和公告設定。",
      body: [
        "不可能任務 300 多人通關時，房主與隊員會收到相同的關卡結算與換關通知。",
        "調整人物聊天泡泡的繁中文字寬與置中，並翻譯任務限制提示。",
        "GMApp 可將公告停止設定套用到全部頻道。",
        "有限期黃金裝備會依實際經過時間扣除天數，離線期間也會計入。",
        "公會會長可在官網預覽、上傳、更換或移除遊戲徽章。",
        "頻道選擇畫面的階級、公會與職稱欄標更新。",
      ]
    },
    {
      slug: "spe-0-1-3-r16", date: "2026-12-04", title: "0.1.3-r16 更新",
      summary: "修正五種競技與任務練習的結算，恢復公會名次。",
      body: [
        "修正躲避雪球、打地鼠、賽跑、象徵佔領與冰上曲棍球的計分或結算流程。",
        "任務練習擊倒 12 名對手後會觸發勝利結算。",
        "角色名牌恢復顯示公會名次，伺服器佔領視窗統一使用綠色進行中圖像。"
      ]
    },
    {
      slug: "spe-0-1-3-r15", date: "2026-12-04", title: "0.1.3-r15 更新",
      summary: "修正大廳公會、角色名牌與任務回復，更新官網 Cash 試算。",
      body: [
        "大廳顯示當週排行第一名的公會，公會名稱及角色名牌的中文顯示已調整。",
        "史萊姆的普通類型會沿用任務怪物的資源回復。",
        "世界頻齒輪選單移除最大化，可拖曳邊框調整大小。",
        "官網 Cash 試算更新為 USD$1／$3／$6／$15 對應 800／2,800／6,000／16,000 Cash。"
      ]
    },
    {
      slug: "spe-0-1-3-r14", date: "2026-12-04", title: "0.1.3-r14 更新",
      summary: "調整超銀與技能合成卡，更新官網和圖鑑的美元標價。",
      body: [
        "商城超銀保留購買、效期與加成，取消每日贈送 SP。官網會員自選 SP 可照常領取。",
        "弓與杖移除石像皮膚，現有受影響裝備會重抽合法技能並保留發動率。",
        "技能合成卡與套組依照網頁版的價格和效果調整。",
        "圖鑑修正擊退幅度與火鞋加速度，官網 Cash 檔位與雙站 PayPal 贊助採美元標價。"
      ]
    },
    {
      slug: "spe-0-1-3-r13", date: "2026-12-03", title: "0.1.3-r13 更新",
      body: ["修正森林、地牢與火焰各 5 關的任務結算。通關後會顯示擊倒數、經驗與彩金，並返回原房間。",
        "修正任務開局及角色出生資料重送時造成的進度重置或倒退。",
        "火焰 05 依原生 170 點進度目標判定結束並進入結算。",
        "修正大亂鬥死亡競技在一方隊伍全滅後卡住的問題，對戰可正常進入下一輪。",
        "修正會重生的任務怪物再次擊殺時，HP、MP、BP 回復可能漏發。",
        "整合 r12 公會修正，包含角色公會名牌、大廳與排行顯示，以及擊殺和離開頻道時的公會點數。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r11", date: "2026-12-03", title: "0.1.3-r11 更新",
      body: ["修正 WinForms 聊天室的游標、文字輸入與齒輪設定，並整理分頁和輸入區。",
        "離開大廳的確認視窗標題重繪為「頻道移動」，柔化字緣並保留原本的圖示與英文副標。",
        "公會分頁的加成提示改為「公會上線加成 ×1.2」。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r10", date: "2026-12-03", title: "0.1.3-r10 更新",
      body: ["登入後的頻道選擇畫面會顯示遊戲 ID。修正大廳、玩家資訊、返回頻道時的公會同步及公會排行。",
        "戰鬥時未開啟聊天欄會暫停中文組字，開啟聊天欄即可繼續使用輸入法。聊天欄會保留原本的中英模式。",
        "聊天室改採 WinForms 介面，保留世界、交易、公會、密語，以及個別通知、泡泡與 F1 重開。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r9", date: "2026-12-03", title: "0.1.3-r9 更新",
      body: ["世界頻改為獨立程序，由 SPE.exe 隨遊戲啟動。泡泡可按右鍵關閉，在遊戲內按 F1 重新顯示。",
        "新後端將修正交流房重進後介面消失，以及五個訓練關卡的載入流程。",
        "新版後端將同步官網公會、成員職位及排名。新建公會與自訂幹部稱號需符合遊戲內的 Big5 長度限制。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。伺服器修正於正式服切換後生效。"],
    },
    {
      slug: "spe-0-1-3-r8", date: "2026-12-03", title: "0.1.3-r8 更新",
      body: ["卡片商店的現金加值與卡片詳情的點數儲值會用 Windows 預設瀏覽器開啟官網商城。",
        "調整世界頻聊天室的滑鼠處理，改善收合成泡泡及在卡片商店操作時的遊戲頓挫。",
        "Launcher 右下角顯示完整版本 0.1.3-r8。官網排名已列出現有公會，遊戲內公會資料及獎勵待後端切換後生效。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r7", date: "2026-12-03", title: "0.1.3-r7 更新",
      body: ["浮動聊天室的世界、交易、公會與密語可分別設定通知，分頁和收合泡泡會顯示未讀紅點。",
        "改善遊戲原生輸入框與舊式注音的相容性，小型遊戲封包可由啟動器即時送出。",
        "加速魔鞋與火杖三連射可在效果持續期間再次觸發，成功時會刷新持續時間。",
        "裝備技能改為單次判定，實際發動率最高 36%。交流房重進修正、新合成機率和舊卡超標數值調整，將於正式服切換後生效。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r6", date: "2026-12-03", title: "0.1.3-r6 更新",
      body: ["浮動聊天室新增世界、交易、公會與密語分頁，對應同步大廳的一般、買賣、公會與悄悄話。",
        "公會訊息依公會成員資格顯示，密語僅對發送者與收件者顯示。",
        "裝備合成支援靴子的獨立規則。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r5", date: "2026-12-03", title: "0.1.3-r5 更新",
      body: ["修正世界頻視窗閃爍，以及齒輪、收合和文字輸入無法操作的問題。登入後即可在選頻畫面開啟世界頻。",
        "遊戲登入可選擇記住密碼，下次在登入畫面按一下即可登入。",
        "金鐘罩在效果持續期間仍可再次判定發動，成功時會重新計算持續時間。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r3", date: "2026-12-03", title: "0.1.3-r3 更新",
      body: ["世界頻在選頻畫面就能開啟，泡泡只保留對話圖示，並修正單擊與拖曳的判定。",
        "聊天室改用精簡工具列，可在齒輪設定中最大化或調整透明度。透明度降到 0% 時，背景會完全透明，聊天文字仍可閱讀。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3", date: "2026-12-03", title: "0.1.3 更新",
      body: ["新增跨頻道的世界頻聊天室。點擊遊戲左下角的淺藍泡泡可展開或收合，並可拖曳移動、調整寬高與透明度。進出房間、商店或返回選頻畫面時，聊天室會保留。",
        "聊天室預設鎖定在遊戲內，可設定跨程式置頂，並提供六款莫蘭迪配色與自訂色。",
        "世界頻顯示遊戲 ID 與臺灣時間。世界頻與以下玩法修正於伺服器切換後生效。",
        "修正技能合成抽回原結果卻仍扣除技能卡次數的問題。沒有其他合成結果時會保留卡片次數與合成費用。",
        "修正團隊對戰中，同隊擊殺會扣除隊友剩餘命數的問題。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-2", date: "2026-12-03", title: "0.1.2 更新",
      body: ["修正森林任務 01 取得最後一顆水晶後卡在關卡內的問題。通關後可查看 KO、經驗與彩金結算，並返回原本的房間。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r9", date: "2026-12-03", title: "0.1.1-r9 更新",
      body: ["修正玩家資訊的高級角色頭貼尺寸，保留原有圓角與邊框。",
        "修正六種免費技能合成卡的效果與扣除次數，並更新技能合成的繁體中文介面。",
        "測試期間，已領取會員 SP 裝備的玩家可在官網更換魔法、武器、防具與技能。儲存時若角色仍在線，系統會先將角色下線。儲存完成後請離線等待 15 秒再進入遊戲。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r8", date: "2026-12-03", title: "0.1.1-r8 更新",
      body: ["啟動器加寬「關閉／50%／100%」按鈕，統一按鈕樣式，並將人物置頂的勾選框移到文字右側。",
        "遊戲客戶端加入天使紫史萊姆的魔鞋效果，並補上多張寵物卡的 F8 繁體中文說明。",
        "雪人的任務怪物經驗與彩金加成將隨後端切換生效。已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r7", date: "2026-12-03", title: "0.1.1-r7 更新",
      body: ["修正任務隊友的攻擊判定、寵物名稱對齊與關卡進度顯示。卡片合成與活動商城技能禮包說明已改為繁體中文。",
        "邀請名單、交流房入場、活動技能卡和退回頻道的伺服器修正會在正式服切換後生效。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r5", date: "2026-12-03", title: "0.1.1-r5 更新",
      body: ["修復交流房卡在待機的問題，並將三連射加入法杖與弓的第二技能。",
        "密語使用遊戲 ID 並正確顯示繁體中文。點擊自己的 ID 可開啟玩家資訊，主角頭像與動態預覽使用高級角色。",
        "修正繁中房名與黃金力量卡出售，練習模式和地圖情報已翻譯。GMApp 可直接選擇玩家裝備技能。",
        "官網會員裝備與裝備圖鑑已新增 SP 卡框及閃爍效果。已有遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1", date: "2026-12-02", title: "0.1.1 更新",
      body: ["Launcher 可獨立檢查並套用簽章更新。登入畫面新增 0.1.1 版本標記，遊戲資料夾內可切換 Launcher 圖示。",
        "SP 裝備進入關卡後會正常套用魔法、武器和防具效果。綁定的裝備仍無法交易。",
        "交流房修正玩家碰撞和招式命中，房內仍可交易。升級或洗技後，Lv.2 以上的裝備會有兩個特殊技能。",
        "面交可混合交換裝備卡、寵物卡、精靈與彩金。成交後同步更新雙方背包與餘額。",
        "GMApp 可調整裝備技能名稱、素質範圍及發動率。儲存後於兩個頻道完整重啟時生效。",
        "大廳提示可由伺服器設定開關與間隔。"],
    },
    {
      slug: "spe-0-1-0", date: "2026-12-02", title: "0.1.0 更新",
      body: ["舊版 Launcher.exe 會自動更新並開啟 SPE.exe。新安裝完成後，可直接使用 SPE.exe 啟動遊戲。",
        "啟動器設定可儲存解析度、閃爍特效和人物置頂。預設關閉閃爍特效、開啟人物置頂。",
        "官網會員的裝備選擇改為懸浮小視窗，可在欄位旁捲動查看卡片。"],
    },
    {
      slug: "equipment-and-results", date: "2026-12-02", title: "0.0.9 修正更新",
      body: ["退出頻道的結算使用高階角色動畫。已修正以持有的黃金力量卡儲值時的繁中提示與等待問題。",
        "森林 01 結算會顯示 KO、經驗及彩金，房間快捷選卡會列出符合房間限制的裝備。"],
    },
    {
      slug: "home-and-server-status", date: "2026-12-01", title: "首頁公告、更新與公會排名",
      body: ["公告與更新支援獨立連結，可以直接開啟單篇內文。公會排名採台灣時間，以本週累計積分排序。",
        "開服電腦的玩家入口可查看登入服務及兩個開放頻道的實際連線狀態。"],
    },
    {
      slug: "guild-titles", date: "2026-12-01", title: "公會幹部與個人稱號",
      body: ["個人稱號由本人設定。會長可任免幹部，也可授權副會長設定幹部及幹部稱號。",
        "幹部稱號和個人稱號在名單中分開管理、並列顯示。"],
    },
  ],
}

function makeFieldQuota(item) {
  const section = makeNode("section")
  section.className = "news-field-quota"
  const intro = makeNode("p")
  intro.append(makeNode("strong", item.intro))
  const table = makeNode("table")
  table.setAttribute("aria-label", item.title)
  const head = table.createTHead().insertRow()
  for (const label of item.columns) {
    const th = makeNode("th", label)
    th.scope = "col"
    head.append(th)
  }
  const body = table.createTBody()
  for (const [label, normal, pet] of item.rows) {
    const row = body.insertRow()
    const th = makeNode("th", label)
    th.scope = "row"
    row.append(th, makeNode("td", normal), makeNode("td", pet))
  }
  section.append(makeNode("h2", item.title), intro, table, makeNode("p", item.example), makeNode("p", item.note))
  return section
}

function makeNewsBlock(item) {
  if (item.type === "field-quota") return makeFieldQuota(item)
  if (typeof item === "string") return makeNode("p", item)
  const figure = makeNode("figure")
  figure.className = "portal-figure"
  const image = makeNode("img")
  image.src = item.image
  image.alt = item.alt
  image.width = item.width
  image.height = item.height
  figure.append(image)
  return figure
}

const bossUpdate = portalNews.updates.find(entry => entry.slug === "spe-0-1-8")
if (bossUpdate) portalNews.announcements.unshift(bossUpdate)

function makeNode(tag, text) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  return node
}

for (const list of document.querySelectorAll("[data-news-list]")) {
  const category = list.dataset.newsList
  for (const news of portalNews[category]) {
    const row = makeNode("li")
    const link = makeNode("a")
    link.href = "#" + category + "/" + news.slug
    const when = makeNode("time", news.date)
    when.dateTime = news.date
    link.append(when, makeNode("span", news.title))
    row.append(link)
    list.append(row)
  }
}

function homeNewsView(requested) {
  const [category, slug, extra] = requested.split("/")
  if (!slug || extra !== undefined || !Object.hasOwn(portalNews, category)) return requested
  const news = portalNews[category].find(entry => entry.slug === slug)
  if (!news) return category
  document.querySelector("#news-entry-title").textContent = news.title
  const date = document.querySelector("#news-entry-date")
  date.textContent = news.date
  date.dateTime = news.date
  document.querySelector("#news-entry-body").replaceChildren(...news.body.map(makeNewsBlock))
  document.querySelector("#news-entry-back").href = "#" + category
  return "news-entry"
}

function setRankings(ranking, emptyMessage) {
  const formatter = new Intl.NumberFormat("zh-TW")
  for (const dest of document.querySelectorAll("[data-rankings]")) {
    if (!ranking?.length) {
      dest.replaceChildren(makeNode("p", emptyMessage))
      continue
    }
    const table = makeNode("table")
    const headings = table.createTHead().insertRow()
    for (const text of ["排名", "公會", "本週積分", "會長"]) {
      const header = makeNode("th", text)
      header.scope = "col"
      headings.append(header)
    }
    const body = table.createTBody()
    ranking.forEach((entry, index) => {
      const row = body.insertRow()
      for (const text of [String(index + 1), entry.name, formatter.format(entry.points), entry.leader || "—"]) {
        row.append(makeNode("td", text))
      }
    })
    dest.replaceChildren(table)
  }
}

const serverRows = document.querySelectorAll("#server-status [data-server]")
const serverIcons = new Map()
const serverMotion = matchMedia("(prefers-reduced-motion: reduce)")
const serverCounts = new Intl.NumberFormat("zh-TW")
let serverIconTimer

function drawServerIcons(phase = 0) {
  clearTimeout(serverIconTimer)
  let animated = false
  for (const row of serverRows) {
    const canvas = row.querySelector("canvas")
    const frames = serverIcons.get(row.dataset.status)
    canvas.hidden = !frames?.length
    if (canvas.hidden) continue
    const frame = serverMotion.matches ? 0 : phase % frames.length
    canvas.getContext("2d").drawImage(frames[frame], 0, 0)
    animated ||= frames.length > 1
  }
  if (animated && !serverMotion.matches && !document.hidden) {
    serverIconTimer = setTimeout(() => drawServerIcons(phase + 1), 240)
  }
}

async function decodeServerGif(encoded) {
  const data = Uint8Array.from(atob(encoded), character => character.charCodeAt(0))
  if (typeof ImageDecoder === "function") {
    const decoder = new ImageDecoder({ type: "image/gif", data })
    try {
      await decoder.tracks.ready
      const frames = []
      for (let frameIndex = 0; frameIndex < decoder.tracks.selectedTrack.frameCount; frameIndex++) {
        const { image } = await decoder.decode({ frameIndex })
        frames.push(image)
      }
      return frames
    } finally {
      decoder.close()
    }
  }
  return [await createImageBitmap(new Blob([data], { type: "image/gif" }))]
}

async function showServerArt() {
  // Embedded copies from assets/server-* keep the public portal's existing same-origin proxy policy.
  const titleArt = `
    iVBORw0KGgoAAAANSUhEUgAAALgAAAAhCAYAAABqWmFMAAARLklEQVR42u2caXgUVRaG36ruru50Z4OwJc0iO4gKQRNEICyGKKAgwigKAwrCAAIKEhjUETcQ
    gUFBQARkFHADRkANaCJL2BelWQUCkUUaCEvI3umq7qr50Z2QnQhBcOzvefiRqnvPrTr93XPP/e4pwAcffPDBBx988MGHmwmjtcWLIdZGShVrQyXY2iTZZG0+
    wueVvzaE/5cXkazhNQwoZx5rF6abOLIDH33xE0tW7vtdNlRENRPLy0773ndN1ubz/cl+TkQr0UcaAgLaNW1qCFomlk9y7fsGGq0tpgaQ/ZKIKpZm04mEEblU
    2xoC2ZjXu9A9LNttShEfWAy41ptxRApoqAhaFpZ5ufZ9w03WFrP8yRohogka4MDvgIyhvWy3XSnDpzX9yN0poYS6ETMVDHucSANlu+2EZA1/JoDsBTrceoAc
    TMdkpCjZbjv/pyb4mLjL2vUMNKNbiHCTCf6sGceiGeM78GzvcEa/tZahfSNoXK9KuW081H8xmw9nqm50jxpQ4vo8WJuFU3oUa/fd+iQGjV/F1hXP0aBO5TJt
    Phu7kuUb7Sjon9Lj+qJrZFWWz3myxLbTF2xl2vytTBjWjhcHti6xzZR5m3nn4z3kYhwA/GbB8a0BxQIgI6EB77zQhmH9IngmdiUrPGMPNOBa9Fi7UJbO6MXn
    q/cz+u3v0RCQMZxxYOok223HivgzyIic1KyWX7WvP3qK/YfPM/TVb8lxKKiIODDSsJoeW9ywfH8UhRPpsgPTg7Ldtu9WEVz8I8h9o33Lia6S4KJzm/q43Cpr
    E4/fiE/urqiHynYoebG4cQW/b21grh6X5cSm0exdMxw9Smlt2xS90LtLM7atGMRD94fVtODYL1nDmxdI9e7yI/dw3ar6ap/N7E3lIBOff3OAKpXMxC/uz/IP
    ehMWoObbeqRTI1J2jyv0b+uK5zDgCgGm3coIrv+95Jw1JOa6Bho1Pz7fTkVHc8kaHmBAebTNvbWoGRpIwpZkrqQ7iHpyUbn6z5/cnR6dm5R6/4NPd/L27ESa
    1K9C4pcDi91v1Gkm6ZnOQteWz3mSqMg6nE3JRPPEkdySbAJ06dCQT6b1LGb3mdiVrN14rKw2ta7XZ1t/OsXIAa1Y+l5v+r64whS/8+xWrOGNgab+ZP3QM7qh
    ODk2mpBgM4u/3kvEPWE8//dImjWqhl4nsmJuH4a/9l2hFa1QaiAIKBjyJuLtS/CKIHde31Hz4/NtVjDJnzSiGPv1uAeAxJ0nGd4vkokvdLhmxzdmbqyQB5Ax
    IKEgigJh1QNo3rQGiuLm5Nl0VMwAl2+n3PTcpWz6jFrOl7P+RvOmNVi/87QFWAC0NYiIYwe3IcehcDT5NJJBR1pGLnOX7iLp18vc37ImXaIaEmCRALD4GYrv
    FTQNEfVmrFwVQ/CKInZRkld0NJes4aIe978a1gqgR0xTz2ZRrdhsaOSAVowc0KrMNjpUPnu/N9Ft6uVf27z7FE4FNFCBc7/XZklRvezcSsOIXOiahRyAQSUw
    kHMXMmnfZ5H3+UGHu4sbXa4DY5mrX/LpVD5btd+zUq05RPfoxqTsHleojVvVCGs17ZZPZH15SVkQIfc88LsGubx/W6nRvALQ34/c2rFDOqITr86VuUt3MXfp
    rnKnKDcKBT3L4g7y4AP1yHbI7D+SwtjJP5CrGQAOAc6b+UOGVvUvRjKAIz+OpFKQX6FrT/e4h6e9q10eXp72I7OX/YIb3ZZcVR8dGuzH4YSRpY43Zd5m3vt4
    OyMmxjFiYlypPgHct30OXhIS1wTSvmvGVQe9NKZYm8n/nnGzpcHKRuRZHSJq0uvhOwvdc6FDh7tMmUgrp4h0rRwcwIST1QlHWJ1wpNB1IyIyhmo63Ev9yWHT
    rlNUj5harH/92pVZveApunVsRPfBn/POh5sBeKJbM2KHtGXOkl18ssLmHQvc6N5S0GffBLduBqILrkK9h3+Vf/OxmKZ8NOlRACp7J0HClmSeHL2abE8qVhSn
    /5QEL0juP4LMpWUPOtwBDz7gSQs2bD9Bx9Z1vS/m5r1XHy4WqQri/UXb84lUnghdGpLWv1DqvfBHPuRIilpdj5tBT7Rkcmx0meNUrWzh2Ibi9t4d35l3x3cG
    4MOlu5kwcysKeoMLPXWj3ivU9vUXOjKsXwQATaI/uLpReeQuZk3sSma2TKNOMwulcpJkwIXk2U4UQLuIOth3jEVR3FzJyOXdUvxlwEUwGUVlQhyY5v8pCX6b
    oKETIzM/2YEk6Tj666V8gt8OcKsaKRezUAm4KfYNuCQ9rrJlSswo6DHhxFojEIAAi0SjuiHsTnbgRpe3S87DmULhfPcpnhq1HItZws+op0uHRsXG6Ny2frH0
    6OSZNCJ6LsQBMcCUPxXBi+bUtxDL3Yh905wCL0/7kQG9WpTYqOvApfx84OzVH6RdfZbO6HXtTZsgFIpQpWF1whF6dG7CwHGriNuQlJ/7ZucouFQBQHOhE5as
    OsDHy/bk96tS2czCKT1oHV6L5WsOMWFqApnZHqa98Oz9jB/ajpNnrvDmrETiNx8vFHFdmNHj5l8joq65WfVsQFWs1a9OtIh7rNiSj14luEfG/BKIF9EIDjB5
    0iGjnjb31aZ1eC2i29YnrFrxyZqwJZl+o/9b4oGCiNrxVhJE/DOHb9luWw3EX8kVcGAqs20WFtIILC1PLApBAEwmfb7ikbJ7XKn598YdJwDo2LouLnTUDA2k
    UpAfB46m4PK4OM2NjouyHzmYUBF5LKYpiV8MRJbd9PzHF4yYGEdmtpynHTPzPzt4qP9i7Ocz+XR6T3atGsIbL3Ykuk09qoVYkIqoJddAmh43Le4M9UwOt0rP
    mKZInoOh12S7TZDtNj/ZbnsWqCch077VHQBYawQyOTYanU5k9Ftr+eDTnVdTENmzfwwONCFJnoli0Iv0iG7Cxi+epUd0E4woSNbwHn+qCH6jKkpRjN2VXqau
    Nz0ySNDOTNaEmi+XtCscUFSCqwCYBDTMJkO5Gids+ZW0jFweimqAefqPtL3Xc7ZhO3QuL0La9Lg6+QsOoh+oy0vPtaHlXR6ytW91Rz6ZNmw/QZ9Ryxn1zP28
    8nxUoTFqhQYxtG8EQ/tGcDDpAh37LkZG4u3ZiZw+m860CTG8+u91LPjy50I5uDd6B4dWMdOsYTX2H0nh/MVMYto1oFHtIPaedg6TrOGTZLtNlazhZgOupc3q
    +BM7xHP4OW5KPAmbk3n0wcYkLBmQbzMzy0l2jsySlft4sttd/Lb1JTTNo3+7XCpJJy9zOPkiLs/7RwOrS/Nfp9dX3pCuu/71nqXy47pz8FEzZjBrzJgKUVGm
    RwZdU84ohdzIdtt5yRo+DPiwrP7+/C7BwSyiEepd0t+YuZG5S3eVqqLIiouFX/3M2MFt+FvXZnRp3xCA7zcdx+VxscWIQs+YJgzpc18+ua8HKZey+M9yGzIG
    FPQ4MOFv9hy4pGXkopagDEkodG7bBEGAHzYd59CxC8S0a8BzfVoSO3VjaBbmrsB3wDCgfnaOzM8Hz3L8VCpb95wlgwASd55Acamoqsq+wyms8qpFYyf/wIRp
    61CU4ilcYJWqeZvzA9ci6I1GpNL4cd0EL0juW6iilAtrFvX7vV2qi6jUCQvy7LrOp5OLscwOH33+E/0fb0HskLZUD7FwJPkSx0+n4fKkRO4cTGzcfZb125aR
    tP6FQvJbUICxRCXm+dfiWLH2kCegeKP6m7MSWbH2EE7vxlWHyh01gwE4eyG/LKBANZ2Gn6gw9On7cLlVvvzuAPbzGez95Rz9H2/BkpX72H0saz7W8LqAoKAn
    1WVizOR1XLyUjoaACT0ZWQo1W0/PT0MmDI+izb21GDs5ngNHU1AREVGJadeAlwY/wPgpCWz9JQ0w/AYs9eXgtxfq6HAT3swTaX85dhH1Gq7KyFZ47+PthFb1
    RxQFZn6yA4dLAEgF3tAQOJmqVsjD5eCXp+Gv0uGiedPqno1t8iXcRZ7TiEzPmCY0rBvC6oQjnE+VycGPV6avQxAE3h0fg1nIDRXR3gHmARtSruRiv+Tg8Yfv
    ZMWcJ7i7XhBvvNiRE5tGExVZB0nSI3vzb5fb805xC59i0BMtsVYPoEXTGrw2sj1+nrOtr2W7LcenolQwXOiInZLA6Le/L9sBOhF/b02FdvXYvUXN6hbqWINJ
    TXNwyp5GsCRgMVcq1U6gxcDgp+7N/zuyuZVV8YdRVFdlBf06oDvwTUF9uaSTx4KY82Y35rzZrbTb63S4W9WqbqF501CST6eSmu5Eu6qKeJSaIIlXn48iM1tm
    0pxE0pw6XOg4fDKDafO38M+h7Zjwj7ZMmrdtdBaWzRr0NeE826JhENMnxCAZdBj0IpKkw+xnIDjQRI5DZsq8zUydvwXJoKPlXaFENreS63TRZ+QyBj7R0qO8
    tAhj/d7UwVjDX5HttmyfDl6BUDCQ5ZJKlMsaV4W9a4ZTpDSD8xez0BCRkIN6PeyRHH/YfByLWeKXhJH5pQCyXDjf9LcYmT+5O/VqVWL24p38di6Dt8d0otEd
    IYyYGEfyBecJJ8aYCn7FfUbkB4f3i0IQ4Lt1SeSqumLF/nPfegRrjUBGTIzjQoaWt+njbKbAwmV7uatRdUYPau2pL1mT9JUbXeb9TSvx1ewnsJglxk2J52DS
    BXIcnlLcBe+ULohs2nUSt6rx/qLtzH3rEZ7p1YKte783K+if9hZy/TVVlD8SKiIpV3I4cDSFuxt7lvbMbJkPPt3BxXQFFSMqIl//cJiIe6wsWbmPtIxcdu+z
    c+/dYZw5l87irwvX7zeuG4K/WWLMpO/5bkMyBoOBn/YvYdqEh+jT/W6mLtxZy4lxHkUOUK4nBy+ADm5EFi3bQ9P6VVjw5c/5FY15CA7yQ9M0Js3ZRPy201zK
    EQB2ABM0hB/PZ+t0YybHY9CLNLwjBB1ug4pYWXGpHDiawqZdp/h2w69k48dnq/YTFXkHjeuFYNDrEL2T3eVWyc5RSNx5kk//u5dMLMRtPIbt0Dn2HDqX92XS
    oFtFcOFa1YSlFVt1iH6UjT9+Wy4VpSSC5xVbVUTZrGQNH6rD/WGIJCPLCpJk4LIs4UY3UrbbZhdpe8aIbA3Qy/k5iUHSExpahb2/ZqIipANBYVX8qGrWuJia
    w6UsN4F6GTSNqlWCcOuM/HY2FZOgoGkeI0GBZoIqBXHgVBYaAg3C/MGZhdnix8HT2aiIp4A6wToHuD1ltdmqEScSedd0okiuqsMiaciyC0kycEk2IqJRWXIW
    uqYibgMeqF3VDxO5XM5yc9kheo7MDXK+qmExmzD7+3H8ggsNwQG0lO22I5I1PBaYatJrhAZoVKoUyN5fM1ARaWANwIQTxa2RdF5GQ6BmiJHKZrh4MR1ZceF2
    qwiCgE4nYjEbCQsN4eDJTDKdKmZRITRYT7UaVdj5yyVUBLtst9W8LQleEslvNIIXrCSsIIJ388pcRdFDttu+KdL2PeBFQRDyU468jRKesta/A0OBdhXs65HA
    JCCwguz1Al4DmlPeknV4TLbb1hbwxVQgtki7VKByoUXvxsQIFegv222f3VYqyoxuIUIe+UbNj6+Q8taCdgrarwCsBRZx9auZXOCTUkg/Efhe0zS3y63mkVsG
    tgGdZLvtc6CDl5C/AZcAF6B4fyw7sAeKVBZ5kIjnczcz8A5w3tu2i3clGQyk5Bczwm7gnwWuFRdM4CPgK66W2+YAs2W77Wsg0jtprgAHgQggzvusBXEUeLwg
    ub1nCOOAV/AclG0BHgKs3mdK8vbrDlQFZnv/zi5QAqt5x0r3vucYoC6wHcj0PnfkrSJ3uT86rqhP1v6oD5DLGfUFb50/st3m8imj+P7biBv9cPh2ILYPfy2I
    fxRBfeT2wQcffPDBBx988MEHH3z4/8f/AGz5BQlVMPRdAAAAAElFTkSuQmCC
  `
  const lights = {
    online: `
    R0lGODlhGAAYAIIAAPT/wLjvcIzbZ014oSBXSQopRwcgOQQXKyH/C05FVFNDQVBFMi4wAwEAAAAh+QQAGgAAACwAAAAAGAAYAAAIqwANCBxIsKDBgwMHKFzI
    EGHBAQUiSpw4wKFAiAUOaNyoMWJFhBg5ijzg8WBIkQBEliR4kiOBlyoLfDTQcuPLmzE/Qhx582YAlTozuuxJIIBRjjIvCtVItKhRmB2D2iRqNMBNAVGVurT6
    8inOrDSXHqjqlCsBpFI5VvV6Fq1WkWShug0rVqPZkSvpjjzQFmlSlhH35jQZWDDJv4TrbswLcqJjxBYZSp5psfLBgAAh+QQBFQAIACwHAAgACgAJAIL0/8DF
    +YCM22dNeKEgV0kKKUcHIDkEFysIIgARCBwoMABBggESHkSQ0ODBhgMdMpQIEWLEhhIvZkS4MCAAIfkEARQACAAsBwAIAAoACQCC9P/A3/+gjNtnTXihIFdJ
    CilHByA5BBcrCCIAEQgcKDAAQYIBEh5EkNDgwYYDHTKUCBFixIYSL2ZEuDAgACH5BAEeAAgALAcACAAKAAkAgvT/wPD/sIzbZ014oSBXSQopRwcgOQQXKwgi
    ABEIHCgwAEGCARIeRJDQ4MGGAx0ylAgRYsSGEi9mRLgwIAAh+QQBFAAIACwHAAgACgAJAIL0/8Df/6CM22dNeKEgV0kKKUcHIDkEFysIIgARCBwoMABBggES
    HkSQ0ODBhgMdMpQIEWLEhhIvZkS4MCAAIfkEARUACAAsBwAIAAoACQCC9P/AxfmAjNtnTXihIFdJCilHByA5BBcrCCIAEQgcKDAAQYIBEh5EkNDgwYYDHTKU
    CBFixIYSL2ZEuDAgADs=
  `,
    offline: `
    R0lGODlhGAAYAIIAAPCHkU14oVUqQgopRwcgOQQXKwAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQAGgAAACwAAAAAGAAYAAAIqAAJCBxIsKDBgwMDKFzI
    EGHBAAMiSpwYwKFAiAMKaNyoMWJFhBg5iizg8WBIkQJEliR4kqOAlyoHfCTQcuPLmzE/Qhx58yYAlTozuhQAwCeAnxtlXhSq8eXRok9hdgxq02hUnCSpVnV6
    tGdSrVWfdk35denIqE+Bmj1rlaNSmhFHFsCJtONbuExdjlyZMK5ct3dZ+v3L12BNwDNBTlwc2CHDx4ktSjYYEAAh+QQBFQAGACwJAAgACAAJAILxk5tNeKFV
    KkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJAggYCAgAh+QQBFAAGACwJAAgACAAJAILzn6ZNeKFVKkIKKUcHIDkEFysAAAAA
    AAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJAggYCAgAh+QQBHgAGACwJAAgACAAJAIL4rrNNeKFVKkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwAS
    JjSgEGFDggshPmw4UeJAggYCAgAh+QQBFAAGACwJAAgACAAJAILzn6ZNeKFVKkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJA
    ggYCAgAh+QQBFQAGACwJAAgACAAJAILxk5tNeKFVKkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJAggYCAgA7
  `,
  }
  await Promise.allSettled([
    (async () => {
      const title = document.querySelector(".server-status-title-art")
      const data = Uint8Array.from(atob(titleArt), character => character.charCodeAt(0))
      const image = await createImageBitmap(new Blob([data], { type: "image/png" }))
      title.getContext("2d").drawImage(image, 0, 0)
      image.close()
      title.hidden = false
      title.parentElement.dataset.art = ""
    })(),
    ...Object.entries(lights).map(async ([state, image]) => serverIcons.set(state, await decodeServerGif(image))),
  ])
  drawServerIcons()
  serverMotion.addEventListener("change", () => drawServerIcons())
  document.addEventListener("visibilitychange", () => drawServerIcons())
}

function setChannelStatus(services = {}, players = {}) {
  let changed = false
  for (const row of serverRows) {
    const key = row.dataset.server
    const online = services?.[key]
    const status = online === true ? "online" : online === false ? "offline" : "unknown"
    const count = players?.[key]
    const knownCount = status === "online" && Number.isSafeInteger(count) && count >= 0
    const state = status === "unknown" ? "狀態未知" : status === "offline" ? "離線" : knownCount ? "線上" : "線上・人數未知"
    const label = row.querySelector("[data-server-state]")
    const amount = row.querySelector("[data-server-count]")
    const displayCount = knownCount ? `${serverCounts.format(count)} 人` : "—"
    if (row.dataset.status !== status) {
      row.dataset.status = status
      changed = true
    }
    if (label.textContent !== state) label.textContent = state
    if (amount.textContent !== displayCount) amount.textContent = displayCount
  }
  if (changed) drawServerIcons()
}

async function refreshDashboard() {
  try {
    const response = await portalFetch("./dashboard", { cache: "no-store", mode: "same-origin" }, 3000)
    if (!response.ok) throw new Error("dashboard response")
    const { services, players, ranking } = await response.json()
    setChannelStatus(services, players)
    setRankings(ranking, ranking === null ? "目前無法查詢公會排名。" : "本週尚無公會積分。")
  } catch {
    setChannelStatus()
    setRankings(null, "目前無法查詢公會排名。")
  }
}

function showView(focusHeading = false) {
  const requested = location.hash.slice(1)
  const active = views.get(homeNewsView(requested)) || views.get("home")
  for (const view of views.values()) view.hidden = view !== active
  for (const link of navigationLinks) {
    if (link.dataset.view === active.dataset.panel) link.setAttribute("aria-current", "page")
    else link.removeAttribute("aria-current")
  }
  const heading = active.querySelector("h1")
  document.title = "Survival Project: Einherjar｜" + heading.textContent
  if (focusHeading) heading.focus({ preventScroll: !matchMedia("(max-width: 640px)").matches })
}

function forwardPagesHome() {
  if (!pagesHome || location.hash === "#download") return false
  const target = new URL(portalUrl)
  const requested = location.hash.slice(1)
  const destination = requested === "register/portal/#shop" ? "shop" : requested
  if (views.has(homeNewsView(destination))) target.hash = destination
  location.replace(target.href)
  return true
}

if (!forwardPagesHome()) {
  window.addEventListener("hashchange", () => {
    if (!forwardPagesHome()) showView(true)
  })
  showView()
  showServerArt()
  connectSupport()
  connectShopCashEstimate()
  if (window.speLocalPortal || publicMemberPortal) {
    connectPlayerPortal()
    refreshDashboard()
    window.setInterval(refreshDashboard, 30000)
  } else if (pagesHome) {
    document.querySelector("#login-panel").hidden = true
    document.querySelector("#server-status-portal").hidden = false
    setChannelStatus()
  }
}

function formatSpiritCards(raw) {
  if (typeof raw !== "number" && (typeof raw !== "string" || !/^\d+$/.test(raw))) return "—"
  const count = Number(raw)
  if (!Number.isSafeInteger(count) || count < 0) return "—"
  const tenThousands = Math.trunc(count / 10000)
  return tenThousands ? tenThousands + "萬" + (count % 10000 || "") : String(count)
}

function connectPlayerPortal() {
  const login = document.querySelector("#login-form")
  const loginButton = document.querySelector("#login-submit")
  const loginTitle = document.querySelector("#login-title")
  const loginStatus = document.querySelector("#login-status")
  const loginLinks = document.querySelector("#login-links")
  const logout = document.querySelector("#logout")
  const equipment = document.querySelector("#member-equipment")
  const content = document.querySelector("#guild-content")
  const feedback = element("p", "", "guild-feedback")
  feedback.setAttribute("role", "status")
  content.before(feedback)
  const memberAccess = document.querySelector("#member-access")
  const memberProfile = document.querySelector("#member-profile")
  const signInResult = new URLSearchParams(location.search).get("signin")
  let initialNotice = signInResult === "retry" ? "帳號或密碼有誤，請再試一次。" :
    signInResult === "later" ? "登入服務暫時無法使用，請稍後再試。" : ""
  let busy = false

  function element(tag, text, style) {
    const node = document.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (style) node.className = style
    return node
  }

  function card(title) {
    const section = element("section", undefined, "guild-card")
    section.append(element("h2", title))
    return section
  }

  function button(label, action, options = {}) {
    const btn = element("button", label, "register-button")
    btn.type = "button"
    if (options.danger) btn.classList.add("guild-remove")
    btn.addEventListener("click", action)
    return btn
  }

  function field(title, input) {
    const label = element("label", title)
    label.append(input)
    return label
  }

  function number(min, max, value) {
    const input = element("input")
    Object.assign(input, { type: "number", min, max, value, required: true })
    return input
  }

  function submit(form, label, handler) {
    const btn = element("button", label, "register-button")
    btn.type = "submit"
    form.append(btn)
    form.addEventListener("submit", event => {
      event.preventDefault()
      handler()
    })
  }

  const guildGameTextHint = "最多 12 個半形字元或 6 個中文字，可混用。請使用遊戲支援的 Big5 字元。"

  const emblemWidth = 12
  const emblemHeight = 13

  function emblemCanvas(emblem, className) {
    const canvas = element("canvas", undefined, className)
    canvas.width = emblemWidth
    canvas.height = emblemHeight
    canvas.setAttribute("role", "img")
    canvas.setAttribute("aria-label", "公會徽章")
    if (!emblem) return canvas
    const context = canvas.getContext("2d")
    const image = context.createImageData(emblemWidth, emblemHeight)
    for (let i = 0; i < image.data.length; i += 4) {
      const pixel = parseInt(emblem.slice(i, i + 2), 16) | (parseInt(emblem.slice(i + 2, i + 4), 16) << 8)
      image.data[i] = (pixel >> 11) * 255 / 31
      image.data[i + 1] = ((pixel >> 5) & 63) * 255 / 63
      image.data[i + 2] = (pixel & 31) * 255 / 31
      image.data[i + 3] = 255
    }
    context.putImageData(image, 0, 0)
    return canvas
  }

  async function readEmblem(file) {
    const sizeError = "請選擇不超過 256 KB、寬高各不超過 512 像素的 PNG 圖片。"
    if (file.size < 33 || file.size > 256 * 1024) throw new Error(sizeError)
    const header = new DataView(await file.slice(0, 24).arrayBuffer())
    const width = header.getUint32(16)
    const height = header.getUint32(20)
    if (header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a ||
        header.getUint32(8) !== 13 || header.getUint32(12) !== 0x49484452 ||
        !width || !height || width > 512 || height > 512) throw new Error(sizeError)
    const bitmap = await createImageBitmap(file)
    try {
      const context = emblemCanvas().getContext("2d")
      const scale = Math.min(emblemWidth / width, emblemHeight / height)
      const w = Math.max(1, Math.round(width * scale))
      const h = Math.max(1, Math.round(height * scale))
      context.fillStyle = "#10253a"
      context.fillRect(0, 0, emblemWidth, emblemHeight)
      context.imageSmoothingEnabled = false
      context.drawImage(bitmap, Math.floor((emblemWidth - w) / 2), Math.floor((emblemHeight - h) / 2), w, h)
      const { data } = context.getImageData(0, 0, emblemWidth, emblemHeight)
      let emblem = ""
      for (let i = 0; i < data.length; i += 4) {
        const pixel = ((data[i] >> 3) << 11) | ((data[i + 1] >> 2) << 5) | (data[i + 2] >> 3)
        emblem += (pixel & 255).toString(16).padStart(2, "0") + (pixel >> 8).toString(16).padStart(2, "0")
      }
      return emblem
    } finally {
      bitmap.close()
    }
  }

  function guildEmblemEditor(saved) {
    const section = card("公會徽章")
    const preview = element("div", undefined, "guild-emblem-preview")
    if (saved) preview.append(emblemCanvas(saved))
    const input = element("input")
    input.type = "file"
    input.accept = "image/png"
    const status = element("p", "", "guild-name-status")
    status.setAttribute("role", "status")
    let emblem = null
    const save = button("儲存徽章", () => {
      if (emblem) update("guild-emblem", { emblem })
    })
    save.disabled = true
    input.addEventListener("change", async () => {
      const file = input.files[0]
      emblem = null
      save.disabled = true
      status.textContent = ""
      status.dataset.error = "false"
      preview.replaceChildren(...(saved ? [emblemCanvas(saved)] : []))
      if (!file) return
      try {
        const pixels = await readEmblem(file)
        if (file !== input.files[0]) return
        emblem = pixels
        preview.replaceChildren(emblemCanvas(emblem))
        save.disabled = false
      } catch (error) {
        if (file !== input.files[0]) return
        status.dataset.error = "true"
        status.textContent = error instanceof DOMException ? "無法讀取這張 PNG 圖片。" : error.message
      }
    })
    const actions = element("div", undefined, "guild-actions")
    actions.append(save)
    if (saved) actions.append(button("移除徽章", () => update("guild-emblem", { emblem: null }), { danger: true }))
    section.append(preview, field("選擇圖片", input),
      element("p", "PNG，最多 256 KB，寬高各 512 像素。遊戲顯示 12 × 13 像素，透明區域會填上深藍底色。"),
      status, actions)
    return section
  }

  function guildCreation() {
    const section = card("建立公會")
    const form = element("form")
    const name = element("input")
    Object.assign(name, { type: "text", minLength: 1, maxLength: 12, required: true, autocomplete: "off" })
    const hint = element("p", guildGameTextHint, "guild-name-status")
    hint.id = "guild-name-hint"
    const notice = element("p", "", "guild-name-status")
    notice.id = "guild-name-status"
    notice.setAttribute("role", "status")
    name.setAttribute("aria-describedby", hint.id + " " + notice.id)
    let pending
    const check = button("確認名稱", async () => {
      if (!name.reportValidity()) return
      const value = name.value.trim()
      if (!value) {
        name.setCustomValidity("請輸入公會名稱。")
        name.reportValidity()
        return
      }
      pending?.abort()
      const request = new AbortController()
      pending = request
      notice.textContent = "正在確認公會名稱…"
      notice.removeAttribute("data-error")
      try {
        const response = await portalFetch("./api", {
          method: "POST", mode: "same-origin", redirect: "error", cache: "no-store",
          credentials: "same-origin", signal: request.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "check-guild-name", name: value }),
        })
        const result = await response.json()
        if (pending !== request || !form.isConnected) return
        if (!response.ok) throw new Error(result.error || "暫時無法確認公會名稱。")
        notice.textContent = result.available ? "這個公會名稱可使用。" : "這個公會名稱已有人使用。"
        notice.dataset.error = String(!result.available)
        if (!result.available) name.setCustomValidity(notice.textContent)
      } catch (error) {
        if (request.signal.aborted || !form.isConnected) return
        notice.dataset.error = "true"
        notice.textContent = error instanceof TypeError || error instanceof SyntaxError
          ? "暫時無法確認公會名稱，請稍後再試。" : error.message
      } finally {
        if (pending === request) pending = undefined
      }
    })
    name.addEventListener("input", () => {
      pending?.abort()
      pending = undefined
      name.setCustomValidity("")
      notice.textContent = ""
      notice.removeAttribute("data-error")
    })
    const line = element("div", undefined, "guild-name-line")
    line.append(field("公會名稱", name), check)
    form.append(line, notice)
    submit(form, "建立公會", () => {
      const value = name.value.trim()
      if (value) update("create", { name: value })
      else {
        name.setCustomValidity("請輸入公會名稱。")
        name.reportValidity()
      }
    })
    section.append(form)
    return section
  }

  function guildDirectory(state) {
    const section = card("所有公會")
    section.classList.add("guild-directory")
    const list = element("ul", undefined, "guild-list")
    for (const guild of state.guilds ?? []) {
      const full = guild.full ?? Number(guild.members) >= Number(guild.capacity)
      const approval = Boolean(Number(guild.approval_required))
      const applied = approval && Boolean(Number(guild.applied))
      const row = element("li", undefined, "guild-directory-row")
      const details = element("div")
      const name = element("h3", guild.name)
      if (guild.emblem) name.prepend(emblemCanvas(guild.emblem, "guild-emblem-inline"))
      const count = element("p", `${format.format(guild.members)}／${format.format(guild.capacity)} 人 · ${approval ? "審核加入" : "自動加入"}`)
      if (full) count.append(element("span", "額滿", "guild-capacity-full"))
      details.append(name, count)
      row.append(details)
      if (state.guild) {
        if (Number(state.guild.id) === Number(guild.id)) row.append(element("span", "我的公會", "guild-own"))
      } else {
        const label = full ? "已額滿" : applied ? "已提交申請" : approval ? "申請加入" : "直接加入"
        const join = button(label, () => update("join", { guild: Number(guild.id) }))
        join.disabled = full || applied
        row.append(join)
      }
      list.append(row)
    }
    section.append(list.childElementCount ? list : element("p", "目前尚未建立公會。"))
    return section
  }

  const roles = { leader: "會長", deputy: "副會長", member: "會員" }
  const format = new Intl.NumberFormat("zh-TW")

  async function update(action, args = {}) {
    if (busy) return
    busy = true
    loginButton.disabled = true
    feedback.textContent = ""
    let rendered = false
    try {
      const options = { mode: "same-origin", redirect: "error", cache: "no-store", credentials: "same-origin" }
      if (action) Object.assign(options, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...args }),
      })
      let response = await portalFetch("./api", options)
      let state = await response.json()
      if (!action && response.ok && state.user) {
        render(state)
        rendered = true
        response = await portalFetch("./api", { ...options, method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "refresh" }) })
        state = await response.json()
      }
      if (!response.ok) throw new Error(state.error || "本機玩家服務暫時無法使用。")
      if (action === "login") login.reset()
      render(state)
      if (action && !["login", "logout"].includes(action)) {
        feedback.dataset.error = "false"
        const success = {
          create: "公會已建立。", join: state.guild ? "已加入公會。" : "已提交加入申請，等待會長審核。",
          rules: "公會規則已儲存。", approve: "已核准加入申請。", reject: "已拒絕加入申請。",
          "guild-emblem": args.emblem === null ? "公會徽章已移除。" : "公會徽章已儲存。",
        }
        feedback.textContent = success[action] || "已更新公會資料。"
      }
    } catch (error) {
      const message = error instanceof SyntaxError || error instanceof TypeError
        ? "本機玩家服務暫時無法連線。" : error.message
      if (!action && !rendered) {
        login.hidden = loginLinks.hidden = false
        loginStatus.textContent = message
      }
      if (action === "login") loginStatus.textContent = message
      feedback.dataset.error = "true"
      feedback.textContent = message
    } finally {
      busy = false
      loginButton.disabled = false
    }
  }

  function render(state) {
    const signedIn = Boolean(state.user)
    loginTitle.textContent = signedIn ? "會員資訊" : "帳號登入"
    loginStatus.hidden = signedIn
    memberAccess.hidden = signedIn
    memberProfile.hidden = !signedIn
    const membership = state.member
    const officer = Boolean(Number(membership?.is_officer))
    const titles = [officer ? membership.officer_title : "", membership?.title].filter(Boolean)
    document.querySelector("#member-account").textContent = state.user || ""
    document.querySelector("#member-guild").textContent = signedIn ? state.guild?.name || "尚未加入公會" : ""
    document.querySelector("#member-rank").textContent = signedIn ? (officer ? "幹部" : roles[membership?.role]) || "—" : ""
    document.querySelector("#member-guild-title").textContent = signedIn ? [...new Set(titles)].join("／") || "—" : ""
    for (const element of ["water", "fire", "earth", "wind"]) {
      document.querySelector("#member-spirit-" + element).textContent = signedIn ? formatSpiritCards(state.spirit_cards?.[element]) : ""
    }
    if (equipment.dataset.signedIn !== String(signedIn)) {
      equipment.dataset.signedIn = String(signedIn)
      document.dispatchEvent(new CustomEvent("spe-member-session", { detail: { signedIn } }))
    }
    login.hidden = loginLinks.hidden = signedIn
    logout.hidden = !signedIn
    loginStatus.textContent = state.user ? "已登入 " + state.user : initialNotice || "請用遊戲登入帳號登入。"
    initialNotice = ""
    content.replaceChildren()
    if (!state.user) {
      content.append(element("p", "登入後即可查看所有公會、建立公會或申請加入。"))
      return
    }
    if (!state.guild) {
      content.append(guildCreation(), guildDirectory(state))
      return
    }

    const { guild, member, members, totals, history, applications, offlineTracking } = state
    const isLeader = member.role === "leader"
    const roleName = player => Number(player.is_officer) ? "幹部" : roles[player.role]
    const canManageOfficers = isLeader || (member.role === "deputy" && Boolean(Number(guild.deputy_manage_officers)))
    const emblem = (state.guilds ?? []).find(entry => Number(entry.id) === Number(guild.id))?.emblem
    const heading = element("h2", guild.name + " · " + roleName(member))
    if (emblem) heading.prepend(emblemCanvas(emblem, "guild-emblem-inline"))
    content.append(heading)
    const stats = element("div", undefined, "guild-grid guild-stats")
    for (const [title, value] of [
      ["公會人數", members.length + "／" + guild.capacity],
      ["公會總貢獻", format.format(totals.total)],
      ["個人貢獻", format.format(totals.personal)],
    ]) {
      const box = element("div", undefined, "guild-card")
      box.append(element("div", title), element("strong", value))
      stats.append(box)
    }
    content.append(stats)

    const settings = element("div", undefined, "guild-grid")
    const notice = card("公會公告")
    if (isLeader) {
      const form = element("form")
      const input = element("textarea")
      input.value = guild.announcement
      input.maxLength = 500
      form.append(field("公告內容", input))
      submit(form, "儲存公告", () => update("announcement", { announcement: input.value }))
      notice.append(form)
    } else {
      notice.append(element("p", guild.announcement || "目前沒有公會公告。", "guild-announcement"))
    }
    const rules = card(isLeader ? "加入與自動剔除設定" : "公會規則")
    const offline = number(0, 365, guild.offline_days)
    const noPoints = number(0, 365, guild.no_points_days)
    const admission = element("select")
    admission.append(new Option("自動加入", "0"), new Option("由會長審核", "1"))
    admission.value = Number(guild.approval_required) ? "1" : "0"
    const capacity = number(members.length, 1000, guild.capacity)
    const deputyOfficers = element("input")
    deputyOfficers.type = "checkbox"
    deputyOfficers.checked = Boolean(Number(guild.deputy_manage_officers))
    if (isLeader) {
      const form = element("form")
      form.append(field("公會人數上限", capacity), field("加入方式", admission),
        field("未上線天數", offline), field("未獲得公會點數天數", noPoints),
        field("允許副會長設定幹部及幹部稱號", deputyOfficers))
      form.append(element("p", offlineTracking
        ? "輸入 0 停用。重新讀取公會時檢查已記錄的遊戲登入。公會點數尚未接通。"
        : "輸入 0 停用。遊戲登入與公會點數尚無紀錄，規則已儲存等待資料。"))
      submit(form, "儲存規則", () => update("rules", {
        capacity: capacity.valueAsNumber, approval: Number(admission.value),
        offline: offline.valueAsNumber, noPoints: noPoints.valueAsNumber, deputyOfficers: Number(deputyOfficers.checked),
      }))
      rules.append(form)
    } else {
      const days = value => Number(value) ? value + " 天" : "停用"
      rules.append(element("p", "公會人數上限 " + guild.capacity + " 人"),
        element("p", Number(guild.approval_required) ? "加入須經會長審核" : "允許自動加入"),
        element("p", "未上線 " + days(guild.offline_days) + "／未獲公會點數 " + days(guild.no_points_days)),
        element("p", offlineTracking ? "未上線以已記錄的遊戲登入計算。" : "自動剔除規則尚待遊戲活動資料接通。"))
    }
    settings.append(notice, rules)
    content.append(settings)

    if (isLeader) {
      const pending = card("加入申請")
      const list = element("ul", undefined, "guild-list")
      for (const applicant of applications) {
        const row = element("li", applicant.name)
        const actions = element("div", undefined, "guild-actions")
        const target = { user: Number(applicant.user_id) }
        actions.append(button("核准", () => update("approve", target)), button("拒絕", () => update("reject", target)))
        row.append(actions)
        list.append(row)
      }
      pending.append(list.childElementCount ? list : element("p", "目前沒有待審核的申請。"))
      content.append(pending)
    }

    const roster = card("公會人員與稱號")
    const rosterList = element("ul", undefined, "guild-list")
    for (const player of members) {
      const officer = Boolean(Number(player.is_officer))
      const titles = [officer ? player.officer_title : "", player.title].filter(Boolean)
      const row = element("li", player.name + "　" + roleName(player) + (titles.length ? " · " + titles.join("。") : "")
        + "　貢獻 " + format.format(player.points))
      const user = Number(player.user_id)
      if (user === Number(member.user_id)) {
        const form = element("form", undefined, "guild-title-form")
        const title = element("input")
        Object.assign(title, { type: "text", maxLength: 24, value: player.title, placeholder: "個人稱號" })
        title.setAttribute("aria-label", "我的個人稱號")
        form.append(title)
        submit(form, "儲存個人稱號", () => update("title", { user, title: title.value }))
        row.append(form)
      }
      if (canManageOfficers && player.role === "member") {
        const form = element("form", undefined, "guild-title-form")
        const title = element("input")
        Object.assign(title, { type: "text", maxLength: 12, value: player.officer_title,
          placeholder: "幹部稱號", title: guildGameTextHint + " 留白會在遊戲中顯示「幹部」。" })
        title.setAttribute("aria-label", player.name + " 的幹部稱號")
        form.append(title)
        submit(form, officer ? "儲存幹部稱號" : "設為幹部", () =>
          update("officer", { user, enabled: 1, officerTitle: title.value }))
        row.append(form)
        if (officer) row.append(button("撤銷幹部", () => update("officer", { user, enabled: 0 })))
      }
      if (isLeader && player.role !== "leader") {
        const actions = element("div", undefined, "guild-actions")
        actions.append(button(player.role === "deputy" ? "撤銷副會長" : "設為副會長", () => update("deputy", { user })),
          button("踢除", () => {
            if (confirm("確定要移除 " + player.name + "？")) update("kick", { user })
          }, { danger: true }))
        row.append(actions)
      }
      rosterList.append(row)
    }
    roster.append(rosterList)
    const weekly = card("每週貢獻紀錄")
    const weeks = new Map()
    for (const entry of history) {
      if (!weeks.has(entry.week)) weeks.set(entry.week, element("ul", undefined, "guild-list"))
      weeks.get(entry.week).append(element("li", entry.name + "　" + format.format(entry.points)))
    }
    for (const [week, list] of weeks) weekly.append(element("h3", week + " 起"), list)
    if (!history.length) weekly.append(element("p", "目前沒有遊戲公會點數紀錄。"))
    if (isLeader) content.append(guildEmblemEditor(emblem))
    content.append(roster, weekly, guildDirectory(state))
  }

  login.addEventListener("submit", event => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(login))
    login.elements.password.value = ""
    update("login", data)
  })
  logout.addEventListener("click", () => update("logout"))
  window.addEventListener("pageshow", event => {
    if (event.persisted) update()
  })
  update()
}

function connectShopCashEstimate() {
  const overseas = document.querySelector("#shop-cash-estimate")
  const checkout = document.querySelector("#shop-cash-open")
  const number = new Intl.NumberFormat("zh-TW")

  function connectRegion(region, summaryId, priceLabel) {
    if (!region) return null

    const choices = [...region.querySelectorAll("button[data-credit]")]
    const summary = document.getElementById(summaryId)
    let active = null

    function select(choice) {
      active = choice
      for (const item of choices) item.setAttribute("aria-pressed", String(item === choice))
      summary.textContent = `${priceLabel(choice.dataset)} 可獲得 ${number.format(Number(choice.dataset.credit))} Cash。`
    }

    for (const choice of choices) choice.addEventListener("click", () => select(choice))
    if (choices.length) select(choices[0])
    return () => active
  }

  const overseasChoice = connectRegion(overseas, "shop-cash-total",
    ({ usd, twdEstimate }) => `USD$${usd}（約 NT$${twdEstimate}）`)

  if (!checkout || !overseasChoice?.()) return
  checkout.disabled = false
  checkout.addEventListener("click", () => {
    const url = new URL("/register/cash/", portalUrl)
    url.search = new URLSearchParams({ currency: "USD", amount: overseasChoice().dataset.usd })
    location.assign(url.href)
  })
}

function connectSupport() {
  const options = document.querySelector("#support-amount-options")
  const custom = document.querySelector("#support-custom-button")
  const field = document.querySelector("#support-custom-field")
  const input = document.querySelector("#support-custom-amount")
  const label = document.querySelector("#support-amount-value")
  const status = document.querySelector("#support-status")
  const paypal = document.querySelector("#support-paypal-link")
  const checkout = "https://www.paypal.com/ncp/payment/EZ3B823665D82"
  const minimum = 99
  let preset = minimum
  const formatAmount = cents => "USD$" + (cents / 100).toFixed(2)
  const presets = [minimum, 299].map(amount => {
    const element = document.createElement("button")
    element.type = "button"
    element.className = "register-button support-amount-btn"
    element.textContent = formatAmount(amount)
    element.addEventListener("click", () => select(amount))
    options.insertBefore(element, custom)
    return [amount, element]
  })

  function update(showError = false) {
    const raw = input.value.trim()
    const parts = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw)
    const amount = preset ?? (parts ? Number(parts[1]) * 100 + Number((parts[2] ?? "").padEnd(2, "0")) : NaN)
    const valid = Number.isSafeInteger(amount) && amount >= minimum
    label.textContent = valid ? formatAmount(amount) : "尚未輸入"
    input.setAttribute("aria-invalid", String(showError && !valid && Boolean(raw)))
    if (!showError || valid) status.textContent = ""
    else if (!raw) status.textContent = "請輸入贊助金額"
    else if (!parts) status.textContent = "請輸入美元金額，最多兩位小數。"
    else status.textContent = "最低贊助金額為 USD$0.99。"
    paypal.href = valid ? checkout : "#"
    paypal.setAttribute("aria-disabled", String(!valid))
    paypal.classList.toggle("is-disabled", !valid)
  }

  function select(amount) {
    preset = amount
    for (const [value, element] of presets) element.setAttribute("aria-pressed", String(value === amount))
    custom.setAttribute("aria-pressed", String(amount === null))
    field.hidden = amount !== null
    input.setAttribute("aria-required", String(amount === null))
    if (amount === null) input.focus()
    update()
  }

  custom.addEventListener("click", () => select(null))
  input.addEventListener("input", () => update(true))
  paypal.addEventListener("click", event => {
    if (paypal.getAttribute("aria-disabled") === "true") {
      event.preventDefault()
      update(true)
    }
  })
  select(minimum)
}
