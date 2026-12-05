---
name: yt-qa
description: Soát lỗi video trước khi đăng — kỹ thuật (độ phân giải, lệch tiếng, khung đen, âm lượng), bản quyền ảnh, dữ kiện lịch sử, chính sách YouTube về nội dung AI — và viết upload.md (tiêu đề, mô tả có nguồn, chương, tag). Dùng ở bước 7 của yt-make hoặc khi người dùng hỏi "video này đăng được chưa", "viết mô tả/tiêu đề", "kiểm tra bản quyền".
---

# yt-qa

```bash
npm run qa -- <slug> --pre    # trước render: storyboard + tư liệu
npm run qa -- <slug>          # sau render: tất cả → qa-report.md (thoát mã 1 nếu còn ❌)
```

## 1. Máy kiểm tra (tool)
Storyboard hợp lệ · mọi ảnh có giấy phép và credit · giọng không phải giọng nháp · 1920×1080 · hình dài hơn tiếng 0–2 giây · âm lượng ≈ −15 LUFS · không có đoạn đen · gói CapCut đủ cảnh · nhạc nền đã trộn, đoạn nhạc không quá ngắn, đã ghi công nhạc. Sửa hết ❌ rồi chạy lại. ⚠️ thì cân nhắc và nói lại với người dùng.

## 2. Tự xem (bắt buộc — tool không thấy được)
Trích 8–10 khung hình rải đều từ `out/master.mp4` bằng ffmpeg (`node_modules/ffmpeg-static/ffmpeg -ss <giây> -i … -frames:v 1`) và **mở xem**:
- Chữ có tràn khung, che nhau, che vùng đang tô không? Có lỗi chính tả tiếng Anh không?
- Vùng tô màu có đúng nước/đúng năm không (so với research)? Ghim có đúng thành phố không?
- Ảnh có đúng người/sự kiện đang được nói không?

## 3. Soát dữ kiện
Đọc lại `voice.txt` từng câu: mỗi con số, ngày, tên, câu trích phải khớp một mã [F..] trong `01-research.md`. Chữ trên màn hình cũng vậy. Liệt kê chỗ không khớp → sửa hoặc báo người dùng. Không tự cho qua.

## 4. Viết `videos/<slug>/upload.md`
```
# Title            (≤ 60 ký tự; hấp dẫn nhưng đúng nội dung: nêu nghịch lý hoặc con số gây tò mò, có tên riêng người ta tìm kiếm; không viết hoa toàn bộ, không hứa điều video không trả lời) + 2 phương án dự phòng để thử A/B
# Thumbnail        thêm mục "thumbnail" {map, text (2–4 từ, khác tiêu đề), highlight, stamp, stampAt, image, side, size (cỡ chữ, mặc định 210; chữ dài hơn 2 từ thì giảm còn ~170)} vào storyboard.json → npm run thumb -- <slug> → out/thumbnail.jpg; mở xem rồi mới giao
# Description
  2 câu đầu: câu hỏi của video + lời hứa (có từ khoá chính)
  Chapters: 0:00 Intro … (lấy từ các cảnh "chapter"; cộng thêm độ dài intro nếu có; mốc đầu phải là 0:00, ≥ 3 mốc, mỗi chương ≥ 10 giây)
  Sources: danh sách nguồn từ 01-research.md
  Image credits: từng dòng từ credits.json (tác giả, giấy phép, link) — bắt buộc với CC BY / CC BY-SA
  Music: từng dòng attribution trong out/music-plan.json — bắt buộc với nhạc CC BY (QA chặn nếu thiếu)
  Map data: Natural Earth; historical-basemaps (A. Ourednik, GPL-3.0) nếu dùng bản đồ năm lịch sử
  Voice: elevenlabs.io           ← bắt buộc khi meta.json ghi tier "free"; với provider "kokoro" thì không cần dòng này
# Tags             10–15 tag
# Settings
  Language: English · Category: Education · Not made for kids
  Altered or synthetic content: Yes / No + lý do (xem dưới)
  Captions: tải lên out/captions.srt (English)
# Việc bạn tự làm trước khi bấm đăng   (nghe lại toàn bộ, làm thumbnail, …)
```

## 5. Chính sách cần đối chiếu
- **Khai báo nội dung AI** ("Altered or synthetic content"): **Có** nếu video có ảnh/cảnh AI trông như thật về người thật hoặc sự kiện thật. **Không cần** với hoạt hình/bản đồ/tranh minh hoạ rõ ràng không phải ảnh thật, và không cần chỉ vì dùng giọng AI.
- **ElevenLabs Free**: không được dùng thương mại → không bật kiếm tiền, không gắn tài trợ/affiliate cho video dùng giọng Free. Khi kênh sắp đủ điều kiện kiếm tiền: nâng gói rồi **tạo lại giọng** cho video mới.
- **Nội dung hàng loạt** (inauthentic content): mỗi video phải có góc nhìn và nghiên cứu riêng. Nếu thấy video này chỉ là khung cũ đổi chủ đề → báo người dùng, đừng cho qua.
- **Thân thiện quảng cáo**: chiến tranh/bạo lực lịch sử được phép khi mang tính giáo dục; tránh ảnh xác chết, biểu tượng thù ghét phóng to trên thumbnail, tiêu đề giật gân.

## Báo cáo cuối cho người dùng
Đường dẫn `master.mp4` · thời lượng · số ❌/⚠️ còn lại và ý nghĩa · những việc họ phải tự làm. Nói thẳng nếu video **chưa đăng được** và vì sao.
