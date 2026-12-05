---
name: video-ban-do-toi
description: Làm trọn một video lịch sử theo phong cách "Bản Đồ Tối" — bản đồ nền đen vân xám, lãnh thổ tô đỏ/xanh/vàng, ảnh tư liệu đen trắng khung polaroid, chữ máy đánh chữ trên thanh đen, headline quét vàng, không có nhân vật hoạt hình. Dùng khi người dùng gõ /video-ban-do-toi, nói "phong cách bản đồ tối", "kiểu tài liệu", "như video Fall of Rome / Louisiana".
---

# video-ban-do-toi — phong cách "Bản Đồ Tối"

Mẫu đã làm: `videos/fall-of-rome/`, `videos/louisiana-purchase/`, `videos/lewis-and-clark/`. Danh mục mọi phong cách: `styles.md`.

Làm đúng quy trình `yt-make` và quy tắc của `yt-storyboard` (đó chính là phong cách này):
- `storyboard.json` **không** có trường `style` (hoặc `"style": "ban-do-toi"`); có `"intro": "inserts/channel-intro/out/channel-intro.mp4"`.
- Không dùng `cast` (nhân vật). Hình là bản đồ (≥ 40% thời lượng), ảnh tư liệu public domain (`yt-assets`), chân dung, trích dẫn, số liệu, dòng thời gian, thẻ chương.
- Thumbnail: mục `thumbnail` dạng `{ map, text, highlight, stamp, stampAt, image, side, size }` (chữ Oswald trắng, cụm vàng, dấu đóng đỏ, chân dung cắt nền).
- Render chạy nền, tự chạy lại nếu trình duyệt sập: `for i in 1 2 3 4 5 6 7 8 9 10; do npm run -s render -- <slug> > videos/<slug>/out/render.log 2>&1 && break; done`
