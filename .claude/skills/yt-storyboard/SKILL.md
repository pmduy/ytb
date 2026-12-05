---
name: yt-storyboard
description: Chia kịch bản thành các cảnh 4–8 giây khớp mốc thời gian giọng đọc và viết storyboard.json theo các template cảnh của studio (bản đồ, polaroid, chân dung, trích dẫn, số liệu, dòng thời gian, thẻ chương), rồi xuất contact sheet để duyệt. Dùng ở bước 5 của yt-make hoặc khi người dùng muốn sửa hình/cảnh của một video.
---

# yt-storyboard

Cần có trước: `02-script.md`, `public/audio/sentences.json`, ảnh trong `public/assets/`. Đầu ra: `videos/<slug>/storyboard.json`.

```bash
npm run timing -- <slug>                       # câu nào bắt đầu ở giây nào
npm run timing -- <slug> --find "three million" # cụm từ được đọc ở giây nào → đặt "at"
npm run qa -- <slug> --pre                     # kiểm tra storyboard (tên nước, file ảnh, độ dài, credit)
npm run render -- <slug> --stills              # 1 ảnh/cảnh + out/contact-*.jpg (≈1 giây/cảnh)
```
Xem đủ ví dụ chạy được ở `videos/berlin-wall-test/storyboard.json`. Kiểu dữ liệu: `studio/src/types.ts`.

## Định dạng
```json
{ "title": "…", "intro": "inserts/channel-intro/out/channel-intro.mp4",
  "scenes": [ { "id": "s01", "start": 0, "type": "map", "narration": "câu đang đọc", "map": {…}, "overlays": […] } ] }
```
- `start` = giây trong **giọng đọc** (lấy từ `npm run timing`). Cảnh kéo dài tới `start` của cảnh sau. Cảnh đầu `start: 0`. `intro` là tuỳ chọn; tool tự đẩy lùi mọi thứ.
- `at` (trong overlay/highlight/pin/arrow/event) = giây **tính từ đầu cảnh** → `at = (giây cụm từ được đọc) − start`. Hình hiện ra đúng lúc từ được nói, không sớm hơn.

## Neo theo lời đọc bằng `cue` (nên dùng thay cho số giây)
- Cảnh: `"cue": "Three weeks later"` thay cho `start` → cảnh bắt đầu đúng lúc cụm từ đó được đọc (tìm lần xuất hiện đầu tiên **sau** cue của cảnh trước). Cảnh đầu luôn bắt đầu ở 0.
- Bên trong cảnh (overlay, highlight, pin, arrow, label, shape, event): `"cue": "doubled"` thay cho `at` → hiện đúng lúc từ đó được nói.
- Cụm từ phải khớp đúng chuỗi từ trong `voice.txt` (không phân biệt hoa thường, bỏ qua dấu câu). Sai cue thì tool báo lỗi kèm tên cảnh.
- Lợi ích: đổi giọng đọc (nháp → ElevenLabs) **không phải sửa storyboard**, chỉ cần render lại.
- Storyboard dài có thể sinh bằng một script nhỏ rồi sửa tiếp trên JSON; ví dụ thật: `videos/louisiana-purchase/storyboard.json`.

## Các loại cảnh
| type | Trường riêng | Dùng khi |
|---|---|---|
| `map` | `map` (bắt buộc) | Nói về nơi chốn, lãnh thổ, hướng di chuyển — **mặc định** |
| `photo` | `image`, `side` left/right/center, `credit`, `ai`, `color` | Có ảnh tư liệu của đúng sự kiện |
| `portrait` | `image`, `name`, `role`, `side`, `cutout` (PNG nền trong) | Giới thiệu nhân vật lần đầu |
| `quote` | `text`, `highlight`, `author` | Câu trích nguyên văn (≤ 90 ký tự) |
| `stat` | `value`, `prefix`, `suffix`, `label` | Một con số lớn đáng nhớ |
| `timeline` | `events: [{year,label,at}]` (2–5 mốc) | Nhảy qua nhiều năm |
| `chapter` | `number`, `title`, `subtitle` | Chuyển phần (2–3 giây) |
| `clip` | `src` (mp4 trong public/assets) | Clip chèn dựng bằng HyperFrames |

| `toon` | `cast` (bắt buộc), nên kèm `map` làm nền mờ | Cảnh "diễn": nhân vật nói chuyện, phản ứng, biến mất |

Mọi loại (trừ `map`, `clip`) nhận thêm `map` để lấy bản đồ mờ làm nền — nên dùng để giữ mạch địa lý.

**`map`**: `basemap` ("modern" | "usa" | năm), `view`, `viewTo` (camera trượt từ view tới viewTo), `highlights: [{names, color, at}]`, `pins: [{label, lon, lat, at}]`, `arrows: [{from:[lon,lat], to:[lon,lat], color, at, dur, bend}]`, `labels: [{text, lon, lat, at}]`, `routes: [{points: [[lon,lat],…], color, at, dur}]` (lộ trình qua nhiều điểm, vẽ dần; cảnh sau muốn giữ đoạn đã đi thì lặp lại route đó với `dur: 0.01`), `shapes: [{points: [[lon,lat],…], color, at, pattern}]` (`pattern: "mountains"` vẽ dãy núi bằng hoạ tiết đỉnh núi thay cho mảng màu; vùng tự vẽ khi lãnh thổ không có trong dữ liệu bản đồ — nói rõ trong video/mô tả là đường viền gần đúng).
- `view` có sẵn: xem `studio/src/views.json` (europe, western-europe, central-europe, germany, france, mediterranean, usa, usa-east, thirteen-colonies, world…) hoặc tự đặt `[[tây, nam], [đông, bắc]]`.
- Màu: `red` (bên tấn công/đối thủ), `blue` (bên kia), `yellow` (trung lập/điểm nhấn), `green`, `white`, `gray`. Giữ một phe một màu **suốt video**.
- Toạ độ luôn là **lon trước, lat sau**.

**`overlays`**: `{kind, text, pos, at}` — `caption` (thanh đen chữ máy đánh chữ: ngày, nơi, số liệu), `yellow` (thanh vàng: lời nói, nhãn nhấn), `headline` (chữ to + `highlight` quét vàng: ý chính của cảnh). `pos`: top-left, top, top-right, left, center, right, bottom-left, bottom, bottom-right.

## Nhân vật hoạt hình `cast` ("pin people" — nhân vật riêng của kênh, vẽ bằng SVG trong `studio/src/scenes/Toon.tsx`)
Thêm `"cast": [ … ]` vào **bất kỳ cảnh nào** (kể cả `map`) hoặc dùng cảnh `toon`. Mỗi nhân vật:
`{ x, y, scale, color, hat, mood, pose, prop, flag, propText, sash, say, label, flip, ghost, enter, at|cue, exit, out|outCue, sayAt|sayCue, sayOut|sayOutCue }`
- `x`,`y`: vị trí bàn chân theo % khung hình (`y` mặc định 95). `scale` 1 ≈ cao 570px; trên cảnh map dùng 0.55–0.8, cảnh `toon` dùng 0.9–1.1. Tối đa 3 nhân vật/cảnh.
- `hat`: crown (vua/đế quốc), spike (Phổ/Đức hoàng), ushanka (Liên Xô), tophat (nhà ngoại giao/phương Tây), fez (Ottoman), cap (sĩ quan), helmet (lính), beret. `color`: màu áo — **một nước một bộ mũ + màu suốt video**.
- `mood`: neutral, happy, angry, sad, shock, smug, dead. `pose`: idle, hold, up, fists, wave, point, shrug (tự chọn theo mood/prop nếu bỏ trống).
- `prop`: flag (`flag: ["#000","#d00","#fc0"]` = các dải ngang), sign (`propText` ≤ 5 ký tự), paper (hiệp ước), suitcase, scissors.
- `say`: bong bóng thoại ≤ 6 từ, **không lặp lời đọc** — là câu đùa/phản ứng. `label`: bảng tên vàng.
- `enter`: pop, left, right, up, fade. `exit` + `out`/`outCue`: vanish (bốc khói — nước biến mất), drop (ngã), left, right. `ghost: true` = bóng ma mờ. `flip: true` = quay mặt sang trái.
- Đừng đặt nhân vật che vùng bản đồ đang tô màu; overlay đặt ở phía đối diện.
- Thumbnail cũng nhận `cast` (thêm `textPos`, `dim`).

## Quy tắc dựng
1. **Một câu = một cảnh**; câu dài > 8 giây thì tách ở dấu phẩy, hoặc giữ một cảnh map và cho highlight/arrow/overlay xuất hiện lần lượt bằng `at`.
2. Cứ ~3 giây màn hình phải có thứ gì đó thay đổi (tô màu mới, ghim, mũi tên, chữ, camera).
3. Chữ trên màn hình ≤ 6 từ, **không lặp nguyên văn lời đọc** — rút thành ý chính. Tối đa 2 overlay cùng lúc, đặt ở góc không che vùng đang tô.
4. Cảnh map nối tiếp nhau: `view` của cảnh sau = `viewTo` của cảnh trước để camera không nhảy. Đừng zoom chặt hơn ~4° kinh độ (vân nền sẽ mờ).
5. Ảnh ở `side: left` thì overlay ở bên phải và ngược lại.
6. Không quá 3 cảnh không-phải-bản-đồ liên tiếp; ≥ 40% thời lượng là bản đồ.
7. Hook (15 giây đầu): cảnh ≤ 4 giây, có headline ngay cảnh đầu.

## Nhạc nền
Sau khi xong các cảnh, thêm mục `"music"` theo skill `yt-music` (chọn mood theo nội dung từng đoạn).

## Video dài: tách cảnh tự động
Sau khi có giọng đọc, chạy `npm run split -- <slug> [--max 10] [--min 5]`: mọi cảnh dài hơn `--max` giây được tách ở đầu câu thành cảnh bản đồ nối tiếp (giữ trạng thái bản đồ, zoom chậm, chữ xuất hiện sau điểm cắt chuyển sang cảnh mới). Bản cũ lưu ở `storyboard.json.bak`. Chạy lại `npm run qa -- <slug> --pre` sau khi tách; chữ nằm sát điểm cắt đôi khi cần chuyển tay sang cảnh kế.

## Kiểm tra rồi mới giao
1. `npm run qa -- <slug> --pre` → sửa hết ❌ (tên nước sai thì tra `npm run assets -- names <basemap> <từ>`).
2. `npm run render -- <slug> --stills` → **mở xem** `out/contact-*.jpg`: chữ có tràn/che nhau không, vùng tô có nằm trong khung không, ghim đúng chỗ không. Sửa rồi chạy lại.
3. Gửi contact sheet cho người dùng duyệt (duyệt lần 2 của yt-make).
