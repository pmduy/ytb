// Thumbnail video và ảnh nhận diện kênh.
//   npm run thumb -- <slug>      đọc mục "thumbnail" trong storyboard.json → out/thumbnail.jpg (1280×720)
//   npm run thumb -- --brand     đọc channel.json → brand/avatar.png (800×800) + brand/banner.jpg (2560×1440)
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { ROOT, args, die, dirs, readJson } from "./lib.mjs";
import { geoFile } from "./assets.mjs";

const { pos, flags } = args();
const entryPoint = path.join(ROOT, "studio/src/index.ts");
const still = async (serveUrl, browser, id, inputProps, output, opts = {}) => {
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
  await renderStill({ composition, serveUrl, output, inputProps, frame: 80, puppeteerInstance: browser, ...opts });
  console.log("✔ " + path.relative(ROOT, output));
};
if (flags.brand) {
  const channel = readJson(path.join(ROOT, "channel.json")) ?? die("Thiếu channel.json");
  const out = path.join(ROOT, "brand"); fs.mkdirSync(out, { recursive: true });
  const serveUrl = await bundle({ entryPoint, onProgress: () => {} }), browser = await openBrowser("chrome");
  await still(serveUrl, browser, "Avatar", { channel }, path.join(out, "avatar.png"));
  await still(serveUrl, browser, "Banner", { channel }, path.join(out, "banner.jpg"), { imageFormat: "jpeg", jpegQuality: 92 });
  await browser.close({ silent: true });
} else {
  const slug = pos[0] ?? die("Dùng: npm run thumb -- <slug>  |  npm run thumb -- --brand");
  const d = dirs(slug), sb = readJson(path.join(d.base, "storyboard.json")) ?? die("Thiếu storyboard.json");
  const t = sb.thumbnail ?? die('storyboard.json chưa có mục "thumbnail": { map, text, highlight, stamp, stampAt, image, side }');
  const b = t.map?.basemap;
  if (b && b !== "modern" && b !== "usa") { fs.mkdirSync(d.geo, { recursive: true }); const dst = path.join(d.geo, `world_${b}.geojson`); if (!fs.existsSync(dst)) fs.copyFileSync(await geoFile(b), dst); }
  const serveUrl = await bundle({ entryPoint, publicDir: d.pub, onProgress: () => {} }), browser = await openBrowser("chrome");
  await still(serveUrl, browser, t.style === "short" ? "ThumbShort" : "Thumb", t, path.join(d.out, "thumbnail.jpg"), { imageFormat: "jpeg", jpegQuality: 90, scale: t.style === "short" ? 1 : 2 / 3 });
  await browser.close({ silent: true });
}
process.exit(0);
