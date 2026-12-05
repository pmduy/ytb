---
name: yt-music
description: Chọn và trộn nhạc nền cho video lịch sử theo tâm trạng từng đoạn nội dung (bí ẩn, căng thẳng, chiến trận, bi thương, hùng tráng, suy ngẫm…), tự hạ nhạc dưới lời đọc, ghi công bản quyền. Dùng ở bước 5b của yt-make hoặc khi người dùng muốn thêm/đổi nhạc nền, nhạc to/nhỏ quá, tải thêm nhạc, hỏi về bản quyền nhạc.
---

# yt-music

```bash
npm run music -- list [mood]          # bài đang có trong music/
npm run music -- catalog [mood]       # bài có thể tải thêm (Kevin MacLeod, incompetech.com, CC BY 4.0)
npm run music -- fetch "Tên bài"      # tải thêm 1 bài (hỏi người dùng trước khi tải)
npm run music -- add <file> --title … --artist … --moods a,b --license … --source URL [--attribution …]   # bài người dùng tự đưa
npm run music -- plan <slug>          # xem đoạn nào dùng bài nào, từ giây nào
npm run render -- <slug>              # trộn nhạc + ghép lại (cảnh hình lấy từ cache, ~1–2 phút)
```

## Khai báo trong storyboard.json
```json
"music": [
  { "cue": "Paris",                 "mood": "intrigue", "track": "Tempting Secrets" },
  { "cue": "Start with the map",    "mood": "period",   "track": "Americana" },
  { "cue": "Then summer came",      "mood": "dark" },
  { "cue": "So they signed",        "mood": "epic", "volume": 2 }
]
```
- Mỗi đoạn kéo dài tới `cue` của đoạn sau; đoạn đầu luôn bắt đầu ở giây 0 (phủ cả intro), đoạn cuối tự fade out ở hết video.
- `cue` = cụm từ trong lời đọc (như cảnh). `track` = tên bài; bỏ trống thì tool tự lấy bài đầu tiên đúng `mood` chưa dùng trong video.
- `volume` = cộng/trừ dB cho riêng đoạn đó (mặc định 0; thường chỉ cần −3…+3).
- Các đoạn tự chuyển mềm (crossfade 2,5 giây). Bài ngắn hơn đoạn thì tự lặp.

## Chọn mood theo nội dung đang kể
| mood | Khi lời đọc đang nói về | Ví dụ |
|---|---|---|
| `intrigue` | mưu tính, bí mật, ngoại giao, đàm phán | hiệp ước bí mật, mặc cả giá |
| `neutral` | giải thích bối cảnh, "nhìn vào bản đồ" | vì sao một thành phố quan trọng |
| `period` | mở phần mới, màu sắc thời đại | nước Mỹ 1800, triều đình châu Âu |
| `tension` | leo thang, khủng hoảng, quân đội lên đường | hạm đội vượt biển |
| `war` | trận đánh, xâm lược | chiến dịch, vây hãm |
| `dark` | dịch bệnh, thảm kịch, tội ác | sốt vàng, nạn đói |
| `sad` | hậu quả với con người, tưởng niệm | người bị mất đất, thương vong |
| `epic` | bước ngoặt, chiến thắng, quy mô lớn | ký hiệp ước, lãnh thổ nhân đôi |
| `hopeful` | khởi đầu mới, độc lập | tuyên bố độc lập |
| `reflective` | ý nghĩa, kết luận, lời kết | "none of it was the plan" |

## Quy tắc
1. **Nhạc đi theo cảm xúc của lời, không theo từng cảnh.** Đổi nhạc ở chỗ câu chuyện đổi hướng (thường trùng thẻ chương hoặc câu móc "But…", "Then…").
2. Mỗi đoạn **≥ 25 giây**; video 8–12 phút nên có 8–14 đoạn. Đổi nhanh hơn nghe sẽ vụn (QA cảnh báo dưới 20 giây).
3. Đi theo đường cong: mở bài `intrigue` → bối cảnh `neutral`/`period` → leo thang `tension` → đáy `dark`/`sad` hoặc đỉnh `war`/`epic` → kết `reflective`/`hopeful`. Đừng để `epic` hai lần liền nhau; để dành cho đúng một bước ngoặt.
4. Chủ đề nặng (diệt chủng, nô lệ, thảm sát): chỉ `dark`/`sad`/`neutral`, không `epic`, không nhạc vui.
5. Một bài có thể dùng lại ở hai đoạn cách xa nhau (tạo "chủ đề" quay lại), nhưng không dùng một bài cho hơn ~1/3 video.
6. `period` chọn đúng vùng: `Americana` cho Mỹ; `Virtutes Instrumenti` cho châu Âu thế kỷ 17–19; nhạc trung cổ chỉ cho trung cổ.

## Âm lượng (tool tự làm)
Nhạc được chuẩn hoá rồi **tự hạ xuống khi có lời** (sidechain) và nổi lên ở chỗ nghỉ. Kết quả đo: nhạc thấp hơn giọng khoảng 18–20 dB. Người dùng thấy nhạc to/nhỏ quá → chỉnh `volume` từng đoạn, hoặc đổi `I=-27` trong `tools/music.mjs` cho cả kênh.

## Bản quyền
- Nhạc Incompetech là **CC BY 4.0**: dùng được cả khi kiếm tiền, nhưng **bắt buộc ghi công** từng bài trong mô tả. Sau khi render, chép các dòng `attribution` từ `out/music-plan.json` vào mục MUSIC của `upload.md` (QA chặn nếu thiếu).
- Nhạc này đôi khi vẫn bị bên thứ ba gắn Content ID nhầm trên YouTube; nếu bị, người dùng khiếu nại kèm đường dẫn giấy phép. Nói trước với họ.
- Bài người dùng tự đưa (YouTube Audio Library, nhạc mua): đăng ký bằng `add` với giấy phép và nguồn thật. Không dùng nhạc thương mại, nhạc phim, nhạc game.
- Tải bài mới là tải file về máy → **hỏi người dùng trước** (tên bài, nguồn, dung lượng ~4–18 MB).

## Kiểm tra
`npm run music -- plan <slug>` (độ dài từng đoạn) → `npm run render -- <slug>` → `npm run qa -- <slug>`. Tool không nghe được nhạc: luôn bảo người dùng **nghe lại** chỗ chuyển nhạc và chỗ nhạc có giai điệu mạnh đè lên lời.
