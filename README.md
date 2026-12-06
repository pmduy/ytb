# History Video Studio — làm video lịch sử bằng bản đồ với Claude Code

Xưởng làm video YouTube lịch sử kể trên bản đồ: **nghiên cứu có nguồn → kịch bản → giọng đọc → storyboard → render MP4 → thumbnail → QA → đăng YouTube**, điều khiển bằng các *skill* của [Claude Code](https://claude.com/claude-code). Dựng hình bằng [Remotion](https://www.remotion.dev/) (React), giọng đọc [Kokoro](https://github.com/hexgrad/kokoro) chạy ngay trên máy (miễn phí, dùng thương mại được).

Kênh mẫu làm bằng xưởng này: [The Shifting Map](https://www.youtube.com/@ShiftingMapHistory).

## Các phong cách — mỗi phong cách một skill

| Phong cách | Gọi trong Claude Code | Trông như thế nào |
|---|---|---|
| **Nét Vẽ Tay** | `/video-net-ve-tay <ý tưởng>` | Nền giấy trắng, người que, bản đồ cổ, chữ hoạt hình, danh sách đánh số |
| **Bản Đồ Tối** | `/video-ban-do-toi <ý tưởng>` | Bản đồ nền đen, ảnh tư liệu polaroid, kiểu phim tài liệu |
| **Ghim Hoạt Hình** | `/video-ghim-hoat-hinh <ý tưởng>` | Bản đồ tối + nhân vật hình chiếc ghim bản đồ |
| **Short Bản Đồ** | `/video-short <ý tưởng>` | YouTube Shorts dọc 9:16, ≤ 3 phút, hook → vấn đề → nội dung → kết → CTA, phụ đề từng chữ, ảnh tư liệu |
| **Kể Chuyện 3D** | `/video-ke-chuyen <câu chuyện>` | Shorts 45–65 giây kiểu "thiên tài bị cười nhạo" (học từ kênh Ricks Clips): hook hành động lạ, cú lật, cảnh 3D phối cảnh, phụ đề từng chữ |

Chi tiết từng phong cách: [`styles.md`](styles.md). Các skill nằm trong [`.claude/skills/`](.claude/skills/) và **tự được Claude Code nạp khi bạn mở thư mục này** — không cần cài riêng.

Skill phụ dùng chung: `yt-make` (cả quy trình), `yt-research`, `yt-script`, `yt-voice`, `yt-assets` (ảnh public domain + giấy phép), `yt-storyboard`, `yt-music`, `yt-render`, `yt-qa`, `yt-publish` (đăng qua YouTube Studio).

## Cài đặt

Cần: macOS/Linux, [Node.js](https://nodejs.org/) 20+, Google Chrome (Remotion dùng để render), [Claude Code](https://claude.com/claude-code), Python 3 (để chạy script sinh storyboard).

```bash
git clone https://github.com/pmduy/ytb.git
cd ytb
npm install
cp .env.example .env        # mặc định dùng giọng Kokoro, không cần khoá API
claude                      # mở Claude Code trong thư mục này
```

Rồi gõ ví dụ: `/video-short Why Switzerland stays neutral` hoặc `/video-net-ve-tay các nước biến mất khỏi châu Âu`.

Lần đầu tạo giọng, Kokoro sẽ tự tải mô hình (~300 MB) vào `.cache/`.

### Tuỳ chọn
- **Giọng ElevenLabs**: điền `ELEVENLABS_API_KEY` trong `.env` và đặt `TTS_PROVIDER=elevenlabs`.
- **Nhạc nền** (Kevin MacLeod, CC BY 4.0) không kèm trong repo: `npm run music -- catalog` để xem, `npm run music -- fetch "Tên bài"` để tải.
- **Thương hiệu kênh**: sửa `channel.json`, `channel.md` (tên kênh, khán giả, giọng văn) — mọi skill đọc 2 file này trước khi làm.

## Lệnh hay dùng

```bash
npm run voice  -- <slug>            # tạo giọng đọc từ videos/<slug>/voice.txt
npm run render -- <slug> --stills   # ảnh xem trước từng cảnh + contact sheet
npm run render -- <slug>            # render bản chính → videos/<slug>/out/master.mp4
npm run thumb  -- <slug>            # thumbnail → videos/<slug>/out/thumbnail.jpg
npm run qa     -- <slug>            # soát lỗi kỹ thuật, bản quyền ảnh/nhạc
npm run app                         # web app xem & điều khiển: http://localhost:4600
```

## Thư mục

```
.claude/skills/   các skill (quy trình làm video cho Claude Code)
studio/src/       mã dựng hình Remotion: scenes/ (bản đồ tối), doodle/ (nét vẽ tay), short/ (Shorts)
tools/            lệnh: tts, render, thumb, qa, assets, music, timing…
videos/<slug>/    mỗi video: 01-research.md, 02-script.md, voice.txt, storyboard.json (+ make_storyboard.py), upload.md
```

Các thư mục `videos/` trong repo chỉ giữ phần chữ (nghiên cứu, kịch bản, storyboard, giấy phép ảnh) làm ví dụ; video đã render, giọng đọc và ảnh tải về không đưa lên git — chạy lại các lệnh ở trên để tạo.

## Bản quyền & quy tắc
- Mọi dữ kiện trong kịch bản phải có nguồn trong `01-research.md`; ảnh phải có giấy phép trong `credits.json` (skill `yt-assets` tự ghi).
- Nhân vật hoạt hình là hình vẽ SVG riêng của xưởng; không sao chép nhân vật/thương hiệu của kênh khác.
- YouTube yêu cầu khai báo nội dung AI trông như thật; video bản đồ/hoạt hình + giọng AI thì không cần (xem skill `yt-qa`).
