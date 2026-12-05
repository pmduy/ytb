// Soát lỗi storyboard, tư liệu, giọng đọc và video thành phẩm → qa-report.md
//   npm run qa -- <slug> --pre    chỉ kiểm tra storyboard + tư liệu (chạy trước khi render)
//   npm run qa -- <slug>          kiểm tra tất cả, kể cả master.mp4
import fs from "node:fs";
import path from "node:path";
import { ROOT, args, die, dirs, duration, ffmpegRaw, fmt, loadStoryboard, probe, readJson } from "./lib.mjs";
import { basemapNames } from "./assets.mjs";

const { pos, flags } = args();
const slug = pos[0] ?? die("Dùng: npm run qa -- <slug> [--pre]");
const d = dirs(slug), sb = loadStoryboard(slug);
const views = readJson(path.join(ROOT, "studio/src/views.json"));
const rows = [];
const ok = (m) => rows.push(["✅", m]), warn = (m) => rows.push(["⚠️", m]), bad = (m) => rows.push(["❌", m]);
const norm = (s) => s.trim().toLowerCase();
const ALIAS = { usa: "united states of america", "united states": "united states of america", us: "united states of america", uk: "united kingdom", britain: "united kingdom", "great britain": "united kingdom", "soviet union": "ussr", czechia: "czech republic", holland: "netherlands" };
const REQ = { map: ["map"], photo: [], portrait: [], quote: ["text"], stat: ["value"], timeline: ["events"], chapter: ["title"], clip: ["src"], toon: ["cast"], card: ["text"], list: ["items"], chat: ["items"] };
const credits = readJson(path.join(d.assets, "credits.json"), []);
const nameCache = {};

// ── Storyboard
let sbErr = 0;
const ids = new Set();
if (sb.scenes[0].start > 0.05 && !sb.offset) { bad(`Cảnh đầu phải bắt đầu ở 0 (đang là ${sb.scenes[0].start})`); sbErr++; }
for (const [i, s] of sb.scenes.entries()) {
  const tag = `Cảnh ${s.id ?? i + 1}`, len = s.end - s.start, e = (m) => { bad(`${tag}: ${m}`); sbErr++; };
  if (!s.id || ids.has(s.id)) e("thiếu id hoặc id trùng"); ids.add(s.id);
  if (!REQ[s.type]) { e(`type "${s.type}" không hợp lệ (${Object.keys(REQ).join(", ")})`); continue; }
  for (const k of REQ[s.type]) if (s[k] === undefined) e(`type "${s.type}" thiếu trường "${k}"`);
  if (len < 1.2) e(`quá ngắn (${len.toFixed(1)}s)`); else if (len > 11 && s.type !== "clip") warn(`${tag}: dài ${len.toFixed(1)}s — nên tách hoặc thêm chuyển động (viewTo, overlay xuất hiện sau)`);
  for (const o of s.overlays ?? []) {
    if (!["caption", "yellow", "headline"].includes(o.kind)) e(`overlay kind "${o.kind}" không hợp lệ`);
    if ((o.at ?? 0) > len - 0.8) e(`overlay "${o.text}" xuất hiện ở ${o.at}s nhưng cảnh chỉ dài ${len.toFixed(1)}s`);
    if (o.highlight && !o.text.toLowerCase().includes(o.highlight.toLowerCase())) e(`highlight "${o.highlight}" không nằm trong text "${o.text}"`);
    if (o.text.length > 60) warn(`${tag}: chữ trên màn hình dài ${o.text.length} ký tự ("${o.text.slice(0, 30)}…") — nên ≤ 45`);
  }
  if (s.highlight && s.text && !s.text.toLowerCase().includes(s.highlight.toLowerCase())) e(`highlight "${s.highlight}" không nằm trong text`);
  if (s.map) {
    for (const v of [s.map.view, s.map.viewTo]) if (typeof v === "string" && !views[v]) e(`view "${v}" không tồn tại (${Object.keys(views).join(", ")})`);
    if (!s.map.view) e("map thiếu view");
    const b = s.map.basemap ?? "modern";
    try { nameCache[b] ??= new Set((await basemapNames(b)).map(norm)); } catch { e(`basemap "${b}" không hợp lệ`); continue; }
    for (const h of s.map.highlights ?? []) for (const n of h.names) if (!nameCache[b].has(norm(n)) && !nameCache[b].has(ALIAS[norm(n)])) e(`không có "${n}" trên bản đồ "${b}" — tra bằng: npm run assets -- names ${b} <từ khoá>`);
    for (const x of [...(s.map.pins ?? []), ...(s.map.labels ?? [])]) if (Math.abs(x.lat) > 90 || Math.abs(x.lon) > 180) e(`toạ độ sai (${x.lon}, ${x.lat}) — thứ tự là lon, lat`);
  }
  if ((s.type === "photo" || s.type === "portrait") && !s.image && !s.images?.length) e(`type "${s.type}" thiếu "image" hoặc "images"`);
  for (const im of s.images ?? []) { // nhiều ảnh trong một cảnh (short): kiểm giấy phép từng ảnh
    if (!fs.existsSync(path.join(d.pub, im.src))) { e(`thiếu file public/${im.src}`); continue; }
    const c = credits.find((c) => c.file === im.src);
    if (!c) e(`${im.src} chưa có trong credits.json`);
    else if (c.attributionRequired && !im.credit) e(`${im.src} (${c.license}) bắt buộc ghi công — thêm "credit": "${c.creditLine}"`);
  }
  for (const f of [s.image, s.src].filter(Boolean)) {
    if (/^https?:/.test(f)) { e(`ảnh phải tải về public/assets, không dùng URL (${f})`); continue; }
    if (!fs.existsSync(path.join(d.pub, f))) { e(`thiếu file public/${f}`); continue; }
    if (s.type === "clip") continue;
    const c = credits.find((c) => c.file === f);
    if (!c) e(`${f} chưa có trong credits.json (tải bằng "npm run assets -- get/add" để ghi giấy phép)`);
    else {
      if (c.attributionRequired && !s.credit) e(`${f} (${c.license}) bắt buộc ghi công — thêm "credit": "${c.creditLine}"`);
      if (c.ai && !s.ai) e(`${f} là ảnh AI — thêm "ai": true vào cảnh`);
    }
  }
}
const types = sb.scenes.reduce((a, s) => ((a[s.type] = (a[s.type] ?? 0) + 1), a), {});
if (!sbErr) ok(`Storyboard hợp lệ: ${sb.scenes.length} cảnh (${Object.entries(types).map(([k, v]) => `${k} ${v}`).join(", ")}), trung bình ${(sb.duration / sb.scenes.length).toFixed(1)}s/cảnh`);
let run = 1; for (let i = 1; i < sb.scenes.length; i++) { run = sb.scenes[i].type === sb.scenes[i - 1].type && sb.scenes[i].type !== "map" ? run + 1 : 1; if (run === 4) warn(`4 cảnh "${sb.scenes[i].type}" liên tiếp tới ${sb.scenes[i].id} — xen bản đồ/chữ cho đỡ đơn điệu`); }
if (sb.duration > 120 && (types.map ?? 0) / sb.scenes.length < 0.3) warn("Dưới 30% số cảnh là bản đồ — phong cách kênh lấy bản đồ làm xương sống");

// ── Kịch bản
const vt = path.join(d.base, "voice.txt");
if (fs.existsSync(vt)) {
  const t = fs.readFileSync(vt, "utf8"), w = t.split(/\s+/).filter(Boolean).length;
  (t.length > 9500 ? warn : ok)(`Kịch bản: ${w} từ, ${t.length} ký tự${t.length > 9500 ? " — vượt 9.500, không vừa hạn mức ElevenLabs free trong 1 tháng" : ""}`);
} else bad("Thiếu voice.txt");

// ── Tư liệu & khai báo
const used = credits.filter((c) => sb.scenes.some((s) => s.image === c.file));
const ai = used.filter((c) => c.ai);
if (used.length) ok(`${used.length} ảnh có giấy phép ghi trong credits.json (${ai.length} ảnh AI)`);
if (ai.length) warn(`Có ${ai.length} ảnh AI: khi đăng, bật "Altered or synthetic content" nếu ảnh trông như ảnh thật về người/sự kiện có thật`);

// ── Giọng đọc
const meta = readJson(path.join(d.audio, "meta.json"));
if (!meta) bad("Chưa có giọng đọc (npm run voice)");
else {
  if (meta.draft) (flags.pre ? warn : bad)("Giọng đọc đang là GIỌNG NHÁP của macOS — tạo lại bằng ElevenLabs trước khi đăng");
  else ok(`Giọng ${meta.provider}/${meta.voice} · ${meta.model} · ${fmt(meta.duration)}${meta.timing === "estimated" ? " · mốc thời gian từng từ là ước lượng trong câu" : ""}`);
  if (meta.tier === "free") warn('ElevenLabs gói Free: phi thương mại + bắt buộc ghi "Voice: elevenlabs.io" trong mô tả. Nâng gói trước khi bật kiếm tiền.');
}

// ── Nhạc nền
if (!sb.music?.length) warn('Chưa có nhạc nền — thêm "music" vào storyboard (skill yt-music)');
else {
  for (const m of sb.music) if (m.end - m.start < 20) warn(`Đoạn nhạc bắt đầu ở ${fmt(m.start)} chỉ dài ${(m.end - m.start).toFixed(0)}s — đổi nhạc quá nhanh nghe sẽ vụn, nên ≥ 25s`);
  const plan = readJson(path.join(d.out, "music-plan.json"));
  if (!flags.pre) {
    if (!plan) bad("Storyboard có nhạc nhưng chưa trộn (npm run render)");
    else {
      const up = fs.existsSync(path.join(d.base, "upload.md")) ? fs.readFileSync(path.join(d.base, "upload.md"), "utf8") : "";
      const tracks = [...new Map(plan.map((t) => [t.track, t])).values()], miss = tracks.filter((t) => t.attribution && !up.includes(t.title));
      ok(`Nhạc nền: ${plan.length} đoạn, ${tracks.length} bài (${[...new Set(tracks.map((t) => t.license))].join(", ")})`);
      if (miss.length) bad(`upload.md thiếu dòng ghi công nhạc (bắt buộc): ${miss.map((t) => t.title).join(", ")} — chép từ out/music-plan.json`);
    }
  }
}

// ── Thành phẩm
if (!flags.pre) {
  const master = path.join(d.out, "master.mp4");
  if (!fs.existsSync(master)) bad("Chưa có out/master.mp4 (npm run render)");
  else {
    const p = probe(master), v = p.streams.find((s) => s.codec_type === "video"), a = p.streams.find((s) => s.codec_type === "audio");
    (v.width === sb.width && v.height === sb.height ? ok : bad)(`Hình ${v.width}×${v.height} · ${v.codec_name} · ${eval(v.avg_frame_rate).toFixed(0)} fps · ${fmt(Number(p.format.duration))} · ${(p.format.size / 1e6).toFixed(0)} MB`);
    if (!a) bad("Master không có tiếng");
    else {
      const gap = Number(v.duration ?? p.format.duration) - duration(path.join(d.audio, "voice.mp3")) - sb.offset;
      (gap >= -0.1 && gap < 2 ? ok : bad)(`Hình dài hơn tiếng ${gap.toFixed(2)}s (cho phép 0–2s)`);
      const ln = ffmpegRaw(["-i", master, "-map", "0:a", "-af", "loudnorm=print_format=json", "-f", "null", "-"]).stderr.match(/"input_i"\s*:\s*"(-?[\d.]+)"/);
      if (ln) (Math.abs(Number(ln[1]) + 15) <= 2.5 ? ok : warn)(`Âm lượng ${ln[1]} LUFS (mục tiêu khoảng −14 đến −16)`);
    }
    const black = [...ffmpegRaw(["-i", master, "-vf", "blackdetect=d=0.8:pix_th=0.06", "-an", "-f", "null", "-"]).stderr.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)];
    black.length ? bad(`Có ${black.length} đoạn màn hình đen: ${black.map((m) => `${fmt(+m[1])}–${fmt(+m[2])}`).join(", ")}`) : ok("Không có đoạn màn hình đen");
    const clips = fs.readdirSync(d.pack).filter((f) => f.endsWith(".mp4")).length;
    (clips === sb.scenes.length ? ok : bad)(`Gói CapCut: ${clips}/${sb.scenes.length} cảnh${fs.existsSync(path.join(d.pack, "captions.srt")) ? " + voice.mp3 + captions.srt" : ""}`);
    (fs.existsSync(path.join(d.base, "upload.md")) ? ok : warn)("upload.md (tiêu đề, mô tả, chương, nguồn)" + (fs.existsSync(path.join(d.base, "upload.md")) ? "" : " chưa có"));
  }
}

const fails = rows.filter((r) => r[0] === "❌").length, warns = rows.filter((r) => r[0] === "⚠️").length;
const report = `# QA — ${sb.title ?? slug}\n\n${new Date().toISOString().slice(0, 16).replace("T", " ")} · ${flags.pre ? "trước khi render" : "thành phẩm"} · **${fails ? `${fails} lỗi phải sửa` : "không có lỗi"}**, ${warns} cảnh báo\n\n${rows.map((r) => `- ${r[0]} ${r[1]}`).join("\n")}\n`;
fs.writeFileSync(path.join(d.base, "qa-report.md"), report);
console.log(report);
process.exit(fails ? 1 : 0);
