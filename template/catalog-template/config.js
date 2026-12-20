/* ============================================================
   C109 設定檔：常改設定都在這裡
   - 三語字典 C109_I18N（改介面文字）
   - 品牌長文譯文在 brand-i18n.js（C109_BRAND_I18N，獨立成檔）
   - 作品分類/別名 C109_WORK_CONFIG（改分類不用開 app.js）
   ============================================================ */

/* 社群連結（頁首標題旁小按鈕 + 頁尾版權聲明 copy 裡的粉專連結）
   維護：改帳號/連結改這裡即可，頁首與頁尾會一起更新。
   label 是頁首 icon 的 aria-label/title（純 icon 不顯示文字）；
   facebook.linkText 必須與各語 copy 字典中的字串一致，否則頁尾連結包不起來。 */
window.C109_SOCIAL = {
  x: {
    url: "https://x.com/EXAMPLE",
    label: "@EXAMPLE"
  },
  threads: {
    url: "https://www.threads.com/@EXAMPLE",
    label: "@EXAMPLE"
  },
  facebook: {
    url: "https://www.facebook.com/EXAMPLE",
    label: "GalGame 同好會",
    linkText: {
      zh: "台灣GalGame同好會 粉絲專頁",
      ja: "台湾GalGame同好会のFacebookページ",
      en: "Taiwan Galgame Club Facebook page"
    }
  }
};
/* 相容舊名：頁尾邏輯改讀 C109_SOCIAL.facebook，此別名保留給舊快取/外部引用 */
window.C109_FB = window.C109_SOCIAL.facebook;

/* ============================================================
三語字典（繁中 zh / 日本語 ja / English en）
改介面文字改這裡；三份 key 要一致，缺的會 fallback 繁中。
{n} {m} {b} {date} 是程式代入值，保留不要刪。
選擇的語言存 localStorage（c109_lang）。
============================================================ */
window.C109_I18N = {
  zh: {
    title: "活動商品資料整理",
    credit: "商品整理 by Taiwan Galgame Club",
    introLead: "美少女遊戲（galgame）品牌企業攤商品情報",
    evName: "活動名稱（範例）",
    evDateL: "日期", evDate: "YYYY-MM-DD ～ MM-DD",
    evPlaceL: "地點", evPlace: "活動地點",
    evTimeL: "企業攤開放", evTime: "開放時間",
    evHallsL: "展廳", evHalls: "展廳",
    intro2: "資料整理日 {date}；以各社官方公告為準，價格與商品可能變動。",
    ph: "搜尋品牌、作品或商品（中／日／英皆可，如 五彩斑斕、Senren）",
    searchAria: "搜尋品牌、作品或商品",
    modesAria: "瀏覽方式",
    booth: "依攤位",
    work: "依作品",
    items: "{n} 件商品", itemOne: "{n} 件商品",
    goodsHead: "商品（{n} 件）",
    sources: "資料來源",
    backBrand: "← 返回品牌列表",
    backWork: "← 返回作品列表",
    emptyBrand: "沒有符合的品牌",
    emptyWork: "沒有符合的作品",
    match: "符合：",
    searchCount: "符合 {n} 件商品",
    searchCountOne: "符合 1 件商品",
    vendor: "廠商網站",
    vendors: "{n} 件商品・{m} 家廠商", vendorsOne: "{n} 件商品・{m} 家廠商",
    copy: "產品圖片、作品名稱、角色名稱與商標之著作權及相關權利均歸各原廠商／權利人所有。本站由 台灣GalGame同好會 非營利整理製作，僅作為資訊整理與介紹用途，與各廠商無關聯，亦非官方網站。商品圖片以連結方式引用各官方網站，價格與販售資訊以官方公告為準。如權利人認為本站內容有侵害權利之虞，請透過 台灣GalGame同好會 粉絲專頁與我們聯絡，我們將儘速移除相關內容。作品與角色譯名參考 VNDB（vndb.org）。",
    ageText: "本頁包含成人向け（18 禁）商品資訊，僅供已滿 18 歲的人瀏覽。",
    ageYes: "我已滿 18 歲，進入",
    ageNo: "未滿 18 歲，離開",
    ageThanks: "謝謝你的誠實",
    ageThanksText: "這個頁面只開放給已滿 18 歲的人。",
    brandList: "品牌列表",
    workList: "作品列表",
    toTop: "返回頂部",
    fav: "收藏清單",
    favAdd: "加入收藏",
    favRemove: "取消收藏",
    favEmpty: "還沒有收藏。瀏覽商品時點卡片右上角的星號，就會加入這裡，並自動試算總金額。",
    favTotal: "總金額",
    favSubtotal: "小計",
    favCopy: "複製清單",
    favPdf: "匯出 PDF",
    favPrintHint: "這是列印預覽：請用瀏覽器的列印功能，選擇「另存為 PDF」。",
    favPreviewClose: "關閉預覽",
    favCopied: "已複製",
    favCopyFail: "複製失敗，請手動選取文字",
    favUnpriced: "價格未定",
    favUnpricedNote: "另有 {n} 件價格未定，未計入總額",
    favItems: "共 {n} 件", favItemOne: "共 {n} 件",
    favFilterNote: "篩選顯示中，總金額為全部收藏的試算",
    remove: "移除",
    qtyDec: "減少數量",
    qtyInc: "增加數量",
    stats: "{b} 家廠商・{n} 件商品",
    logoAlt: "台灣GalGame同好會 logo", openImage: "開啟原圖", openSource: "開啟原圖／來源", officialImage: "點此看官方圖", dataFail: "資料檔 data.js 沒有載入，請確認它和 index.html 放在同一個資料夾。",
  },
  ja: {
    title: "C109グッズ情報まとめ",
    credit: "商品整理：台湾GalGame同好会",
    introLead: "美少女ゲームブランド企業ブースのグッズ情報",
    evName: "活動名稱（範例）",
    evDateL: "日程", evDate: "2026-12-29（火）～12-31（木）",
    evPlaceL: "会場", evPlace: "活動地點",
    evTimeL: "企業ブース", evTime: "10:30–17:00（3日目 10:30–16:00）",
    evHallsL: "ホール", evHalls: "西3・4／南3・4ホール",
    intro2: "整理日 {date}；各社公式発表に基づきます。価格・商品は変更される場合があります。",
    ph: "ブランド・作品・商品を検索（中／日／英OK、例：五彩斑斕、Senren）",
    searchAria: "ブランド・作品・商品を検索",
    modesAria: "表示方法",
    booth: "ブース別",
    work: "作品別",
    items: "{n} 点", itemOne: "{n} 点",
    goodsHead: "商品（{n} 点）",
    sources: "出典",
    backBrand: "← ブランド一覧へ戻る",
    backWork: "← 作品一覧へ戻る",
    emptyBrand: "該当するブランドがありません",
    emptyWork: "該当する作品がありません",
    match: "該当：",
    searchCount: "{n} 件の商品が該当",
    searchCountOne: "1 件の商品が該当",
    vendor: "公式サイト",
    vendors: "{n} 点・{m} ブランド", vendorsOne: "{n} 点・{m} ブランド",
    copy: "画像・作品名・キャラクター名・商標の著作権等は各権利者に帰属します。本サイトは台湾GalGame同好会が非営利で運営する情報まとめであり、各メーカーとは無関係の非公式サイトです。画像は公式サイトへのリンク引用です。価格・販売情報は公式発表をご確認ください。権利者の方は台湾GalGame同好会のFacebookページよりご連絡ください。速やかに対応いたします。作品・キャラクター名の訳は VNDB（vndb.org）を参考にしています。",
    ageText: "本ページには成人向け（18禁）商品情報が含まれます。18歳以上の方のみご覧ください。",
    ageYes: "18歳以上です、入る",
    ageNo: "18歳未満です、離れる",
    ageThanks: "ありがとうございます",
    ageThanksText: "このページは18歳以上の方のみご覧いただけます。",
    brandList: "ブランド一覧",
    workList: "作品一覧",
    toTop: "トップへ戻る",
    fav: "お気に入り",
    favAdd: "お気に入りに追加",
    favRemove: "お気に入りから外す",
    favEmpty: "まだお気に入りがありません。商品カード右上の星をタップすると追加され、合計が自動計算されます。",
    favTotal: "合計",
    favSubtotal: "小計",
    favCopy: "リストをコピー",
    favPdf: "PDF出力",
    favPrintHint: "印刷プレビューです。ブラウザの印刷から「PDFに保存」を選んでください。",
    favPreviewClose: "プレビューを閉じる",
    favCopied: "コピーしました",
    favCopyFail: "コピーに失敗しました",
    favUnpriced: "価格未定",
    favUnpricedNote: "価格未定が {n} 点あり、合計に含まれていません",
    favItems: "全 {n} 点", favItemOne: "全 {n} 点",
    favFilterNote: "絞り込み表示中です。合計はお気に入り全体の金額です",
    remove: "削除",
    qtyDec: "数量を減らす",
    qtyInc: "数量を増やす",
    stats: "{b} ブランド・{n} 点",
    logoAlt: "台湾GalGame同好会ロゴ", openImage: "画像を開く", openSource: "画像・出典を開く", officialImage: "公式画像を見る", dataFail: "データファイル data.js が読み込まれていません。index.html と同じフォルダにあるか確認してください。",
  },
  en: {
    title: "C109 Goods Catalog",
    credit: "Compiled by Taiwan Galgame Club",
    introLead: "Corporate booth merchandise from bishoujo game (galgame) brands",
    evName: "Comic Market 109 (C109)",
    evDateL: "Dates", evDate: "Dec 29–31, 2026",
    evPlaceL: "Venue", evPlace: "Tokyo Big Sight",
    evTimeL: "Booth hours", evTime: "10:30–17:00 (day 3: 10:30–16:00)",
    evHallsL: "Halls", evHalls: "West 3–4 / South 3–4",
    intro2: "Compiled {date}; based on official announcements. Prices and items may change.",
    ph: "Search brands, titles or goods (Chinese / Japanese / English, e.g. 五彩斑斕, Senren)",
    searchAria: "Search brands, titles or goods",
    modesAria: "Browse by",
    booth: "By Booth",
    work: "By Title",
    items: "{n} items", itemOne: "{n} item",
    goodsHead: "Goods ({n})",
    sources: "Sources",
    backBrand: "← Back to brand list",
    backWork: "← Back to title list",
    emptyBrand: "No matching brands",
    emptyWork: "No matching titles",
    match: "Match: ",
    searchCount: "{n} matching items",
    searchCountOne: "1 matching item",
    vendor: "Official site",
    vendors: "{n} items · {m} vendors", vendorsOne: "{n} items · {m} vendor",
    copy: "Product images, title names, character names, and trademarks are copyrighted by and belong to their respective makers and rights holders. This site is a non-profit information compilation by Taiwan Galgame Club, created for information and introduction purposes only; it is not affiliated with any maker and is not an official site. Product images are referenced by linking to official websites, and prices and sales information are subject to official announcements. If a rights holder believes any content on this site infringes their rights, please contact us via the Taiwan Galgame Club Facebook page and we will remove the relevant content promptly. Title and character name translations reference VNDB (vndb.org).",
    ageText: "This page contains adult (18+) product information and is for visitors aged 18 or older only.",
    ageYes: "I am 18 or older, enter",
    ageNo: "I am under 18, leave",
    ageThanks: "Thank you",
    ageThanksText: "This page is only for visitors aged 18 or older.",
    brandList: "Brand list",
    workList: "Title list",
    toTop: "Back to top",
    fav: "Favorites",
    favAdd: "Add to favorites",
    favRemove: "Remove from favorites",
    favEmpty: "No favorites yet. Tap the star on any product card to add it here and see the total.",
    favTotal: "Total",
    favSubtotal: "Subtotal",
    favCopy: "Copy list",
    favPdf: "Export PDF",
    favPrintHint: "Print preview: use your browser print dialog and choose “Save as PDF”.",
    favPreviewClose: "Close preview",
    favCopied: "Copied",
    favCopyFail: "Copy failed",
    favUnpriced: "Price TBA",
    favUnpricedNote: "{n} item(s) with price TBA are not included in the total",
    favItems: "{n} items", favItemOne: "{n} item",
    favFilterNote: "Filtered view; the total covers all favorites",
    remove: "Remove",
    qtyDec: "Decrease quantity",
    qtyInc: "Increase quantity",
    stats: "{b} brands · {n} items",
    logoAlt: "Taiwan Galgame Club logo", openImage: "Open image", openSource: "Open image / source", officialImage: "View official image", dataFail: "The data file data.js did not load. Please make sure it is in the same folder as index.html.",
  }
};

/* ============================================================
作品分類設定（加新作品/新攤改這裡，順序即優先順序）
------------------------------------------------------------
判定順序（app.js 的 workOf）：
1. MIXED        綜合商品 →「代表IP＋その他」
2. 特殊品牌     curtain / taimanin 直接指定
3. group 標題   『作品名』或 WORK_GROUPS 對照表
4. KNOWN        商品名包含已知作品名（長名優先，app.js 自動排序）
5. 商品名開頭   『作品名』或「作品名」
6. BRAND_RULES  品牌內關鍵字（角色名等）→ 作品
7. GROUP_FALLBACK / BRAND_DEFAULT /「品牌短名 その他」
新增作品通常只要：
- data.js 的 group 標題寫作品名，或在 WORK_GROUPS 加一列
- 在 WORK_ALIAS 加中文名/搜尋別名/英文名（搜尋才找得到）
============================================================ */
window.C109_WORK_CONFIG = {
  /* 已知作品名：[商品名裡會出現的寫法, 分類名]（範例，換成你的作品） */
  KNOWN: [
    ["範例作品", "範例作品"]
  ],
  /* group 標題對照：data.js 的 group title → 分類名 */
  WORK_GROUPS: {
    "範例作品": "範例作品"
  },
  GROUP_FALLBACK: {},
  BRAND_DEFAULT: {},
  /* 品牌內關鍵字（角色名等）→ 作品 */
  BRAND_RULES: {},
  /* 品牌短名：brand id → 短名 */
  BRAND_SHORT: {
    "example-brand": "範例品牌"
  },
  /* 綜合商品 →「代表IP＋その他」 */
  MIXED: [],
  /* 作品別名：分類名 → [中文名, 搜尋別名, 英文名] */
  WORK_ALIAS: {
    "範例作品": ["範例作品", "example work", "Example Work"]
  }
};
