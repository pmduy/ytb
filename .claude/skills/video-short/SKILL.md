---
name: video-short
description: Làm một YouTube Short dọc 9:16 dài 30–60 giây theo phong cách "Short Bản Đồ" — bản đồ kiểu vệ tinh, nước tô màu đặc, nhân vật người que có vầng sáng, chữ trắng viền đen khổng lồ, phụ đề hiện từng chữ, cắt cảnh 2–4 giây — theo công thức Hook → Đặt vấn đề → Nội dung chính → Kết luận → CTA, kèm bìa giật tít. Dùng khi người dùng gõ /video-short, nói "làm short", "video ngắn", "shorts", "cắt short từ video …".
---

# video-short — phong cách "Short Bản Đồ"

Mẫu đã làm: `videos/short-saar/` (xem `02-script.md`, `storyboard.json`). Danh mục phong cách: `styles.md`. Đọc `channel.md` trước.

## Công thức (bắt buộc)
| Giây | Phần | Mục tiêu | Viết thế nào |
|---|---|---|---|
| 0–3 | **Hook** | Giữ ngón tay người lướt | 1 câu ≤ 8 từ, nghịch lý/kết cục gây sốc nói **trước** ("This country voted itself out of existence."). Không chào, không "Did you know". Chữ hook to trên màn hình ngay khung đầu. |
| 3–10 | Đặt vấn đề | Tò mò | 1–2 câu dựng mâu thuẫn + **một câu hỏi** ("So where did it go?"). |
| 10–35 | Nội dung chính | Giá trị | 3–4 nhịp, mỗi nhịp một dữ kiện cụ thể (năm, con số, tên) + một chi tiết lạ/hài. Chỉ giữ cái cần để trả lời câu hỏi. |
| 35–50 | Kết luận | Đọng lại | Trả lời câu hỏi + một câu chốt ngắn lặp lại ý hook ("A country, gone by a vote."). |
| 50–60 | CTA | Tương tác | Mời đăng ký + **câu hỏi để người xem bình luận** ("Which one should we map next?"). |

- 100–130 từ (giọng `af_heart` tốc độ 1.1 ≈ 50–58 giây). Không vượt 60 giây.
- Mọi dữ kiện phải có mã `[F..]` trong `01-research.md` (của video dài cùng chủ đề hoặc nghiên cứu mới theo `yt-research`, ≥ 8 dữ kiện). Hook giật tít nhưng **phải đúng sự thật** — kể cả chữ trên bìa.
- Ý tưởng Short tốt: một chi tiết lạ trong video dài của kênh (cắt nhỏ một mục danh sách) — kèm câu "Full story on the channel" nếu có video dài.

## Quy trình
1. Tạo `videos/short-<slug>/`. Viết `02-script.md` (bảng Giây | Phần | Narration [F..] | Visual) và `voice.txt` (mỗi phần một đoạn).
2. Giọng: `npm run voice -- short-<slug> --provider kokoro --voice af_heart --speed 1.1` → kiểm tra thời lượng ≤ 60 giây (rút lời nếu dài).
3. Storyboard `storyboard.json` ở gốc có `"style": "short", "width": 1080, "height": 1920` (không `intro`). Sinh bằng script Python như mẫu.
4. `npm run qa -- short-<slug> --pre` → `npm run render -- short-<slug> --stills` → mở `out/contact-1.jpg` **xem kỹ**, sửa.
5. Bìa: mục `thumbnail` (xem dưới) → `npm run thumb -- short-<slug>` → mở xem.
6. Render: `npm run render -- short-<slug>` (≈ 3–5 phút), rồi `npm run qa -- short-<slug>`; trích 6 khung hình bằng ffmpeg và mở xem.
7. Viết `upload.md` (xem dưới). **Dừng hỏi** người dùng trước khi đăng.

## Cảnh (`type`) — khung dọc
| type | Dùng | Trường |
|---|---|---|
| `map` | mặc định, ≥ 40% | `map` (bản đồ vệ tinh tự động), thêm `flags: [{lon,lat,flag:[màu…],cross,at|cue}]` cắm cờ, `circles`, `arrows`, `labels` (chữ trắng viền đen, `size` 70–110), `pins` |
| `toon` | nhân vật diễn trên nền bản đồ mờ | `map` (nền), `cast`, `props` |
| `stat` | con số khổng lồ | `value`, `suffix` (vàng), `label`, `map` nền |
| `card` | câu chốt chữ to | `text` — bọc `*chữ*` để tô vàng; đặt `noCaptions: true` |
| `chat` | câu đùa kiểu khung chat game giữa các nước | `items: ["SAAR: we can win this", …]`, `colors: {"SAAR": "#6fb3ff"}`, `title` |

| `photo` | **ảnh tư liệu dẫn chứng** — nên có cho mỗi nhịp kể về người/nơi/sự kiện thật | `image` + `name` (nhãn vàng) + `credit` (bắt buộc hiện), `color`, `side: "center"` cho ảnh ngang; hoặc `images: [{src,name,credit},{…}]` 2 ảnh cạnh nhau; `map` làm nền mờ. Ảnh rơi vào khung rồi zoom/lia chậm. |

- **Ảnh tư liệu**: tải bằng `yt-assets` (Wikimedia Commons / LoC) vào `public/assets/` để có giấy phép trong `credits.json`; mở xem từng ảnh xác nhận đúng người/nơi. Tranh minh hoạ hiện đại phải ghi rõ (vd "NPS illustration"). Mẫu: `videos/short-pigwar/`.
- **Chuyển động**: đạo cụ có `to: {x, y}` + `dur` (giây) để di chuyển (tàu kéo vào, lợn chạy ngang); `pig` (con lợn, tự chạy khi di chuyển, `run: true` chạy tại chỗ, `text: "dead"`); nhân vật có `walkTo` (x đích, %) + `walkDur` để đi bộ; `routes` trên bản đồ tự vẽ dần (đường biên mới).
- **View dọc**: hộp `[[tây,nam],[đông,bắc]]` phải cao hơn rộng (vd châu Âu `[[-4,40],[20,58]]`). Cảnh nối tiếp: zoom dần vào vùng đang kể (`viewTo`).
- **Nhân vật**: như skill `video-net-ve-tay` (preset `pip`, mũ, mood, prop…), thêm `glow: true` (vầng sáng như mẫu). `y` 58–62, `scale` 0.6–0.8; chân phải nằm **trên** dòng phụ đề.
- **Vùng an toàn Shorts**: trên 230px (thanh tìm kiếm), dưới 640px (tiêu đề, nút đăng ký), phải 150px (nút thích/bình luận) — overlay tự né. Không đặt chữ quan trọng sát mép phải/dưới.
- **Phụ đề từng chữ** tự sinh từ `words.json` (3 chữ một cụm, chữ đang đọc màu vàng) ở ~61% chiều cao. Không cần viết tay.
- Nhịp: mỗi cảnh 2–4 giây, cứ ~1,5 giây phải có thứ mới (zoom, tô màu, cờ, nhân vật, chữ). Overlay `headline` ≤ 5 từ, `caption` = mốc thời gian (vàng, góc trên trái), `yellow` = nhãn ✓.
- Nhạc: 1–2 đoạn (`intrigue`/`tension` đầu, `epic` ở kết luận).

## Bìa (thumbnail) và khung đầu
Short trên điện thoại hiện **khung hình đầu**, nên cảnh 1 phải giống bìa: bản đồ + chữ hook khổng lồ + nhân vật biểu cảm mạnh + vòng/mũi tên đỏ chỉ vào vùng nói tới.
```json
"thumbnail": { "style": "short", "map": { "basemap": "1945", "view": [[1,43],[13,55]], "highlights": [{ "names": ["Saar Protectorate"], "color": "#d32f2f" }] },
  "text": "THIS COUNTRY\nVOTED ITSELF\nOUT OF\nEXISTENCE", "highlight": "OUT OF\nEXISTENCE", "size": 140, "textTop": 230,
  "cast": [{ "x": 34, "y": 96, "scale": 1.0, "mood": "shock", "pose": "up", "hat": "beret", "color": "#2e6da4" }],
  "props": [{ "kind": "ring", "x": 48.5, "y": 49.5, "scale": 0.9 }, { "kind": "arrow", "x": 70, "y": 60, "size": 205 }, { "kind": "ballot", "x": 78, "y": 82, "scale": 1.4, "text": "NO" }] }
```
4–8 từ IN HOA, 1–3 từ màu vàng (`highlight`), đặt trong nửa trên. Prop `arrow` (`size` = góc xoay độ) và `ring` (vòng đỏ) dùng `x,y` theo % khung. → `out/thumbnail.jpg` 1080×1920.

## `upload.md` cho Short
- Tiêu đề ≤ 60 ký tự = câu hook (+ 1–2 emoji cờ nếu hợp), kết thúc `#shorts`. Mô tả 2–3 câu + nguồn (tên nguồn; chỉ thêm link khi kênh đã được phép dùng link) + ghi công nhạc + 3–5 hashtag (#history #maps #shorts …).
- Gợi ý bình luận ghim = câu hỏi CTA.
- Đăng theo `yt-publish` (video ≤ 3 phút, khung dọc → YouTube tự xếp vào Shorts). Bìa: chọn khung đầu trong Studio hoặc tải `out/thumbnail.jpg` nếu Studio cho phép với Short; nói rõ với người dùng cách đã làm.
