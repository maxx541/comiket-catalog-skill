/* ============================================================
品牌長文三語譯文（intro／活動 events／段落 paragraphs／footnote）
data.js 原文不動；顯示時依語言取這裡的譯文，缺譯回退 data.js 原文。
陣列順序與 data.js 該品牌 intro／events／paragraphs 的出現順序一致，
data.js 增刪段落時這裡要同步增刪，否則會錯位。
維護：改譯文改這裡；新品牌加一個 key（品牌 id）。
載入順序：config.js → terms.js → brand-i18n.js → data.js → app.js
============================================================ */
window.C109_BRAND_I18N = {
  "example-brand": {
    intro: {
      zh: ["範例品牌介紹（中文）。"],
      ja: ["範例ブランド紹介（日本語）。"],
      en: ["Example brand introduction (English)."]
    }
  }
};
