/* ============================================================
C109 商品頁程式（app.js）
改商品 → data.js；改介面文字 → config.js（三語字典）；
改樣式 → style.css；作品分類在 config.js 的 C109_WORK_CONFIG。
切語言全跟隨：靜態文字走字典、商品/品牌/標題/note/價格走 terms.js
詞表（data-orig 逐元素換字）、品牌長文走 brand-i18n.js 譯文表（data-btext）。
載入順序（index.html）：config.js → terms.js → brand-i18n.js → data.js → app.js。
結構（由上而下）：
1. 年齡門  2. 語言切換  3. 返回頂部  4. 共用工具 C109_U
5. 依攤位渲染+搜尋  6. 作品分類設定+依作品  7. 收藏清單
8. 搜尋即時計數+關鍵字高亮
============================================================ */

/* 圖片用官方外連（image.url）；工画堂 weserv 代理圖優先，見 C109_U.imgSrc */
window.C109_REMOTE_IMAGES = true;

/* ---- 1. 年齡門（18 禁確認；sessionStorage 記住本次瀏覽） ---- */
(function () {
  var gate = document.getElementById('agegate');
  function enter() { gate.remove(); document.body.classList.remove('gated');}
  try { if (sessionStorage.getItem('c109_age') === '1') { enter(); return; } }
  catch (e) { console.warn('[C109] 年齡門：讀取 sessionStorage 失敗', e); }
  document.getElementById('agy').onclick = function () {
    try { sessionStorage.setItem('c109_age', '1'); }
    catch (e) { console.warn('[C109] 年齡門：寫入 sessionStorage 失敗', e); }
    enter();
  };
  document.getElementById('agn').onclick = function () {
    gate.querySelector('.gb').innerHTML =
    '<h2>' + (window.C109_t? C109_t('ageThanks'): '謝謝你的誠實') + '</h2>' +
    '<p>' + (window.C109_t? C109_t('ageThanksText'): '這個頁面只開放給已滿 18 歲的人。') + '</p>';
  };
})();

/* ---- 2. 語言切換（字典在 config.js；選擇存 localStorage c109_lang） ---- */
window.C109_LANG = 'zh';
try {
  var savedLang = localStorage.getItem('c109_lang');
  if (savedLang && window.C109_I18N[savedLang]) window.C109_LANG = savedLang;
} catch (e) { console.warn('[C109] 語言：讀取 localStorage 失敗', e); }
window.C109_LANG_HOOKS = []; /* 各模組註冊：切語言時要重畫的部分 */
window.C109_t = function (key, vars) {
  if (key === 'items' && vars && +vars.n === 1) key = 'itemOne'; /* 英文單數 */
  if (key === 'favItems' && vars && +vars.n === 1) key = 'favItemOne';
  if (key === 'vendors' && vars && +vars.m === 1) key = 'vendorsOne';
  if (key === 'searchCount' && vars && +vars.n === 1) key = 'searchCountOne';
  var text = (window.C109_I18N[window.C109_LANG] || {})[key] || window.C109_I18N.zh[key] || key;
  if (vars) for (var name in vars) text = text.split('{' + name + '}').join(vars[name]);
  return text;
};
window.C109_applyLang = function (lang) {
  if (lang && window.C109_I18N[lang]) {
    window.C109_LANG = lang;
    try { localStorage.setItem('c109_lang', lang); }
    catch (e) { console.warn('[C109] 語言：寫入 localStorage 失敗', e); }
  }
  var L = window.C109_LANG, t = window.C109_t;
  document.documentElement.lang = L === 'zh'? 'zh-Hant': L;
  document.title = t('title') + '｜' + t('credit');
  /* 資料整理日取自 data.js 的 updated 欄位；沒有就不顯示日期（不寫死） */
  var date = (window.C109_DATA && window.C109_DATA.updated) || '';
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.getAttribute('data-i18n');
    if (key === 'intro2') {
      el.textContent = date ? t('intro2', { date: date })
      : t('intro2', { date: '' }).replace(/^[^；;]*[；;]\s*/, '');
    } else if (key === 'copy' && t(key) !== key) {
      /* 頁尾版權聲明：粉專名稱包成可點連結（文字來自自家字典，用 textNode 組裝不走 innerHTML） */
      var fb = (window.C109_SOCIAL && window.C109_SOCIAL.facebook) || window.C109_FB || {};
      var linkText = (fb.linkText || {})[L] || '';
      var copyText = t('copy');
      var at = linkText ? copyText.indexOf(linkText) : -1;
      el.textContent = '';
      if (at >= 0 && fb.url) {
        el.appendChild(document.createTextNode(copyText.slice(0, at)));
        var a = document.createElement('a');
        a.href = fb.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = linkText;
        el.appendChild(a);
        el.appendChild(document.createTextNode(copyText.slice(at + linkText.length)));
      } else {
        el.textContent = copyText;
      }
    } else if (t(key) !== key) {
      /* 字典查不到（例如舊快取）時保留 HTML 原文，不顯示 key 名 */
      el.textContent = t(key);
    }
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
    var altKey = el.getAttribute('data-i18n-alt');
    if (t(altKey) !== altKey) el.alt = t(altKey);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
    el.placeholder = t(el.getAttribute('data-i18n-ph'));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    if (el.id === 'toTop') el.title = t(el.getAttribute('data-i18n-aria'));
  });
  document.querySelectorAll('.cnt[data-n]').forEach(function (el) {
    el.textContent = t('items', { n: el.getAttribute('data-n')});
  });
  document.querySelectorAll('[data-goods-head]').forEach(function (el) {
    el.textContent = t('goodsHead', { n: el.getAttribute('data-goods-head')});
  });
  document.querySelectorAll('[data-sources]').forEach(function (el) {
    var n = el.getAttribute('data-sources');
    el.textContent = t('sources') + (n? '（' + n + '）': '');
  });
  document.querySelectorAll('.langsw button').forEach(function (btn) {
    var on = btn.getAttribute('data-lang') === L;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  window.C109_LANG_HOOKS.forEach(function (fn) {
    try { fn(L); } catch (e) { console.warn('[C109] 語言切換 hook 執行失敗', e); }
  });
};
document.addEventListener('click', function (ev) {
  var btn = ev.target.closest && ev.target.closest('.langsw button[data-lang]');
  if (btn) window.C109_applyLang(btn.getAttribute('data-lang'));
});
document.addEventListener('DOMContentLoaded', function () { window.C109_applyLang();});
window.C109_applyLang();

/* ---- 2b. 頁首社群連結：純 icon，以 config.js 的 C109_SOCIAL 為準同步 href 與 aria-label/title（不顯示帳號文字） ---- */
(function () {
  var names = { x: 'X', facebook: 'Facebook', threads: 'Threads' };
  var social = window.C109_SOCIAL || {};
  document.querySelectorAll('a.soc[data-social]').forEach(function (a) {
    var key = a.getAttribute('data-social');
    var item = social[key];
    if (!item) return;
    if (item.url) a.href = item.url;
    if (item.label) {
      var aria = (names[key] || key) + ' ' + item.label;
      a.setAttribute('aria-label', aria);
      a.setAttribute('title', aria);
    }
  });
})();

/* ---- 3. 返回頂部 ---- */
/* ---- 返回頂部：捲動超過頁面總高度一半才顯示 ---- */
(function () {
  var btn = document.getElementById('toTop');
  if (!btn) return;
  function syncLabel() {
    var label = window.C109_t? window.C109_t('toTop'): '返回頂部';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }
  if (window.C109_LANG_HOOKS) window.C109_LANG_HOOKS.push(syncLabel);
  syncLabel();
  var ticking = false;
  function update() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var show = max > 0 && (window.pageYOffset || document.documentElement.scrollTop) > max / 2;
    btn.hidden =!show;
    btn.classList.toggle('show', show);
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(update);}}
  window.addEventListener('scroll', queue, { passive: true});
  window.addEventListener('resize', queue);
  if (window.ResizeObserver) new ResizeObserver(queue).observe(document.body);
  btn.addEventListener('click', function () {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced? 'auto': 'smooth'});
  });
  update();
})();

/* ============================================================
共用工具 C109_U
依攤位 / 依作品 / 收藏清單三個模組共用，只維護這一份。
============================================================ */
window.C109_U = (function () {
  /* HTML 跳脫：esc 用在文字內容，escAttr 用在屬性值 */
  function esc(s) {
    return String(s == null? '': s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escAttr(s) {
    return esc(s).replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
  }
  var EXT_LINK = ' target="_blank" rel="noopener"'; /* 外部連結共用屬性 */

  /* 決定圖片實際載入網址：
  - src 是 weserv 代理（工画堂防盜連）時優先用代理，否則會被擋
  - REMOTE_IMAGES=true（外連版）用 image.url（官方原圖）
  - 否則用 image.src（本地圖版） */
  var remoteImages =!!window.C109_REMOTE_IMAGES;
  function imgSrc(image) {
    if (!image) return null;
    if (image.src && image.src.indexOf('weserv') > -1) return image.src;
    return remoteImages? image.url: image.src;
  }

  /* 一個 section 的全部商品（items + 各 group 的 items） */
  function sectionItems(section) {
    var all = (section.items || []).slice();
    (section.groups || []).forEach(function (g) { all = all.concat(g.items || []);});
    return all;
  }
  function brandItemCount(brand) {
    var n = 0;
    (brand.sections || []).forEach(function (s) { n += sectionItems(s).length;});
    return n;
  }

  /* 搜尋正規化：全半形統一、小寫、片假名轉平假名；squash 去掉標點空白 */
  function normalizeText(t) {
    t = (t || '').normalize('NFKC').toLowerCase();
    t = t.replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96);});
    return t.replace(/ゔ/g, 'ぶ');
  }
  function squashText(t) {
    return t.replace(/[\s　・／\/｜|、。，,.!！?？:：;；'"“”‘’「」『』（）()\[\]〈〉~〜～\-－_＆&＊*☆★♪]/g, '');
    }
    /* 編輯距離（搜尋容錯用；超過 max 提前回傳 max+1） */
    function levenshtein(a, b, max) {
      if (Math.abs(a.length - b.length) > max) return max + 1;
      var prev = [], prevPrev, i, j;
      for (j = 0; j <= b.length; j++) prev[j] = j;
      prevPrev = prev.slice();
      for (i = 1; i <= a.length; i++) {
        var cur = [i], rowMin = i;
        for (j = 1; j <= b.length; j++) {
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1]? 0: 1));
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            cur[j] = Math.min(cur[j], prevPrev[j - 2] + 1);
          }
          if (cur[j] < rowMin) rowMin = cur[j];
        }
        if (rowMin > max) return max + 1;
        prevPrev = prev; prev = cur;
      }
      return prev[b.length];
    }

    /* 價格解析：¥1,000（税込）/ 1,000円 / 各¥1,000；
    価格未発表・非売品等解析不到回 null（收藏試算不計入並註明） */
    function priceOf(item) {
      var p = String(item.price || '');
      if (/價格見|未公布|価格未定/.test(p)) return null;
      var m = p.match(/[¥￥]\s*([\d,]+)/) || p.match(/([\d,]+)\s*円/);
      if (!m) return null;
      var n = parseInt(m[1].replace(/,/g, ''), 10);
      return isNaN(n)? null: n;
    }
    function formatYen(n) { return '¥' + n.toLocaleString('ja-JP');}


    /* 商品名顯示轉換：依語言套 terms.js 詞彙表批量取代。
    單次掃描（single-pass）：由左至右逐字比對，每個位置取最長符合詞，
    譯文直接輸出、不再二次取代（避免譯文裡的字又被別的詞條吃掉）。
    ja 或無詞表回原名。data.js 原名不動，搜尋另比對原名+譯名。 */
    var termIndexCache = {};
    function displayItemName(name, lang) {
      var L = lang || window.C109_LANG;
      var table = (window.C109_TERM_I18N || {})[L];
      if (!table || L === 'ja') return name;
      if (!termIndexCache[L]) {
        var index = {};
        Object.keys(table)
          .sort(function (a, b) { return b.length - a.length; })
          .forEach(function (term) {
            var first = term.charAt(0);
            (index[first] = index[first] || []).push(term);
          });
        termIndexCache[L] = index;
      }
      var index = termIndexCache[L];
      var src = String(name), out = '', i = 0;
      while (i < src.length) {
        var candidates = index[src.charAt(i)], matched = null;
        if (candidates) {
          for (var j = 0; j < candidates.length; j++) {
            if (src.startsWith(candidates[j], i)) { matched = candidates[j]; break; }
          }
        }
        if (matched) { out += table[matched]; i += matched.length; }
        else { out += src.charAt(i); i++; }
      }
      return out;
    }

    /* 圖片 alt／連結 aria-label 切語言跟隨：
    元素帶原文屬性，切語言時逐元素以 displayItemName 換字（同 data-orig 機制，
    但屬性不同名，避免文字換字 hook 把 img 的 textContent 蓋掉）。
    - data-orig-alt    → alt
    - data-orig-aria   → aria-label
    - data-orig-title  → title
    - data-aria-key + data-aria-orig → aria-label 與 title 組成
      「字典詞（開啟原圖／來源等）：轉換後名稱」
    圖庫縮圖的 data-alt（點縮圖換主圖用）一併更新。 */
    function imageLinkLabel(key, origName) {
      var phrase = window.C109_t ? window.C109_t(key) : key;
      var name = displayItemName(origName || '');
      if (!name) return phrase;
      return phrase + (window.C109_LANG === 'en' ? ': ' : '：') + name;
    }
    function syncAltAria(root) {
      var scope = root || document;
      scope.querySelectorAll('[data-orig-alt]').forEach(function (el) {
        var text = displayItemName(el.getAttribute('data-orig-alt'));
        el.alt = text;
        if (el.hasAttribute('data-alt')) el.setAttribute('data-alt', text);
      });
      scope.querySelectorAll('[data-orig-aria]').forEach(function (el) {
        el.setAttribute('aria-label', displayItemName(el.getAttribute('data-orig-aria')));
      });
      scope.querySelectorAll('[data-orig-title]').forEach(function (el) {
        el.title = displayItemName(el.getAttribute('data-orig-title'));
      });
      scope.querySelectorAll('[data-aria-key]').forEach(function (el) {
        var label = imageLinkLabel(el.getAttribute('data-aria-key'),
          el.getAttribute('data-aria-orig'));
        el.setAttribute('aria-label', label);
        el.title = label;
      });
    }
    if (window.C109_LANG_HOOKS) window.C109_LANG_HOOKS.push(function () { syncAltAria(); });

    /* 品牌長文三語：intro／活動／段落／footnote 譯文在 brand-i18n.js 的
    C109_BRAND_I18N（陣列順序同 data.js 出現順序），缺譯回退 data.js 原文。 */
    function brandOriginalText(brand, kind, idx) {
      if (kind === 'intro') return (brand.intro || [])[idx] || '';
      var list = [];
      (brand.sections || []).forEach(function (section) {
        if (kind === 'events') (section.events || []).forEach(function (ev) { list.push(ev.html); });
        if (kind === 'paragraphs') (section.paragraphs || []).forEach(function (x) { list.push(x); });
        if (kind === 'footnote' && section.footnote) list.push(section.footnote);
      });
      return list[idx || 0] || '';
    }
    function brandText(brand, kind, idx, lang) {
      var L = lang || window.C109_LANG;
      var entry = (window.C109_BRAND_I18N || {})[brand.id];
      var translated = entry && entry[kind] && entry[kind][L];
      if (kind === 'footnote') {
        if (translated) return translated;
      } else if (translated && translated[idx] != null) return translated[idx];
      return brandOriginalText(brand, kind, idx);
    }

    /* 收藏星號按鈕（鍵由下方收藏索引編號，見 buildFavIndex） */
    function favButton(item) {
      var key = String(item._favKey).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      return '<button type="button" class="fav" data-fav="' + key + '" aria-pressed="false" ' +
      'aria-label="' + escAttr(window.C109_t ? window.C109_t('favAdd') : '加入收藏') +
      '" title="' + escAttr(window.C109_t ? window.C109_t('favAdd') : '加入收藏') + '">' +
      '<svg width="19" height="19" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' +
      '<path d="M12 3.6l2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.3 6.9 19l1.1-5.6L3.8 9.5l5.7-.7z"/></svg></button>';
    }

    /* 商品卡 HTML（依攤位與依作品共用；extraHtml 是卡片底部附加列，
    依作品頁用來放廠商/攤位資訊，依攤位頁傳空字串） */
    function productCardHtml(item, extraHtml) {
      var imageBlock = '';
      if (item.status === 'image' && item.image && imgSrc(item.image)) {
        var im = item.image;
        var altOrig = im.alt != null ? im.alt : item.name;
        imageBlock = '<a class="im" href="' + escAttr(im.href) + '"' + EXT_LINK +
        ' data-aria-key="openSource" data-aria-orig="' + escAttr(item.name) + '"' +
        ' aria-label="' + escAttr(imageLinkLabel('openSource', item.name)) + '"' +
        ' title="' + escAttr(imageLinkLabel('openSource', item.name)) + '">' +
        '<img referrerpolicy="no-referrer" loading="lazy" src="' + escAttr(imgSrc(im)) + '" ' +
        'data-orig-alt="' + escAttr(altOrig) + '" alt="' + escAttr(displayItemName(altOrig)) + '">' +
        (im.badge? '<span class="bd" data-orig="' + escAttr(im.badge) + '">' +
          esc(displayItemName(im.badge)) + '</span>': '') + '</a>';
        var gallery = (item.gallery || []).filter(imgSrc);
        if (gallery.length > 1) {
          imageBlock += '<div class="ex">' + gallery.map(function (g, i) {
            return '<button type="button" class="' + (i? 'th': 'th on') + '" ' +
            'data-src="' + escAttr(imgSrc(g)) + '" data-href="' + escAttr(g.href) + '" ' +
            'data-alt="' + escAttr(displayItemName(g.alt)) + '" ' +
            'data-orig-alt="' + escAttr(g.alt) + '" data-orig-aria="' + escAttr(g.alt) + '" ' +
            'data-orig-title="' + escAttr(g.alt) + '" title="' + escAttr(displayItemName(g.alt)) + '" ' +
            'aria-label="' + escAttr(displayItemName(g.alt)) + '">' +
            '<img referrerpolicy="no-referrer" loading="lazy" src="' + escAttr(imgSrc(g)) + '" ' +
            'data-orig-alt="' + escAttr(g.alt) + '" alt="' + escAttr(displayItemName(g.alt)) + '"></button>';
          }).join('') + '</div>';
        }
      } else if (item.status === 'link' && item.link) {
        imageBlock = '<a class="im ph" href="' + escAttr(item.link.href) + '"' + EXT_LINK +
        ' data-aria-key="officialImage" data-aria-orig="' + escAttr(item.name) + '"' +
        ' aria-label="' + escAttr(imageLinkLabel('officialImage', item.name)) + '"' +
        ' title="' + escAttr(imageLinkLabel('officialImage', item.name)) + '"><span' +
        (item.link.label ? ' data-orig="' + escAttr(item.link.label) + '"' : '') + '>' +
        esc(item.link.label ? displayItemName(item.link.label)
          : (window.C109_t ? window.C109_t('officialImage') : '點此看官方圖')) + '</span></a>';
      } else {
        imageBlock = '<div class="im ph" aria-hidden="true"></div>';
      }
      var nameHtml = (item.name_href && item.status!== 'excluded')
      ? '<a href="' + escAttr(item.name_href) + '"' + EXT_LINK + '>' + esc(displayItemName(item.name)) + '</a>'
      : esc(displayItemName(item.name));
      return '<div class="ic">' + favButton(item) +
      '<div class="ib">' + imageBlock + '</div>' +
      '<div class="nm" data-orig="' + escAttr(item.name) + '">' + nameHtml + '</div>' +
      '<div class="pr" data-orig="' + escAttr(item.price || '') + '">' +
      esc(displayItemName(item.price || '')) + '</div>' +
      (item.note!= null && item.note!== ''
        ? '<div class="nt" data-orig="' + escAttr(item.note) + '">' +
          esc(displayItemName(item.note)) + '</div>' : '') +
      (extraHtml || '') + '</div>';
    }
    function itemGridHtml(items) {
      return '<div class="ig">' + items.map(function (it) { return productCardHtml(it, '');}).join('') + '</div>';
    }
    function sourceListHtml(list) {
      return '<ul>' + list.map(function (s) {
        return '<li><a href="' + escAttr(s.href) + '"' + EXT_LINK +
        ' data-orig="' + escAttr(s.text) + '">' + esc(displayItemName(s.text)) + '</a></li>';
      }).join('') + '</ul>';
    }

    return {
      esc: esc, escAttr: escAttr, EXT_LINK: EXT_LINK,
      imgSrc: imgSrc, sectionItems: sectionItems, brandItemCount: brandItemCount,
      normalizeText: normalizeText, squashText: squashText, levenshtein: levenshtein,
      priceOf: priceOf, formatYen: formatYen,
      favButton: favButton, productCardHtml: productCardHtml, displayItemName: displayItemName,
      imageLinkLabel: imageLinkLabel, syncAltAria: syncAltAria,
      brandText: brandText,
      itemGridHtml: itemGridHtml, sourceListHtml: sourceListHtml
    };
  })();

  /* ---- 收藏索引：品牌+商品名為鍵，同名商品以序號區分（依攤位頁渲染順序編號） ---- */
  (function () {
    var data = window.C109_DATA;
    window.C109_FAV_INDEX = {};
    if (!data ||!data.brands) return;
    var seen = {}, order = 0;
    data.brands.forEach(function (brand) {
      (brand.sections || []).forEach(function (section) {
        var items = [];
        (section.groups || []).forEach(function (g) { items = items.concat(g.items || []); });
        items = items.concat(section.items || []);
        items.forEach(function (item) { /* 順序同舊版（先 groups 後 items），收藏鍵才對得上已存的 */
          var base = brand.id + '|' + item.name;
          var n = seen[base] || 0;
          seen[base] = n + 1;
          item._favKey = base + '|' + n;
          window.C109_FAV_INDEX[item._favKey] = { b: brand, it: item, ord: order++};
        });
      });
    });
  })();

  /* ============================================================
  依攤位：把 data.js 的品牌渲染成卡片（details），
  再由下一個模組改造成「磚塊列表 + 詳情」版面。
  ============================================================ */
  (function () {
    var U = window.C109_U, data = window.C109_DATA;
    var main = document.querySelector('main');
    if (!data || !data.brands) {
      main.innerHTML = '<p class="empty">' +
      U.esc(window.C109_t ? window.C109_t('dataFail') : '資料檔 data.js 沒有載入。') + '</p>';
      return;
    }

    function brandCardHtml(brand) {
      var count = U.brandItemCount(brand);
      var h = '<details class="card" id="' + U.escAttr(brand.id) + '" data-name="' +
      U.escAttr(brand.data_name || brand.name) + '">\n' +
      '<summary><span class="bn" data-orig="' + U.escAttr(brand.name) + '">' +
      U.esc(U.displayItemName(brand.name)) + '</span>' +
      '<span class="bm" data-orig="' + U.escAttr(brand.booth) + '">' +
      U.esc(U.displayItemName(brand.booth)) + '</span>' +
      '<span class="cnt" data-n="' + count + '">' + count + ' 件商品</span></summary>\n<div class="body">\n';
      (brand.kv || []).filter(U.imgSrc).forEach(function (kv) {
        var kvAltOrig = kv.alt ? kv.alt : brand.name + ' C109';
        h += '<a class="kv" href="' + U.escAttr(kv.href) + '"' + U.EXT_LINK +
        ' data-aria-key="openImage" data-aria-orig="' + U.escAttr(kvAltOrig) + '"' +
        ' aria-label="' + U.escAttr(U.imageLinkLabel('openImage', kvAltOrig)) + '"' +
        ' title="' + U.escAttr(U.imageLinkLabel('openImage', kvAltOrig)) + '">' +
        '<img referrerpolicy="no-referrer" src="' + U.escAttr(U.imgSrc(kv)) + '" ' +
        'data-orig-alt="' + U.escAttr(kvAltOrig) + '" ' +
        'alt="' + U.escAttr(U.displayItemName(kvAltOrig)) + '"></a>\n';
      });
      if (brand.links && brand.links.length) {
        h += '<p class="lnk">' + brand.links.map(function (link) {
          var label = link.text || link.label || '';
          return '<a href="' + U.escAttr(link.href) + '"' + U.EXT_LINK +
          ' data-orig="' + U.escAttr(label) + '">' + U.esc(U.displayItemName(label)) + '</a>';
        }).join('　') + '</p>\n';
      }
      (brand.intro || []).forEach(function (p, i) {
        h += '<p data-btext="intro" data-brand="' + U.escAttr(brand.id) + '" data-idx="' + i + '">' +
        U.brandText(brand, 'intro', i) + '</p>\n';
      });  /* intro 允許 HTML，譯文在 brand-i18n.js */
      var evIdx = 0, paraIdx = 0;
      (brand.sections || []).forEach(function (section) {
        var n = U.sectionItems(section).length;
        h += section.title === '商品'
        ? '<h3 data-goods-head="' + n + '">商品（' + n + ' 件）</h3>'
        : '<h3 data-orig="' + U.escAttr(section.title) + '">' +
          U.esc(U.displayItemName(section.title)) + '</h3>';
        if (section.events) {
          h += '<ul class="evt">' + section.events.map(function (ev) {
            var idx = evIdx++;
            return '<li><span data-btext="events" data-brand="' + U.escAttr(brand.id) +
            '" data-idx="' + idx + '">' + U.brandText(brand, 'events', idx) + '</span>' +
            (ev.image && U.imgSrc(ev.image)
            ? '<a class="evi" href="' + U.escAttr(ev.image.href) + '"' + U.EXT_LINK +
              ' data-aria-key="openImage" data-aria-orig="' + U.escAttr(ev.image.alt || '') + '"' +
              ' aria-label="' + U.escAttr(U.imageLinkLabel('openImage', ev.image.alt || '')) + '"' +
              ' title="' + U.escAttr(U.imageLinkLabel('openImage', ev.image.alt || '')) + '">' +
              '<img referrerpolicy="no-referrer" loading="lazy" src="' + U.escAttr(U.imgSrc(ev.image)) + '" ' +
              'data-orig-alt="' + U.escAttr(ev.image.alt || '') + '" ' +
              'alt="' + U.escAttr(U.displayItemName(ev.image.alt || '')) + '"></a>'
            : '') + '</li>';
          }).join('') + '</ul>';
        }
        (section.groups || []).forEach(function (group) {
          var gn = (group.items || []).length;
          h += '<h4 class="grp" data-orig="' + U.escAttr(group.title) + '" data-n="' + gn + '">' +
          U.esc(U.displayItemName(group.title)) + '（' + gn + '）</h4>' +
          U.itemGridHtml(group.items || []);
        });
        if (section.items) h += U.itemGridHtml(section.items);
        (section.paragraphs || []).forEach(function (p) {
          var idx = paraIdx++;
          h += '<p data-btext="paragraphs" data-brand="' + U.escAttr(brand.id) +
          '" data-idx="' + idx + '">' + U.brandText(brand, 'paragraphs', idx) + '</p>';
        });
        if (section.footnote) {
          h += '<p class="nt2" data-btext="footnote" data-brand="' + U.escAttr(brand.id) +
          '" data-idx="0">' + U.brandText(brand, 'footnote', 0) + '</p>';
        }
        h += '\n';
      });
      if (brand.sources && brand.sources.length) {
        h += '<details class="sup"><summary data-sources="">資料來源</summary>' +
        U.sourceListHtml(brand.sources) + '</details>\n';
      }
      return h + '</div></details>\n';
    }

    var html = data.brands.map(brandCardHtml).join('');
    if (data.sources && data.sources.length) {
      html += '<section class="card2"><details class="sup" id="sources">' +
      '<summary data-sources="' + data.sources.length + '">資料來源（' + data.sources.length + '）</summary>' +
      U.sourceListHtml(data.sources) + '</details></section>\n';
    }
    main.innerHTML = html;

    /* 頁首統計：家數與件數依 data 計算，切語言時重寫 */
    var statsEl = document.getElementById('stats');
    function renderStats() {
      if (!statsEl) return;
      var total = data.brands.reduce(function (sum, b) { return sum + U.brandItemCount(b); }, 0);
      statsEl.textContent = window.C109_t('stats', { b: data.brands.length, n: total });
    }
    window.C109_LANG_HOOKS.push(renderStats);
    renderStats();

    /* 切語言全跟隨：品牌卡只渲染一次，靠 data-orig（詞表轉換）與
    data-btext（config 譯文表）逐元素換字，不重建 DOM（圖片不重載）。 */
    var brandById = {};
    data.brands.forEach(function (b) { brandById[b.id] = b; });
    window.C109_LANG_HOOKS.push(function () {
      document.querySelectorAll('[data-orig]').forEach(function (el) {
        var text = U.displayItemName(el.getAttribute('data-orig'));
        if (el.getAttribute('data-n') != null) text += '（' + el.getAttribute('data-n') + '）';
        var link = el.querySelector('a');
        if (link) link.textContent = text; else el.textContent = text;
      });
      document.querySelectorAll('[data-btext]').forEach(function (el) {
        var brand = brandById[el.getAttribute('data-brand')];
        if (brand) {
          el.innerHTML = U.brandText(brand, el.getAttribute('data-btext'),
            +el.getAttribute('data-idx'));
        }
      });
    });
  })();

  /* ============================================================
  依攤位版面：品牌磚塊列表（點磚塊看該攤詳情）+ 品牌搜尋。
  搜尋比對品牌名、別名（data.js 的 aliases）、分組名、商品名、intro，
  英文容錯（編輯距離）。作品搜尋在依作品模組。
  ============================================================ */
  (function () {
    var U = window.C109_U;
    var main = document.querySelector('main');
    var cards = [].slice.call(main.querySelectorAll('details.card'));

    var layout = document.createElement('div'); layout.className = 'lay';
    var side = document.createElement('nav');
    side.className = 'side'; side.setAttribute('aria-label', '品牌列表');
    var pane = document.createElement('section');
    pane.className = 'pane'; pane.setAttribute('aria-live', 'polite');
    var backBtn = document.createElement('button');
    backBtn.type = 'button'; backBtn.className = 'back'; backBtn.textContent = '← 返回品牌列表';
    pane.appendChild(backBtn);
    var emptyMsg = document.createElement('p');
    emptyMsg.className = 'empty'; emptyMsg.textContent = '沒有符合的品牌'; emptyMsg.hidden = true;

    cards.forEach(function (card) {
      var bnEl = card.querySelector('.bn');
      var name = bnEl.getAttribute('data-orig') || bnEl.textContent;
      var bmEl = card.querySelector('.bm');
      var booth = bmEl ? (bmEl.getAttribute('data-orig') || bmEl.textContent) : '';
      var countEl = card.querySelector('.cnt');
      var count = countEl ? countEl.getAttribute('data-n') : null;
      var info = U.displayItemName(booth) +
      (count ? '・' + window.C109_t('items', { n: count }) : '');
      var kvImg = card.querySelector('.kv img') || card.querySelector('.ig a.im img');

      var tile = document.createElement('a');
      tile.className = 'tile'; tile.href = '#' + card.id;
      tile.setAttribute('data-id', card.id);
      tile.setAttribute('data-n', name.toLowerCase());
      var figure = document.createElement('span'); figure.className = 'tk';
      if (kvImg) {
        var img = document.createElement('img');
        img.referrerPolicy = 'no-referrer';
        img.src = kvImg.getAttribute('src'); img.alt = ''; img.loading = 'lazy';
        figure.appendChild(img);
      } else {
        figure.className = 'tk nokv';
        figure.textContent = U.displayItemName(name).split('（')[0];
        figure.setAttribute('data-orig', name.split('（')[0]);
      }
      var text = document.createElement('span'); text.className = 'tt';
      var title = document.createElement('b');
      title.textContent = U.displayItemName(name);
      title.setAttribute('data-orig', name);
      var small = document.createElement('small'); small.textContent = info;
      small.setAttribute('data-booth', booth);
      if (count) small.setAttribute('data-n', count);
      text.appendChild(title); text.appendChild(small);
      tile.appendChild(figure); tile.appendChild(text);
      side.appendChild(tile);

      card.open = true; card.hidden = true;
      var body = card.querySelector('.body');
      var heading = document.createElement('h2');
      heading.className = 'ph2'; heading.textContent = U.displayItemName(name);
      heading.setAttribute('data-orig', name);
      var meta = document.createElement('p');
      meta.className = 'pm'; meta.textContent = info;
      meta.setAttribute('data-booth', booth);
      if (count) meta.setAttribute('data-n', count);
      body.insertBefore(meta, body.firstChild);
      body.insertBefore(heading, meta);
      pane.appendChild(card);
    });
    side.appendChild(emptyMsg);
    layout.appendChild(side); layout.appendChild(pane);
    main.insertBefore(layout, main.firstChild);
    var tiles = [].slice.call(side.querySelectorAll('.tile'));

    function showBrand(id, scroll) {
      var hit = false;
      cards.forEach(function (card) {
        var on = card.id === id;
        card.hidden = !on;
        if (on) hit = true;
      });
      if (!hit) return false;
      tiles.forEach(function (tile) {
        tile.classList.toggle('on', tile.getAttribute('data-id') === id);
      });
      document.body.classList.add('sel');
      if (scroll) {
        var y = layout.getBoundingClientRect().top + window.pageYOffset - 8;
        window.scrollTo(0, Math.max(0, y));
      }
      return true;
    }
    function backToList() {
      document.body.classList.remove('sel');
      try { history.replaceState(null, '', location.pathname + location.search); }
      catch (e) { console.warn('[C109] 依攤位：清除網址 hash 失敗', e); }
      var current = side.querySelector('.tile.on');
      if (current) current.scrollIntoView({ block: 'center' });
    }
    side.addEventListener('click', function (ev) {
      var tile = ev.target.closest('.tile');
      if (!tile) return;
      ev.preventDefault();
      var id = tile.getAttribute('data-id');
      showBrand(id, true);
      try { history.replaceState(null, '', '#' + id); }
      catch (e) { console.warn('[C109] 依攤位：寫入網址 hash 失敗', e); }
    });
    backBtn.addEventListener('click', backToList);
    window.addEventListener('hashchange', function () {
      if (!showBrand(location.hash.slice(1), true)) backToList();
    });
    showBrand(location.hash.slice(1), false);

    /* ---- 品牌搜尋索引 ---- */
    var aliasesById = {};
    ((window.C109_DATA || {}).brands || []).forEach(function (b) { aliasesById[b.id] = b.aliases || ''; });
    var searchIndex = cards.map(function (card) {
      var aliasWords = (aliasesById[card.id] || '').split(' ');
      var nameText = card.querySelector('.bn').textContent + ' ' +
      (card.getAttribute('data-name') || '') + ' ' +
      ((card.querySelector('.bm') || {}).textContent || '');
      var groupNames = [].slice.call(card.querySelectorAll('h4.grp'))
      .map(function (h) {
        var orig = h.getAttribute('data-orig') || h.textContent.replace(/（\d+）$/, '');
        return orig + ' ' + U.displayItemName(orig, 'zh') + ' ' + U.displayItemName(orig, 'en');
      });
      var itemNames = [];
      /* 搜尋比對原名+中英譯名+note 三語 */
      var brandData = ((window.C109_DATA || {}).brands || []).filter(function (b) { return b.id === card.id; })[0];
      if (brandData) {
        (brandData.sections || []).forEach(function (section) {
          U.sectionItems(section).forEach(function (it) {
            itemNames.push(it.name, U.displayItemName(it.name, 'zh'), U.displayItemName(it.name, 'en'));
            if (it.note) {
              itemNames.push(it.note, U.displayItemName(it.note, 'zh'),
                U.displayItemName(it.note, 'en'));
            }
          });
        });
      }
      var introText = '';
      if (brandData) {
        ['intro', 'events', 'paragraphs', 'footnote'].forEach(function (kind) {
          var count = kind === 'intro' ? (brandData.intro || []).length
            : kind === 'footnote' ? 1
            : (brandData.sections || []).reduce(function (sum, sec) {
                return sum + ((kind === 'events' ? sec.events : sec.paragraphs) || []).length;
              }, 0);
          for (var i = 0; i < count; i++) {
            introText += ' ' + U.brandText(brandData, kind, i, 'zh') +
              ' ' + U.brandText(brandData, kind, i, 'ja') +
              ' ' + U.brandText(brandData, kind, i, 'en');
          }
        });
        introText = introText.replace(/<[^>]+>/g, ' ');
      }
      /* 英文詞彙表（容錯比對用）：別名 + 品牌名 + 商品名拆出的拉丁詞 */
      var latinWords = {};
      (aliasesById[card.id] + ' ' + U.normalizeText(nameText) + ' ' +
      U.normalizeText(itemNames.join(' '))).split(/[^a-z0-9]+/)
      .forEach(function (w) { if (w.length >= 3) latinWords[w] = 1; });
      /* 別名連寫組合（senrenbanka 這種打法也找得到） */
      var aliasCombos = [];
      for (var k = 0; k < aliasWords.length; k++) {
        aliasCombos.push(aliasWords[k]);
        if (k + 1 < aliasWords.length) aliasCombos.push(aliasWords[k] + aliasWords[k + 1]);
        if (k + 2 < aliasWords.length) aliasCombos.push(aliasWords[k] + aliasWords[k + 1] + aliasWords[k + 2]);
      }
      return {
        id: card.id,
        head: U.squashText(U.normalizeText(
        nameText + ' ' + groupNames.join(' ') + ' ' + introText + ' ' + (aliasesById[card.id] || ''))),
        items: itemNames,
        itemsNorm: itemNames.map(function (t) { return U.squashText(U.normalizeText(t)); }),
        latin: Object.keys(latinWords).concat(aliasCombos)
      };
    });
    function tokenMatches(entry, token) {
      if (entry.head.indexOf(token) > -1) return { ok: 1 };
      for (var i = 0; i < entry.itemsNorm.length; i++) {
        if (entry.itemsNorm[i].indexOf(token) > -1) return { ok: 1, item: entry.items[i] };
      }
      if (/^[a-z0-9]+$/.test(token) && token.length >= 4) {
        var maxDist = token.length >= 8 ? 2 : 1;
        for (var k = 0; k < entry.latin.length; k++) {
          var word = entry.latin[k];
          if (U.levenshtein(token, word, maxDist) <= maxDist ||
          (word.length > token.length &&
          U.levenshtein(token, word.slice(0, token.length), maxDist) <= maxDist)) {
            return { ok: 1 };
          }
        }
      }
      return null;
    }
    var tileSmalls = tiles.map(function (tile) {
      var small = tile.querySelector('small');
      return { el: small, booth: small.getAttribute('data-booth') || '',
        n: small.getAttribute('data-n'), hint: '' };
    });
    function renderTileSmall(s) {
      s.el.textContent = U.displayItemName(s.booth) +
      (s.n ? '・' + window.C109_t('items', { n: s.n }) : '') +
      (s.hint ? '｜' + window.C109_t('match') + s.hint : '');
    }
    window.C109_LANG_HOOKS.push(function () {
      backBtn.textContent = window.C109_t('backBrand');
      emptyMsg.textContent = window.C109_t('emptyBrand');
      side.setAttribute('aria-label', window.C109_t('brandList'));
      tileSmalls.forEach(renderTileSmall);
      document.querySelectorAll('.pm[data-booth]').forEach(function (meta) {
        var n = meta.getAttribute('data-n');
        meta.textContent = U.displayItemName(meta.getAttribute('data-booth')) +
        (n ? '・' + window.C109_t('items', { n: n }) : '');
      });
    });
    document.getElementById('q').addEventListener('input', function () {
      var tokens = U.normalizeText(this.value).split(/[\s　]+/).map(U.squashText).filter(Boolean);
      var shown = 0;
      tiles.forEach(function (tile, ti) {
        var entry = searchIndex[ti], hint = '', ok = true;
        for (var k = 0; k < tokens.length; k++) {
          var result = tokenMatches(entry, tokens[k]);
          if (!result) { ok = false; break; }
          if (result.item && !hint) hint = result.item;
        }
        tile.hidden = !ok;
        if (ok) shown++;
        tileSmalls[ti].hint = ok ? hint : '';
        renderTileSmall(tileSmalls[ti]);
      });
      emptyMsg.hidden = shown > 0;
    });

    /* 商品卡圖庫縮圖切換主圖（事件委派，依攤位/依作品共用） */
    document.addEventListener('click', function (ev) {
      var thumb = ev.target.closest && ev.target.closest('.ex .th');
      if (!thumb) return;
      ev.preventDefault();
      var box = thumb.closest('.ib');
      var link = box.querySelector('a.im');
      var img = link && link.querySelector('img');
      if (!img) return;
      img.src = thumb.getAttribute('data-src');
      img.alt = thumb.getAttribute('data-alt');
      /* 主圖 alt 原文跟著縮圖走，切語言才不會退回商品名；
      連結 aria-label/title 同步改成該圖名稱 */
      img.setAttribute('data-orig-alt', thumb.getAttribute('data-orig-alt') || '');
      link.href = thumb.getAttribute('data-href');
      link.setAttribute('data-aria-orig', thumb.getAttribute('data-orig-alt') || '');
      U.syncAltAria(box);
      box.querySelectorAll('.th').forEach(function (x) { x.classList.remove('on'); });
      thumb.classList.add('on');
    });
  })();

  /* ============================================================
  依作品：把全部商品依作品分類，磚塊列表 + 作品詳情。
  ============================================================ */
  (function () {
    var U = window.C109_U, data = window.C109_DATA;
    if (!data || !data.brands) return;
    var main = document.querySelector('main');

    /* 作品分類設定在 config.js 的 C109_WORK_CONFIG（改分類去那裡，不用開這支） */
    var WORKS = window.C109_WORK_CONFIG;
    var KNOWN = WORKS.KNOWN.slice().sort(function (a, b) { return b[0].length - a[0].length; });
    var WORK_GROUPS = WORKS.WORK_GROUPS;
    var GROUP_FALLBACK = WORKS.GROUP_FALLBACK;
    var BRAND_DEFAULT = WORKS.BRAND_DEFAULT;
    var BRAND_RULES = WORKS.BRAND_RULES;
    var BRAND_SHORT = WORKS.BRAND_SHORT;
    var MIXED = WORKS.MIXED;

    function workOf(brand, groupName, itemName) {
      for (var mi = 0; mi < MIXED.length; mi++) {
        if (MIXED[mi][0] === brand.id && itemName.indexOf(MIXED[mi][1]) > -1) return MIXED[mi][2];
      }
      if (brand.id === 'curtain') return BRAND_DEFAULT[brand.id];
      if (brand.id === 'taimanin') {
        if (itemName.indexOf('対魔忍RPGX') > -1) return '対魔忍RPGX';
        if (itemName.indexOf('対魔忍RPG') > -1) return '対魔忍RPG';
        if (itemName.indexOf('アンダーエデン') > -1) return 'アンダーエデン';
        return '対魔忍シリーズ';
      }
      var i, m;
      if (groupName) {
        m = groupName.match(/『([^』]+)』/g);
        if (m) {
          var titles = m.map(function (s) { return s.slice(1, -1); });
          var work = titles[0];
          for (i = 0; i < titles.length; i++) {
            if (itemName.indexOf(titles[i]) > -1) { work = titles[i]; break; }
          }
          for (i = 0; i < KNOWN.length; i++) if (KNOWN[i][0] === work) return KNOWN[i][1];
          return work;
        }
        if (WORK_GROUPS[groupName]) return WORK_GROUPS[groupName];
      }
      for (i = 0; i < KNOWN.length; i++) {
        if (itemName.indexOf(KNOWN[i][0]) > -1) return KNOWN[i][1];
      }
      m = itemName.match(/『([^』]+)』/);
      if (m) return m[1].replace(/^\s+|\s+$/g, '');
      m = itemName.match(/^「([^」]+)」/);
      if (m) return m[1].replace(/^\s+|\s+$/g, '');
      var rules = BRAND_RULES[brand.id] || [];
      for (i = 0; i < rules.length; i++) {
        if (itemName.indexOf(rules[i][0]) > -1) return rules[i][1];
      }
      if (groupName && GROUP_FALLBACK[groupName]) return GROUP_FALLBACK[groupName];
      if (BRAND_DEFAULT[brand.id]) return BRAND_DEFAULT[brand.id];
      return (BRAND_SHORT[brand.id] || brand.name) + ' その他';
    }

    /* 同時對應兩作的商品（真紅＝いろとりどりのセカイ、クロ＝さくら、もゆ。）雙邊都列。
    角色→作品對應經 VNDB Kana API 查證（2026-12-20，建置時查詢後烘焙，
    頁面不即時呼叫 API）：二階堂真紅→いろとりどりのセカイ；
    蓮華・篝ノ霧枝・覡夕莉・亜璃子（アリス）・燈露椎（ドロシー）→美少女万華鏡；
    クオン→うたわれるもの；常磐華乃・鎌倉詩桜・聖莉々子→ハミダシクリエイティブ凸；
    トウリ・夜刀くくる→セレクトオブリージュ；メア＝S＝エフェメラル→星空のメモリア；
    陽見恵凪・隠杏珠→ライムライト・レモネードジャム。
    クロ（さくら、もゆ。）與あいりすミスティリア！角色（リディア／ユー／セシル）
    VNDB 無對應條目，用人工對應。 */
    function worksOf(brand, groupName, itemName) {
      if (itemName.indexOf('真紅＆クロ') > -1 || itemName.indexOf('真紅&クロ') > -1) {
        return ['いろとりどりのセカイ', 'さくら、もゆ。'];
      }
      if (itemName.indexOf('恵凪＆杏珠') > -1) return ['ライムライト・レモネードジャム'];
      return [workOf(brand, groupName, itemName)];
    }

    /* ---- 彙整全部商品到作品 ---- */
    var worksByName = {}, workOrder = [];
    data.brands.forEach(function (brand) {
      (brand.sections || []).forEach(function (section) {
        function add(item, groupName) {
          worksOf(brand, groupName, item.name).forEach(function (workName) {
            if (!worksByName[workName]) {
              worksByName[workName] = { name: workName, items: [], brands: {} };
              workOrder.push(workName);
            }
            worksByName[workName].items.push({ it: item, b: brand });
            worksByName[workName].brands[brand.id] = brand;
          });
        }
        (section.items || []).forEach(function (item) { add(item, null); });
        (section.groups || []).forEach(function (group) {
          (group.items || []).forEach(function (item) { add(item, group.title); });
        });
      });
    });
    var workList = workOrder.map(function (name) { return worksByName[name]; });
    workList.sort(function (a, b) {   /* 件數多者在前，「その他」類墊底 */
      var aOther = /その他$/.test(a.name) ? 1 : 0;
      var bOther = /その他$/.test(b.name) ? 1 : 0;
      if (aOther !== bOther) return aOther - bOther;
      return b.items.length - a.items.length;
    });

    function brandLink(brand) {   /* 廠商網站：優先非 X 的連結 */
      var links = brand.links || [];
      for (var i = 0; i < links.length; i++) {
        if (links[i].href.indexOf('x.com') < 0) return links[i];
      }
      return links[0] || null;
    }
    function representativeImg(work) {
      for (var i = 0; i < work.items.length; i++) {
        var item = work.items[i].it;
        if (item.image && U.imgSrc(item.image)) return U.imgSrc(item.image);
      }
      return null;
    }

    /* 作品中／英別名在 config.js 的 C109_WORK_CONFIG.WORK_ALIAS */
    var WORK_ALIAS = WORKS.WORK_ALIAS;

    /* ---- 作品磚塊列表 ---- */
    function displayName(work) {
      var alias = WORK_ALIAS[work.name] || ['', '', ''];
      if (window.C109_LANG === 'zh') return alias[0] || work.name;
      if (window.C109_LANG === 'en') return alias[2] || work.name;
      return work.name;
    }
    function subName(work) {
      var shown = displayName(work);
      return shown !== work.name ? work.name : '';
    }
    var layout = document.createElement('div'); layout.id = 'worklay';
    var side = document.createElement('nav');
    side.className = 'wside'; side.setAttribute('aria-label', '作品列表');
    var pane = document.createElement('section');
    pane.className = 'wpane'; pane.setAttribute('aria-live', 'polite');
    var emptyMsg = document.createElement('p');
    emptyMsg.className = 'empty'; emptyMsg.textContent = '沒有符合的作品'; emptyMsg.hidden = true;

    workList.forEach(function (work, idx) {
      var tile = document.createElement('a');
      tile.className = 'tile wtile'; tile.href = '#';
      tile.setAttribute('data-w', idx);
      var figure = document.createElement('span'); figure.className = 'tk';
      var src = representativeImg(work);
      if (src) {
        var img = document.createElement('img');
        img.referrerPolicy = 'no-referrer';
        img.src = src; img.alt = ''; img.loading = 'lazy';
        figure.appendChild(img);
      } else {
        figure.className = 'tk nokv';
        figure.textContent = work.name;
      }
      var text = document.createElement('span'); text.className = 'tt';
      var brandNames = Object.keys(work.brands).map(function (id) {
        return BRAND_SHORT[id] || work.brands[id].name;
      });
      var title = document.createElement('b');
      var small = document.createElement('small');
      text.appendChild(title); text.appendChild(small);
      tile.appendChild(figure); tile.appendChild(text);
      side.appendChild(tile);
      work.tile = tile; work.titleEl = title; work.smallEl = small;
      work.figureEl = figure;
      work.brandNames = brandNames;
      var alias = WORK_ALIAS[work.name] || ['', '', ''];
      work.haystack = (work.name + ' ' + alias[0] + ' ' + alias[1] + ' ' + (alias[2] || '') + ' ' +
      brandNames.join(' ') + ' ' +
      work.items.map(function (x) { return x.it.name + ' ' + U.displayItemName(x.it.name, 'zh') + ' ' + U.displayItemName(x.it.name, 'en'); }).join(' ')).toLowerCase();
    });
    side.appendChild(emptyMsg);
    function renderWorkTile(work) {
      work.titleEl.textContent = displayName(work);
      if (work.figureEl && work.figureEl.classList.contains('nokv')) {
        work.figureEl.textContent = displayName(work);
      }
      var sub = subName(work);
      var brandsText = work.brandNames.map(function (n) {
        return U.displayItemName(n);
      }).join(window.C109_LANG === 'en' ? ', ' : '、');
      work.smallEl.textContent = (sub ? sub + '｜' : '') +
      window.C109_t('items', { n: work.items.length }) + '・' + brandsText;
    }
    workList.forEach(renderWorkTile);
    layout.appendChild(side); layout.appendChild(pane);
    var sourcesSection = main.querySelector('section.card2');
    if (sourcesSection) main.insertBefore(layout, sourcesSection);
    else main.appendChild(layout);

    /* ---- 作品詳情 ---- */
    function workItemCard(entry) {
      var brand = entry.b;
      var link = brandLink(brand);
      var vendorLine = '<div class="vd">' +
      U.esc(U.displayItemName(BRAND_SHORT[brand.id] || brand.name)) +
      '（' + U.esc(U.displayItemName(brand.booth)) + '）' +
      (link ? '　<a href="' + U.escAttr(link.href) + '"' + U.EXT_LINK + '>' +
      U.esc(window.C109_t('vendor')) + '</a>' : '') + '</div>';
      return U.productCardHtml(entry.it, vendorLine);
    }
    var currentWorkIdx = -1;
    function showWork(idx, scroll) {
      var work = workList[idx];
      if (!work) return;
      currentWorkIdx = idx;
      var brands = Object.keys(work.brands).map(function (id) { return work.brands[id]; });
      var h = '<button type="button" class="back" id="wback">' +
      U.esc(window.C109_t('backWork')) + '</button>';
      h += '<h2 class="ph2">' + U.esc(displayName(work)) + '</h2>';
      var sub = subName(work);
      h += '<p class="pm">' + (sub ? U.esc(sub) + '｜' : '') +
      U.esc(window.C109_t('vendors', { n: work.items.length, m: brands.length })) + '</p>';
      h += '<div class="vendors">' + brands.map(function (brand) {
        var links = (brand.links || []).map(function (link) {
          var label = link.text || link.label || '';
          return '<a href="' + U.escAttr(link.href) + '"' + U.EXT_LINK +
          ' data-orig="' + U.escAttr(label) + '">' + U.esc(U.displayItemName(label)) + '</a>';
        }).join('　');
        return '<p><b>' + U.esc(U.displayItemName(BRAND_SHORT[brand.id] || brand.name)) +
        '</b>（' + U.esc(U.displayItemName(brand.booth)) + '）' +
        (links ? '　' + links : '') + '</p>';
      }).join('') + '</div>';
      h += '<div class="ig">' + work.items.map(workItemCard).join('') + '</div>';
      pane.innerHTML = h;
      document.body.classList.add('wsel');
      document.getElementById('wback').addEventListener('click', function () {
        document.body.classList.remove('wsel');
        if (work.tile) work.tile.scrollIntoView({ block: 'center' });
      });
      if (scroll !== false) {
        var y = layout.getBoundingClientRect().top + window.pageYOffset - 8;
        window.scrollTo(0, Math.max(0, y));
      }
    }
    side.addEventListener('click', function (ev) {
      var tile = ev.target.closest && ev.target.closest('.wtile');
      if (!tile) return;
      ev.preventDefault();
      showWork(+tile.getAttribute('data-w'));
    });

    /* ---- 模式切換 + 作品搜尋 ---- */
    var btnBooth = document.getElementById('mode-booth');
    var btnWork = document.getElementById('mode-work');
    var queryInput = document.getElementById('q');
    function filterWorks() {
      var tokens = U.normalizeText(queryInput.value).split(/[\s　]+/).map(U.squashText).filter(Boolean);
      var shown = 0;
      workList.forEach(function (work) {
        if (!work.haystackNorm) work.haystackNorm = U.squashText(U.normalizeText(work.haystack));
        var ok = true;
        for (var i = 0; i < tokens.length; i++) {
          if (work.haystackNorm.indexOf(tokens[i]) < 0) { ok = false; break; }
        }
        work.tile.hidden = !ok;
        if (ok) shown++;
      });
      emptyMsg.hidden = shown > 0;
    }
    queryInput.addEventListener('input', filterWorks);
    function setMode(workMode) {
      document.body.classList.toggle('mode-work', workMode);
      if (!workMode) document.body.classList.remove('wsel');
      btnBooth.classList.toggle('on', !workMode);
      btnWork.classList.toggle('on', workMode);
      btnBooth.setAttribute('aria-pressed', String(!workMode));
      btnWork.setAttribute('aria-pressed', String(workMode));
      if (workMode) filterWorks();
    }
    btnBooth.addEventListener('click', function () { setMode(false); });
    btnWork.addEventListener('click', function () { setMode(true); });
    window.C109_LANG_HOOKS.push(function () {
      emptyMsg.textContent = window.C109_t('emptyWork');
      side.setAttribute('aria-label', window.C109_t('workList'));
      workList.forEach(renderWorkTile);
      if (document.body.classList.contains('wsel') && currentWorkIdx >= 0) {
        showWork(currentWorkIdx, false);
      }
    });

    /* 供驗證/除錯：分類結果 */
    window.C109_WORKS = workList;
  })();

  /* ============================================================
  收藏清單：星號收藏、數量調整、總金額試算、複製清單、
  列印預覽（匯出 PDF）。狀態存 localStorage（c109_favs）。
  ============================================================ */
  (function () {
    var U = window.C109_U;
    var data = window.C109_DATA, favIndex = window.C109_FAV_INDEX || {};
    if (!data ||!data.brands) return;
    var main = document.querySelector('main');
    var t = function (key, vars) { return window.C109_t(key, vars);};

    /* 狀態：{收藏鍵: 數量}，只保留還存在的商品 */
    var favs = {};
    try {
      var raw = JSON.parse(localStorage.getItem('c109_favs') || '{}');
      if (raw && typeof raw === 'object') {
        for (var key in raw) {
          if (favIndex[key]) {
            var n = parseInt(raw[key], 10);
            favs[key] = isNaN(n) || n < 1? 1: Math.min(n, 99);
          }
        }
      }
    } catch (err) {
      console.warn('[C109] 收藏：讀取 localStorage 失敗，收藏清單重置', err);
      favs = {};
    }
    function save() {
      try { localStorage.setItem('c109_favs', JSON.stringify(favs)); }
      catch (err) { console.warn('[C109] 收藏：寫入 localStorage 失敗', err); }
    }
    function favKeys() {
      return Object.keys(favs).sort(function (a, b) { return favIndex[a].ord - favIndex[b].ord;});
    }

    var layout = document.createElement('div'); layout.id = 'favlay';
    var sourcesSection = main.querySelector('section.card2');
    if (sourcesSection) main.insertBefore(layout, sourcesSection);
    else main.appendChild(layout);

    var btnFav = document.getElementById('mode-fav');
    var btnBooth = document.getElementById('mode-booth');
    var btnWork = document.getElementById('mode-work');
    var badge = document.getElementById('favBadge');
    var queryInput = document.getElementById('q');

    function syncStars(root) {
      (root || document).querySelectorAll('[data-fav]').forEach(function (btn) {
        var on =!!favs[btn.getAttribute('data-fav')];
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', String(on));
        var label = t(on? 'favRemove': 'favAdd');
        btn.setAttribute('aria-label', label);
        btn.title = label;
      });
    }
    function syncBadge() {
      if (badge) badge.textContent = String(Object.keys(favs).length);
    }

    /* 現場路線排序：西3→西4→西→南3→南4，同ホール依攤位編號 */
    function boothSortKey(brand) {
      var booth = String(brand.booth || '');
      var m = booth.match(/(西|南)(\d)?ホール/);
      var rank = { '西3': 0, '西4': 1, '西': 2, '南3': 3, '南4': 4};
      var hall = m? (m[1] + (m[2] || '')): '';
      var num = booth.match(/No\.(\d+)/);
      return [rank[hall]!= null? rank[hall]: 9, num? parseInt(num[1], 10): 99999];
    }
    function groupedFavs() {
      var byBrand = {}, order = [];
      favKeys().forEach(function (key) {
        var entry = favIndex[key];
        if (!byBrand[entry.b.id]) {
          byBrand[entry.b.id] = { b: entry.b, rows: []};
          order.push(byBrand[entry.b.id]);
        }
        byBrand[entry.b.id].rows.push({
          key: key, it: entry.it, qty: favs[key], unit: U.priceOf(entry.it)
        });
      });
      order.sort(function (a, b) {
        var ka = boothSortKey(a.b), kb = boothSortKey(b.b);
        return ka[0] - kb[0] || ka[1] - kb[1];
      });
      return order;
    }
    function totals(groups) {
      var total = 0, unpriced = 0, kinds = 0;
      groups.forEach(function (group) {
        group.sub = 0;
        group.rows.forEach(function (row) {
          kinds++;
          if (row.unit == null) unpriced++;
          else { group.sub += row.unit * row.qty; total += row.unit * row.qty;}
        });
      });
      return { total: total, unpriced: unpriced, kinds: kinds};
    }
    function matchesQuery(row, brand) {
      var value = (queryInput? queryInput.value: '').trim().toLowerCase();
      if (!value) return true;
      var haystack = (brand.name + ' ' + brand.booth + ' ' + row.it.name).toLowerCase();
      return value.split(/\s+/).every(function (token) { return haystack.indexOf(token) > -1;});
    }
    function rowHtml(row) {
      var item = row.it, img = '';
      if (item.status === 'image' && item.image && U.imgSrc(item.image)) {
        var favAltOrig = item.image.alt != null ? item.image.alt : item.name;
        img = '<a class="fimg" href="' + U.escAttr(item.image.href) + '"' + U.EXT_LINK +
        ' data-aria-key="openSource" data-aria-orig="' + U.escAttr(item.name) + '"' +
        ' aria-label="' + U.escAttr(U.imageLinkLabel('openSource', item.name)) + '"' +
        ' title="' + U.escAttr(U.imageLinkLabel('openSource', item.name)) + '">' +
        '<img referrerpolicy="no-referrer" loading="lazy" src="' + U.escAttr(U.imgSrc(item.image)) + '" ' +
        'data-orig-alt="' + U.escAttr(favAltOrig) + '" alt="' + U.escAttr(U.displayItemName(favAltOrig)) + '"></a>';
      } else if (item.status === 'link' && item.link) {
        img = '<a class="fimg" href="' + U.escAttr(item.link.href) + '"' + U.EXT_LINK +
        ' data-orig-aria="' + U.escAttr(item.name) + '" data-orig-title="' + U.escAttr(item.name) + '"' +
        ' aria-label="' + U.escAttr(U.displayItemName(item.name)) + '"' +
        ' title="' + U.escAttr(U.displayItemName(item.name)) + '"></a>';
      } else {
        img = '<span class="fimg" aria-hidden="true"></span>';
      }
      var nameHtml = (item.name_href && item.status!== 'excluded')
      ? '<a href="' + U.escAttr(item.name_href) + '"' + U.EXT_LINK + '>' + U.esc(U.displayItemName(item.name)) + '</a>'
      : U.esc(U.displayItemName(item.name));
      var priceHtml = row.unit == null
      ? '<div class="fprice tba">' + U.esc(t('favUnpriced')) + '</div>'
      : '<div class="fprice">' + U.esc(U.displayItemName(item.price)) + '</div>';
      var lineTotal = row.unit == null? '': U.formatYen(row.unit * row.qty);
      return '<div class="frow">' + img +
      '<div><div class="fname">' + nameHtml + '</div>' + priceHtml + '</div>' +
      '<div class="fctrl"><div class="qty">' +
      '<button type="button" data-act="dec" data-key="' + U.escAttr(row.key) + '" aria-label="' + U.escAttr(t('qtyDec')) + '">−</button>' +
      '<span class="qn" aria-label="' + row.qty + '">' + row.qty + '</span>' +
      '<button type="button" data-act="inc" data-key="' + U.escAttr(row.key) + '" aria-label="' + U.escAttr(t('qtyInc')) + '">＋</button></div>' +
      (lineTotal? '<div class="fline">' + lineTotal + '</div>': '') +
      '<button type="button" class="frm" data-act="rm" data-key="' + U.escAttr(row.key) + '">' + U.esc(t('remove')) + '</button>' +
      '</div></div>';
    }
    function render() {
      var groups = groupedFavs(), sum = totals(groups);
      if (!sum.kinds) {
        layout.innerHTML = '<div class="fempty">' + U.esc(t('favEmpty')) + '</div>';
        return;
      }
      var filtering = queryInput && queryInput.value.trim()!== '';
      var now = new Date();
      var date = now.getFullYear() + '-' +
      ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
      var h = '<div class="fpreview-bar"><span>' + U.esc(t('favPrintHint')) + '</span>' +
      '<button type="button" id="favPreviewClose">' + U.esc(t('favPreviewClose')) + '</button></div>';
      h += '<div class="fprint-head"><h2>C109 ' + U.esc(t('fav')) + '</h2><p>' +
      date + '｜' + U.esc(t('credit')) + '</p></div>';
      h += '<div class="fsum"><span>' + U.esc(t('favTotal')) + '</span>' +
      '<span class="ft">' + U.formatYen(sum.total) + '</span>' +
      '<span class="fc">' + U.esc(t('favItems', { n: sum.kinds})) + '</span>' +
      '<span class="fbtns"><button type="button" id="favCopy">' + U.esc(t('favCopy')) + '</button>' +
      '<button type="button" class="pdf" id="favPdf">' + U.esc(t('favPdf')) + '</button></span>' +
      (sum.unpriced? '<span class="fn">' + U.esc(t('favUnpricedNote', { n: sum.unpriced})) + '</span>': '') +
      '</div>';
      if (filtering) h += '<p class="fnote">' + U.esc(t('favFilterNote')) + '</p>';
      groups.forEach(function (group) {
        var rows = group.rows.filter(function (row) { return matchesQuery(row, group.b);});
        if (!rows.length) return;
        h += '<section class="fgroup"><h3><span>' +
        U.esc(U.displayItemName(group.b.name)) + '</span>' +
        '<span class="fb">' + U.esc(U.displayItemName(group.b.booth)) + '</span>' +
        '<span class="fs">' + U.esc(t('favSubtotal')) + ' ' + U.formatYen(group.sub) + '</span></h3>' +
        rows.map(rowHtml).join('') + '</section>';
      });
      h += '<div class="ftotal"><span>' + U.esc(t('favTotal')) + '</span>' +
      '<span class="ft">' + U.formatYen(sum.total) + '</span></div>';
      layout.innerHTML = h;
      var copyBtn = document.getElementById('favCopy');
      if (copyBtn) copyBtn.addEventListener('click', copyList);
      var pdfBtn = document.getElementById('favPdf');
      if (pdfBtn) pdfBtn.addEventListener('click', function () {
        document.body.classList.add('fpreview');
        window.scrollTo(0, 0);
      });
    }
    function listText() {
      var groups = groupedFavs(), sum = totals(groups);
      var lines = ['C109 ' + t('fav')];
      groups.forEach(function (group) {
        lines.push('');
        lines.push(U.displayItemName(group.b.name) +
          '（' + U.displayItemName(group.b.booth) + '）');
        group.rows.forEach(function (row) {
          if (row.unit == null) {
            lines.push('・' + U.displayItemName(row.it.name) + ' ×' + row.qty + '　' + t('favUnpriced'));
          } else {
            lines.push('・' + U.displayItemName(row.it.name) + ' ×' + row.qty + '　' +
            U.formatYen(row.unit) + ' = ' + U.formatYen(row.unit * row.qty));
          }
        });
        lines.push(t('favSubtotal') + ' ' + U.formatYen(group.sub));
      });
      lines.push('');
      lines.push(t('favTotal') + ' ' + U.formatYen(sum.total) +
      (sum.unpriced? '（' + t('favUnpricedNote', { n: sum.unpriced}) + '）': ''));
      return lines.join('\n');
    }
    function copyList() {
      var btn = document.getElementById('favCopy'), text = listText();
      function done(ok) {
        if (!btn) return;
        btn.textContent = t(ok? 'favCopied': 'favCopyFail');
        setTimeout(function () { btn.textContent = t('favCopy');}, 1800);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); }
        catch (err) { console.warn('[C109] 收藏：複製清單（execCommand）失敗', err); }
        ta.remove(); done(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true);}, fallback);
      } else fallback();
    }
    function refresh() {
      save(); syncBadge(); syncStars();
      if (document.body.classList.contains('mode-fav')) render();
    }

    /* 星號切換（事件委派，依攤位／依作品／搜尋結果共用） */
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest && ev.target.closest('[data-fav]');
      if (!btn) return;
      ev.preventDefault();
      var key = btn.getAttribute('data-fav');
      if (favs[key]) delete favs[key]; else favs[key] = 1;
      refresh();
    });
    /* 數量與移除、關閉列印預覽 */
    layout.addEventListener('click', function (ev) {
      if (ev.target.id === 'favPreviewClose') {
        document.body.classList.remove('fpreview');
        return;
      }
      var btn = ev.target.closest && ev.target.closest('[data-act]');
      if (!btn) return;
      var key = btn.getAttribute('data-key'), act = btn.getAttribute('data-act');
      if (!favs[key]) return;
      if (act === 'inc') favs[key] = Math.min(favs[key] + 1, 99);
      else if (act === 'dec') favs[key] = Math.max(favs[key] - 1, 1);
      else if (act === 'rm') delete favs[key];
      refresh();
    });
    /* 依作品頁商品卡是動態產生的，插入後同步星號狀態 */
    if (window.MutationObserver) {
      new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].addedNodes.length) { syncStars(); return;}
        }
      }).observe(main, { childList: true, subtree: true});
    }
    /* 模式切換 */
    function setFavMode(on) {
      document.body.classList.remove('fpreview');
      document.body.classList.toggle('mode-fav', on);
      btnFav.classList.toggle('on', on);
      btnFav.setAttribute('aria-pressed', String(on));
      if (on) {
        document.body.classList.remove('mode-work', 'sel', 'wsel');
        btnBooth.classList.remove('on'); btnBooth.setAttribute('aria-pressed', 'false');
        btnWork.classList.remove('on'); btnWork.setAttribute('aria-pressed', 'false');
        render();
      }
    }
    btnFav.addEventListener('click', function () { setFavMode(true);});
    btnBooth.addEventListener('click', function () { setFavMode(false);});
    btnWork.addEventListener('click', function () { setFavMode(false);});
    if (queryInput) queryInput.addEventListener('input', function () {
      if (document.body.classList.contains('mode-fav')) render();
    });
    window.C109_LANG_HOOKS.push(function () {
      syncStars();
      if (document.body.classList.contains('mode-fav')) render();
    });
    syncBadge(); syncStars(); render();
  })();

  /* ============================================================
  8. 搜尋即時計數 + 關鍵字高亮
  計數：以商品為單位（691 件），比對原名+中英譯名+note+品牌+分組，
  與依攤位/依作品的磚塊篩選互相獨立，三種模式都顯示。
  高亮：只動商品名（.nm/.fname）與說明（.nt）的文字節點，
  每次先依 data-orig + 目前語言重建原文再包 <mark>，
  所以切語言/清除搜尋都能正確還原，不破壞 data-orig 換字機制。
  ============================================================ */
  (function () {
    var U = window.C109_U, data = window.C109_DATA;
    var input = document.getElementById('q');
    var countEl = document.getElementById('searchCount');
    if (!U || !data || !data.brands || !input || !countEl) return;

    /* 商品層級搜尋索引（建一次；譯名三語都進索引） */
    var itemIndex = [];
    data.brands.forEach(function (brand) {
      (brand.sections || []).forEach(function (section) {
        function add(item, groupTitle) {
          var parts = [brand.name, brand.booth, brand.aliases || '', groupTitle || '',
            item.name, U.displayItemName(item.name, 'zh'), U.displayItemName(item.name, 'en')];
          if (item.note) {
            parts.push(item.note, U.displayItemName(item.note, 'zh'),
              U.displayItemName(item.note, 'en'));
          }
          itemIndex.push(U.squashText(U.normalizeText(parts.join(' '))));
        }
        (section.items || []).forEach(function (item) { add(item, null); });
        (section.groups || []).forEach(function (group) {
          (group.items || []).forEach(function (item) { add(item, group.title); });
        });
      });
    });

    function queryTokens() {
      return U.normalizeText(input.value).split(/[\s　]+/).map(U.squashText).filter(Boolean);
    }
    function renderCount(tokens) {
      if (!tokens.length) { countEl.hidden = true; countEl.textContent = ''; return; }
      var n = 0;
      itemIndex.forEach(function (haystack) {
        for (var i = 0; i < tokens.length; i++) {
          if (haystack.indexOf(tokens[i]) < 0) return;
        }
        n++;
      });
      countEl.textContent = window.C109_t('searchCount', { n: n });
      countEl.hidden = false;
    }

    /* 高亮 token 展開：原文輸入 + 詞表轉換 + 反查其他語言譯名，
    所以 zh 畫面搜ムラサメ會高亮「叢雨」、en 畫面搜掛軸會高亮 Tapestry。 */
    var reverseTerms = null;
    function tokenVariants(token) {
      var variants = {}, L = window.C109_LANG;
      variants[token] = 1;
      variants[U.displayItemName(token)] = 1;
      if (!reverseTerms) {
        reverseTerms = {};
        ['zh', 'en'].forEach(function (lang) {
          var table = (window.C109_TERM_I18N || {})[lang] || {};
          Object.keys(table).forEach(function (ja) {
            (reverseTerms[table[ja]] = reverseTerms[table[ja]] || []).push(ja);
          });
        });
      }
      (reverseTerms[token] || []).forEach(function (ja) {
        variants[ja] = 1;
        variants[U.displayItemName(ja)] = 1;
      });
      return Object.keys(variants).filter(function (v) { return v && v !== token || v === token; });
    }
    function highlightText(text, rawTokens) {
      var norm = U.normalizeText(text);
      var ranges = [];
      rawTokens.forEach(function (token) {
        var t = U.normalizeText(token);
        if (!t) return;
        var at = norm.indexOf(t);
        while (at > -1) {
          ranges.push([at, at + t.length]);
          at = norm.indexOf(t, at + t.length);
        }
      });
      if (!ranges.length) return null;
      ranges.sort(function (a, b) { return a[0] - b[0]; });
      var frag = document.createDocumentFragment(), pos = 0;
      ranges.forEach(function (range) {
        if (range[0] < pos) return; /* 重疊區間跳過 */
        if (range[0] > pos) frag.appendChild(document.createTextNode(text.slice(pos, range[0])));
        var mark = document.createElement('mark');
        mark.textContent = text.slice(range[0], range[1]);
        frag.appendChild(mark);
        pos = range[1];
      });
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      return frag;
    }
    function applyHighlight() {
      var rawTokens = [];
      input.value.split(/[\s　]+/).filter(Boolean).forEach(function (token) {
        tokenVariants(token).forEach(function (v) { rawTokens.push(v); });
      });
      document.querySelectorAll('.nm[data-orig], .nt[data-orig]').forEach(function (el) {
        var text = U.displayItemName(el.getAttribute('data-orig'));
        var link = el.querySelector('a');
        var host = link || el;
        var frag = rawTokens.length ? highlightText(text, rawTokens) : null;
        host.textContent = '';
        if (frag) host.appendChild(frag); else host.textContent = text;
      });
      /* 收藏列沒有 data-orig（每次重渲染），直接對現有文字高亮；
      清除搜尋時收藏模組會重渲染還原。 */
      if (rawTokens.length) {
        document.querySelectorAll('.fname').forEach(function (el) {
          if (el.querySelector('mark')) return;
          var link = el.querySelector('a');
          var host = link || el;
          var frag = highlightText(host.textContent, rawTokens);
          if (frag) { host.textContent = ''; host.appendChild(frag); }
        });
      }
    }

    function refresh() { renderCount(queryTokens()); applyHighlight(); }
    input.addEventListener('input', refresh);
    /* 切語言：data-orig 換字與各模組重渲染的 hook 都在本模組之前註冊，
    這裡最後執行，依新語言重建高亮與計數文字。 */
    window.C109_LANG_HOOKS.push(refresh);
    /* 依作品詳情/收藏是動態插入的，插入後補高亮（自己造成變動時先斷開避免迴圈） */
    if (window.MutationObserver) {
      var observer = new MutationObserver(function () {
        if (!input.value.trim()) return;
        observer.disconnect();
        applyHighlight();
        observer.observe(document.querySelector('main'), { childList: true, subtree: true });
      });
      observer.observe(document.querySelector('main'), { childList: true, subtree: true });
    }
    window.C109_searchRefresh = refresh; /* 供驗證/除錯 */
  })();
