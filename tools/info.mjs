// Xuất thông tin video dạng JSON cho ứng dụng web.  node tools/info.mjs [slug]
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadStoryboard, readJson } from "./lib.mjs";
const slug = process.argv[2], V = path.join(ROOT, "videos");
const ex = (b, f) => fs.existsSync(path.join(b, f));
const basic = (s) => {
  const b = path.join(V, s), meta = readJson(path.join(b, "public/audio/meta.json")), raw = readJson(path.join(b, "storyboard.json"));
  const qa = ex(b, "qa-report.md") ? fs.readFileSync(path.join(b, "qa-report.md"), "utf8") : "";
  const master = path.join(b, "out/master.mp4");
  return {
    slug: s, title: raw?.title ?? s, scenes: raw?.scenes?.length ?? 0,
    duration: meta?.duration ?? null, voice: meta ? { provider: meta.provider, draft: meta.draft, tier: meta.tier, model: meta.model } : null,
    master: fs.existsSync(master) ? { mtime: fs.statSync(master).mtimeMs, mb: +(fs.statSync(master).size / 1e6).toFixed(0) } : null,
    qa: qa ? { errors: (qa.match(/❌/g) ?? []).length, warnings: (qa.match(/⚠️/g) ?? []).length, final: qa.includes("thành phẩm") } : null,
    steps: {
      research: ex(b, "01-research.md"), script: ex(b, "voice.txt"), voice: !!meta, assets: (readJson(path.join(b, "public/assets/credits.json"), [])).length,
      storyboard: !!raw, music: raw?.music?.length ?? 0, stills: ex(b, "out/stills") ? fs.readdirSync(path.join(b, "out/stills")).length : 0,
      render: fs.existsSync(master), upload: ex(b, "upload.md"),
    },
  };
};
if (!slug) {
  const list = fs.existsSync(V) ? fs.readdirSync(V).filter((s) => fs.statSync(path.join(V, s)).isDirectory()).map(basic) : [];
  console.log(JSON.stringify(list.sort((a, b) => (b.master?.mtime ?? 0) - (a.master?.mtime ?? 0))));
} else {
  const b = path.join(V, slug), out = basic(slug);
  if (out.steps.storyboard) {
    const sb = loadStoryboard(slug), stills = ex(b, "out/stills") ? fs.readdirSync(path.join(b, "out/stills")) : [];
    out.offset = sb.offset; out.total = sb.duration;
    out.sceneList = sb.scenes.map((s, i) => ({ id: s.id, type: s.type, start: s.start, end: s.end, narration: s.narration ?? "", image: s.image ?? null,
      text: [s.title, s.text, s.name, s.label, ...(s.overlays ?? []).map((o) => o.text)].filter(Boolean).join(" · "),
      still: stills.find((f) => f.endsWith(`-${s.id}.png`)) ?? null }));
    out.musicList = (sb.music ?? []).map((m) => ({ start: m.start, end: m.end, mood: m.mood ?? "", track: m.track ?? "(tự chọn)", volume: m.volume ?? 0 }));
  }
  out.credits = readJson(path.join(b, "public/assets/credits.json"), []);
  out.musicPlan = readJson(path.join(b, "out/music-plan.json"), []);
  out.sentences = readJson(path.join(b, "public/audio/sentences.json"), []);
  out.library = readJson(path.join(ROOT, "music/library.json"), []);
  console.log(JSON.stringify(out));
}
