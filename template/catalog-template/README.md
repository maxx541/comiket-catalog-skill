# 商品目錄頁模板（Catalog Template）

這是 C109 商品頁的**整包模板**：版面、程式、三語機制齊全，
但 data.js 只有一品牌一商品的格式範例，config/terms/brand-i18n
保留結構與少量範例、已清空 C109 專屬內容。

## 部署

全部檔案放同一資料夾，任何靜態主機（或直接開 `index.html`）即可，
無 build step。商品圖片全外連官方網站，只有 logo 是本地檔。

## 起步步驟

1. 換 `logo.jpg`（建議正方形）。
2. 改 `config.js`：社群連結 `C109_SOCIAL`、三語字典 `C109_I18N`
   （標題/活動日期地點/版權聲明）、作品分類 `C109_WORK_CONFIG`。
3. 填 `data.js`：照範例 schema 加品牌與商品（schema 凍結，勿改欄位名）。
4. 補 `terms.js` 詞表（通用詞/作品名/角色名，缺譯回退日文）。
5. 補 `brand-i18n.js` 品牌長文三語譯文（陣列順序同 data.js）。
6. 改版 bump `index.html` 內資產 `?v=` 版本參數破快取。

## 鐵則

見 repo 根目錄 SKILL.md：data.js schema 凍結、商品圖全官方外連、
切語言全站跟隨含 alt/aria、詞表缺譯回退日文、譯名查 VNDB 烘焙、
不吞錯誤、不寫死日期件數、本地驗證完再部署。
