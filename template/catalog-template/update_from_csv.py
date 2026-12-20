#!/usr/bin/env python3
"""依 CSV 把圖片連結補進 C109 頁面的 data.js。

用法：
    python update_from_csv.py 缺圖清單.csv data.js
    python update_from_csv.py 缺圖清單.csv data.js --download   # 也下載到 img/items/（自架版用官方原圖時不需要）

CSV 需要的欄位：廠商、網頁顯示名稱，以及「圖片連結」或「來源網址」其中一欄
（兩欄都有時用「圖片連結」）。只有看起來是圖片檔的網址才會補進去。
標成 excluded 的商品一律略過。執行前會先把 data.js 備份成 data.js.bak。
"""
import argparse
import csv
import hashlib
import json
import os
import re
import shutil
import sys
import urllib.request

PREFIX = "window.C109_DATA = "
HEADER = "// C109 頁面資料。等號後面是標準 JSON，改完存檔、重新整理頁面即可。\n"
IMG_RE = re.compile(r"\.(jpe?g|png|webp|gif)(\?.*)?$|[?&]format=(jpe?g|png|webp)", re.I)


def norm(s):
    return re.sub(r"\s+", "", (s or "")).strip()


def load_data(path):
    text = open(path, encoding="utf-8").read()
    i = text.index(PREFIX) + len(PREFIX)
    body = text[i:].rstrip().rstrip(";")
    return json.loads(body)


def _format_value(v, indent, key=None):
    """好手改的排版：indent=2、每商品一區塊、image 一行、品牌之間空一行。
    輸出仍是標準 JSON（無 trailing comma），欄位格式不變。"""
    pad = "  " * indent
    if isinstance(v, dict):
        flat = all(not isinstance(x, (dict, list)) for x in v.values())
        # image/kv/gallery 的圖物件與小字典壓成一行，複製貼上容易
        if key == "image" or set(v) <= {"src", "href", "url", "alt", "badge"} \
                or (flat and len(json.dumps(v, ensure_ascii=False)) <= 110):
            return [pad + json.dumps(v, ensure_ascii=False)]
        if not v:
            return [pad + "{}"]
        lines = [pad + "{"]
        items = list(v.items())
        for i, (k, val) in enumerate(items):
            sub = _format_value(val, indent + 1, key=k)
            sub[0] = "  " * (indent + 1) + json.dumps(k, ensure_ascii=False) + ": " + sub[0].strip()
            if i < len(items) - 1:
                sub[-1] += ","
            lines += sub
        lines.append(pad + "}")
        return lines
    if isinstance(v, list):
        if not v:
            return [pad + "[]"]
        if all(not isinstance(x, (dict, list)) for x in v) \
                and len(json.dumps(v, ensure_ascii=False)) <= 110:
            return [pad + json.dumps(v, ensure_ascii=False)]
        lines = [pad + "["]
        for i, el in enumerate(v):
            sub = _format_value(el, indent + 1, key=key)
            if i < len(v) - 1:
                sub[-1] += ","
            lines += sub
            if key == "brands" and i < len(v) - 1:
                lines.append("")
        lines.append(pad + "]")
        return lines
    return [pad + json.dumps(v, ensure_ascii=False)]


def format_data(data):
    return "\n".join(_format_value(data, 0))


def save_data(path, data):
    with open(path, "w", encoding="utf-8") as f:
        f.write(HEADER + PREFIX + format_data(data) + ";\n")


def all_items(brand):
    for s in brand.get("sections", []):
        for it in s.get("items", []):
            yield it
        for g in s.get("groups", []):
            for it in g.get("items", []):
                yield it


def all_events(brand):
    for s in brand.get("sections", []):
        for ev in s.get("events", []):
            yield ev


def event_title(ev):
    return re.sub(r"<[^>]+>", "", ev.get("html", "")).split("｜")[0]


def download(url, img_dir):
    os.makedirs(img_dir, exist_ok=True)
    ext = os.path.splitext(url.split("?")[0])[1].lower() or ".jpg"
    if ext not in (".jpg", ".jpeg", ".png", ".webp", ".gif"):
        ext = ".jpg"
    name = "csv_" + hashlib.md5(url.encode()).hexdigest()[:12] + ext
    dest = os.path.join(img_dir, name)
    if not os.path.exists(dest):
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r, open(dest, "wb") as f:
            f.write(r.read())
    return "img/items/" + name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("datajs")
    ap.add_argument("--download", action="store_true", help="把圖下載到 data.js 旁的 img/items/")
    ap.add_argument("--include-excluded", action="store_true",
                    help="連標成 excluded 的商品也補圖並改成 image（缺圖商品被標 excluded 時用）")
    a = ap.parse_args()

    data = load_data(a.datajs)
    brands = {norm(b["name"]): b for b in data["brands"]}
    img_dir = os.path.join(os.path.dirname(os.path.abspath(a.datajs)), "img", "items")

    rows = list(csv.DictReader(open(a.csv, encoding="utf-8-sig")))
    if not rows:
        sys.exit("CSV 是空的")
    col = "圖片連結" if "圖片連結" in rows[0] else "來源網址"
    if col not in rows[0]:
        sys.exit("CSV 找不到「圖片連結」或「來源網址」欄")

    stat = {"更新": 0, "略過（排除）": 0, "略過（不是圖片網址）": 0, "略過（空白）": 0, "找不到品牌": 0, "找不到商品": 0}
    not_found = []
    # 同名商品依出現順序逐一對應：每個 (品牌, 名稱) 維護一條待填佇列，
    # CSV 每列消耗佇列中下一個同名商品，避免重複名稱一直覆寫第一個。
    item_queues = {}
    event_queues = {}

    def next_item(brand, name):
        key = (id(brand), norm(name))
        if key not in item_queues:
            item_queues[key] = [it for it in all_items(brand) if norm(it["name"]) == norm(name)]
        q = item_queues[key]
        return q.pop(0) if q else None

    def next_event(brand, name):
        key = (id(brand), norm(name))
        if key not in event_queues:
            event_queues[key] = [e for e in all_events(brand) if norm(event_title(e)) == norm(name)]
        q = event_queues[key]
        return q.pop(0) if q else None
    for r in rows:
        url = (r.get(col) or "").strip()
        bname, iname = r.get("廠商", ""), r.get("網頁顯示名稱", "")
        if not url:
            stat["略過（空白）"] += 1
            continue
        if not IMG_RE.search(url):
            stat["略過（不是圖片網址）"] += 1
            continue
        b = brands.get(norm(bname))
        if not b:
            stat["找不到品牌"] += 1
            not_found.append((bname, iname))
            continue
        target = next_item(b, iname)
        if target is not None:
            if target.get("status") == "excluded" and not a.include_excluded:
                stat["略過（排除）"] += 1
                continue
            src = download(url, img_dir) if a.download else url
            target["status"] = "image"
            target["image"] = {"src": src, "href": url, "url": url}
            target.pop("link", None)
            target.pop("image_source", None)
            stat["更新"] += 1
            continue
        ev = next_event(b, iname)
        if ev is not None:
            src = download(url, img_dir) if a.download else url
            ev["image"] = {"src": src, "href": url, "url": url, "alt": event_title(ev)}
            ev.pop("image_source", None)
            stat["更新"] += 1
            continue
        stat["找不到商品"] += 1
        not_found.append((bname, iname))

    shutil.copyfile(a.datajs, a.datajs + ".bak")
    save_data(a.datajs, data)
    for k, v in stat.items():
        print(f"{k}：{v}")
    for b, i in not_found:
        print(f"  對不上：{b}｜{i}")


if __name__ == "__main__":
    main()
