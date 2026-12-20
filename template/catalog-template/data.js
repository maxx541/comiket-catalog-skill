// 商品頁資料（模板範例）。等號後面是標準 JSON，改完存檔、重新整理頁面即可。
// schema 凍結：欄位名與巢狀結構不要改，update_from_csv.py 依賴此格式。
// brand: id(英文小寫唯一,勿改既有) / name / booth(攤位,收藏排序靠它解析) /
//        aliases(搜尋別名,空白分隔) / kv(主視覺圖陣列) / links([{text,href}]) /
//        intro(段落陣列,允許HTML) / sections / links_sep / sources
// section: title(寫「商品」自動加件數) / groups([{title,items}],group title影響作品分類) /
//          items(不分組直放) / events / paragraphs / footnote
// item: name(日文原名) / price(如 ¥1,000（税込）,価格未発表不計入試算) / note(可省略) /
//       status(image有圖/missing無圖/link點此看官方圖/excluded排除) /
//       image({src顯示用,href點圖前往,url官方原圖},可加alt/badge) / gallery / name_href / link
window.C109_DATA = {
  "_說明": "模板範例：一品牌一商品示範 schema。把 brands 換成你的資料；品牌順序＝陣列順序，件數自動計算。商品圖全官方外連，不走本地圖。頁面日期取自 updated。",
  "updated": "2026-01-01",
  "brands": [
    {
      "id": "example-brand",
      "name": "範例ブランド（Example Brand）",
      "booth": "西3ホール No.1001",
      "aliases": "example brand 範例品牌",
      "kv": [],
      "links": [
        {"text": "官方特設頁", "href": "https://example.com/"}
      ],
      "intro": ["範例品牌介紹（原文，譯文在 brand-i18n.js）。"],
      "sections": [
        {
          "title": "商品",
          "groups": [
            {
              "title": "範例作品",
              "items": [
                {
                  "name": "範例作品 範例角色 アクリルスタンド",
                  "price": "¥1,000（税込）",
                  "note": "会場限定",
                  "status": "image",
                  "image": {"src": "https://example.com/item.jpg", "href": "https://example.com/", "url": "https://example.com/item.jpg"}
                }
              ]
            }
          ]
        }
      ],
      "sources": [
        {"text": "官方特設頁", "href": "https://example.com/"}
      ]
    }
  ],
  "sources": []
}
