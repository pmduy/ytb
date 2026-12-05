// Giọng đọc Kokoro-82M chạy ngay trên máy (CPU), giấy phép Apache-2.0: dùng thương mại được, không giới hạn ký tự.
//   node tools/kokoro.mjs --voices                      liệt kê giọng
//   node tools/kokoro.mjs --all-samples              tạo mẫu nghe cho mọi giọng tiếng Anh → brand/voice-samples/ (+ voices.json)
//   node tools/kokoro.mjs --sample "câu thử" [--voice bm_george] [--out file.wav]
// tts.mjs dùng hàm synth() bên dưới khi chạy với --provider kokoro (hoặc TTS_PROVIDER=kokoro trong .env).
import path from "node:path";
import fs from "node:fs";
import { ROOT, args, env, ffmpeg } from "./lib.mjs";
export const SAMPLE_TEXT = "Paris, April eleventh, 1803. An American diplomat has spent months begging France to sell him one city. Just one. Then the French foreign minister asks him a strange question. What would you give for the whole of it?";

export const KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
export const KOKORO_DTYPE = env.KOKORO_DTYPE ?? "fp32"; // fp32 = hay nhất (~330 MB) · q8 = nhẹ và nhanh hơn (~90 MB)
let ttsP = null;
export const load = () => (ttsP ??= (async () => {
  const { KokoroTTS } = await import("kokoro-js");
  // lần đầu sẽ tải mô hình từ Hugging Face về node_modules/@huggingface/transformers/.cache
  return KokoroTTS.from_pretrained(KOKORO_MODEL, { dtype: KOKORO_DTYPE, device: "cpu" });
})());
export const synth = async (text, voice, outWav, speed = 1) => { const tts = await load(); const audio = await tts.generate(text, { voice, speed }); await audio.save(outWav); };

if (import.meta.url === `file://${process.argv[1]}`) {
  const { flags } = args(), tts = await load();
  if (flags["all-samples"]) {
    const dir = path.join(ROOT, "brand/voice-samples"); fs.mkdirSync(dir, { recursive: true });
    const list = Object.entries(tts.voices).filter(([id]) => /^(a|b)/.test(id)).map(([id, v]) => ({ id, name: v.name, language: v.language, gender: v.gender, grade: v.overallGrade ?? null }));
    fs.writeFileSync(path.join(dir, "voices.json"), JSON.stringify(list, null, 2));
    for (const [i, v] of list.entries()) {
      const mp3 = path.join(dir, v.id + ".mp3");
      if (fs.existsSync(mp3) && !flags.force) continue;
      const wav = path.join(ROOT, ".cache", "s-" + v.id + ".wav");
      await synth(String(flags.text ?? SAMPLE_TEXT), v.id, wav);
      ffmpeg(["-i", wav, "-af", "loudnorm=I=-16", "-b:a", "160k", mp3]); fs.rmSync(wav);
      console.log(`  ${i + 1}/${list.length} ${v.id}`);
    }
    console.log(`✔ ${list.length} giọng trong brand/voice-samples/`);
  } else if (flags.voices) { for (const [id, v] of Object.entries(tts.voices)) if (/^(a|b)/.test(id)) console.log(`${id.padEnd(14)} ${v.name?.padEnd(10) ?? ""} ${v.language ?? ""} ${v.gender ?? ""}  chất lượng ${v.overallGrade ?? "?"}`); }
  else {
    const out = path.resolve(flags.out ?? path.join(ROOT, ".cache/kokoro-sample.wav")), t0 = Date.now();
    await synth(String(flags.sample ?? "History, mapped. This is a test of the narration voice."), flags.voice ?? "bm_george", out, Number(flags.speed ?? 1));
    console.log(`✔ ${out} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
  // không gọi process.exit: onnxruntime báo lỗi mutex vô hại khi bị ép thoát
}
