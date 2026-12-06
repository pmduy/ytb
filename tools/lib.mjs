// Tiện ích dùng chung cho các tool.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const FFMPEG = require("ffmpeg-static");
export const FFPROBE = require("ffprobe-static").path;
export const UA = "history-studio/1.0 (local video production tool)";

export const dirs = (slug) => {
  const base = path.join(ROOT, "videos", slug);
  if (!fs.existsSync(base)) die(`Chưa có thư mục videos/${slug}`);
  const d = { base, pub: path.join(base, "public"), audio: path.join(base, "public/audio"), assets: path.join(base, "public/assets"), geo: path.join(base, "public/geo"), out: path.join(base, "out"), pack: path.join(base, "capcut-pack") };
  for (const k of ["pub", "audio", "assets", "out", "pack"]) fs.mkdirSync(d[k], { recursive: true });
  return d;
};
export const die = (msg) => { console.error("✖ " + msg); process.exit(1); };
export const sha = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 16);
export const readJson = (p, fallback) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : fallback);
export const writeJson = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + "\n");

export const env = (() => {
  const e = { ...process.env }, p = path.join(ROOT, ".env");
  if (fs.existsSync(p)) for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && m[2]) e[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return e;
})();

export const ffmpeg = (args, opts = {}) => {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { encoding: "utf8", ...opts });
  if (r.status !== 0) die(`ffmpeg lỗi: ${r.stderr?.slice(-800)}`);
  return r;
};
export const ffmpegRaw = (args) => spawnSync(FFMPEG, ["-hide_banner", ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
export const probe = (file) => JSON.parse(execFileSync(FFPROBE, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file], { encoding: "utf8" }));
export const duration = (file) => Number(probe(file).format.duration);

export const args = (argv = process.argv.slice(2)) => {
  const pos = [], flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) { const k = a.slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; flags[k] = v; } else pos.push(a);
  }
  return { pos, flags };
};

// Đọc storyboard, sắp xếp, điền `end`, kiểm tra cơ bản.
export const loadStoryboard = (slug) => {
  const d = dirs(slug), p = path.join(d.base, "storyboard.json");
  if (!fs.existsSync(p)) die(`Thiếu ${p}`);
  const sb = JSON.parse(fs.readFileSync(p, "utf8"));
  sb.slug = slug; sb.fps ??= 30; sb.width ??= 1920; sb.height ??= 1080;
  // "cue": neo theo cụm từ trong lời đọc thay vì số giây → đổi giọng không phải sửa storyboard.
  const wordsP = path.join(d.audio, 'words.json');
  if (sb.scenes.some((s) => s.cue !== undefined) || JSON.stringify(sb).includes('"cue"')) {
    if (!fs.existsSync(wordsP)) die('Storyboard dùng "cue" nhưng chưa có giọng đọc (npm run voice)');
    const words = JSON.parse(fs.readFileSync(wordsP, 'utf8')), cl = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const W = words.map((w) => cl(w.word));
    const find = (phrase, from, what) => {
      const q = String(phrase).split(/\s+/).map(cl).filter(Boolean);
      for (let i = from; i <= W.length - q.length; i++) if (q.every((x, j) => W[i + j] === x)) return i;
      die(`Không tìm thấy cue "${phrase}" (${what}) trong lời đọc sau giây ${words[Math.min(from, words.length - 1)].start}`);
    };
    let ptr = 0;
    for (const [i, s] of sb.scenes.entries()) {
      if (s.cue !== undefined) { ptr = find(s.cue, ptr, 'cảnh ' + s.id); s.start = i === 0 ? 0 : +(words[ptr].start - 0.12).toFixed(3); s._w = ptr; }
      else s._w = Math.max(ptr, words.findIndex((w) => w.start >= s.start));
    }
    for (const s of sb.scenes) {
      const items = [...(s.overlays ?? []), ...(s.events ?? []), ...(s.map?.highlights ?? []), ...(s.map?.pins ?? []), ...(s.map?.arrows ?? []), ...(s.map?.labels ?? []), ...(s.map?.shapes ?? []), ...(s.map?.routes ?? []), ...(s.map?.circles ?? []), ...(s.map?.flags ?? []), ...(s.cast ?? []), ...(s.props ?? [])];
      for (const it of items) if (it.cue !== undefined) it.at = Math.max(0, +(words[find(it.cue, s._w, 'trong cảnh ' + s.id)].start - s.start - 0.1).toFixed(3));
      for (const a of s.cast ?? []) for (const [k, t] of [['sayCue', 'sayAt'], ['outCue', 'out'], ['sayOutCue', 'sayOut']]) if (a[k] !== undefined) a[t] = Math.max(0, +(words[find(a[k], s._w, 'trong cảnh ' + s.id)].start - s.start - 0.1).toFixed(3));
      delete s._w;
    }
  }
  sb.scenes.sort((a, b) => a.start - b.start);
  const voice = path.join(d.audio, "voice.mp3");
  if (fs.existsSync(voice)) { sb.audio = "audio/voice.mp3"; sb.duration = Math.max(sb.duration ?? 0, duration(voice) + 0.8); }
  if (!sb.duration) sb.duration = (sb.scenes.at(-1).end ?? sb.scenes.at(-1).start + 5);
  sb.offset = 0;
  if (sb.intro) { // clip mở đầu (vd insert HyperFrames): chèn trước cảnh 1, đẩy lùi toàn bộ cảnh + giọng đọc
    const src = path.join(ROOT, sb.intro);
    if (!fs.existsSync(src)) die(`Không thấy intro: ${sb.intro} — render nó trước (tools/hf.sh ...) hoặc bỏ trường "intro"`);
    const dst = path.join(d.assets, '_intro.mp4'); // chỉ chép khi intro thay đổi, để cảnh intro không bị render lại mỗi lần
    if (!fs.existsSync(dst) || fs.statSync(dst).size !== fs.statSync(src).size || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs) fs.copyFileSync(src, dst);
    sb.offset = Math.round(duration(src) * sb.fps) / sb.fps;
    for (const s of sb.scenes) s.start = +(s.start + sb.offset).toFixed(3);
    sb.scenes.unshift({ id: 'intro', type: 'clip', src: 'assets/_intro.mp4', start: 0 });
    sb.duration += sb.offset;
  }
  sb.scenes.forEach((s, i) => { s.end = sb.scenes[i + 1]?.start ?? sb.duration; });
  if (sb.style === 'short' && fs.existsSync(wordsP)) { // phụ đề từng chữ cho Short
    const words = JSON.parse(fs.readFileSync(wordsP, 'utf8'));
    for (const s of sb.scenes) if (sb.captions === 'word') s.capMode = 'word';
    for (const s of sb.scenes) s.capt = words.filter((w) => w.start + sb.offset >= s.start - 0.01 && w.start + sb.offset < s.end - 0.01).map((w) => ({ w: w.word, s: +(w.start + sb.offset - s.start).toFixed(2), e: +(w.end + sb.offset - s.start).toFixed(2) }));
  }
  if (sb.style) { let topic = ''; for (const s of sb.scenes) { s.style = sb.style; if (s.topic !== undefined) topic = s.topic; else if (s.type !== 'clip') s.topic = topic; } } // phong cách + thanh chủ đề kế thừa
  if (sb.music?.length) { // các đoạn nhạc nền: {cue|start, mood, track?, volume?} — tính theo thời gian video (đã cộng intro)
    const words = fs.existsSync(wordsP) ? JSON.parse(fs.readFileSync(wordsP, 'utf8')) : null, cl = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    let ptr = 0;
    sb.music.forEach((m, i) => {
      if (m.cue !== undefined) {
        if (!words) die('Nhạc dùng "cue" nhưng chưa có giọng đọc');
        const q = String(m.cue).split(/\s+/).map(cl).filter(Boolean); let hit = -1;
        for (let k = ptr; k <= words.length - q.length; k++) if (q.every((x, j) => cl(words[k + j].word) === x)) { hit = k; break; }
        if (hit < 0) die(`Nhạc: không tìm thấy cue "${m.cue}"`);
        ptr = hit; m.start = i === 0 ? 0 : Math.max(0, words[hit].start + sb.offset - 0.6);
      } else m.start = i === 0 ? 0 : (m.start ?? 0) + sb.offset;
    });
    sb.music.forEach((m, i) => { m.end = sb.music[i + 1]?.start ?? sb.duration; });
  }
  return sb;
};
export const frames = (sb, i) => Math.max(1, Math.round(sb.scenes[i].end * sb.fps) - Math.round(sb.scenes[i].start * sb.fps));
export const fmt = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(1).padStart(4, "0")}`; };
