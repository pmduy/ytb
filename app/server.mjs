// Ứng dụng web cục bộ để xem và điều khiển xưởng video.  npm run app  →  http://localhost:4600
// Chỉ nghe trên 127.0.0.1; chỉ chạy được các lệnh trong danh sách ACTIONS.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFile } from "node:child_process";
import crypto from "node:crypto";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PORT = Number(process.env.PORT ?? 4600);
const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;
const EDITABLE = new Set(["voice.txt", "storyboard.json", "upload.md", "01-research.md", "02-script.md"]);
const READABLE = new Set([...EDITABLE, "qa-report.md", "capcut-pack/HUONG-DAN.md", "ai-prompts.md"]);
const ACTIONS = {
  "voice-dry": { label: "Kiểm tra credit giọng đọc", cmd: ["tools/tts.mjs", "$slug", "--dry"] },
  voice: { label: "Tạo giọng đọc", cmd: ["tools/tts.mjs", "$slug"] },
  "qa-pre": { label: "Kiểm tra storyboard", cmd: ["tools/qa.mjs", "$slug", "--pre"] },
  stills: { label: "Xuất ảnh xem trước", cmd: ["tools/render.mjs", "$slug", "--stills"] },
  draft: { label: "Render nháp", cmd: ["tools/render.mjs", "$slug", "--draft"] },
  render: { label: "Render bản chính", cmd: ["tools/render.mjs", "$slug"] },
  qa: { label: "Kiểm tra thành phẩm", cmd: ["tools/qa.mjs", "$slug"] },
  "music-plan": { label: "Xem kế hoạch nhạc", cmd: ["tools/music.mjs", "plan", "$slug"] },
};
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".srt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8" };

const VOICE_DIR = path.join(ROOT, "brand/voice-samples"), TRY_DIR = path.join(ROOT, ".cache/voice-try");
const ENV_FILE = path.join(ROOT, ".env");
const readEnv = () => Object.fromEntries((fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8") : "").split("\n").map((l) => /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2]]));
// Chỉ ghi các khoá giọng đọc; giữ nguyên mọi dòng khác (API key…)
const writeEnv = (vals) => {
  let lines = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8").split("\n") : [];
  for (const [k, v] of Object.entries(vals)) {
    const i = lines.findIndex((l) => new RegExp("^\\s*" + k + "\\s*=").test(l));
    if (i >= 0) lines[i] = k + "=" + v; else lines.push(k + "=" + v);
  }
  fs.writeFileSync(ENV_FILE, lines.join("\n").replace(/\n*$/, "\n"));
};
const KOKORO_ID = /^[ab][fm]_[a-z]+$/;

let job = null; // { slug, action, label, log, running, code, startedAt, endedAt }
const json = (res, code, body) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(body)); };
const info = (slug) => new Promise((ok) => execFile(process.execPath, ["tools/info.mjs", ...(slug ? [slug] : [])], { cwd: ROOT, maxBuffer: 1 << 26 }, (err, out, errOut) => {
  try { ok({ data: JSON.parse(out) }); } catch { ok({ error: (errOut || out || String(err)).trim().slice(-600) }); }
}));
const body = (req) => new Promise((ok, no) => { let b = ""; req.on("data", (c) => { b += c; if (b.length > 5e6) no(new Error("too large")); }); req.on("end", () => ok(b)); });
const inside = (base, p) => { const r = path.resolve(base, p); return r === base || r.startsWith(base + path.sep) ? r : null; };

const sendFile = (req, res, file) => {
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end("Not found"); }
  const size = fs.statSync(file).size, type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream", m = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
  if (m) { // tua video cần Range
    const start = m[1] ? Number(m[1]) : 0, end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    res.writeHead(206, { "content-type": type, "content-range": `bytes ${start}-${end}/${size}`, "accept-ranges": "bytes", "content-length": end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { "content-type": type, "content-length": size, "accept-ranges": "bytes", "cache-control": "no-cache" });
  fs.createReadStream(file).pipe(res);
};

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x"), parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (url.pathname === "/") return sendFile(req, res, path.join(ROOT, "app/index.html"));
    if (parts[0] === "files" && SLUG.test(parts[1] ?? "")) return sendFile(req, res, inside(path.join(ROOT, "videos", parts[1]), parts.slice(2).join("/")));
    if (parts[0] === "voice-samples" && parts.length === 2) return sendFile(req, res, inside(VOICE_DIR, parts[1]));
    if (parts[0] === "voice-try" && parts.length === 2) return sendFile(req, res, inside(TRY_DIR, parts[1]));
    if (parts[0] === "music" && parts.length === 2) return sendFile(req, res, inside(path.join(ROOT, "music"), parts[1]));
    if (parts[0] !== "api") { res.writeHead(404); return res.end("Not found"); }

    if (parts[1] === "videos") return json(res, 200, await info());
    if (parts[1] === "actions") return json(res, 200, Object.fromEntries(Object.entries(ACTIONS).map(([k, v]) => [k, v.label])));
    if (parts[1] === "job") return json(res, 200, job ? { ...job, log: job.log.slice(-12000) } : null);
    if (parts[1] === "voices" && !parts[2]) {
      const e = readEnv(), list = fs.existsSync(path.join(VOICE_DIR, "voices.json")) ? JSON.parse(fs.readFileSync(path.join(VOICE_DIR, "voices.json"), "utf8")) : [];
      return json(res, 200, {
        current: { provider: e.TTS_PROVIDER || (e.ELEVENLABS_API_KEY ? "elevenlabs" : "say"), voice: e.KOKORO_VOICE || "bm_george", speed: Number(e.KOKORO_SPEED || 1), elevenlabs: !!e.ELEVENLABS_API_KEY },
        kokoro: list.map((v) => ({ ...v, sample: fs.existsSync(path.join(VOICE_DIR, v.id + ".mp3")) })),
      });
    }
    if (parts[1] === "voices" && parts[2] === "select" && req.method === "POST") {
      const { voice, speed, provider } = JSON.parse(await body(req));
      const vals = {};
      if (voice !== undefined) { if (!KOKORO_ID.test(voice)) return json(res, 400, { error: "Giọng không hợp lệ" }); vals.KOKORO_VOICE = voice; }
      if (speed !== undefined) { const n = Number(speed); if (!(n >= 0.8 && n <= 1.25)) return json(res, 400, { error: "Tốc độ phải trong khoảng 0.8–1.25" }); vals.KOKORO_SPEED = String(+n.toFixed(2)); }
      if (provider !== undefined) { if (!["kokoro", "elevenlabs"].includes(provider)) return json(res, 400, { error: "Nguồn giọng không hợp lệ" }); vals.TTS_PROVIDER = provider; }
      writeEnv(vals);
      return json(res, 200, { ok: true });
    }
    if (parts[1] === "voices" && parts[2] === "try" && req.method === "POST") {
      const { voice, text, speed } = JSON.parse(await body(req));
      if (!KOKORO_ID.test(voice ?? "")) return json(res, 400, { error: "Giọng không hợp lệ" });
      const t = String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 400), sp = Math.min(1.25, Math.max(0.8, Number(speed) || 1));
      if (!t) return json(res, 400, { error: "Nhập câu cần đọc thử" });
      fs.mkdirSync(TRY_DIR, { recursive: true });
      const name = crypto.createHash("sha1").update(voice + "|" + sp + "|" + t).digest("hex").slice(0, 16) + ".wav", out = path.join(TRY_DIR, name);
      if (!fs.existsSync(out)) {
        const r = await new Promise((ok) => execFile(process.execPath, ["tools/kokoro.mjs", "--sample", t, "--voice", voice, "--speed", String(sp), "--out", out], { cwd: ROOT, timeout: 120000 }, (err, so, se) => ok({ err, se })));
        if (!fs.existsSync(out)) return json(res, 500, { error: "Không tạo được giọng: " + String(r.se || r.err).slice(-300) });
      }
      return json(res, 200, { url: "/voice-try/" + name });
    }
    const slug = parts[2];
    if (!SLUG.test(slug ?? "") || !fs.existsSync(path.join(ROOT, "videos", slug))) return json(res, 404, { error: "Không có video này" });
    if (parts[1] === "video") return json(res, 200, await info(slug));
    if (parts[1] === "file") {
      const name = parts.slice(3).join("/"), file = path.join(ROOT, "videos", slug, name);
      if (req.method === "GET") { if (!READABLE.has(name)) return json(res, 403, { error: "Không được đọc file này" }); return json(res, 200, { text: fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null }); }
      if (req.method === "PUT") {
        if (!EDITABLE.has(name)) return json(res, 403, { error: "Không được sửa file này" });
        const { text } = JSON.parse(await body(req));
        if (typeof text !== "string") return json(res, 400, { error: "Thiếu nội dung" });
        if (name.endsWith(".json")) { try { JSON.parse(text); } catch (e) { return json(res, 400, { error: "JSON không hợp lệ: " + e.message }); } }
        if (fs.existsSync(file)) fs.copyFileSync(file, file + ".bak"); // giữ 1 bản sao trước khi ghi đè
        fs.writeFileSync(file, text);
        return json(res, 200, { ok: true });
      }
    }
    if (parts[1] === "run" && req.method === "POST") {
      const a = ACTIONS[parts[3]];
      if (!a) return json(res, 400, { error: "Lệnh không hợp lệ" });
      if (job?.running) return json(res, 409, { error: `Đang chạy "${job.label}" cho ${job.slug} — chờ xong đã` });
      job = { slug, action: parts[3], label: a.label, log: "", running: true, code: null, startedAt: Date.now(), endedAt: null };
      const child = spawn(process.execPath, a.cmd.map((x) => (x === "$slug" ? slug : x)), { cwd: ROOT });
      const add = (c) => { job.log = (job.log + c.toString()).replace(/[^\n]*\r(?!\n)/g, "").slice(-60000); }; // \r = dòng tiến độ ghi đè
      child.stdout.on("data", add); child.stderr.on("data", add);
      child.on("close", (code) => { job.running = false; job.code = code; job.endedAt = Date.now(); });
      job.stop = undefined;
      return json(res, 200, { ok: true });
    }
    json(res, 404, { error: "Không có API này" });
  } catch (e) { json(res, 500, { error: String(e.message ?? e) }); }
}).listen(PORT, "127.0.0.1", () => console.log(`Xưởng video: http://localhost:${PORT}`));
