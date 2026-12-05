---
name: yt-make
description: Sản xuất trọn một video lịch sử hoạt hình từ một ý tưởng — nghiên cứu, kịch bản tiếng Anh, giọng đọc ElevenLabs, storyboard, tư liệu, render MP4, gói CapCut, QA. Dùng khi người dùng gõ một ý tưởng video ("làm video về…", "/yt-make …", "video mới: …") hoặc muốn làm tiếp một video dang dở.
---

# yt-make — từ ý tưởng tới video hoàn chỉnh

Đầu vào: một ý tưởng (tiếng Việt hoặc Anh), ví dụ `/yt-make vì sao Đế quốc La Mã sụp đổ`.
Đầu ra: `videos/<slug>/out/master.mp4` + `capcut-pack/` + `upload.md` + `qa-report.md`.

Trước tiên đọc `channel.md` và `styles.md`. **Chọn phong cách** (Nét Vẽ Tay / Bản Đồ Tối / Ghim Hoạt Hình): nếu người dùng chưa nói thì hỏi, rồi đọc skill `video-<phong-cách>` và làm theo quy tắc hình của nó ở bước storyboard và thumbnail. Nói chuyện với người dùng bằng tiếng Việt; nội dung video bằng tiếng Anh.

## Các bước

Mỗi bước là một skill riêng — đọc `SKILL.md` của nó rồi làm theo. Làm xong bước nào thì file của bước đó phải nằm trong `videos/<slug>/`.

| # | Skill | File tạo ra | Dừng hỏi? |
|---|---|---|---|
| 1 | `yt-research` | `01-research.md` | **CÓ — duyệt lần 1** |
| 2 | `yt-script` | `02-script.md`, `voice.txt` | không |
| 3 | `yt-voice` | `public/audio/*` | không |
| 4 | `yt-assets` | `public/assets/*`, `credits.json` | không |
| 5 | `yt-storyboard` | `storyboard.json`, `out/contact-*.jpg` | **CÓ — duyệt lần 2** |
| 5b | `yt-music` | mục `"music"` trong `storyboard.json` | không (nêu kế hoạch nhạc khi duyệt lần 2) |
| 6 | `yt-render` | `out/master.mp4`, `capcut-pack/` | không |
| 7 | `yt-qa` | `qa-report.md`, `upload.md`, `out/thumbnail.jpg` | báo cáo cuối |
| 8 | `yt-publish` | video trên YouTube (Riêng tư → Công khai), link ghi vào `upload.md` | **CÓ — chỉ làm khi người dùng bảo đăng** |

1. Đặt `slug` ngắn bằng tiếng Anh, chữ thường, gạch nối (vd `fall-of-rome`). Tạo `videos/<slug>/`.
2. **Duyệt lần 1** (sau bước 1): đưa người dùng góc nhìn, 3 tiêu đề, ý tưởng thumbnail, dàn ý 5–7 ý. Chờ họ chọn. Đây là chỗ giữ cho mỗi video có góc nhìn riêng — đừng bỏ qua.
3. Bước 4 làm trước bước 5 vì storyboard chỉ được dùng ảnh đã tải về.
4. **Duyệt lần 2** (sau bước 5): cho người dùng xem `out/contact-*.jpg` (gửi file) và hỏi có cảnh nào cần đổi. Sửa xong mới render.
5. Bước 6 chạy lâu (khoảng 2,5 phút cho mỗi phút video trên máy này) → chạy nền, trong lúc chờ viết `upload.md`.
6. Kết thúc: báo đường dẫn `master.mp4`, thời lượng, các mục ❌/⚠️ còn lại trong QA, và việc người dùng phải tự làm (nghe lại toàn bộ, làm thumbnail, đăng).

## Làm tiếp video dang dở
Xem trong `videos/<slug>/` đã có file nào, làm tiếp từ bước đầu tiên còn thiếu. Sửa lời → chạy lại từ bước 3 (giọng có cache theo từng đoạn, chỉ đoạn sửa mới tốn credit). Sửa hình → chỉ bước 5–7. Đổi nhạc → bước 5b rồi render (hình lấy từ cache, 1–2 phút).

## Giọng đọc và độ dài video
Mặc định dùng **Kokoro** (`TTS_PROVIDER=kokoro` trong `.env`): chạy trên máy, miễn phí, không giới hạn → làm được video 20–25 phút. Hỏi người dùng muốn video ngắn (8–12 phút) hay dài (20–25 phút) ngay ở lần duyệt 1 và làm theo mục tương ứng trong `yt-script`.

## Khi không có giọng nào khác
Không có Kokoro lẫn `ELEVENLABS_API_KEY` thì bước 3 tự dùng giọng nháp của macOS. Vẫn làm hết quy trình để người dùng xem được bản dựng, nhưng nói rõ: **bản này chưa đăng được**; khi có key chỉ cần chạy lại bước 3 → 5 (chỉnh mốc thời gian) → 6.

## Ứng dụng web để xem và thao tác
`npm run app` → http://localhost:4600 (chỉ chạy trên máy này). Người dùng xem video, từng cảnh, lời đọc, nhạc, ảnh tư liệu, báo cáo QA, chép tiêu đề/mô tả; sửa `voice.txt`, `storyboard.json`, `upload.md`; và bấm nút để tạo giọng, xuất ảnh xem trước, render, kiểm tra. Nghiên cứu, viết kịch bản và dựng storyboard vẫn làm qua Claude (`/yt-make`). Sau mỗi bước, nhắc người dùng mở ứng dụng để xem thay vì gửi từng file. Mã nguồn: `app/server.mjs`, `app/index.html`, `tools/info.mjs`.
