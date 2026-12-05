// Xem mốc thời gian giọng đọc để đặt cảnh/chữ cho khớp.
//   npm run timing -- <slug>                 → liệt kê từng câu kèm giây bắt đầu/kết thúc
//   npm run timing -- <slug> --find "cụm từ" → giây mà cụm từ đó được đọc
import path from "node:path";
import { args, die, dirs, readJson } from "./lib.mjs";
const { pos, flags } = args();
const d = dirs(pos[0] ?? die("Dùng: npm run timing -- <slug> [--find \"phrase\"]"));
const words = readJson(path.join(d.audio, "words.json")) ?? die("Chưa có words.json — chạy npm run voice trước");
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
if (flags.find) {
  const q = String(flags.find).split(/\s+/).map(clean).filter(Boolean); let n = 0;
  for (let i = 0; i <= words.length - q.length; i++) if (q.every((w, j) => clean(words[i + j].word) === w)) { console.log(`${words[i].start.toFixed(2)} → ${words[i + q.length - 1].end.toFixed(2)}  "${words.slice(i, i + q.length).map((w) => w.word).join(" ")}"`); n++; }
  if (!n) console.log("Không tìm thấy.");
} else for (const s of readJson(path.join(d.audio, "sentences.json"))) console.log(`[${String(s.i).padStart(3)}] ${s.start.toFixed(2).padStart(7)} → ${s.end.toFixed(2).padStart(7)}  ${s.text}`);
