---
name: yt-research
description: Nghiên cứu một chủ đề lịch sử cho video — dữ kiện có nguồn, mốc thời gian, nhân vật, số liệu, địa điểm kèm toạ độ, góc nhìn riêng, 3 tiêu đề và ý tưởng thumbnail. Dùng ở bước 1 của yt-make hoặc khi người dùng hỏi "chủ đề này làm video được không", "tìm tư liệu về…".
---

# yt-research

Viết `videos/<slug>/01-research.md` (tiếng Anh cho dữ kiện, tiếng Việt cho ghi chú với chủ kênh). Đọc `channel.md` trước.

## Cách làm
1. **Tìm kiếm thật** (WebSearch/đọc trang) — không viết từ trí nhớ. Ưu tiên: Britannica, trang bảo tàng/lưu trữ quốc gia (.gov, .edu), sách học thuật được trích trên Wikipedia (đọc nguồn gốc, không trích Wikipedia trực tiếp).
2. Mỗi dữ kiện một dòng, có **nguồn + URL**. Con số và ngày tháng phải khớp ở **ít nhất 2 nguồn**; nếu các nguồn lệch nhau, ghi cả khoảng ("3–3.5 million") và ghi chú.
3. Tách rõ **sự thật** với **cách diễn giải còn tranh cãi** giữa các sử gia.
4. Xem nhu cầu: tìm 5–8 video YouTube tiếng Anh cùng chủ đề, ghi tiêu đề, lượt xem, tuổi video, độ dài. Tìm chỗ họ **chưa** nói hoặc nói sai → đó là góc nhìn của mình.

## Cấu trúc file
```
# <Chủ đề>
## Angle            1 câu: câu hỏi "vì sao/làm thế nào" mà video trả lời + điều các video khác bỏ sót
## Titles           3 phương án ≤ 60 ký tự, có từ khoá người ta thật sự gõ
## Thumbnail        1 ý: hình gì, 2–4 chữ gì (khác chữ trong tiêu đề)
## Outline          5–7 ý theo thứ tự kể: hook → bối cảnh → leo thang → bước ngoặt → kết → ý nghĩa
## Facts            - [F1] dữ kiện — nguồn (URL)   ← đánh số để kịch bản dẫn lại
## Timeline         năm → sự kiện (dùng cho cảnh timeline)
## People           tên, vai trò, năm sinh–mất, có ảnh public domain không
## Places           tên, lon, lat (thập phân, LON TRƯỚC) — dùng cho ghim/mũi tên bản đồ
## Map notes        bản đồ năm nào (npm run assets -- years), tên nước đúng theo bản đồ đó (npm run assets -- names <năm> <từ khoá>)
## Numbers          các con số đáng đưa lên màn hình
## Quotes           câu trích nguyên văn + ai nói + khi nào + nguồn (chỉ câu đã kiểm chứng; ghi rõ nếu là bản dịch)
## Contested        điểm còn tranh cãi, cách video sẽ nói cho trung thực
## Competing videos tiêu đề · kênh · lượt xem · độ dài · điểm yếu
## Sensitive        hình ảnh/chi tiết cần tránh hoặc nói nhẹ để không bị giới hạn quảng cáo
```

## Xong khi
- ≥ 25 dữ kiện có nguồn, ≥ 8 địa điểm có toạ độ, ≥ 1 câu trích đã kiểm chứng.
- Tên nước trong "Map notes" đã tra bằng `npm run assets -- names` (ví dụ bản đồ 1960 có "East Germany", "West Germany", "USSR").
- Trình cho người dùng: Angle, 3 Titles, Thumbnail, Outline → **chờ họ chọn** rồi mới sang kịch bản.
