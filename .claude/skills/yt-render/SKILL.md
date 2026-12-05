---
name: yt-render
description: Render video từ storyboard bằng Remotion (từng cảnh, có cache), dựng clip chèn bằng HyperFrames, ghép với giọng đọc thành master.mp4 và xuất gói CapCut (cảnh rời + voice + SRT + hướng dẫn). Dùng ở bước 6 của yt-make hoặc khi người dùng muốn render lại, xem nháp, sửa một cảnh, đổi phong cách hình, làm intro.
---

# yt-render

```bash
npm run render -- <slug> --stills          # ảnh xem trước từng cảnh (nhanh)
npm run render -- <slug> --draft           # video nháp nửa độ phân giải → out/draft.mp4
npm run render -- <slug>                   # bản chính 1080p → out/master.mp4 + capcut-pack/
npm run render -- <slug> --only s07,s12    # ép render lại vài cảnh rồi ghép lại
npm run studio                             # mở Remotion Studio để chỉnh template (dùng dữ liệu demo)
```
- Máy này render khoảng **2,5 phút cho mỗi phút video** (10 phút video ≈ 25 phút). Chạy nền (`run_in_background`), đừng chờ ở tiền cảnh.
- Cảnh không đổi thì lấy lại từ cache; sửa một cảnh chỉ render lại cảnh đó. Sửa code trong `studio/src/` thì mọi cảnh render lại.
- Storyboard có mục `"music"` thì nhạc nền được trộn tự động dưới giọng đọc (xem skill `yt-music`); gói CapCut có thêm `music.mp3` riêng.
- Kết quả: `out/master.mp4` (đã có giọng + nhạc), `out/captions.srt` (tải lên YouTube), `capcut-pack/` (`NN-id-type.mp4`, `voice.mp3`, `captions.srt`, `HUONG-DAN.md`).

## Phân vai
- **Remotion** (`studio/src/`): toàn bộ cảnh trong storyboard. `scenes/MapLayer.tsx` (bản đồ canvas), `scenes/Scenes.tsx` (photo, portrait, quote, stat, timeline, chapter, clip), `scenes/Overlays.tsx` (chữ), `theme.ts` (màu, font), `views.json` (khung nhìn bản đồ).
- **HyperFrames** (`inserts/<tên>/index.html`, HTML + GSAP): clip chèn có chuyển động riêng — intro kênh, chữ động đặc biệt, sơ đồ. Render ra MP4 rồi đưa vào storyboard.
- **CapCut**: người dùng chỉnh tay trên `capcut-pack/` nếu muốn (nhạc nền, hiệu ứng âm thanh). Không ghi file draft CapCut.

## Clip chèn HyperFrames
```bash
tools/hf.sh inserts/channel-intro lint
tools/hf.sh inserts/channel-intro render -o out/channel-intro.mp4 --quiet
```
`tools/hf.sh <thư mục> <lệnh>` chạy HyperFrames bằng Node 22 + ffmpeg của dự án (đừng gọi `npx hyperframes` trần — máy dùng Node 20 và không có ffmpeg hệ thống).
- **Intro kênh**: thêm `"intro": "inserts/channel-intro/out/channel-intro.mp4"` vào storyboard; tool tự chèn trước cảnh 1 và đẩy lùi giọng + phụ đề.
- **Clip giữa video**: tạo insert mới (`tools/hf.sh inserts init <tên> --example blank --non-interactive --skip-skills --skip-transcribe`), đặt `data-duration` = đúng độ dài cảnh, 1920×1080, 30 fps, dùng màu/font trong `studio/src/theme.ts`; render vào `videos/<slug>/public/assets/<tên>.mp4`; dùng cảnh `{"type": "clip", "src": "assets/<tên>.mp4"}`.
- Quy ước HyperFrames: timeline GSAP `paused: true`, đăng ký `window.__timelines["main"]`; phần tử có `class="clip"` + `data-start` / `data-duration` / `data-track-index`.

## Thêm hoặc sửa template cảnh
1. Viết component trong `studio/src/scenes/Scenes.tsx`, đăng ký trong `SceneView.tsx`, thêm trường vào `types.ts`, thêm vào `REQ` trong `tools/qa.mjs`, thêm một cảnh mẫu vào `studio/src/demo.json`.
2. Mọi chuyển động phải tính từ `useCurrentFrame()` — không dùng CSS animation/transition (render sẽ nhấp nháy).
3. Bản đồ vẽ bằng canvas + Path2D chiếu sẵn; đừng chuyển lại sang SVG path (chậm hơn hàng chục lần).
4. Kiểm tra bằng `--stills` rồi mới render thật.

## Khi lỗi
- "Không tìm thấy tên trên bản đồ" hiện đỏ trong ảnh → sai tên nước; `npm run assets -- names <basemap> <từ>`.
- Lệch tiếng sau khi đổi giọng → `start`/`at` trong storyboard còn theo giọng cũ; chạy lại `npm run timing`.
- Render treo ở "đang đóng gói" lần đầu là bình thường (tải trình duyệt headless, ~1–2 phút).
