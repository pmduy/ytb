# Các phong cách video của kênh

Mỗi phong cách có một skill riêng. Gọi skill + ý tưởng, ví dụ: `/video-net-ve-tay các nước biến mất khỏi châu Âu`.
Nếu người dùng không nói phong cách nào thì **hỏi trước** khi làm.

| Tên | Skill | Trông như thế nào | Video mẫu |
|---|---|---|---|
| **Nét Vẽ Tay** | `/video-net-ve-tay` | Nền giấy trắng, người que nét đen áo màu, bản đồ cổ xanh–be, chữ hoạt hình nâu đỏ viền trắng, thanh chủ đề "#3 …" trên cùng, danh sách đánh số. Người dẫn chuyện: Pip (kính tròn, khăn đỏ). | `videos/vanished-countries-v2/` |
| **Bản Đồ Tối** | `/video-ban-do-toi` | Bản đồ đen vân xám, tô đỏ/xanh/vàng, ảnh tư liệu polaroid, chữ máy đánh chữ, không nhân vật. Kiểu phim tài liệu. | `videos/fall-of-rome/`, `videos/louisiana-purchase/` |
| **Short Bản Đồ** (YouTube Shorts, dọc 9:16, 30–60 giây) | `/video-short` | Bản đồ kiểu vệ tinh, nước tô màu đặc, người que có vầng sáng, chữ trắng viền đen khổng lồ, phụ đề hiện từng chữ, công thức Hook → Vấn đề → Nội dung → Kết luận → CTA. | `videos/short-saar/` |
| **Kể Chuyện 3D** (Shorts 45–65 giây, học từ kênh Ricks Clips) | `/video-ke-chuyen` | Chuyện có thật "thiên tài bị cười": hook hành động lạ → bị chế giễu → cú lật khoa học/lịch sử; cảnh 3D phối cảnh (sảnh, phòng bệnh, phố, hẻm núi…), nhân vật đầu tròn cỡ lớn, máy quay lao tới, phụ đề hiện từng chữ. | `videos/short-semmelweis/` |
| **Ghim Hoạt Hình** | `/video-ghim-hoat-hinh` | Bản Đồ Tối + nhân vật hình chiếc ghim bản đồ, đội mũ theo nước, bong bóng thoại. | `videos/vanished-countries/` |

Mã nguồn: Nét Vẽ Tay ở `studio/src/doodle/`; Short ở `studio/src/short/` (dùng chung nhân vật của doodle); hai phong cách tối ở `studio/src/scenes/` (ghim: `Toon.tsx`). Trường `"style"` ở gốc `storyboard.json` chọn bộ hình (`"net-ve-tay"`; bỏ trống = bản đồ tối).
