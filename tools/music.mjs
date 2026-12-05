// Nhạc nền: thư viện nhạc theo tâm trạng + trộn dưới giọng đọc (tự hạ nhạc khi có lời).
//   npm run music -- catalog [mood]     danh mục bài có thể tải (Kevin MacLeod / incompetech.com, CC BY 4.0)
//   npm run music -- fetch --starter    tải bộ khởi đầu (~12 bài) vào music/
//   npm run music -- fetch "Lost Frontier" ["Bài khác" …]
//   npm run music -- add <file.mp3> --title "…" --artist "…" --moods tension,dark --license "…" --source "URL" [--attribution "…"]
//   npm run music -- list [mood]        các bài đang có trong music/
//   npm run music -- plan <slug>        xem kế hoạch nhạc của một video (đoạn nào, bài nào, từ giây nào)
import fs from "node:fs";
import path from "node:path";
import { ROOT, UA, args, die, ffmpeg, fmt, loadStoryboard, dirs, readJson, writeJson } from "./lib.mjs";

export const MOODS = {
  neutral: "giải thích, bối cảnh, bản đồ — nền nhẹ, không gây chú ý",
  intrigue: "mưu tính, bí mật, ngoại giao, đàm phán",
  tension: "leo thang, khủng hoảng, đếm ngược, trước trận đánh",
  war: "chiến trận, hành quân, xâm lược",
  dark: "thảm kịch, dịch bệnh, mất mát, tội ác",
  sad: "tưởng niệm, hậu quả với con người",
  epic: "bước ngoặt lớn, chiến thắng, quy mô lục địa",
  hopeful: "khởi đầu mới, độc lập, tái thiết",
  reflective: "ý nghĩa, kết luận, lời kết",
  period: "màu sắc thời đại (dân gian, cổ điển, trung cổ) — dùng cho mở bài hoặc chuyển phần",
};

// Danh mục chọn lọc cho video lịch sử. Tên bài phải đúng như trên incompetech.com.
const K = (title, moods, note = "") => ({ title, moods, note });
export const CATALOG = [
  K("Deliberate Thought", ["neutral", "reflective"], "ambient chậm, hợp giải thích"),
  K("Fluidscape", ["neutral"], "ambient trôi, rất kín đáo"),
  K("Tempting Secrets", ["intrigue"], "piano + dây, bí ẩn"),
  K("Hidden Agenda", ["intrigue"], "nhịp rón rén, mưu tính"),
  K("Echoes of Time", ["intrigue", "neutral"], "huyền bí, cổ xưa"),
  K("Impact Prelude", ["tension"], "dây dồn dập, chậm"),
  K("Impact Moderato", ["tension", "war"], "dây dồn dập, nhanh hơn"),
  K("Stormfront", ["tension", "war"], "trống + dây, căng"),
  K("Prelude and Action", ["war", "epic"], "mở chậm rồi bùng nổ"),
  K("Five Armies", ["war", "epic"], "hành khúc lớn"),
  K("Clash Defiant", ["war"], "trận đánh"),
  K("Long Note Two", ["dark"], "drone tối, nặng nề"),
  K("The Descent", ["dark", "tension"], "tối, chậm"),
  K("Wounded", ["sad", "dark"], "dây buồn"),
  K("Heartbreaking", ["sad"], "piano buồn"),
  K("Lost Frontier", ["epic", "hopeful"], "điện ảnh, mở rộng"),
  K("Heroic Age", ["epic"], "hùng tráng"),
  K("Crossing the Chasm", ["epic", "tension"], "phiêu lưu lớn"),
  K("Ascending the Vale", ["reflective", "hopeful"], "dây ấm, đi lên"),
  K("At Rest", ["reflective", "sad"], "piano tĩnh"),
  K("Relent", ["hopeful", "reflective"], "nhẹ nhõm"),
  K("Americana", ["period", "hopeful"], "dân gian Mỹ, lịch sử Mỹ thế kỷ 18–19"),
  K("Virtutes Instrumenti", ["period", "neutral"], "cổ điển trang trọng, châu Âu thế kỷ 17–18"),
  K("Teller of the Tales", ["period"], "dân gian trung cổ"),
  K("Suonatore di Liuto", ["period"], "đàn luýt Phục Hưng"),
];
const STARTER = ["Deliberate Thought", "Tempting Secrets", "Hidden Agenda", "Impact Prelude", "Stormfront", "Prelude and Action", "Long Note Two", "Wounded", "Lost Frontier", "Ascending the Vale", "Americana", "Virtutes Instrumenti"];

const DIR = path.join(ROOT, "music"), LIB = path.join(DIR, "library.json");
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const library = () => readJson(LIB, []);
const save = (entry) => { fs.mkdirSync(DIR, { recursive: true }); const all = library().filter((t) => t.id !== entry.id); all.push(entry); writeJson(LIB, all.sort((a, b) => a.id.localeCompare(b.id))); };

// Chọn bài cho một đoạn: ưu tiên "track" chỉ định, không thì bài đầu tiên đúng mood mà chưa dùng trong video này.
export const pickTrack = (section, used) => {
  const lib = library();
  if (section.track) return lib.find((t) => t.id === slugify(section.track)) ?? die(`Nhạc: không có bài "${section.track}" trong music/ (npm run music -- list)`);
  const fit = lib.filter((t) => t.moods.includes(section.mood));
  if (!fit.length) die(`Nhạc: chưa có bài nào mood "${section.mood}" trong music/ — tải thêm: npm run music -- catalog ${section.mood}`);
  return fit.find((t) => !used.has(t.id)) ?? fit[0];
};

// Tạo out/mix.m4a (giọng + nhạc đã hạ dưới lời) và capcut-pack/music.mp3 (riêng nhạc). Trả về đường dẫn mix, hoặc null nếu video không khai báo nhạc.
export const buildMix = (sb, d) => {
  const voice = path.join(d.audio, "voice.mp3");
  if (!sb.music?.length || !fs.existsSync(voice)) return null;
  const used = new Set(), plan = sb.music.map((s) => { const t = pickTrack(s, used); used.add(t.id); return { ...s, t }; });
  const XF = 2.5, inputs = [], chains = [];
  plan.forEach((s, i) => {
    const last = i === plan.length - 1, len = Math.min(sb.duration - s.start, s.end - s.start + (last ? 0 : XF));
    inputs.push("-stream_loop", "-1", "-i", path.join(DIR, s.t.file));
    chains.push(`[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:${len.toFixed(3)},asetpts=N/SR/TB,loudnorm=I=-27:TP=-3:LRA=9,volume=${(s.volume ?? 0).toFixed(1)}dB,afade=t=in:d=${i === 0 ? 0.8 : XF},afade=t=out:st=${Math.max(0, len - (last ? 3.5 : XF)).toFixed(3)}:d=${last ? 3.5 : XF},adelay=${Math.round(s.start * 1000)}:all=1[m${i}]`);
  });
  const n = plan.length, vi = n;
  const graph = [
    ...chains,
    `${plan.map((_, i) => `[m${i}]`).join("")}amix=inputs=${n}:normalize=0:duration=longest,apad=whole_dur=${sb.duration.toFixed(3)}[bed]`,
    `[${vi}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=${Math.round(sb.offset * 1000)}:all=1,apad=whole_dur=${sb.duration.toFixed(3)},asplit=2[vk][vm]`,
    // Hạ nhạc khi có lời (sidechain): lời luôn rõ, nhạc tự nổi lên ở chỗ nghỉ
    `[bed][vk]sidechaincompress=threshold=0.025:ratio=5:attack=15:release=600[duck]`,
    `[duck]asplit=2[d1][d2]`,
    `[vm][d2]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.9[mix]`,
  ].join(";");
  const mix = path.join(d.out, "mix.m4a");
  ffmpeg([...inputs, "-i", voice, "-filter_complex", graph, "-map", "[mix]", "-t", sb.duration.toFixed(3), "-c:a", "aac", "-b:a", "192k", mix,
    "-map", "[d1]", "-t", sb.duration.toFixed(3), "-c:a", "libmp3lame", "-b:a", "192k", path.join(d.pack, "music.mp3")]);
  writeJson(path.join(d.out, "music-plan.json"), plan.map((s) => ({ start: +s.start.toFixed(2), end: +s.end.toFixed(2), mood: s.mood ?? null, track: s.t.id, title: s.t.title, artist: s.t.artist, license: s.t.license, attribution: s.t.attribution })));
  return mix;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const { pos, flags } = args(), [cmd, ...rest] = pos;
  if (cmd === "catalog") {
    const have = new Set(library().map((t) => t.id));
    for (const [m, desc] of Object.entries(MOODS)) {
      if (rest[0] && rest[0] !== m) continue;
      console.log(`\n${m} — ${desc}`);
      for (const t of CATALOG.filter((t) => t.moods.includes(m))) console.log(`  ${have.has(slugify(t.title)) ? "✔" : "·"} ${t.title.padEnd(24)} ${t.note}`);
    }
    console.log("\n✔ = đã có trong music/. Tải: npm run music -- fetch \"Tên bài\"");
  } else if (cmd === "fetch") {
    const titles = flags.starter ? STARTER : rest;
    if (!titles.length) die('Dùng: npm run music -- fetch --starter  |  fetch "Tên bài"');
    fs.mkdirSync(DIR, { recursive: true });
    for (const title of titles) {
      const id = slugify(title), file = `${id}.mp3`, c = CATALOG.find((t) => t.title.toLowerCase() === title.toLowerCase());
      if (fs.existsSync(path.join(DIR, file)) && library().some((t) => t.id === id)) { console.log(`= ${title} (đã có)`); continue; }
      const url = `https://incompetech.com/music/royalty-free/mp3-royaltyfree/${encodeURIComponent(c?.title ?? title)}.mp3`;
      const r = await fetch(url, { headers: { "user-agent": UA } });
      const buf = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
      if (!buf || buf.length < 300_000 || !/audio|octet/.test(r.headers.get("content-type") ?? "")) { console.log(`✖ ${title}: không tải được (${r.status}) — kiểm tra tên bài trên incompetech.com`); continue; }
      fs.writeFileSync(path.join(DIR, file), buf);
      save({ id, file, title: c?.title ?? title, artist: "Kevin MacLeod", moods: c?.moods ?? String(flags.moods ?? "neutral").split(","), note: c?.note ?? "", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", source: "https://incompetech.com", attributionRequired: true,
        attribution: `"${c?.title ?? title}" Kevin MacLeod (incompetech.com) — Licensed under Creative Commons: By Attribution 4.0 License, http://creativecommons.org/licenses/by/4.0/` });
      console.log(`✔ ${title} (${(buf.length / 1e6).toFixed(1)} MB)`);
      await new Promise((ok) => setTimeout(ok, 1500));
    }
  } else if (cmd === "add") {
    const src = rest[0]; if (!src || !flags.title || !flags.license || !flags.source || !flags.moods) die("Dùng: npm run music -- add <file> --title … --artist … --moods a,b --license … --source URL [--attribution …]");
    const id = slugify(flags.title), file = `${id}${path.extname(src) || ".mp3"}`;
    fs.mkdirSync(DIR, { recursive: true }); fs.copyFileSync(src, path.join(DIR, file));
    save({ id, file, title: flags.title, artist: flags.artist ?? "Unknown", moods: String(flags.moods).split(","), note: flags.note ?? "", license: flags.license, source: flags.source, attributionRequired: !!flags.attribution, attribution: flags.attribution ?? "" });
    console.log(`✔ ${id}`);
  } else if (cmd === "list") {
    for (const t of library()) if (!rest[0] || t.moods.includes(rest[0])) console.log(`${t.id.padEnd(24)} ${t.moods.join(", ").padEnd(22)} ${t.license.padEnd(10)} ${t.note}`);
    if (!library().length) console.log("music/ đang trống — npm run music -- fetch --starter");
  } else if (cmd === "plan") {
    const sb = loadStoryboard(rest[0] ?? die("Dùng: npm run music -- plan <slug>")); dirs(rest[0]);
    if (!sb.music?.length) die('Storyboard chưa có "music"');
    const used = new Set();
    for (const s of sb.music) { const t = pickTrack(s, used); used.add(t.id); console.log(`${fmt(s.start).padStart(7)} → ${fmt(s.end).padStart(7)}  ${(s.mood ?? "-").padEnd(11)} ${t.title}`); }
  } else die("Lệnh: catalog | fetch | add | list | plan  (xem đầu file tools/music.mjs)");
}
