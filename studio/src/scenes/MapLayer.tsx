import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { geoArea } from "d3-geo";
import land from "../assets/land.png";
import { fitView, lerpCam, makeProjection, matchName, pathFor, useBasemap } from "../geo";
import { colors, fill, fonts } from "../theme";
import type { MapProps } from "../types";

const appear = (frame: number, fps: number, at = 0, dur = 0.5) =>
  interpolate(frame, [at * fps, (at + dur) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

let texPromise: Promise<HTMLImageElement> | null = null;
// Hoạ tiết dãy núi (các đỉnh nhỏ có chóp tuyết) cho vùng tự vẽ có pattern "mountains"
let mtnTile: HTMLCanvasElement | null = null;
const mountainTile = () => {
  if (mtnTile) return mtnTile;
  const c = document.createElement("canvas"); c.width = 132; c.height = 84; const x = c.getContext("2d")!;
  const peak = (cx: number, by: number, w: number, h: number) => {
    x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx, by - h); x.lineTo(cx + w / 2, by); x.closePath(); x.fillStyle = "rgba(70,74,80,0.96)"; x.fill();
    x.beginPath(); x.moveTo(cx, by - h); x.lineTo(cx + w / 2, by); x.lineTo(cx + w * 0.08, by); x.closePath(); x.fillStyle = "rgba(24,26,30,0.6)"; x.fill(); // sườn tối
    x.beginPath(); x.moveTo(cx - w * 0.17, by - h * 0.66); x.lineTo(cx, by - h); x.lineTo(cx + w * 0.17, by - h * 0.66); x.lineTo(cx + w * 0.05, by - h * 0.56); x.lineTo(cx - w * 0.06, by - h * 0.7); x.closePath(); x.fillStyle = "rgba(238,236,228,0.96)"; x.fill(); // chóp tuyết
    x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx, by - h); x.lineTo(cx + w / 2, by); x.strokeStyle = "rgba(233,230,220,0.85)"; x.lineWidth = 2.2; x.lineJoin = "round"; x.stroke();
  };
  peak(34, 40, 56, 34); peak(100, 82, 60, 38); peak(-32, 82, 60, 38); peak(166, 40, 56, 34);
  return (mtnTile = c);
};

// Giấy bản đồ cổ cho phong cách "Nét Vẽ Tay": mảng đất be–xanh loang lổ như bản đồ địa hình vẽ tay.
let paperTile: HTMLCanvasElement | null = null;
const paperLand = () => {
  if (paperTile) return paperTile;
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d")!;
  x.fillStyle = "#d8cf9f"; x.fillRect(0, 0, N, N);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const blot = (col: string, n: number, r0: number, r1: number, a: number) => {
    for (let i = 0; i < n; i++) {
      const r = r0 + rnd() * (r1 - r0), cx = rnd() * N, cy = rnd() * N;
      for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) {
        const g = x.createRadialGradient(cx + dx, cy + dy, 0, cx + dx, cy + dy, r); g.addColorStop(0, col.replace("A", String(a))); g.addColorStop(1, col.replace("A", "0"));
        x.fillStyle = g; x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); x.fill();
      }
    }
  };
  blot("rgba(138,158,92,A)", 26, 40, 120, 0.55);   // đồng bằng xanh ô liu
  blot("rgba(176,150,104,A)", 18, 30, 90, 0.45);   // đồi nâu
  blot("rgba(235,226,186,A)", 22, 20, 70, 0.5);    // vùng sáng
  // vân sườn núi: nét ngắn đậm nhạt như bản đồ địa hình
  x.lineCap = "round";
  for (let i = 0; i < 520; i++) { const cx = rnd() * N, cy = rnd() * N, l = 4 + rnd() * 10, a = rnd() * Math.PI; x.strokeStyle = `rgba(90,80,55,${0.05 + rnd() * 0.12})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
  return (paperTile = c);
};
let waveTile: HTMLCanvasElement | null = null;
const paperSea = () => {
  if (waveTile) return waveTile;
  const c = document.createElement("canvas"); c.width = 220; c.height = 160; const x = c.getContext("2d")!;
  x.fillStyle = "#9fc1cf"; x.fillRect(0, 0, 220, 160);
  x.strokeStyle = "rgba(60,96,118,0.35)"; x.lineWidth = 2.2; x.lineCap = "round";
  for (const [cx, cy] of [[40, 40], [150, 30], [95, 105], [190, 125], [20, 135]]) { x.beginPath(); x.moveTo(cx - 14, cy); x.quadraticCurveTo(cx - 7, cy - 7, cx, cy); x.quadraticCurveTo(cx + 7, cy + 7, cx + 14, cy); x.stroke(); }
  return (waveTile = c);
};

// Bản đồ "vệ tinh" cho Short: đất xanh–nâu loang như ảnh vệ tinh, biển xanh ngọc đậm
let terrTile: HTMLCanvasElement | null = null;
const terrainLand = () => {
  if (terrTile) return terrTile;
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d")!;
  x.fillStyle = "#6f7f45"; x.fillRect(0, 0, N, N);
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const blot = (col: string, n: number, r0: number, r1: number, a: number) => {
    for (let i = 0; i < n; i++) { const r = r0 + rnd() * (r1 - r0), cx = rnd() * N, cy = rnd() * N;
      for (const [dx, dy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { const g = x.createRadialGradient(cx + dx, cy + dy, 0, cx + dx, cy + dy, r); g.addColorStop(0, col.replace("A", String(a))); g.addColorStop(1, col.replace("A", "0")); x.fillStyle = g; x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); x.fill(); } }
  };
  blot("rgba(52,84,40,A)", 30, 40, 120, 0.6); blot("rgba(150,128,80,A)", 22, 30, 100, 0.5); blot("rgba(196,178,128,A)", 12, 20, 70, 0.45); blot("rgba(90,110,60,A)", 30, 10, 40, 0.5);
  for (let i = 0; i < 900; i++) { const cx = rnd() * N, cy = rnd() * N; x.fillStyle = `rgba(${rnd() < 0.5 ? "30,40,20" : "220,210,170"},${0.05 + rnd() * 0.08})`; x.fillRect(cx, cy, 2 + rnd() * 3, 2 + rnd() * 3); }
  return (terrTile = c);
};

const loadTexture = () => (texPromise ??= new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = land; }));

export const MapLayer: React.FC<{ map: MapProps; dim?: number; paper?: boolean; terrain?: boolean }> = ({ map, dim = 0, paper = false, terrain = false }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const feats = useBasemap(map.basemap);
  const [tex, setTex] = useState<HTMLImageElement | null>(null);
  const [handle] = useState(() => delayRender("map texture"));
  useLayoutEffect(() => { loadTexture().then((im) => { setTex(im); continueRender(handle); }); }, [handle]);
  const proj = useMemo(() => makeProjection(map), [JSON.stringify([map.view, map.viewTo])]);
  // Chiếu hình 1 lần cho cả cảnh → Path2D; mỗi khung hình chỉ đổi ma trận camera (nhanh hơn SVG rất nhiều).
  const geo = useMemo(() => {
    if (!feats) return null;
    const p = pathFor(proj), all = new Path2D(), stateLines = new Path2D();
    const items = feats.map((f) => { const d = p(f.geo) ?? ""; const path = new Path2D(d); if (d) (f.layer === "state" ? stateLines : all).addPath(path); return { ...f, path }; });
    const unknown: string[] = [];
    const hl = (map.highlights ?? []).map((h) => ({ ...h, paths: h.names.flatMap((n) => { const hit = matchName(items as any, n) as typeof items; if (!hit.length) unknown.push(n); return hit.map((x) => x.path); }) }));
    const shapes = (map.shapes ?? []).map((s) => ({ ...s, path: new Path2D(p({ type: "Polygon", coordinates: [[...s.points, s.points[0]]] } as any) ?? "") }));
    // d3 coi vòng ngược chiều là "cả địa cầu trừ vùng này" → nếu diện tích quá lớn thì đảo chiều
    for (const s of shapes) { const g = { type: "Polygon", coordinates: [[...s.points, s.points[0]]] } as any; if (geoArea(g) > 2 * Math.PI) s.path = new Path2D(p({ type: "Polygon", coordinates: [[...s.points, s.points[0]].reverse()] } as any) ?? ""); }
    return { all, stateLines, hl: [...hl, ...shapes.map((s) => ({ ...s, names: [], paths: [s.path] }))], unknown };
  }, [feats, proj, JSON.stringify(map.shapes ?? [])]);
  const cams = useMemo(() => {
    const a = fitView(proj, map.view, W, H);
    return { a, b: map.viewTo ? fitView(proj, map.viewTo, W, H) : a };
  }, [proj, W, H]);

  const t = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const drift = map.viewTo ? 1 : 1 + 0.035 * (frame / Math.max(1, durationInFrames)); // không có viewTo thì zoom nhẹ cho đỡ tĩnh
  const cam = lerpCam(cams.a, cams.b, t);
  const k = cam.k * drift, tx = W / 2 - k * cam.cx, ty = H / 2 - k * cam.cy;
  const xy = (lon: number, lat: number) => { const p = proj([lon, lat]) ?? [0, 0]; return [p[0] * k + tx, p[1] * k + ty] as const; };
  const tile = 760 / Math.min(cams.a.k, cams.b.k); // neo theo khung rộng nhất để không lộ vân lặp khi zoom ra
  const unknown = geo?.unknown ?? [];

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx || !geo || !tex) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    if (terrain) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, "#2d6f85"); g.addColorStop(1, "#173f55");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(k, 0, 0, k, tx, ty); ctx.lineJoin = "round";
      for (const [w, a] of [[30, 0.10], [16, 0.16], [7, 0.24]] as const) { ctx.lineWidth = w / k; ctx.strokeStyle = `rgba(120,200,210,${a})`; ctx.stroke(geo.all); } // nước nông sát bờ
      const tp = ctx.createPattern(terrainLand(), "repeat")!; tp.setTransform(new DOMMatrix().scale(1.2 / k));
      ctx.fillStyle = tp; ctx.fill(geo.all, "evenodd");
      ctx.lineWidth = 1.2 / k; ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.stroke(geo.all);
    } else if (paper) {
      const sea = ctx.createPattern(paperSea(), "repeat")!; ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(k, 0, 0, k, tx, ty);
      ctx.lineJoin = "round";
      for (const [w, a] of [[26, 0.10], [14, 0.14], [6, 0.2]] as const) { ctx.lineWidth = w / k; ctx.strokeStyle = `rgba(48,86,110,${a})`; ctx.stroke(geo.all); } // viền biển đậm dần sát bờ
      const lp = ctx.createPattern(paperLand(), "repeat")!; lp.setTransform(new DOMMatrix().scale(1.4 / k));
      ctx.fillStyle = lp; ctx.fill(geo.all, "evenodd");
      ctx.lineWidth = 2.2 / k; ctx.strokeStyle = "rgba(70,62,44,0.85)"; ctx.stroke(geo.all);
      ctx.setLineDash([7 / k, 5 / k]); ctx.lineWidth = 1.4 / k; ctx.strokeStyle = "rgba(110,60,40,0.45)"; ctx.stroke(geo.stateLines); ctx.setLineDash([]);
    } else {
    ctx.fillStyle = colors.ocean; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(k, 0, 0, k, tx, ty);
    const pat = ctx.createPattern(tex, "repeat")!;
    pat.setTransform(new DOMMatrix().scale(tile / tex.width));
    ctx.fillStyle = pat; ctx.fill(geo.all, "evenodd");
    ctx.lineJoin = "round"; ctx.lineWidth = 1 / k; ctx.strokeStyle = colors.border; ctx.stroke(geo.all);
    ctx.lineWidth = 0.8 / k; ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.stroke(geo.stateLines);
    }
    for (const h of geo.hl) {
      const a = appear(frame, fps, h.at, 0.7);
      if (a <= 0) continue;
      ctx.fillStyle = fill(h.color); ctx.strokeStyle = fill(h.color);
      if ((h as any).pattern === "mountains") {
        const mp = ctx.createPattern(mountainTile(), "repeat")!; mp.setTransform(new DOMMatrix().scale(1 / k));
        for (const p of h.paths) {
          ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 0.42 * a; ctx.fillStyle = "#0b0c0f"; ctx.fill(p, "evenodd");
          ctx.globalAlpha = a; ctx.fillStyle = mp; ctx.fill(p, "evenodd");
        }
        continue;
      }
      if (terrain) {
        for (const p of h.paths) {
          ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 0.9 * a; ctx.fill(p, "evenodd");
          ctx.globalAlpha = a; ctx.lineWidth = 3 / k; ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.stroke(p);
        }
        continue;
      }
      if (paper) {
        for (const p of h.paths) {
          ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.72 * a; ctx.fill(p, "evenodd");
          ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a; ctx.lineWidth = 3.5 / k; ctx.strokeStyle = "rgba(40,30,20,0.8)"; ctx.stroke(p);
        }
        continue;
      }
      for (const p of h.paths) {
        ctx.globalCompositeOperation = "hard-light"; ctx.globalAlpha = 0.62 * a; ctx.fill(p, "evenodd");
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a; ctx.lineWidth = 2.2 / k; ctx.stroke(p);
      }
    }
    ctx.globalAlpha = 1;
  });

  return (
    <AbsoluteFill style={{ background: terrain ? "#173f55" : paper ? "#9fc1cf" : colors.ocean }}>
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: W, height: H }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {(map.routes ?? []).map((r, i) => {
          const pts = r.points.map((p) => xy(p[0], p[1]));
          let len = 0; for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
          const p = appear(frame, fps, r.at, r.dur ?? 2.5);
          if (p <= 0 || pts.length < 2) return null;
          // điểm đầu mút hiện tại trên đường gấp khúc
          let rest = len * p, hx = pts[0][0], hy = pts[0][1];
          for (let j = 1; j < pts.length; j++) { const seg = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); if (rest <= seg) { const f = seg ? rest / seg : 0; hx = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f; hy = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f; break; } rest -= seg; hx = pts[j][0]; hy = pts[j][1]; }
          const d = "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L"), c = fill(r.color ?? "yellow");
          return (
            <g key={"r" + i}>
              <path d={d} fill="none" stroke="#000" strokeOpacity={0.6} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len + 1} strokeDashoffset={(len + 1) * (1 - p)} />
              <path d={d} fill="none" stroke={c} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len + 1} strokeDashoffset={(len + 1) * (1 - p)} />
              {p < 1 && <circle cx={hx} cy={hy} r={11} fill={c} stroke="#000" strokeOpacity={0.6} strokeWidth={3} />}
            </g>
          );
        })}
        {(map.flags ?? []).map((f, i) => {
          const [x, y] = xy(f.lon, f.lat), p = appear(frame, fps, f.at, 0.35), sz = f.size ?? 1;
          if (p <= 0) return null;
          const bands = f.flag, w = 64 * sz, h = 42 * sz;
          return (<g key={"f" + i} transform={`translate(${x} ${y}) scale(${0.3 + 0.7 * p})`} opacity={p}>
            <path d={`M0 0 L0 ${-h - 26 * sz}`} stroke="#222" strokeWidth={4 * sz} strokeLinecap="round" />
            {f.cross ? <g transform={`translate(2 ${-h - 26 * sz})`}><rect width={w} height={h} fill={bands[0]} /><rect x={w * 0.42} width={w * 0.16} height={h} fill={bands[1]} /><rect y={h * 0.38} width={w} height={h * 0.24} fill={bands[1]} /></g>
              : f.vertical ? bands.map((c, j) => <rect key={j} x={2 + (w / bands.length) * j} y={-h - 26 * sz} width={w / bands.length + 0.5} height={h} fill={c} />)
              : bands.map((c, j) => <rect key={j} x={2} y={-h - 26 * sz + (h / bands.length) * j} width={w} height={h / bands.length + 0.5} fill={c} />)}
            <rect x={2} y={-h - 26 * sz} width={w} height={h} fill="none" stroke="#222" strokeWidth={3 * sz} />
          </g>);
        })}
        {(map.circles ?? []).map((c, i) => {
          const [x, y] = xy(c.lon, c.lat), [ex] = xy(c.lon + c.r, c.lat), r = Math.abs(ex - x), p = appear(frame, fps, c.at, 0.8);
          if (p <= 0) return null;
          return <circle key={"c" + i} cx={x} cy={y} r={r} fill={fill(c.color ?? "red")} fillOpacity={0.08 * p} stroke={fill(c.color ?? "red")} strokeWidth={6} strokeDasharray="22 14" strokeDashoffset={(1 - p) * 2 * Math.PI * r} />;
        })}
        {(map.arrows ?? []).map((a, i) => {
          const [x1, y1] = xy(...a.from), [x2, y2] = xy(...a.to);
          const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, bend = a.bend ?? 0.18;
          const qx = (x1 + x2) / 2 - dy * bend, qy = (y1 + y2) / 2 + dx * bend;
          const p = appear(frame, fps, a.at, a.dur ?? 1.1);
          if (p <= 0) return null;
          // điểm & hướng tại tham số p trên đường cong bậc 2
          const bx = (1 - p) ** 2 * x1 + 2 * (1 - p) * p * qx + p ** 2 * x2, by = (1 - p) ** 2 * y1 + 2 * (1 - p) * p * qy + p ** 2 * y2;
          const ddx = 2 * (1 - p) * (qx - x1) + 2 * p * (x2 - qx), ddy = 2 * (1 - p) * (qy - y1) + 2 * p * (y2 - qy);
          const ang = (Math.atan2(ddy, ddx) * 180) / Math.PI, approx = len * (1 + bend * bend * 2);
          const c = fill(a.color ?? (paper ? "#8d8f8a" : "yellow"));
          if (paper) return (
            <g key={"a" + i}>
              <path d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`} fill="none" stroke="#1c1c1c" strokeWidth={34} strokeLinecap="butt" strokeDasharray={approx * 1.2} strokeDashoffset={approx * 1.2 * (1 - p)} />
              <path d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`} fill="none" stroke={c} strokeWidth={24} strokeLinecap="butt" strokeDasharray={approx * 1.2} strokeDashoffset={approx * 1.2 * (1 - p)} />
              <polygon points="-10,-38 44,0 -10,38" fill={c} stroke="#1c1c1c" strokeWidth={5} strokeLinejoin="round" transform={`translate(${bx} ${by}) rotate(${ang})`} />
            </g>
          );
          return (
            <g key={"a" + i}>
              <path d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`} fill="none" stroke="#000" strokeOpacity={0.55} strokeWidth={15} strokeLinecap="round"
                strokeDasharray={approx * 1.2} strokeDashoffset={approx * 1.2 * (1 - p)} />
              <path d={`M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round"
                strokeDasharray={approx * 1.2} strokeDashoffset={approx * 1.2 * (1 - p)} />
              <polygon points="-6,-20 30,0 -6,20" fill={c} stroke="#000" strokeOpacity={0.5} strokeWidth={2} transform={`translate(${bx} ${by}) rotate(${ang})`} />
            </g>
          );
        })}
      </svg>
      {terrain ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at center, rgba(0,0,0,0) 60%, rgba(0,0,0,.35) 100%)" }} /> : paper ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at center, rgba(120,95,50,0) 60%, rgba(120,95,50,.28) 100%)" }} />
        : <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 75% at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${0.72}) 100%)` }} />}
      {dim > 0 && <AbsoluteFill style={{ background: "#000", opacity: dim }} />}
      {(map.labels ?? []).map((l, i) => {
        const [x, y] = xy(l.lon, l.lat);
        return (
          terrain ? <div key={"l" + i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * appear(frame, fps, l.at)})`, opacity: appear(frame, fps, l.at),
            fontFamily: fonts.round, fontWeight: 700, fontSize: (l as any).size ?? 64, color: "#fff", WebkitTextStroke: "10px #111", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{l.text}</div> :
          paper ? <div key={"l" + i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * appear(frame, fps, l.at)})`, opacity: appear(frame, fps, l.at),
            fontFamily: fonts.doodle, fontSize: (l as any).size ?? 64, color: "#b0432a", letterSpacing: 1, WebkitTextStroke: "10px #fff", paintOrder: "stroke fill", whiteSpace: "nowrap", textTransform: "uppercase" }}>{l.text}</div> :
          <div key={"l" + i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: appear(frame, fps, l.at) * 0.92,
            fontFamily: fonts.ui, fontWeight: 700, fontSize: 30, letterSpacing: 7, color: colors.text, textTransform: "uppercase", textShadow: "0 2px 10px #000, 0 0 3px #000", whiteSpace: "nowrap" }}>
            {l.text}
          </div>
        );
      })}
      {(map.pins ?? []).map((p, i) => {
        const [x, y] = xy(p.lon, p.lat), a = appear(frame, fps, p.at, 0.35);
        if (a <= 0) return null;
        if (paper) return (
          <div key={"p" + i} style={{ position: "absolute", left: x, top: y, opacity: a }}>
            <div style={{ position: "absolute", left: -9, top: -9, width: 18, height: 18, borderRadius: 9, background: "#b0432a", border: "3px solid #2a1d14", transform: `scale(${0.4 + 0.6 * a})` }} />
            <div style={{ position: "absolute", left: 0, top: -54, transform: "translateX(-50%)", fontFamily: fonts.doodle, fontSize: 36, color: "#b0432a", WebkitTextStroke: "8px #fff", paintOrder: "stroke fill", textTransform: "uppercase", whiteSpace: "nowrap" }}>{p.label}</div>
          </div>
        );
        return (
          <div key={"p" + i} style={{ position: "absolute", left: x, top: y, opacity: a }}>
            <div style={{ position: "absolute", left: -13, top: -13, width: 26, height: 26, borderRadius: 13, background: colors.red, border: "4px solid #fff", boxShadow: "0 0 0 3px rgba(0,0,0,.5)", transform: `scale(${0.4 + 0.6 * a})` }} />
            <div style={{ position: "absolute", left: 0, top: -58, transform: "translateX(-50%)", background: colors.paper, color: colors.ink, fontFamily: fonts.ui, fontWeight: 700, fontSize: 24, letterSpacing: 2, padding: "4px 12px", textTransform: "uppercase", whiteSpace: "nowrap", boxShadow: "0 3px 10px rgba(0,0,0,.6)" }}>
              {p.label}
            </div>
          </div>
        );
      })}
      {unknown.length > 0 && (
        <div style={{ position: "absolute", left: 20, top: 20, background: "#b00", color: "#fff", font: "28px monospace", padding: 12 }}>
          Không tìm thấy tên trên bản đồ "{map.basemap ?? "modern"}": {unknown.join(", ")}
        </div>
      )}
    </AbsoluteFill>
  );
};
