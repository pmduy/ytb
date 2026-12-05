---
name: video-net-ve-tay
description: Làm trọn một video lịch sử theo phong cách "Nét Vẽ Tay" — nền giấy trắng, người que nét đen áo màu, bản đồ cổ xanh–be, chữ hoạt hình nâu đỏ viền trắng, thanh chủ đề "#3 …" trên cùng, dạng danh sách đếm số (kiểu kênh giải thích bằng hoạt hình). Dùng khi người dùng gõ /video-net-ve-tay, nói "phong cách nét vẽ tay", "kiểu người que", "kiểu vẽ tay", hoặc đưa ý tưởng và chọn phong cách này.
---

# video-net-ve-tay — phong cách "Nét Vẽ Tay"

Mẫu đã làm: `videos/vanished-countries-v2/` (storyboard sinh bằng script, xem `storyboard.json`). Danh mục mọi phong cách: `styles.md`.

## Quy trình
Làm đúng các bước của `yt-make` (research → script → voice → storyboard → render → QA → publish, có 2 lần dừng duyệt), chỉ khác:
1. **Research/Script**: ưu tiên dạng **danh sách đánh số** ("#1 … #8" hoặc đếm ngược "#10 → #1"), mỗi mục 60–90 giây có tên riêng, ngày, con số, một chi tiết lạ. Câu ngắn, giọng kể vui, có câu đùa nhẹ cho nhân vật nói.
2. **Storyboard**: `storyboard.json` có `"style": "net-ve-tay"` ở gốc. Không dùng `intro` của kênh (intro cũ là phong cách tối). Theo mục **Cảnh** dưới đây.
3. **Thumbnail**: mục `thumbnail` có `"style": "net-ve-tay"` (xem mục **Thumbnail**).
4. Duyệt lần 2 bằng `out/contact-*.jpg` như thường; render chạy nền và **tự chạy lại nếu trình duyệt sập** (cảnh đã xong được cache):
   `for i in 1 2 3 4 5 6 7 8 9 10; do npm run -s render -- <slug> > videos/<slug>/out/render.log 2>&1 && break; done`

## Cảnh (`type`)
| type | Dùng khi | Trường chính |
|---|---|---|
| `map` | nơi chốn, biên giới, hướng đi — bản đồ cổ tự động | `map` (như cũ) + `circles: [{lon,lat,r,cue}]` vòng đỏ nét đứt |
| `toon` | nhân vật "diễn" trên nền giấy trắng — **loại cảnh chính, ~40%** | `cast`, `props` |
| `chapter` | mở mỗi mục danh sách | `number: "#3"`, `title`, `subtitle`, `topic` (đặt thanh chủ đề mới), thường kèm nhân vật của mục |
| `stat` | một con số lớn | `value`, `suffix`, `label`; thêm `props: [{kind:"crowd",count,cols,size,color}]` để vẽ đám đông tí hon |
| `card` | câu "chốt" trên nền đen | `text` (xuống dòng bằng `\n`), `subtitle` |
| `quote` | câu trích nguyên văn — tờ giấy cũ | `text`, `author`, nên kèm 1 nhân vật bên cạnh |
| `timeline` | 2–4 mốc thời gian — thanh vàng | `events: [{year,label,at|cue}]` |
| `list` | bảng đen đánh số (tổng kết) | `items: [...]`, `highlight` |
| `photo` | ảnh tư liệu có khung | `image`, `name`, `credit` (như cũ) |

**Thanh chủ đề**: `"topic": "#3 THE FREE CITY OF DANZIG"` đặt ở cảnh `chapter`; các cảnh sau tự kế thừa. `"topic": ""` để tắt (phần mở đầu, kết).
**Ảnh nền minh hoạ** (tuỳ chọn): `"bg": "assets/ten.jpg"` — tranh vẽ AI hoặc tự vẽ; phải có trong `credits.json` với `"ai": true` nếu là AI.

## Nhân vật (`cast`) — người que riêng của kênh (`studio/src/doodle/Figures.tsx`)
`{ preset, x, y, scale, color, hat, hatColor, mood, pose, prop, flag, propText, sash, glasses, scarf, say, label, flip, ghost, enter, at|cue, exit, out|outCue, sayCue, talking }`
- `preset`: `pip` (người dẫn chuyện của kênh: kính tròn, khăn đỏ, áo be, cầm cuộn bản đồ — **dùng ở mở đầu, chuyển ý và kết**), `soldier`, `officer`, `sailor`, `civilian`, `king`, `diplomat`. Ghi đè từng trường được.
- `hat`: helmet, officer, sailor, crown, tophat, fez, ushanka, beret, cap, none. `prop`: flag, sign (`propText` ≤ 8 ký tự), paper, scroll, suitcase, rifle, pointer, headphones.
- `mood`: neutral, happy, angry, sad, shock, smug, dead. `pose`: idle, hold, up, fists, wave, point, shrug.
- `x` 0–100 (%), chân ở `y` (mặc định 96). `scale` 1 ≈ cao 600px — cảnh `toon` dùng 0.9–1.1, trên bản đồ 0.7–0.8 đặt sát mép.
- **Mỗi nước/phe một bộ mũ + màu áo suốt video** (khai báo dict ở đầu script sinh storyboard).
- `say` ≤ 6 từ, là câu đùa/phản ứng, **không lặp lời đọc**. `exit:"vanish"` + `outCue` = bốc khói biến mất (nước bị xoá).

## Đạo cụ (`props`) — `{kind, x, y, scale, at|cue, text, text2, flip, flag, count, cols, size, color}`
calendar (`text` tháng, `text2` ngày), ship, sub, house, ballot (thùng phiếu, `text`), document (`text` tiêu đề), crown, flag, waves (dải sóng dưới cùng, `y` = mép trên), crowd (đám đông tí hon), text (chữ nâu đỏ viền trắng to, `size`), x (dấu gạch chéo đỏ).

## Chữ (`overlays`)
- `caption` = ngày/giờ màu vàng viền đen, góc trên trái ("Sep 1, 1939").
- `headline` = chữ to nâu đỏ viền trắng, `highlight` gạch chân đỏ. ≤ 5 từ.
- `yellow` = nhãn viết tay trên băng giấy (danh sách ✓, ghi chú).

## Quy tắc dựng
1. Một câu ≈ một cảnh, 3–7 giây; xen kẽ `map` ↔ `toon` ↔ `stat/card`, không quá 3 cảnh bản đồ liên tiếp.
2. Bản đồ: tô màu mục đang nói, nhãn bằng `labels` (tự thành chữ nâu đỏ, `size` 46–90), ghim thành phố, mũi tên khối xám.
3. Nhân vật không che vùng đang tô; chữ đặt phía đối diện nhân vật.
4. Mở mỗi mục bằng `chapter` có `topic` mới; kết bằng `list` tổng kết + Pip vẫy tay kêu đăng ký.
5. QA: `npm run qa -- <slug> --pre`, rồi `npm run render -- <slug> --stills` và **mở xem** contact sheet trước khi gửi duyệt.

## Thumbnail
```json
"thumbnail": { "style": "net-ve-tay", "map": { "basemap": "1930", "view": [[-12,34],[45,62]], "highlights": [...] },
  "text": "Voted Out\nof Existence", "highlight": "Voted Out", "size": 175, "textPos": { "left": 60, "top": 110 },
  "cast": [{ "preset": "king", "x": 82, "y": 102, "scale": 1.6, "mood": "shock" }], "props": [{ "kind": "ballot", "x": 57, "y": 74, "scale": 1.6 }] }
```
Chữ trắng tròn viền đen rất dày, 2–4 từ khác tiêu đề, cụm `highlight` màu vàng; 1 nhân vật to biểu cảm mạnh (shock/angry) ở bên phải; nền bản đồ cổ có vùng tô đỏ hoặc `bg` tranh. `npm run thumb -- <slug>` → mở xem `out/thumbnail.jpg`.
