// Render từng cảnh (có cache) → ghép với giọng đọc thành master.mp4 → xuất gói CapCut.
//   npm run render -- <slug>              render đầy đủ 1080p
//   npm run render -- <slug> --stills     chỉ xuất 1 ảnh/cảnh + contact sheet để duyệt storyboard (nhanh)
//   npm run render -- <slug> --draft      render nháp nửa độ phân giải (nhanh ~3 lần)
//   npm run render -- <slug> --only s03,s07   chỉ render lại các cảnh này rồi ghép lại
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { ROOT, args, dirs, die, ffmpeg, fmt, frames, loadStoryboard, readJson, sha, writeJson } from "./lib.mjs";
import { geoFile } from "./assets.mjs";
import { buildMix } from "./music.mjs";

const { pos, flags } = args();
const slug = pos[0] ?? die("Dùng: npm run render -- <slug> [--stills|--draft|--only s01,s02]");
const d = dirs(slug), sb = loadStoryboard(slug);
const only = flags.only ? new Set(String(flags.only).split(",")) : null;

// Bản đồ lịch sử cần cho video này → chép vào public/geo
for (const s of sb.scenes) {
  const b = s.map?.basemap;
  if (b && b !== "modern" && b !== "usa") { fs.mkdirSync(d.geo, { recursive: true }); const dst = path.join(d.geo, `world_${b}.geojson`); if (!fs.existsSync(dst)) fs.copyFileSync(await geoFile(b), dst); }
}

const srcDir = path.join(ROOT, "studio/src");
const srcSig = sha(fs.readdirSync(srcDir, { recursive: true }).filter((f) => /\.(tsx?|json|png)$/.test(f) && !/^(Root|Brand|index)\.|demo\.json$/.test(f)) /* chỉ tính file ảnh hưởng tới hình của cảnh */.map((f) => f + fs.statSync(path.join(srcDir, f)).mtimeMs).join("|"));
const assetSig = (s) => [s.image, s.src].filter(Boolean).map((f) => { const p = path.join(d.pub, f); return fs.existsSync(p) ? f + fs.statSync(p).mtimeMs : f + "?"; }).join("|");
const scale = flags.draft ? 0.5 : 1;
const sig = (s, i) => sha(JSON.stringify({ ...s, narration: undefined }) + frames(sb, i) + sb.fps + sb.width + sb.height + scale + srcSig + assetSig(s));

console.log(`▶ ${slug}: ${sb.scenes.length} cảnh, ${fmt(sb.duration)} — đang đóng gói studio…`);
const serveUrl = await bundle({ entryPoint: path.join(srcDir, "index.ts"), publicDir: d.pub, onProgress: () => {} });
const browser = await openBrowser("chrome");
const comp = (i) => selectComposition({ serveUrl, id: "Scene", inputProps: { storyboard: sb, index: i }, puppeteerInstance: browser });
const num = (i) => String(i + 1).padStart(sb.scenes.length > 99 ? 3 : 2, "0"); // đủ chữ số để file xếp đúng thứ tự
const t0 = Date.now();

if (flags.stills) {
  const dir = path.join(d.out, "stills"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const [i, s] of sb.scenes.entries()) {
    if (only && !only.has(s.id)) continue;
    const composition = await comp(i), last = Math.max(0, (s.overlays ?? []).reduce((a, o) => Math.max(a, (o.at ?? 0) + 1.6), 0));
    const frame = Math.min(composition.durationInFrames - 1, Math.max(Math.round(composition.durationInFrames * 0.75), Math.round(last * sb.fps)));
    await renderStill({ composition, serveUrl, output: path.join(dir, `${num(i)}-${s.id}.png`), frame, inputProps: { storyboard: sb, index: i }, puppeteerInstance: browser, scale: 0.5 });
    process.stdout.write(`\r  ảnh ${i + 1}/${sb.scenes.length}`);
  }
  console.log();
  const n = fs.readdirSync(dir).length, cols = 4;
  // contact sheet: mỗi trang tối đa 16 ảnh
  for (let page = 0; page * 16 < n; page++)
    ffmpeg(["-pattern_type", "glob", "-i", path.join(dir, "*.png"), "-vf", `select='between(n,${page * 16},${page * 16 + 15})',scale=${sb.height > sb.width ? '270:480' : '640:360'},tile=${cols}x${Math.ceil(Math.min(16, n - page * 16) / cols)}:padding=6:color=black`, "-frames:v", "1", "-q:v", "3", path.join(d.out, `contact-${page + 1}.jpg`)]);
  await browser.close({ silent: true });
  console.log(`✔ ${n} ảnh trong ${path.relative(ROOT, dir)} + contact sheet out/contact-*.jpg (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  process.exit(0);
}

const hashP = path.join(d.pack, ".hash.json"), hashes = readJson(hashP, {});
const files = [];
let done = 0;
for (const [i, s] of sb.scenes.entries()) {
  const file = path.join(d.pack, `${num(i)}-${s.id}-${s.type}.mp4`), h = sig(s, i);
  files.push(file);
  if (flags["trust-cache"] && fs.existsSync(file)) { hashes[s.id] = h; writeJson(hashP, hashes); continue; } // coi các cảnh đã render là còn đúng (dùng sau khi sửa code không đụng tới hình)
  if (fs.existsSync(file) && hashes[s.id] === h && !(only && only.has(s.id))) continue;
  for (const f of fs.readdirSync(d.pack)) if (f.includes(`-${s.id}-`) && path.join(d.pack, f) !== file) fs.rmSync(path.join(d.pack, f)); // cảnh đổi vị trí/loại
  const composition = await comp(i);
  await renderMedia({
    composition, serveUrl, codec: "h264", outputLocation: file, inputProps: { storyboard: sb, index: i }, puppeteerInstance: browser,
    muted: true, timeoutInMilliseconds: 180000, crf: flags.draft ? 27 : 21, pixelFormat: "yuv420p", scale, concurrency: Number(flags.concurrency ?? Math.max(2, Math.floor(os.cpus().length / 2))),
    onProgress: ({ progress }) => process.stdout.write(`\r  cảnh ${i + 1}/${sb.scenes.length} (${s.id} · ${s.type}) ${(progress * 100).toFixed(0)}%   `),
  });
  hashes[s.id] = h; writeJson(hashP, hashes); done++;
}
await browser.close({ silent: true });
console.log(`\n  render ${done} cảnh mới, ${sb.scenes.length - done} cảnh lấy từ cache (${((Date.now() - t0) / 60000).toFixed(1)} phút)`);
for (const f of fs.readdirSync(d.pack)) if (f.endsWith(".mp4") && !files.includes(path.join(d.pack, f))) fs.rmSync(path.join(d.pack, f)); // cảnh đã xoá khỏi storyboard

// Ghép: nối các cảnh (không mã hoá lại) + giọng đọc
const list = path.join(d.out, "concat.txt");
fs.writeFileSync(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n"));
const master = path.join(d.out, flags.draft ? "draft.mp4" : "master.mp4"), voice = path.join(d.audio, "voice.mp3");
const mix = buildMix(sb, d); // giọng + nhạc nền (nếu storyboard có "music")
if (mix) ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "copy", "-movflags", "+faststart", master]);
else ffmpeg(["-f", "concat", "-safe", "0", "-i", list, ...(fs.existsSync(voice) ? ["-i", voice, "-map", "0:v", "-map", "1:a", ...(sb.offset ? ["-af", `adelay=${Math.round(sb.offset * 1000)}:all=1`] : []), "-c:a", "aac", "-b:a", "192k"] : []), "-c:v", "copy", "-movflags", "+faststart", master]);
fs.rmSync(list);

// Gói CapCut
if (fs.existsSync(voice)) fs.copyFileSync(voice, path.join(d.pack, "voice.mp3"));
const srtP = path.join(d.audio, "captions.srt");
if (fs.existsSync(srtP)) { // phụ đề lệch theo intro (nếu có) → dùng file này để tải lên YouTube / nhập vào CapCut
  const shift = (h, m, s, ms) => { const t = +h * 3600 + +m * 60 + +s + +ms / 1000 + sb.offset, p = (n, l = 2) => String(n).padStart(l, "0"); return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(Math.floor(t % 60))},${p(Math.round((t % 1) * 1000) % 1000, 3)}`; };
  const srt = fs.readFileSync(srtP, "utf8").replace(/(\d+):(\d+):(\d+),(\d+)/g, (_, h, m, s, ms) => shift(h, m, s, ms));
  fs.writeFileSync(path.join(d.pack, "captions.srt"), srt); fs.writeFileSync(path.join(d.out, "captions.srt"), srt);
}
fs.writeFileSync(path.join(d.pack, "HUONG-DAN.md"), `# Gói CapCut — ${sb.title ?? slug}

Video hoàn chỉnh đã có ở \`../out/${path.basename(master)}\`. Chỉ cần gói này khi bạn muốn chỉnh tay trong CapCut.

1. Mở CapCut → **New project**, đặt tỉ lệ 16:9, ${sb.fps} fps.
2. Kéo toàn bộ file \`NN-*.mp4\` vào timeline **theo đúng thứ tự số** (chọn tất cả rồi kéo, CapCut xếp theo tên).
3. Kéo \`voice.mp3\` xuống track âm thanh, đặt ở giây ${sb.offset ? sb.offset.toFixed(2) + " (ngay sau clip intro)" : "0"}. Các cảnh đã được cắt sẵn đúng theo giọng đọc — **đừng đổi độ dài cảnh**, nếu không sẽ lệch tiếng.
4. Phụ đề: **Captions → Import file** → chọn \`captions.srt\`.
5. Nhạc nền: ${mix ? "kéo \`music.mp3\` xuống một track âm thanh nữa, đặt ở giây 0 (đã được hạ âm lượng sẵn dưới lời đọc)" : "video này chưa khai báo nhạc; tự thêm thì để âm lượng khoảng −22 dB so với giọng"}. Thêm hiệu ứng âm thanh nếu muốn, rồi Export 1080p / ${sb.fps} fps.

| # | File | Bắt đầu | Dài | Lời đọc |
|---|---|---|---|---|
${sb.scenes.map((s, i) => `| ${i + 1} | ${path.basename(files[i])} | ${fmt(s.start)} | ${(s.end - s.start).toFixed(1)}s | ${(s.narration ?? "").replace(/\|/g, "/").slice(0, 90)} |`).join("\n")}
`);
console.log(`✔ ${path.relative(ROOT, master)}\n✔ ${path.relative(ROOT, d.pack)}/ (${files.length} cảnh + voice.mp3${mix ? " + music.mp3" : ""} + captions.srt + HUONG-DAN.md)`);
process.exit(0);
