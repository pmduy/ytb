// Tách các cảnh quá dài thành nhiều cảnh ngắn, cắt đúng đầu câu trong lời đọc.
//   npm run split -- <slug> [--max 10] [--min 6] [--dry]
// Cảnh nối tiếp là cảnh bản đồ: giữ nguyên trạng thái bản đồ của cảnh trước (vùng tô, ghim, lộ trình đã hiện)
// và zoom chậm vào giữa; chữ (overlay) xuất hiện sau điểm cắt được chuyển sang cảnh mới.
// Lưu bản cũ thành storyboard.json.bak trước khi ghi.
import fs from "node:fs";
import path from "node:path";
import { ROOT, args, die, dirs, loadStoryboard, readJson, writeJson } from "./lib.mjs";

const { pos, flags } = args();
const slug = pos[0] ?? die("Dùng: npm run split -- <slug> [--max 10] [--min 6] [--dry]");
const MAX = Number(flags.max ?? 10), MIN = Number(flags.min ?? 6), TAIL = 3.5;
const d = dirs(slug), file = path.join(d.base, "storyboard.json");
const raw = JSON.parse(fs.readFileSync(file, "utf8")), sb = loadStoryboard(slug);
const sents = readJson(path.join(d.audio, "sentences.json")) ?? die("Chưa có sentences.json — chạy npm run voice");
const words = readJson(path.join(d.audio, "words.json"));
const views = readJson(path.join(ROOT, "studio/src/views.json"));
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const toBox = (v) => (typeof v === "string" ? views[v] : v);
const shrink = (b, f = 0.13) => { const [[w, s], [e, n]] = b, dx = (e - w) * f / 2, dy = (n - s) * f / 2; return [[+(w + dx).toFixed(2), +(s + dy).toFixed(2)], [+(e - dx).toFixed(2), +(n - dy).toFixed(2)]]; };
const settle = (map) => {
  const m = JSON.parse(JSON.stringify(map));
  m.view = m.viewTo ?? m.view; delete m.viewTo;
  const b = toBox(m.view); if (b) m.viewTo = shrink(b);
  for (const k of ["highlights", "pins", "labels", "shapes"]) for (const it of m[k] ?? []) { delete it.cue; it.at = 0; }
  for (const k of ["routes", "arrows"]) for (const it of m[k] ?? []) { delete it.cue; it.at = 0; it.dur = 0.01; }
  return m;
};
// cụm từ ngắn nhất (≥4 từ) ở đầu câu mà lần xuất hiện đầu tiên sau mốc `fromWord` đúng là câu này
const cueFor = (sent, fromWord) => {
  const ws = sent.text.split(/\s+/);
  const startIdx = words.findIndex((w, i) => i >= fromWord && Math.abs(w.start - sent.start) < 0.05);
  for (let n = 4; n <= Math.min(10, ws.length); n++) {
    const q = ws.slice(0, n).map(clean).filter(Boolean);
    let hit = -1;
    for (let i = fromWord; i <= words.length - q.length; i++) if (q.every((x, j) => clean(words[i + j].word) === x)) { hit = i; break; }
    if (hit === startIdx) return ws.slice(0, n).join(" ").replace(/[.,;:!?"]+$/, "");
  }
  return null;
};
const wordIdxAt = (t) => { const i = words.findIndex((w) => w.start >= t - 0.2); return i < 0 ? words.length - 1 : i; };

const out = []; let lastMap = null, added = 0, touched = 0;
for (const r of raw.scenes) {
  const s = sb.scenes.find((x) => x.id === r.id);
  out.push(r);
  if (r.map) lastMap = r.map;
  if (!s) continue;
  const len = s.end - s.start;
  if (len <= MAX || r.type === "clip") continue;
  const base = r.map ?? lastMap; if (!base) continue;
  const cands = sents.map((x) => ({ ...x, abs: x.start + sb.offset })).filter((x) => x.abs > s.start + MIN && x.abs < s.end - TAIL);
  const cuts = []; let cur = s.start;
  for (const c of cands) if (c.abs - cur >= MIN && s.end - c.abs >= TAIL) { cuts.push(c); cur = c.abs; }
  if (!cuts.length) continue;
  touched++;
  // gom overlay theo thời điểm tuyệt đối
  const ovs = (r.overlays ?? []).map((o, i) => ({ raw: o, abs: s.start + (s.overlays?.[i]?.at ?? 0) }));
  const EPS = 0.6; // overlay neo vào chính câu bị cắt thì đi theo cảnh mới
  const keep = ovs.filter((o) => o.abs < cuts[0].abs - EPS).map((o) => o.raw);
  if (r.overlays) r.overlays = keep;
  let mapState = settle(base);
  cuts.forEach((c, k) => {
    const segEnd = cuts[k + 1]?.abs ?? s.end;
    const cue = cueFor(c, wordIdxAt(c.start - 1));
    if (!cue) return;
    const mine = ovs.filter((o) => o.abs >= c.abs - EPS && o.abs < segEnd - EPS).map((o) => { const x = { ...o.raw }; if (x.cue === undefined) x.at = Math.max(0, +(o.abs - c.abs).toFixed(2)); return x; });
    out.push({ id: `${r.id}${String.fromCharCode(98 + k)}`, cue, type: "map", map: mapState, ...(mine.length ? { overlays: mine } : {}) });
    mapState = settle(mapState); added++;
  });
}
console.log(`${touched} cảnh dài được tách, thêm ${added} cảnh (tổng ${out.length})`);
if (flags.dry) process.exit(0);
fs.copyFileSync(file, file + ".bak");
raw.scenes = out; writeJson(file, raw);
console.log("✔ đã ghi storyboard.json (bản cũ: storyboard.json.bak)");
