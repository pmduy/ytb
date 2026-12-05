---
name: yt-assets
description: Tìm và tải ảnh tư liệu public domain (Wikimedia Commons, Library of Congress) kèm giấy phép vào credits.json, đăng ký ảnh AI, và tra tên nước/bang trên bản đồ lịch sử. Dùng ở bước 4 của yt-make hoặc khi người dùng cần thêm ảnh, kiểm tra bản quyền ảnh, tìm bản đồ năm nào đó.
---

# yt-assets

```bash
npm run assets -- search "Berlin Wall 1961" --limit 10        # Wikimedia Commons (✔ = giấy phép dùng được)
npm run assets -- loc "Abraham Lincoln portrait"              # Library of Congress
npm run assets -- get <slug> "File:Tên chính xác.jpg" --as ten-ngan
npm run assets -- add <slug> <file|URL> --as ten --license "Public domain" --author "..." --source "<URL trang gốc>"
npm run assets -- add <slug> <file> --as ten --ai --tool "<công cụ>" --prompt "<prompt>"
npm run assets -- years                                        # các năm có bản đồ biên giới lịch sử
npm run assets -- names 1938 german                            # tên đúng để tô màu trên bản đồ năm đó
```
Ảnh nằm ở `videos/<slug>/public/assets/`, giấy phép ở `credits.json` cùng thư mục.

## Chọn ảnh
1. Đi theo cột "Visual idea" trong `02-script.md` và mục People/Places trong research. Một video 10 phút cần khoảng 15–25 ảnh.
2. Thứ tự ưu tiên giấy phép: **Public domain / CC0** → CC BY → CC BY-SA. Ảnh CC BY(-SA) **bắt buộc** thêm `"credit": "..."` vào cảnh (tool in sẵn dòng credit; QA sẽ chặn nếu thiếu).
3. Chọn ảnh rộng ≥ 1000px, đúng thời kỳ, đúng người. **Mở trang nguồn đọc mô tả** để chắc ảnh đúng sự kiện — ảnh sai sự kiện là lỗi nặng nhất của kênh lịch sử.
4. LoC: chỉ dùng khi trang ảnh ghi "No known restrictions on publication"; thêm bằng `add` với `--source` là URL trang đó.
5. Không lấy ảnh từ Google Images, Getty, Alamy, báo chí, hay ảnh chụp màn hình phim.

## Ảnh AI — chỉ khi không có tư liệu
- Dùng cho cảnh **minh hoạ rõ ràng là tranh vẽ** (vd tranh khắc gỗ, tranh sơn dầu cổ) của thời chưa có nhiếp ảnh. **Không** tạo ảnh "giả ảnh chụp" người thật/sự kiện thật.
- Viết prompt vào `videos/<slug>/ai-prompts.md` (mỗi ảnh: tên file, prompt, cảnh dùng). Phong cách chung: `19th-century engraving, monochrome ink, crosshatching, aged paper, no text`.
- Tạo ảnh bằng công cụ tạo ảnh đang có trong phiên (hoặc người dùng tự tạo rồi đưa file), sau đó đăng ký bằng `add … --ai`. Cảnh dùng ảnh đó phải có `"ai": true` → video tự hiện chữ "AI-generated illustration".

## Bản đồ
- Bản đồ có sẵn: `modern`, `usa` (có đường biên bang), và các năm trong `npm run assets -- years` (tự tải khi render; dữ liệu historical-basemaps, GPL-3.0 — ghi nguồn trong mô tả video).
- Chọn năm **gần nhất không muộn hơn** sự kiện. Biên giới các bộ dữ liệu lịch sử là xấp xỉ: so lại với research; nếu sai rõ ràng cho điểm chính của video thì đừng tô vùng đó, dùng ghim + nhãn.
- Ghi vào cuối `01-research.md` những tên đã tra được để storyboard dùng.
