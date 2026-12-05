---
name: video-ghim-hoat-hinh
description: Làm trọn một video lịch sử theo phong cách "Ghim Hoạt Hình" — bản đồ nền đen của kênh cộng nhân vật hoạt hình hình chiếc ghim bản đồ (đầu tròn, thân ghim, đội mũ theo nước, có bong bóng thoại, bốc khói khi biến mất). Dùng khi người dùng gõ /video-ghim-hoat-hinh, nói "phong cách ghim", "bản đồ tối có nhân vật", "như video các nước biến mất bản đầu".
---

# video-ghim-hoat-hinh — phong cách "Ghim Hoạt Hình"

Mẫu đã làm: `videos/vanished-countries/`. Danh mục mọi phong cách: `styles.md`.

Làm đúng quy trình `yt-make`; storyboard theo `yt-storyboard` (bản đồ tối) **cộng** nhân vật ghim:
- `storyboard.json` không có `style` (hoặc `"style": "ghim-hoat-hinh"` — renderer coi như bản đồ tối); có `intro` của kênh.
- Nhân vật: trường `cast` trên bất kỳ cảnh nào hoặc cảnh `toon` — đọc mục **Nhân vật hoạt hình `cast`** trong `.claude/skills/yt-storyboard/SKILL.md` (mũ: crown, spike, ushanka, tophat, fez, cap, helmet, beret; tối đa 3 nhân vật/cảnh; một nước một mũ + màu suốt video).
- Khoảng 50% cảnh bản đồ, 25–30% cảnh `toon`, còn lại chương/số liệu/trích dẫn.
- Thumbnail: dạng bản đồ tối, thêm `cast` (nhân vật to, `scale` 1.2–1.4), `textPos`, `dim`, dấu `stamp`.
- Render chạy nền, tự chạy lại nếu trình duyệt sập: `for i in 1 2 3 4 5 6 7 8 9 10; do npm run -s render -- <slug> > videos/<slug>/out/render.log 2>&1 && break; done`
