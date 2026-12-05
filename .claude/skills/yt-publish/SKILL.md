---
name: yt-publish
description: Đăng video lên kênh YouTube qua YouTube Studio trong trình duyệt — điền tiêu đề, mô tả, tag, ngôn ngữ, danh mục, đối tượng, khai báo AI; chờ xử lý và kiểm tra bản quyền; thêm phụ đề; thumbnail; chuyển Riêng tư → Công khai. Dùng ở bước 8 của yt-make hoặc khi người dùng nói "đăng video", "chuyển công khai", "thêm phụ đề/thumbnail lên YouTube", "tạo kênh".
---

# yt-publish

Kênh: đọc `channel.json` (tên, handle, `channelId`, link Studio). Thông tin video: `videos/<slug>/upload.md` (đã qua `yt-qa`). Làm trong trình duyệt tích hợp, trên `studio.youtube.com`.

## Ai làm việc gì
| Việc | Ai |
|---|---|
| Đăng nhập Google, mật khẩu, mã xác minh, xác minh số điện thoại | **Người dùng** — không bao giờ nhập hộ |
| Chọn file từ máy (video, thumbnail, banner, avatar, .srt) | **Người dùng** — trình duyệt tích hợp không chọn được file. Mở sẵn hộp thoại rồi nói rõ đường dẫn file |
| Bấm nút đồng ý Điều khoản (tạo kênh) | Người dùng, hoặc Claude khi họ nói rõ "bấm giúp" |
| Điền mọi trường văn bản, chọn radio/dropdown, phụ đề dạng văn bản | Claude |
| Bấm Lưu / Xuất bản / chuyển Công khai | Claude, **sau khi** đọc lại nội dung cho người dùng và họ đồng ý (hoặc họ đã bảo đăng công khai) |

## Trình tự
0. **Video dài hơn 15 phút**: kênh phải **xác minh số điện thoại trước khi tải lên** (https://www.youtube.com/verify — người dùng tự nhập số và mã). Kênh chưa xác minh tải video 20 phút lên sẽ bị "Đã ngừng xử lý · Video quá dài" sau khi tải xong, và phải tải lại từ đầu sau khi xác minh. Kiểm tra trước: Studio → Cài đặt → Kênh → Điều kiện sử dụng tính năng → "Tính năng cần xác minh qua điện thoại" phải là "Đã bật".
1. **Trước khi đăng**: `npm run qa -- <slug>` không còn ❌; có `out/master.mp4`, `out/thumbnail.jpg` (`npm run thumb -- <slug>`), `upload.md`.
2. **Tải lên**: mở `…/channel/<channelId>/videos/upload` → bấm "Tải video lên" để mở hộp thoại → nhờ người dùng chọn `videos/<slug>/out/master.mp4`. Xác nhận bằng cách đọc lại trang (hộp thoại có tiêu đề file, thanh "Đã tải được N%"). Đừng tin lời "đã chọn" nếu trang chưa đổi.
3. **Chi tiết** (điền trong lúc đang tải):
   - Tiêu đề: bấm ba lần vào ô để chọn hết chữ cũ rồi mới gõ (Cmd+A không ăn → dính chữ "master").
   - Mô tả: dán nguyên khối trong `upload.md` (≤ 5.000 ký tự, không có `<` `>`).
   - Đối tượng: **Không dành cho trẻ em**. Bấm "Hiện thêm" →
   - Quảng cáo trả tiền: Không (trừ khi có tài trợ thật).
   - "Sử dụng AI": đọc ba trường hợp YouTube nêu; chọn theo mục Settings của `upload.md`. Bản đồ/tranh tư liệu + giọng AI → Không. Có ảnh AI trông như thật → Có.
   - Tag: gõ cách nhau bằng dấu phẩy, kết thúc bằng một dấu phẩy.
   - Ngôn ngữ video: Tiếng Anh. Danh mục: Giáo dục.
4. **Các bước sau của hộp thoại**: Tiếp → Tiếp → Chế độ hiển thị: chọn **Riêng tư** → Lưu. Luôn lưu Riêng tư trước, kể cả khi người dùng muốn công khai ngay.
5. **Kiểm tra của YouTube** (vài phút sau khi tải xong): trang Nội dung, cột "Thông báo/Hạn chế" phải là "—"; trang `…/video/<id>/copyright` phải ghi "Không tìm thấy nội dung có bản quyền". Có khiếu nại nhạc Incompetech → báo người dùng, hướng dẫn kháng nghị kèm link giấy phép CC BY; **không** tự kháng nghị.
6. **Phụ đề**: `…/video/<id>/translations` → rê chuột vào dòng "Tiếng Anh (ngôn ngữ video)" → bút chì → **Tự động đồng bộ hóa** → điền toàn bộ `voice.txt` vào ô lời thoại → Xuất bản. YouTube tự căn thời gian (kiểm tra câu đầu rơi đúng sau intro). Nếu mục "Tự động đồng bộ hóa" bị xám (YouTube chưa xử lý xong phần tiếng, dòng "Phụ đề tự động" còn ghi "Đang xử lý"): đừng chờ mãi — đăng trước, ghi vào upload.md là còn thiếu phụ đề, và thử lại ở phiên sau; có thể mất từ vài phút tới vài giờ. Nếu người dùng chịu chọn file thì dùng "Tải tệp lên" với `out/captions.srt` (chính xác hơn, đã dời theo intro). Ngay sau khi tải lên, nút tự đồng bộ ghi "chưa hỗ trợ ngôn ngữ này" là do YouTube chưa xử lý xong tiếng — dùng luôn SRT, đừng chờ.
7. **Thumbnail**: cần kênh đã xác minh số điện thoại. Mở Chi tiết video → Hình thu nhỏ → nhờ người dùng chọn `out/thumbnail.jpg`. Chưa làm được thì YouTube dùng một khung hình tự chọn — nói rõ với người dùng.
8. **Công khai**: Chi tiết video → ô Chế độ hiển thị → Công khai → Xong → **Lưu**. Xác nhận: trang ghi "Công khai" và `https://www.youtube.com/oembed?url=…watch?v=<id>&format=json` trả về 200.
9. **Ghi lại**: thêm link video, ngày đăng, chế độ hiển thị và những gì còn thiếu vào đầu `upload.md`.

## Lưu ý thao tác (rút từ lần đăng đầu)
- Khung trình duyệt hẹp làm nút bị che hoặc dịch chỗ khi thanh tiến độ đổi chữ → **bấm bằng ref** (tìm nút bằng `find`), đừng bấm theo toạ độ. Cần thì đặt khung 1400×900 rồi trả lại "desktop" khi xong.
- Chờ tải lên: mỗi lệnh JavaScript chỉ chạy được tối đa ~45 giây → kiểm tra tiến độ bằng nhiều lệnh ngắn (≤ 40 giây), đừng viết một vòng lặp dài.
- Nút "Lưu" ở bước Chế độ hiển thị có thể không đóng hộp thoại ngay; mở trang Chi tiết video để xác nhận chế độ hiển thị đã lưu.
- Sau mỗi lần bấm Lưu/Xuất bản, đọc lại trang để chắc nó đã lưu (thông báo "Đã lưu thay đổi", hộp thoại đóng).
- Đừng dùng JavaScript để nhét file vào ô chọn file hay vượt qua bước xác minh.

## Kênh mới (làm một lần)
Tạo kênh (tên + handle trong `channel.json`), ảnh đại diện `brand/avatar.png`, banner `brand/banner.jpg`, mô tả và từ khoá trong `brand/channel-kit.md`, Cài đặt → Kênh → không dành cho trẻ em, xác minh số điện thoại. Xong thì ghi `channelId` vào `channel.json`.

## Trước khi công khai, nhắc người dùng
- Claude **không nghe được âm thanh**: tên riêng, chỗ chuyển nhạc, độ khớp lời–hình chưa ai kiểm nếu họ chưa xem. Nói thẳng điều này rồi làm theo quyết định của họ.
- Giọng ElevenLabs gói Free → không bật kiếm tiền, giữ dòng "Voice: elevenlabs.io".
