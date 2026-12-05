// Sinh texture địa hình xám (tileable) cho nền đất của bản đồ. Chạy 1 lần: node tools/make-texture.mjs
import zlib from "node:zlib";
import fs from "node:fs";
const N = 1024;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function lattice(size, seed) { const r = rng(seed); return Float32Array.from({ length: size * size }, () => r()); }
const octs = [8, 16, 32, 64, 128, 256].map((s, i) => ({ s, g: lattice(s, 1337 + i * 97), w: 1 / (i * 0.75 + 1) }));
const sm = (t) => t * t * (3 - 2 * t);
function sample({ s, g }, x, y) {
  const fx = (x / N) * s, fy = (y / N) * s, x0 = Math.floor(fx), y0 = Math.floor(fy);
  const tx = sm(fx - x0), ty = sm(fy - y0), a = (xx, yy) => g[((yy + s) % s) * s + ((xx + s) % s)];
  return (a(x0, y0) * (1 - tx) + a(x0 + 1, y0) * tx) * (1 - ty) + (a(x0, y0 + 1) * (1 - tx) + a(x0 + 1, y0 + 1) * tx) * ty;
}
const wsum = octs.reduce((a, o) => a + o.w, 0);
const raw = Buffer.alloc((N + 1) * N);
const grain = rng(7);
for (let y = 0; y < N; y++) {
  raw[y * (N + 1)] = 0;
  for (let x = 0; x < N; x++) {
    let v = 0; for (const o of octs) v += sample(o, x, y) * o.w;
    v /= wsum;
    v = Math.pow(Math.min(1, Math.max(0, (v - 0.28) / 0.44)), 1.25); // tăng tương phản
    v = v * 0.78 + grain() * 0.22;                                   // hạt mịn kiểu ảnh vệ tinh
    raw[y * (N + 1) + 1 + x] = Math.round(30 + v * 128);
  }
}
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 0;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
fs.writeFileSync(new URL("../studio/src/assets/land.png", import.meta.url), png);
console.log("land.png", png.length, "bytes");
