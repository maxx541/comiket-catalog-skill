---
name: c109-catalog-page
description: 維護與重建台灣GalGame同好會 C109（Comic Market 企業攤）商品整理頁：CSV 補圖、補漏攤查證、三語全跟隨、terms 詞表與 VNDB 烘焙、data.js 凍結 schema、本地驗證後同步空間與部署 zip。Use when editing, rebuilding, or reusing the C109 catalog page or a similar event goods catalog.
---

# C109 商品頁 Skill

台灣GalGame同好會整理的 Comic Market 109 企業攤商品頁（活動 2026-12-29～12-31，東京ビッグサイト）。
定版規模：27 家廠商、691 件商品、108 部作品分類，中/日/英三語。
組織名一律「台灣GalGame同好會」（英文 Taiwan Galgame Club、日文 台湾GalGame同好会），不要寫成 GalGame文化同好會。

本 skill 記錄完整流程、版面格式、資料格式、更新方法與踩過的坑。
通用原則另見 maintainable_catalog_pages skill；本檔是 C109 專屬實作細節。
部署包內 README-編輯指南.md 有「給 AI 的指示」章節，與本 skill 一致，改版時兩邊同步。

## 1. 完整流程（建置沿革與標準作業）

1. **CSV 補圖**：起點是商品清單 CSV（211 筆、109 筆缺圖）與網站 zip。
   缺圖逐件找官方圖連結回填；價格缺漏時給使用者編號原圖檔案看圖填價
   （不要自己看圖浪費 token，縮圖太糊給原圖全寬或可輸入的空間版）。
   TOYPLA ゆずソフト 30 件無價格就是使用者在「C109 價格填寫」空間看原圖逐件填入。
2. **網站成形**：白底版面、依攤位/依作品、收藏試算（見第 2 節）。
   商品圖全走官方外連，不走本地圖（使用者明定）。
3. **補漏攤查證**：對照官方企業攤名單查缺漏，不要只看 data.js 內部——
   不在資料裡的攤位，檢查資料本身永遠找不到。
   C109 全補了 TYPE-MOON、工画堂、きゃらめる、FaNeMa、Chillweeb、クロノア、
   ユーフォーテーブル、アニプレックス、コスパ擴充（WA2/月姫/冴えカノ）等，
   一度到 33 家 740 件。查證結論要記錄：無企業攤的作品（如《魔法少女ノ魔女裁判》、
   龍騎士07/07th Expansion）未收錄不是漏掉，ひぐらし聯名 T 收進 Chillweeb。
   相鄰攤號是獨立攤位（如きゃべつそふと No.1225 與まどそふと No.1226），不要誤判同攤。
4. **刪攤定版**：依使用者指示刪攤（フロンティアワークス、072 Project、DLsite、
   FANZA同人、メロンブックス、とらのあな＆Fantia），定版 27 家。
   刪攤後件數、分類、頁首統計全部重算，不要沿用舊數字。
5. **三語**：先介面字典，再商品名詞表，再品牌長文譯文，最後 alt/aria（見第 4、5 節）。
   切語言全站跟隨，沒有例外區塊。
6. **詞表**：通用商品詞依詞頻掃齊，作品名/角色名/繪師名全盤點查 VNDB 烘焙（見第 4 節）。
7. **重構拆檔**：單檔 164KB（含 80KB base64 logo 一行）拆成
   index/style/config/terms/brand-i18n/app/data/logo（見第 3 節）。
   重構原則：易讀、可擴增、有架構、不要 AI slop，維護者之後要手動改內容。
8. **本地驗證**：本地版完成並驗證（第 6 節清單）才同步，不要急著改空間版，
   不要讓使用者當測試。使用者明說「先不要急著改空間」「做好再建」就是這個意思。
9. **同步空間**：空間「C109 商品頁面」（c109-shang-pin-ye-mian）。
   以本地資料夾為準逐檔同步 assets，版本參數 bump，實測後回報。
10. **share 核准**：公開連結更新是獨立步驟，每次改版後重新 share 才更新公開版，
    需要使用者核准卡；未核准前明說公開連結仍是舊版，不要宣稱已更新。
11. **部署 zip**：整包可部署 zip（c109/ 下 10 檔含 README），靜態上傳任意主機，
    入口 index.html，無 build 步驟。另有不含 README 的 html-js 版。
    舊版 zip（如 c109-site-補圖完成.zip）是改版前版面，勿當最新版。

## 2. 版面格式（定案，不要擅改）

- **白底**，logo 放最上面，標題「C109商品資料整理」一行，
  credit「商品整理 by 台灣GalGame同好會」/ 英文「Compiled by Taiwan Galgame Club」。
- **社群純 icon 一排**：標題/logo 旁 X @galgame122948、Facebook 粉專
  （https://www.facebook.com/share/19wwqRKCC9/）、Threads @galgame0720。
  純 icon 小圓鈕、不顯示帳號名稱（帳號名只放 aria-label/title）、一排不換行、低調不突兀。
  連結集中 config.js 的 `C109_SOCIAL`，頁首與頁尾一起更新。
- **語言切換右上角**（中/日/英），手機版不擠壓標題。
- **頁首介紹分層**：主句＋日期/地點/企業攤開放時間/展廳標籤列＋
  統計「27 家廠商・691 件商品」與整理日（家數/件數/日期由資料重算，不寫死）。
- **三頁籤**：依攤位／依作品／收藏清單。
  - 依攤位：品牌磚塊→品牌頁（booth 編號全顯示、intro、活動、商品分組）。
  - 依作品：作品磚塊→該作品商品，導廠商網站；綜合商品歸「代表IP＋其他」，
    不留獨立「其他」類；殘留未分類逐件列名確認歸屬。
  - 收藏清單：星號收藏、依攤位排序、數量調整、總金額試算、複製清單、
    匯出 PDF 為頁內列印預覽（Muse 沙盒無法直接跳列印對話框，要明說）。
- **搜尋**：中/日/英輸入，即時結果計數＋關鍵字高亮（含跨語言反查：
  zh 畫面搜ムラサメ高亮「叢雨」），清除後正確還原。
- **返回頂部**：懸浮右下，滾動超過一半才出現。
- **版權聲明最下面**：完整三語（含譯名參考 VNDB），
  下架聯絡為可點的粉專連結（linkText 必須與各語 copy 字典字串一致，否則包不起來）。
- 商品圖官方直連＋lazy loading，縮圖不走代理（使用者決定：
  先載入廠商圖、其他慢慢載入即可）。

## 3. 資料格式與檔案分工

載入順序固定，不要調換：
`style.css` → `config.js` → `terms.js` → `brand-i18n.js` → `data.js` → `app.js`，
index.html 內資產帶 `?v=` 版本參數破快取，改版一起 bump。

| 檔案 | 改什麼 |
|---|---|
| `index.html` | HTML 結構；很少改；改版 bump `?v=` |
| `style.css` | 全部樣式；配色先改 `:root` 變數；不隨意搬移規則順序 |
| `config.js` | 常改設定：三語字典 `C109_I18N`、作品分類 `C109_WORK_CONFIG`、社群連結 `C109_SOCIAL` |
| `terms.js` | 商品名詞彙表 `C109_TERM_I18N`（通用詞／品牌・攤位・說明句型／作品名／角色・繪師名四區） |
| `brand-i18n.js` | 品牌長文三語譯文 `C109_BRAND_I18N`（intro／活動／段落／footnote） |
| `data.js` | 商品資料 `window.C109_DATA`；日常維護只改這支 |
| `app.js` | 程式邏輯；改行為才動 |
| `logo.jpg` | 同好會 logo；換圖直接換檔 |
| `update_from_csv.py` | CSV 補圖腳本；其 writer 維護 data.js 排版 |

分工原則：config 只放常改設定；會長大的資料獨立成檔（terms/brand-i18n/data），
不要把詞表或譯文塞回 config（brand-i18n 原在 config 佔近半檔案才拆出），也不要再拆更碎。
判斷放哪裡看「誰改、改多常」，不是習慣。

### data.js schema（凍結）

欄位名與巢狀結構不要改，`update_from_csv.py` 與相關腳本依賴它；
真的要改格式，必須同一次改完所有依賴腳本並實跑驗證。
排版：indent=2、每商品一區塊、image/kv 壓一行、品牌間空行，
由腳本 writer（format_data）維護，手改照現有排版，不要發明新排版。

```
window.C109_DATA = {
  "_說明": "...",          // 資料內建說明
  "updated": "2026-12-20", // 資料整理日，頁首顯示（不寫死在程式）
  "brands": [ ... ],       // 品牌陣列，順序＝頁面順序
  "sources": [ ... ],      // 全站資料來源 [{text, href}]
  "_缺圖清單": [ ... ]     // 備忘，頁面不讀
}
```

- brand：`id`（英文小寫唯一，收藏鍵/hash/分類靠它，勿改既有）、`name`、`booth`
  （如 `西3・4ホール No.1171`，收藏排序靠它解析）、`aliases`（搜尋別名，空白分隔）、
  `kv`（主視覺 `[{src,href,url,alt}]`）、`links`（`[{text,href}]`）、
  `intro`（段落陣列，允許 HTML）、`sections`、`links_sep`、`sources`。
- section：`title`（寫「商品」自動加件數）、`groups`（`[{title,items}]`，
  group title 影響作品分類）、`items`（不分組直放）、
  `events`/`paragraphs`/`footnote`（允許 HTML）。
- item：`name`（日文原名，同名靠出現順序區分收藏）、`price`
  （如 `¥1,000（税込）`；`価格未発表`/`非売品` 不計入試算）、`note`（可省略）、
  `status`（`image` 有圖/`missing` 無圖/`link` 點此看官方圖/`excluded` 排除）、
  `image`（`{src,href,url}` 可加 `alt`/`badge`；url=官方原圖、src=顯示用、
  href=點圖前往）、`gallery`/`name_href`/`link`（可選）。
- JSON 無 trailing comma，陣列最後一筆後面不能有逗號。

## 4. 更新方法

- **加商品/改價格/換圖**：只改 data.js。複製同 group 商品區塊改 name/price/image；
  改完更新 `updated`。家數/件數/分類自動重算。
- **加新品牌**：data.js 複製品牌區塊（id 唯一英文小寫）；
  config.js `BRAND_SHORT` 加短名、作品搜不到加 `WORK_ALIAS`；
  brand-i18n.js 加 intro 三語（陣列順序同 data.js，增刪段落同步，否則錯位）；
  terms.js 補品牌名詞條。四處缺一就會有表面沒跟隨。
- **加詞**：terms.js 對應分區 zh/en 各加一行 `"日文詞": "譯名"`，複合詞加整詞覆蓋。
  三語對照：日文原詞為 key，zh/en 各自譯名；缺哪語保留日文原詞，
  不拿英文頂中文或反之，不留空白、不編造。取代最長詞優先、專有名詞優先
  （單次掃描，不對譯文二次取代）。
- **改介面文字**：config.js `C109_I18N` 三份一起改，key 三語對齊，
  `{n}` `{b}` `{date}` 代入值勿刪。
- **CSV 流程**：`python update_from_csv.py 缺圖清單.csv data.js`
  （需「廠商、網頁顯示名稱、圖片連結」欄，會先備份 data.js.bak；
  同名商品依出現順序對應，順序對應的筆數要提醒使用者掃一眼——
  順序匹配在來源順序不同時會靜默錯位）。
- **VNDB 查證烘焙**：作品名/角色名譯名建置時查 VNDB Kana API
  （https://api.vndb.org/kana，POST /vn、/character，免 key；
  title/alttitle/aliases、character romaji）寫進 terms.js，頁面不即時呼叫 API。
  作品分類同理：查角色→作品烘焙進 config 分類設定，
  日文 original/alttitle 為主鍵、品牌內消歧（同名角色可能屬不同作品）。
  zh 用漢字原名或通行譯名（如ムラサメ→叢雨），無把握保留原名；查不到自動回退原文，
  不用列詳細清單、不用編造（クロノア英文 Chronua 依官網網域與 X，官網未明示要註解）。
  搜尋同時比對日文原名與譯名，譯名不能讓原名搜不到。
- **圖片外連規則**：全官方外連，不走本地圖。新增圖片先測帶 Referer 是否被擋
  （直接開圖正常、放頁面上被擋是兩回事，修法不同）。
  例外只有工画堂（見第 5 節）與官方 X 貼文圖（pbs.twimg）。
- **切語言機制**：介面走字典；品牌名/booth/標題/商品名/note/價格/連結標籤走詞表
  （元素帶 `data-orig` 原文，切語言逐元素換字，不重建 DOM、圖片不重載）；
  品牌長文走 brand-i18n；alt/aria 走 `data-orig-alt`/`data-aria-key`＋`syncAltAria`。
  新增任何顯示文字都要接上 i18n，不能只在初始渲染寫死一種語言。

## 5. 踩過的坑（不要重犯）

- **コスパ擴充未去重**：擴充時新抓 30 件直接 append、未與原有比對，
  月姫 15 件與 WA2 5 件重複，60 件變兩組。合併新資料必須先去重，
  合併後全品牌檢查同名/section/group/同圖異名/價格；
  不同作品同名（如 TOYPLA グッズセット、クロノア 缶バッジ）是正常保留，要分辨。
- **工画堂圖清單跳號誤判無圖**：官方頁文字版圖片清單跳過 3 件委託アクスタ，
  就記成「官方頁沒圖」，實際圖檔在同目錄（falcom06/07/08）。
  抓不到圖先查圖檔編號順序與目錄，不要直接宣稱官方沒圖。
- **切語言只換字典**：品牌卡只在載入時渲染一次，切語言只更新頁首字典，
  下方品牌名/intro/group/商品名全停在初始語言，使用者截圖才發現。
  語言切換要逐表面驗證（介面、標題、intro、說明、搜尋計數、alt/aria、頁尾、
  空狀態、匯出/列印），不是確認字典有 key 就算。
- **alt/aria 漏**：主畫面全英文後，商品圖 alt 與 aria-label 仍中文。
  完整性宣稱前把所有表面逐一驗過，不要只驗主畫面就報好。
- **i18n key 快取**：新 index 配舊 config，頁首顯示 evName/introLead 原始 key。
  改版 bump `?v=`；app 加守衛，查不到翻譯保留原文不顯示 key 名。
- **單檔 base64 logo**：80KB logo 編碼塞一行、三份重複 helper、CSS 擠一行、
  單字母命名、磚塊圖 `document.Object.assign` bug 會 throw。
  大二進位資產獨立成檔，拆檔後逐檔檢查，不要只清碰到的部分。
  評價程式先查證作者，不要未查證就歸因給別人或別的工具。
- **空 catch 吞錯誤**：10 處空 catch 改 `console.warn` 以 `[C109]` 開頭標明功能，
  退回安全狀態，不跳 alert。
- **寫死日期**：整理日曾寫死 '2026-12-19'，改讀 `data.updated`；
  件數/家數由資料重算。寫死 fallback 會在下次更新時靜默過期。
  日期寫進文案前先確認來源時區換算台灣時間，時刻未驗證只寫日期。
- **分類規則落後新攤**：本地分類規則沒跟上全補新攤，108 件掉進「其他」。
  補攤後同步分類設定，殘留桶逐件列名。
- **工画堂防盜連**：kogado.com 帶 Referer 403，`referrerpolicy=no-referrer` 仍被擋。
  解法：`image.src` 走 images.weserv.nl 代理顯示、`image.url` 保留原圖、點圖連原圖。
  這是全站唯一代理例外，勿改回直連，也不要擴大到其他品牌。
- **X 圖抓取**：官方 X 貼文圖用 fxtwitter API
  （`api.fxtwitter.com/<user>/status/<id>`）抓 pbs.twimg 圖；
  vxtwitter 被 Cloudflare 擋。ブシロード共用 X 合圖後來依官方商品頁 A/B 編號
  換成單品圖——合圖不等於套組，先查官方編號確認是獨立商品還是套組。
- **data 壓縮不值得**：data.js 508KB 傳輸 gzip 後約 80–100KB，
  minify/懶載入省不到一秒，卻多一步維護流程（改完忘重跑就載舊資料）。
  已決定不做，不要再提。提優化前先自己算划不划算，
  不要把沒想清楚的選項丟給使用者選；沒有需要改的就直說，不硬湊。
- **本地先驗證再同步空間**：反覆推半成品上空間等於讓使用者當測試。
  本地完成驗證→同步空間→share 核准，三步分開，公開連結狀態要明說。
- **組織名**：台灣GalGame同好會（2026-12-20 更正），英文 credit
  「Compiled by Taiwan Galgame Club」，版權聲明英文版組織名也要跟著改，
  不要只改中文處。

## 6. 鐵則與驗證清單

鐵則：
1. data.js schema 凍結，改格式同步所有依賴腳本。
2. 商品圖全官方外連，不走本地圖（工画堂 weserv 唯一例外）。
3. 切語言全站跟隨，沒有例外區塊，含 alt/aria。
4. 詞表三語對照，缺譯回退日文，不編造譯名。
5. 譯名查 VNDB 建置時烘焙，頁面不即時呼叫 API。
6. 程式易讀可擴增不要 AI slop；提優化先評估，沒有就直說。
7. 不吞錯誤，catch 一律 console.warn 標明功能。
8. 不寫死日期與件數，由資料重算。
9. 改版 bump 版本參數。
10. 本地驗證完再同步空間，share 是獨立核准步驟。

每次改版驗證清單：
- [ ] `node --check` 所有 JS 檔通過
- [ ] 件數核對：家數/件數/作品分類數由資料重算並說明來源，改前改後差異合理
- [ ] 重複檢查：同名、section/group 標題、同圖異名、價格異常
- [ ] 三語切換全表面實際看過（頁首、頁籤、品牌名/booth/intro、標題、商品名、
      note、價格、alt/aria、頁尾、空狀態），不是只確認字典有 key
- [ ] 搜尋中/日/英都找得到（含日文原名），計數與高亮正確，清除後還原
- [ ] 收藏星號/數量/總金額/複製清單/列印預覽三語正常
- [ ] 手機版面無橫向溢出、語言切換右上角、標題一行、社群 icon 一排
- [ ] 版本參數已 bump；zip 內容清單核對；公開連結是否已更新明說

## 7. 模板 zip

repo 內附整包模板 zip（`c109-catalog-template.zip`）：同部署包結構，
但 data.js 只有格式範例（一品牌一商品示範 schema，註解欄位說明），
config/terms/brand-i18n 保留結構與少量範例、清空 C109 專屬內容。
新活動目錄頁從模板起步：換 logo、改 config 字典與社群連結、
data.js 填品牌商品、terms 補詞、brand-i18n 補譯文，照第 1 節流程走。
