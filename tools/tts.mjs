// Tạo giọng đọc + mốc thời gian từng từ + phụ đề SRT.
//   npm run voice -- <slug> [--provider kokoro|elevenlabs|say] [--voice ID] [--model ID] [--dry] [--force] [--list-voices]
// Chọn giọng: --provider, hoặc TTS_PROVIDER trong .env, hoặc tự động (có ELEVENLABS_API_KEY → elevenlabs; không → say).
//   kokoro     = mô hình chạy trên máy, miễn phí, không giới hạn độ dài, dùng thương mại được (Apache-2.0)
//   elevenlabs = hay nhất, có mốc thời gian từng từ; gói Free 10.000 ký tự/tháng, phi thương mại
//   say        = giọng nháp của macOS, chỉ để dựng thử
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, args, die, dirs, duration, env, ffmpeg, fmt, sha, writeJson } from "./lib.mjs";

const { pos, flags } = args();
const API = "https://api.elevenlabs.io/v1";
const key = env.ELEVENLABS_API_KEY;
const hdr = { "xi-api-key": key, "content-type": "application/json" };
const api = async (p, init) => {
  const r = await fetch(API + p, { headers: hdr, ...init });
  if (!r.ok) die(`ElevenLabs ${p} → ${r.status}: ${(await r.text()).slice(0, 400)}`);
  return r.json();
};

if (flags["list-voices"]) {
  if (!key) die("Chưa có ELEVENLABS_API_KEY trong .env");
  for (const v of (await api("/voices")).voices) console.log(`${v.voice_id}  ${v.name.padEnd(28)} ${v.category}  ${Object.values(v.labels ?? {}).join(", ")}`);
  process.exit(0);
}

const slug = pos[0] ?? die("Dùng: npm run voice -- <slug>");
const d = dirs(slug);
const provider = flags.provider ?? env.TTS_PROVIDER ?? (key ? "elevenlabs" : "say");
if (!["kokoro", "elevenlabs", "say"].includes(provider)) die(`Provider không hợp lệ: ${provider}`);
const local = provider !== "elevenlabs"; // giọng chạy trên máy: tạo theo từng câu, mốc thời gian từng từ là ước lượng trong câu
const voice = flags.voice ?? (provider === "say" ? env.SAY_VOICE ?? "Daniel" : provider === "kokoro" ? env.KOKORO_VOICE ?? "bm_george" : env.ELEVENLABS_VOICE_ID ?? "JBFqnCBsd6RMkjVDRZzb");
const model = flags.model ?? env.ELEVENLABS_MODEL ?? "eleven_multilingual_v2";
const txtPath = path.join(d.base, "voice.txt");
if (!fs.existsSync(txtPath)) die(`Thiếu ${txtPath}`);
const paragraphs = fs.readFileSync(txtPath, "utf8").split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
const sentencesOf = (p) => p.match(/[^.!?…]+[.!?…]+["”’)]*|[^.!?…]+$/g).map((s) => s.trim()).filter(Boolean);

// ElevenLabs: mỗi đoạn văn 1 lần gọi (ngữ điệu tự nhiên hơn). say: mỗi câu 1 lần (để ước lượng thời gian sát hơn).
const chunks = local
  ? paragraphs.flatMap((p) => sentencesOf(p).map((text, i, a) => ({ text, gap: i === a.length - 1 ? (provider === "kokoro" ? 0.7 : 0.55) : (provider === "kokoro" ? 0.28 : 0.16) })))
  : paragraphs.map((text) => ({ text, gap: 0.42 }));
const cache = path.join(ROOT, ".cache/tts"); fs.mkdirSync(cache, { recursive: true });
for (const c of chunks) c.id = sha([provider, voice, local ? (provider === "kokoro" ? String(flags.speed ?? env.KOKORO_SPEED ?? 1) : "") : model, c.text].join("|"));
const todo = chunks.filter((c) => !fs.existsSync(path.join(cache, c.id + ".wav")));
const need = todo.reduce((a, c) => a + c.text.length, 0), total = chunks.reduce((a, c) => a + c.text.length, 0);
console.log(`Giọng: ${provider}/${voice}${local ? "" : " · " + model} — ${chunks.length} đoạn, ${total} ký tự (cần tạo mới ${need}, còn lại lấy từ cache)`);

let tier = null;
if (provider === "elevenlabs") {
  if (!key) die("Chưa có ELEVENLABS_API_KEY trong .env — điền key hoặc chạy với --provider say");
  const sub = await api("/user/subscription");
  tier = sub.tier;
  const left = sub.character_limit - sub.character_count;
  console.log(`Gói ElevenLabs: ${sub.tier} — còn ${left}/${sub.character_limit} credit`);
  if (need > left && !flags.force) die(`Không đủ credit (cần ~${need}, còn ${left}). Rút ngắn kịch bản, đổi --model eleven_flash_v2_5 (rẻ bằng nửa), hoặc --force.`);
}
if (flags.dry) process.exit(0);

const toWav = (src, dst) => ffmpeg(["-i", src, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", dst]);
for (const [i, c] of todo.entries()) {
  const base = path.join(cache, c.id);
  if (provider === "kokoro") {
    const { synth } = await import("./kokoro.mjs");
    await synth(c.text, voice, base + ".k.wav", Number(flags.speed ?? env.KOKORO_SPEED ?? 1));
    toWav(base + ".k.wav", base + ".wav"); fs.rmSync(base + ".k.wav");
  } else if (provider === "say") {
    execFileSync("say", ["-v", voice, "-r", String(flags.rate ?? 172), "-o", base + ".aiff", c.text]);
    toWav(base + ".aiff", base + ".wav"); fs.rmSync(base + ".aiff");
  } else {
    const idx = chunks.indexOf(c);
    const j = await api(`/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST",
      body: JSON.stringify({ text: c.text, model_id: model, previous_text: chunks[idx - 1]?.text, next_text: chunks[idx + 1]?.text }),
    });
    fs.writeFileSync(base + ".mp3", Buffer.from(j.audio_base64, "base64"));
    writeJson(base + ".json", j.alignment);
    toWav(base + ".mp3", base + ".wav");
  }
  process.stdout.write(`\r  tạo ${i + 1}/${todo.length}`);
}
if (todo.length) console.log();

// Ghép các đoạn + khoảng lặng, tính offset chính xác theo độ dài wav.
const tmp = path.join(ROOT, ".cache/tts", "_" + slug); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const list = [], words = [], sents = [];
let t = 0.3;
const silence = (sec, name) => { const f = path.join(tmp, name); ffmpeg(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(sec), "-c:a", "pcm_s16le", f]); list.push(f); };
silence(0.3, "lead.wav");
chunks.forEach((c, ci) => {
  const wav = path.join(cache, c.id + ".wav"), dur = duration(wav), alignP = path.join(cache, c.id + ".json");
  let cw = [];
  if (fs.existsSync(alignP)) {            // mốc thời gian thật theo từng ký tự → gộp thành từ
    const a = JSON.parse(fs.readFileSync(alignP, "utf8")); let cur = null;
    a.characters.forEach((ch, i) => {
      if (/\s/.test(ch)) { if (cur) cw.push(cur); cur = null; return; }
      cur ??= { word: "", start: a.character_start_times_seconds[i], end: 0 };
      cur.word += ch; cur.end = a.character_end_times_seconds[i];
    });
    if (cur) cw.push(cur);
  } else {                                 // ước lượng: chia đều theo độ dài từ
    const ws = c.text.split(" "), wgt = ws.map((w) => w.length + 1.6 + (/[,;:]$/.test(w) ? 2.5 : 0)), sum = wgt.reduce((a, b) => a + b, 0), span = Math.max(0.1, dur - 0.12);
    let x = 0.03; ws.forEach((w, i) => { const len = (wgt[i] / sum) * span; cw.push({ word: w, start: x, end: x + len }); x += len; });
  }
  cw = cw.map((w) => ({ word: w.word, start: +(w.start + t).toFixed(3), end: +(w.end + t).toFixed(3) }));
  // tách câu trong đoạn
  let k = 0;
  for (const s of sentencesOf(c.text)) {
    const n = s.split(" ").length, part = cw.slice(k, k + n); k += n;
    if (part.length) sents.push({ i: sents.length, start: part[0].start, end: part.at(-1).end, text: s });
  }
  words.push(...cw); list.push(wav); t += dur;
  if (ci < chunks.length - 1) { silence(c.gap, `gap${ci}.wav`); t += c.gap; }
});
const listFile = path.join(tmp, "list.txt");
fs.writeFileSync(listFile, list.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n"));
const out = path.join(d.audio, "voice.mp3");
ffmpeg(["-f", "concat", "-safe", "0", "-i", listFile, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", out]);
fs.rmSync(tmp, { recursive: true, force: true });

// SRT: mỗi cue ≤ 2 dòng ~42 ký tự, ngắt ở dấu câu khi có thể.
const ts = (x) => { const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), s = Math.floor(x % 60), ms = Math.round((x % 1) * 1000); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`; };
const cues = []; let cue = [];
const flush = () => { if (cue.length) cues.push(cue); cue = []; };
for (const w of words) {
  const len = cue.reduce((a, x) => a + x.word.length + 1, 0);
  if (len + w.word.length > 78 || (cue.length && w.start - cue.at(-1).end > 0.6)) flush();
  cue.push(w);
  if (/[.!?…]["”’)]*$/.test(w.word) || (len > 40 && /[,;:]$/.test(w.word))) flush();
}
flush();
const wrap = (ws) => { const s = ws.map((w) => w.word).join(" "); if (s.length <= 42) return s; const mid = s.lastIndexOf(" ", Math.ceil(s.length / 2) + 4); return s.slice(0, mid) + "\n" + s.slice(mid + 1); };
fs.writeFileSync(path.join(d.audio, "captions.srt"), cues.map((c, i) => `${i + 1}\n${ts(c[0].start)} --> ${ts(Math.max(c.at(-1).end, c[0].start + 0.7))}\n${wrap(c)}\n`).join("\n"));
writeJson(path.join(d.audio, "words.json"), words);
writeJson(path.join(d.audio, "sentences.json"), sents);
const total_s = duration(out);
writeJson(path.join(d.audio, "meta.json"), {
  provider, voice, model: provider === "say" ? null : provider === "kokoro" ? "Kokoro-82M v1.0 (ONNX)" : model, tier, characters: total, duration: +total_s.toFixed(2),
  timing: local ? "estimated" : "aligned", draft: provider === "say",
  license: provider === "say" ? "Giọng nháp macOS — chỉ để dựng thử, KHÔNG đăng." : provider === "kokoro" ? "Kokoro-82M (Apache-2.0): dùng thương mại được, không cần ghi công, không giới hạn độ dài" : tier === "free" ? "ElevenLabs Free: phi thương mại, bắt buộc ghi nguồn elevenlabs.io" : "ElevenLabs gói trả phí: được dùng thương mại",
});
console.log(`✔ ${path.relative(ROOT, out)} — ${fmt(total_s)} · ${words.length} từ · ${sents.length} câu · ${cues.length} dòng phụ đề`);
if (provider === "say") console.log("⚠ Đây là giọng nháp (mốc thời gian ước lượng). Điền ELEVENLABS_API_KEY vào .env rồi chạy lại để có giọng thật.");

if (provider === "kokoro") process.exitCode = 0; // để tiến trình tự thoát (ép thoát làm onnxruntime báo lỗi mutex vô hại)
