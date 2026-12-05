---
name: yt-voice
description: Tạo giọng đọc từ voice.txt kèm mốc thời gian và phụ đề SRT, bằng Kokoro (chạy trên máy, miễn phí, không giới hạn độ dài, dùng thương mại được), ElevenLabs (hay nhất, gói Free 10.000 ký tự/tháng) hoặc giọng nháp macOS. Dùng ở bước 3 của yt-make hoặc khi người dùng muốn tạo/đổi giọng đọc, đổi voice, chỉnh tốc độ đọc, hỏi còn bao nhiêu credit.
---

# yt-voice

```bash
npm run voice -- <slug> --dry          # chỉ xem số ký tự + credit còn lại, không tốn gì
npm run voice -- <slug>                # tạo giọng (ElevenLabs nếu có key, không thì giọng nháp)
npm run voice -- --list-voices         # các giọng tài khoản dùng được
npm run voice -- <slug> --voice <ID> --model eleven_flash_v2_5
npm run timing -- <slug>               # mốc thời gian từng câu
```
Kết quả trong `videos/<slug>/public/audio/`: `voice.mp3`, `words.json`, `sentences.json`, `captions.srt`, `meta.json`.

## Chọn nguồn giọng
| Provider | Khi nào dùng | Giới hạn | Bản quyền | Mốc thời gian |
|---|---|---|---|---|
| `kokoro` (mặc định, `TTS_PROVIDER` trong `.env`) | Mọi video, nhất là video dài 20–25 phút | Không giới hạn. Tốc độ tạo ≈ 2,5× thời gian thực trên máy này (25 phút giọng ≈ 10 phút chờ) | Kokoro-82M, Apache-2.0: dùng thương mại được, không cần ghi công | Chính xác theo từng **câu**; từng từ trong câu là ước lượng |
| `elevenlabs` | Video ngắn cần giọng hay nhất | Free 10.000 ký tự/tháng (~8 phút) | Free: phi thương mại + ghi "Voice: elevenlabs.io" | Chính xác từng từ |
| `say` | Chỉ để dựng thử khi chưa có gì khác | — | Không đăng | Ước lượng |

```bash
npm run voice -- <slug> --provider kokoro [--voice am_michael] [--speed 1.08]
npx node tools/kokoro.mjs --voices          # danh sách giọng + điểm chất lượng
npx node tools/kokoro.mjs --sample "câu thử" --voice bm_fable --out .cache/thu.wav
```
- **Người dùng chọn giọng ở ứng dụng web** (`npm run app` → mục "Giọng đọc" ở cột trái): nghe mẫu của mọi giọng Kokoro tiếng Anh, lọc Anh–Mỹ/Anh–Anh/nam/nữ, đọc thử câu tuỳ ý, bấm "Dùng giọng này", chỉnh tốc độ. Trang này chỉ ghi `TTS_PROVIDER`, `KOKORO_VOICE`, `KOKORO_SPEED` trong `.env`. Mẫu nghe: `brand/voice-samples/` (tạo lại: `npx node tools/kokoro.mjs --all-samples [--force]`). Giọng kênh đang dùng: `KOKORO_VOICE` trong `.env`. **Giữ một giọng cho cả kênh**; đổi giọng là quyết định của người dùng.
- Kokoro đọc chậm rãi (~125 từ/phút kể cả quãng nghỉ). Muốn nhanh hơn: `KOKORO_SPEED=1.08` (đừng quá 1.15).
- Vì mốc từng từ là ước lượng, với Kokoro nên đặt `cue` ở **đầu câu** hoặc cụm từ gần đầu câu; chữ highlight giữa câu dài có thể lệch vài phần mười giây.
- Tên riêng đọc sai: viết lại phiên âm trong `voice.txt` (chỉ câu đó được tạo lại).
- VoiceStudio (github.com/debpalash/VoiceStudio) **không chạy được trên máy Mac Intel này** (repo ghi rõ: Intel chỉ chạy giao diện), và mô hình mặc định của nó cấm dùng thương mại. Đừng thử cài lại trừ khi người dùng đổi sang máy Apple Silicon/Windows/Linux.

## Quy trình
1. Với ElevenLabs: luôn chạy `--dry` trước. Nếu thiếu credit: báo người dùng con số, đề xuất (a) rút kịch bản, (b) `eleven_flash_v2_5` (nửa giá), (c) chờ tháng sau / nâng gói. Không tự `--force`.
2. Tạo giọng. Mỗi đoạn văn được cache theo nội dung → sửa một đoạn chỉ tốn credit đoạn đó. **Đừng sửa lặt vặt cả bài** rồi tạo lại.
3. Đọc `meta.json`:
   - `"draft": true` → giọng nháp macOS, mốc thời gian chỉ là ước lượng. Nói rõ với người dùng là chưa đăng được.
   - `"tier": "free"` → phi thương mại, phải ghi "Voice: elevenlabs.io" trong mô tả (yt-qa tự thêm).
4. Bảo người dùng **nghe lại toàn bộ** `voice.mp3` để bắt tên riêng đọc sai. Sửa bằng cách viết lại phiên âm trong `voice.txt` (vd `Schabowski` → `Shah-BOFF-skee`) rồi chạy lại.

## Cài ElevenLabs lần đầu (người dùng tự làm, đừng hỏi xin key trong chat)
1. Đăng ký ở elevenlabs.io → Developers → API Keys → Create key (quyền Text to Speech + User Read).
2. `cp .env.example .env`, dán key vào `ELEVENLABS_API_KEY=`.
3. `npm run voice -- --list-voices` để chọn giọng; gói Free chỉ gọi API được các giọng mặc định, không dùng được giọng trong Voice Library.

## Sau khi đổi giọng
Mốc thời gian thay đổi → phải chạy lại `yt-storyboard` (chỉnh `start`/`at`) rồi render lại.
