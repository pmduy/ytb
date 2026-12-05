// Tìm & tải ảnh tư liệu có giấy phép rõ ràng, ghi credits.json.
//   npm run assets -- search "Berlin Wall 1989" [--limit 10]         tìm trên Wikimedia Commons
//   npm run assets -- loc "Lincoln portrait" [--limit 10]            tìm trên Library of Congress
//   npm run assets -- get <slug> "File:Tên file.jpg" [--as ten-ngan] tải ảnh Commons vào public/assets + ghi credit
//   npm run assets -- add <slug> <đường-dẫn-hoặc-URL> --as ten --license "..." --author "..." --source "URL" [--ai --tool "..." --prompt "..."]
//   npm run assets -- names <modern|usa|năm> [lọc]                   liệt kê tên nước/bang dùng được trong highlights
//   npm run assets -- years                                          các năm có bản đồ biên giới lịch sử
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { ROOT, UA, args, die, dirs, readJson, writeJson } from "./lib.mjs";
const require = createRequire(import.meta.url);
const { pos, flags } = args();
const [cmd, ...rest] = pos;
const strip = (h = "") => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
// Bị giới hạn tần suất (429) thì chờ theo Retry-After rồi thử lại, tối đa 3 lần.
const get = async (url, tries = 3) => { const r = await fetch(url, { headers: { "user-agent": UA } }); if (r.status === 429 && tries > 1) { await new Promise((ok) => setTimeout(ok, 1000 * Math.min(60, Number(r.headers.get("retry-after")) || 20))); return get(url, tries - 1); } if (!r.ok) die(`${r.status} ${url}`); return r; };
const COMMONS = "https://commons.wikimedia.org/w/api.php";
const FREE = /public domain|^pd|cc0|no restrictions|cc by/i;

const commonsInfo = async (params) => {
  const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1920", ...params });
  const j = await (await get(`${COMMONS}?${q}`)).json();
  return Object.values(j.query?.pages ?? {}).filter((p) => p.imageinfo).map((p) => {
    const i = p.imageinfo[0], m = i.extmetadata ?? {};
    return { title: p.title, index: p.index ?? 0, w: i.width, h: i.height, mime: i.mime, thumb: i.thumburl ?? i.url, page: i.descriptionurl,
      license: strip(m.LicenseShortName?.value) || "?", licenseUrl: m.LicenseUrl?.value ?? "", author: strip(m.Artist?.value) || "Unknown",
      date: strip(m.DateTimeOriginal?.value).replace(/date QS:.*/, ""), desc: strip(m.ImageDescription?.value).slice(0, 140), attribution: m.AttributionRequired?.value === "true" };
  }).sort((a, b) => a.index - b.index);
};

export const GEO_YEARS = ["bc1", "100", "200", "300", "400", "500", "600", "1492", "1500", "1530", "1600", "1650", "1700", "1715", "1783", "1800", "1815", "1880", "1900", "1914", "1920", "1930", "1938", "1945", "1960", "1994", "2000", "2010"];
export const geoFile = async (year) => {
  const f = path.join(ROOT, ".cache/geo", `world_${year}.geojson`);
  if (!fs.existsSync(f)) {
    if (!GEO_YEARS.includes(String(year))) die(`Không có bản đồ năm ${year}. Có: ${GEO_YEARS.join(", ")} (hoặc "modern", "usa")`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const r = await get(`https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_${year}.geojson`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  return f;
};
export const basemapNames = async (basemap = "modern") => {
  const topo = (pkg, obj) => require(pkg).objects[obj].geometries.map((g) => g.properties.name);
  if (basemap === "modern") return topo("world-atlas/countries-50m.json", "countries");
  if (basemap === "usa") return [...topo("us-atlas/states-10m.json", "states"), ...topo("world-atlas/countries-50m.json", "countries")];
  return JSON.parse(fs.readFileSync(await geoFile(basemap), "utf8")).features.map((f) => f.properties.NAME ?? f.properties.name).filter(Boolean);
};

const addCredit = (d, entry) => {
  const p = path.join(d.assets, "credits.json"), all = readJson(p, []).filter((c) => c.file !== entry.file);
  all.push(entry); writeJson(p, all);
  console.log(`✔ ${entry.file} — ${entry.license}${entry.attributionRequired ? `  (bắt buộc ghi công: dùng "credit": "${entry.creditLine}")` : ""}`);
};

if (import.meta.url === `file://${process.argv[1]}`) {
  if (cmd === "search") {
    const res = await commonsInfo({ generator: "search", gsrsearch: `${rest.join(" ")} filetype:bitmap`, gsrnamespace: "6", gsrlimit: String(flags.limit ?? 10) });
    for (const r of res) console.log(`${FREE.test(r.license) ? "✔" : "✖"} ${r.title}\n    ${r.license} · ${r.author.slice(0, 60)} · ${r.date.slice(0, 30)} · ${r.w}×${r.h}\n    ${r.desc}\n    ${r.page}`);
    if (!res.length) console.log("Không có kết quả.");
  } else if (cmd === "loc") {
    const j = await (await get(`https://www.loc.gov/photos/?q=${encodeURIComponent(rest.join(" "))}&fo=json&c=${flags.limit ?? 10}`)).json();
    for (const r of j.results ?? []) console.log(`• ${r.title}\n    ${r.date ?? ""} · ${r.url}\n    ảnh: ${(r.image_url ?? []).at(-1) ?? "-"}\n    (mở trang để đọc mục "Rights Advisory" trước khi dùng)`);
  } else if (cmd === "get") {
    const [slug, title] = rest; if (!slug || !title) die('Dùng: npm run assets -- get <slug> "File:..." [--as ten]');
    const d = dirs(slug); let [r] = await commonsInfo({ titles: title });
    if (!r) die(`Không tìm thấy ${title}`);
    // Ảnh gốc nhỏ hơn 1920px: xin bản thumbnail cỡ chuẩn (máy chủ ảnh gốc giới hạn tần suất gắt hơn nhiều)
    if (!r.thumb.includes("/thumb/")) { const step = [1280, 960, 500, 330].find((w) => w < r.w); if (step) [r] = await commonsInfo({ titles: title, iiurlwidth: String(step) }); }
    if (!FREE.test(r.license) && !flags.force) die(`Giấy phép "${r.license}" không nằm trong danh sách an toàn. Chọn ảnh khác (hoặc --force nếu bạn đã tự kiểm tra).`);
    const ext = r.mime === "image/png" ? "png" : "jpg";
    const name = (flags.as ?? title.replace(/^File:/, "").replace(/\.[a-z]+$/i, "")).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) + "." + ext;
    fs.writeFileSync(path.join(d.assets, name), Buffer.from(await (await get(r.thumb)).arrayBuffer()));
    addCredit(d, { file: `assets/${name}`, title: r.title, source: r.page, author: r.author, license: r.license, licenseUrl: r.licenseUrl, attributionRequired: r.attribution, creditLine: `${r.author.slice(0, 50)} / Wikimedia Commons, ${r.license}`, ai: false });
  } else if (cmd === "add") {
    const [slug, src] = rest; if (!slug || !src || !flags.as) die("Dùng: npm run assets -- add <slug> <file|url> --as ten --license ... --source ...");
    const d = dirs(slug), ext = (src.match(/\.(png|jpe?g|webp|mp4)/i)?.[1] ?? "jpg").toLowerCase(), name = `${flags.as}.${ext}`;
    const buf = /^https?:/.test(src) ? Buffer.from(await (await get(src)).arrayBuffer()) : fs.readFileSync(src);
    fs.writeFileSync(path.join(d.assets, name), buf);
    if (!flags.ai && (!flags.license || !flags.source)) die("Ảnh không phải AI thì phải có --license và --source");
    addCredit(d, { file: `assets/${name}`, title: flags.title ?? flags.as, source: flags.source ?? "", author: flags.author ?? (flags.ai ? flags.tool ?? "AI" : "Unknown"), license: flags.license ?? "AI-generated", attributionRequired: false, creditLine: flags.credit ?? "", ai: !!flags.ai, tool: flags.tool, prompt: flags.prompt });
  } else if (cmd === "names") {
    const f = (rest[1] ?? "").toLowerCase();
    console.log([...new Set(await basemapNames(rest[0] ?? "modern"))].filter((n) => n.toLowerCase().includes(f)).sort().join("\n"));
  } else if (cmd === "years") console.log(GEO_YEARS.join(" "));
  else die("Lệnh: search | loc | get | add | names | years  (xem đầu file tools/assets.mjs)");
}
