---
name: video-ke-chuyen
description: Làm một YouTube Short dọc 45–65 giây theo phong cách "Kể Chuyện 3D" (học từ kênh Ricks Clips, Short 10–36 triệu view) — kể một câu chuyện có thật dạng "thiên tài bị cười nhạo": mở bằng hành động lạ cụ thể ("He sawed gaps into a railroad every 39 feet"), có người chế giễu, đối thủ làm cách "bình thường", rồi cú lật giải thích bằng khoa học/lịch sử; hình là cảnh 3D phối cảnh, nhân vật đầu tròn cỡ lớn, máy quay lao tới, phụ đề hiện từng chữ. Dùng khi người dùng gõ /video-ke-chuyen, nói "kể chuyện kiểu Ricks Clips", "short kể chuyện", "thiên tài bị cười", "làm video như kênh Ricks".
---

# video-ke-chuyen — phong cách "Kể Chuyện 3D"

Mẫu: `videos/short-semmelweis/`. Danh mục phong cách: `styles.md`. Quy trình kỹ thuật giống `video-short` (đọc skill đó cho phần render, bìa, đăng), chỉ khác **kịch bản** và **hình**.

## Kênh tham khảo đã phân tích: Ricks Clips (@RicksClips3000, 231K sub)
- Toàn Short 45–65 giây, một giọng kể nam, nhanh (~160 từ/phút), thì hiện tại.
- Video top: "The Ancient Jar That Warned an Empire" (36M), "Why Perfect Railroads Don't Work" (33M), "The Job Nobody Wants in Japan" (19M), "Why Sailors Carried Storm Oil" (17M), "Your Brain's Secret Idea Zone" (16M).
- Chủ đề: phát minh/mẹo/hiện tượng có thật (lịch sử, khoa học, tâm lý, luật lệ kỳ lạ) — luôn có **một người làm điều trông vô lý** và **lý do thông minh** đằng sau.

## Công thức kịch bản (bắt buộc) — 130–170 từ
| Giây | Nhịp | Viết thế nào | Ví dụ từ kênh |
|---|---|---|---|
| 0–3 | **Hook = hành động lạ + cụ thể** | "He/She + [động từ mạnh] + [vật cụ thể, con số]". Không tên, không năm, không "Did you know". Có thể nối hậu quả ngay trong câu. | "He put a bronze ball in a dragon's mouth and told the emperor: if this ever falls out, run." · "He sawed gaps into a railroad every 39 feet." |
| 3–10 | **"You see, …"** | Bối cảnh + thứ đang bị đặt cược (cuộc đua, đế chế, giải thưởng, mạng người). | "You see, two companies are racing to build a railroad… whoever finishes first gets the whole country's business." |
| 10–25 | **Bị chế giễu** | Người có quyền/đối thủ cười, nổi giận — **có câu thoại** ngắn. | "The whole court burst out laughing." · "His face goes purple: You're wrecking my railroad!" |
| 25–40 | **Đối thủ làm cách "bình thường" và có vẻ thắng** | Cho khán giả tưởng nhân vật chính sai. Thêm chi tiết âm thanh/hình ảnh. | "Their trains glide without a sound, while his go clickety-clack." |
| 40–55 | **Cú lật** | Thiên nhiên/sự kiện chứng minh anh ta đúng + 1–2 câu giải thích nguyên lý. | Nắng làm thép nở → ray liền bị cong; động đất xa làm viên bi rơi. |
| 55–65 | **Kết + liên hệ hôm nay** | Hậu quả cho kẻ chế giễu + "and that's why … today". Có thể lộ tên thật ở đây. | "…and that's why every railroad still has those gaps." |

- Câu ≤ 12 từ, nhiều câu thoại, từ tượng thanh, nhịp nhanh. Không giảng giải dài.
- **Đúng sự thật**: chuyện phải có thật và có nguồn trong `01-research.md` (≥ 10 dữ kiện). Chỗ kể kịch tính hoá (lời thoại) phải là diễn giải hợp lý, không bịa con số/kết cục; ghi rõ trong `02-script.md` câu nào là thoại dựng lại.
- Tiêu đề theo mẫu của kênh: "Why X Don't Work" · "The Y That Z" · "How One X Stopped Y" · "Why Z Feared W" (≤ 50 ký tự, không #shorts trong tiêu đề hiển thị cũng được).

## Hình
- `storyboard.json`: `"style": "short"`, `"width": 1080, "height": 1920`, **`"captions": "word"`** (phụ đề hiện từng chữ một, giữa-dưới, như kênh mẫu).
- Mỗi cảnh dùng **`set`** (cảnh 3D phối cảnh, `studio/src/short/Set3D.tsx`) thay cho bản đồ:
  `"set": { "kind": "hall|ward|room|street|canyon|rails|hill|sea|castle", "tone": "day|sunset|night", "cam": "push|pull|left|right|whip|still", "banner": "CHỮ TRÊN BĂNG RÔN", "color": "#9e1f2b" }`
  - `push` = máy quay lao vào (mặc định), `whip` = lia nhanh có nhoè (dùng khi chuyển cảnh/cú lật), `left/right` = trượt ngang.
  - `banner` = biển/băng rôn trong cảnh (≤ 4 từ) — kênh mẫu hay dùng để nêu cái được đặt cược ("FIRST LINE GETS IT ALL!").
- **Nhân vật to, gần máy quay**: `scale` 1.0–1.4, `y` 70–78, tối đa 2 người/cảnh; `glow: false` (cảnh 3D đã có ánh sáng). Mũ/áo theo vai (preset `officer`, `king`, `civilian`, `soldier`, `sailor`, `diplomat`); đổi `mood` theo nhịp (smug khi chế giễu, shock khi cú lật). Câu thoại chế giễu → `say` bong bóng.
- Cắt cảnh mỗi 1.5–3 giây; xen cận cảnh vật thể (`props`: document, ballot, crown, ship, x, text…) và cảnh `card` chữ to ở cú lật.
- Có thể chèn 1–2 cảnh `photo` ảnh tư liệu thật ở cuối (người thật, bằng chứng) — tải bằng `yt-assets`.
- Giọng: `npm run voice -- <slug> --provider kokoro --voice am_michael --speed 1.15` (nam, nhanh). Thời lượng mục tiêu ≤ 65 giây.

## Bìa
`thumbnail` `style: "short"` với `bg`/`map` → dùng cảnh mạnh nhất: nhân vật chính `mood: "smug"` cạnh kẻ chế giễu `mood: "angry"` + chữ 3–6 từ IN HOA nêu nghịch lý ("THEY LAUGHED AT HIM"). (Thumbnail nhận `cast`, `props`; nền có thể là `map` hoặc ảnh `bg` — xuất một still của cảnh 3D đẹp nhất làm `bg` nếu cần: `npm run render -- <slug> --stills` rồi chép ảnh vào `public/assets/`.)

## Quy trình
1. `yt-research` (≥ 10 dữ kiện, 2 nguồn) → chọn hook theo bảng trên → `02-script.md` + `voice.txt`.
2. Giọng (am_michael ×1.15) → `make_storyboard.py` sinh `storyboard.json` (set + cast + captions word) → `npm run qa -- <slug> --pre` → `--stills` → mở contact sheet.
3. Bìa, render, QA, `upload.md` như `video-short`. Hỏi người dùng trước khi đăng.
