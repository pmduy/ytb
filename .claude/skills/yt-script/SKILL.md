---
name: yt-script
description: Viết kịch bản lời đọc tiếng Anh 8–12 phút cho video lịch sử từ file nghiên cứu — hook 15 giây, mở nút, cao trào, kết, kêu gọi hành động — và xuất voice.txt sạch cho máy đọc. Dùng ở bước 2 của yt-make hoặc khi người dùng muốn viết/sửa kịch bản.
---

# yt-script

Đầu vào: `01-research.md` (đã được duyệt góc nhìn + tiêu đề). Đầu ra: `02-script.md` và `voice.txt`.

## Khung kịch bản 8–12 phút (1.100–1.500 từ; nếu dùng ElevenLabs Free thì ≤ 9.500 ký tự)
| Phần | Từ | Nội dung |
|---|---|---|
| Hook | 40–50 | Mở giữa khoảnh khắc kịch tính nhất hoặc một nghịch lý. Không "Hello", không "In this video". Kết bằng câu hỏi video sẽ trả lời. |
| Setup | 200 | Bản đồ lúc đầu: ai ở đâu, muốn gì. Chỉ đủ để hiểu phần sau. |
| Escalation | 500–600 | 3–4 nhịp, mỗi nhịp một quyết định → hệ quả. Cuối mỗi nhịp một câu móc ("But that created a bigger problem."). |
| Turning point | 250 | Khoảnh khắc mọi thứ đổi chiều. Chậm lại, chi tiết cụ thể, có câu trích. |
| Resolution | 200 | Kết cục, con số cuối. |
| Meaning + CTA | 80 | Vì sao hôm nay còn quan trọng. Một câu mời xem video liên quan/đăng ký — không xin xỏ. |

## Video dài 20–25 phút (dùng giọng Kokoro)
- **2.600–3.100 từ** (Kokoro đọc ~125 từ/phút). Không còn giới hạn ký tự.
- Chia **5–7 chương**, mỗi chương 3–4 phút là một câu chuyện nhỏ có câu hỏi riêng và câu móc sang chương sau. Mở đầu nêu câu hỏi lớn; cứ đầu mỗi chương nhắc lại ta đang ở đâu trên bản đồ.
- Giữ nguyên tỉ lệ khung: Hook 2% · Setup 15% · Escalation 45% · Turning point 20% · Resolution 13% · Meaning 5%.
- Research phải dày tương ứng: ≥ 60 dữ kiện có nguồn, ≥ 15 địa điểm, ≥ 3 câu trích đã kiểm chứng.
- Storyboard sẽ có 230–300 cảnh và 20–30 đoạn nhạc → sinh bằng script rồi sửa trên JSON; render mất khoảng 50–60 phút.
- Video dài chỉ đáng làm khi chủ đề đủ lớn (một cuộc chiến, một triều đại, một thế kỷ). Chủ đề nhỏ mà kéo dài sẽ rớt tỉ lệ giữ chân — nói thẳng với người dùng nếu thấy vậy.

## Quy tắc viết (viết cho tai nghe, không phải cho mắt đọc)
- Câu ≤ 20 từ. Một ý một câu. Đọc to lên thấy vấp thì viết lại.
- Mỗi câu phải **vẽ được thành hình**: có nơi chốn, hướng đi, con số hoặc con người. Câu trừu tượng → cắt hoặc gắn vào bản đồ.
- Mỗi dữ kiện gắn mã `[F12]` từ research. Không có mã = không được viết.
- Không dùng: "delve", "tapestry", "it's important to note", "in conclusion", "little did they know". Không phóng đại ("the most insane…").
- Chủ đề nhạy cảm: gọi đúng tên sự việc, không mô tả ghê rợn.

## `02-script.md`
Bảng 2 cột cho từng đoạn: **Narration** (có mã [F..]) | **Visual idea** (bản đồ nào, nước nào tô màu gì, ảnh ai, chữ gì lên màn hình). Cột Visual là nguyên liệu cho `yt-storyboard`.

## `voice.txt` — chỉ lời đọc
- Bỏ hết mã [F..], tiêu đề phần, ghi chú. Mỗi đoạn văn cách nhau **một dòng trống** (mỗi đoạn là một lần gọi máy đọc; 3–5 câu/đoạn).
- Viết số theo cách đọc khi dễ nhầm: `1989` giữ nguyên; `3,000,000` → `three million`; `WWII` → `the Second World War`; `Louis XIV` → `Louis the Fourteenth`.
- Tên riêng khó đọc: giữ chính tả gốc, ghi cách đọc vào cuối `02-script.md` để kiểm tra khi nghe lại.
- Kiểm tra: `wc -w -m videos/<slug>/voice.txt`.
