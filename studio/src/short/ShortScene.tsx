import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MapLayer } from "../scenes/MapLayer";
import { fill, fonts } from "../theme";
import type { Overlay, Pos, Scene } from "../types";
import { DoodleCast } from "../doodle/Figures";
import { Set3D } from "./Set3D";

// Phong cách "Short Bản Đồ" (khung dọc 1080×1920): bản đồ kiểu vệ tinh, nước tô màu đặc, nhân vật có vầng sáng,
// số/chữ trắng viền đen rất to, phụ đề hiện từng chữ ở giữa-dưới màn hình.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const src = (p: string) => (/^https?:/.test(p) ? p : staticFile(p));
const YEL = "#ffd23a", INK = "#111";
const stroke = (w: number, c = INK) => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" }) as React.CSSProperties;
const pop = (f: number, fps: number) => spring({ frame: f, fps, config: { damping: 11, mass: 0.5 } });

const Big: React.FC<{ o: Overlay }> = ({ o }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const f = frame - (o.at ?? 0) * fps;
  if (f < 0) return null;
  const sp = pop(f, fps);
  if (o.kind === "caption") return <div style={{ transform: `scale(${sp})`, background: YEL, color: INK, fontFamily: fonts.round, fontWeight: 700, fontSize: o.size ?? 54, padding: "8px 26px 10px", borderRadius: 18, border: `5px solid ${INK}`, whiteSpace: "pre-wrap" }}>{o.text}</div>;
  if (o.kind === "yellow") return <div style={{ transform: `scale(${sp}) rotate(-2deg)`, background: "#fff", color: INK, fontFamily: fonts.round, fontWeight: 700, fontSize: o.size ?? 56, padding: "10px 26px 12px", borderRadius: 14, border: `5px solid ${INK}`, whiteSpace: "pre-wrap" }}>{o.text}</div>;
  const i = o.highlight ? o.text.toLowerCase().indexOf(o.highlight.toLowerCase()) : -1;
  const parts = i < 0 ? [o.text, "", ""] : [o.text.slice(0, i), o.text.slice(i, i + o.highlight!.length), o.text.slice(i + o.highlight!.length)];
  return (
    <div style={{ transform: `scale(${sp})`, fontFamily: fonts.round, fontWeight: 700, fontSize: o.size ?? 120, lineHeight: 1.02, color: "#fff", ...stroke(Math.round((o.size ?? 120) / 6)), whiteSpace: "pre-wrap", textShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
      {parts[0]}{parts[1] && <span style={{ color: YEL }}>{parts[1]}</span>}{parts[2]}
    </div>
  );
};

const POS: Record<Pos, React.CSSProperties> = {
  "top-left": { justifyContent: "flex-start", alignItems: "flex-start" }, top: { justifyContent: "flex-start", alignItems: "center", textAlign: "center" },
  "top-right": { justifyContent: "flex-start", alignItems: "flex-end", textAlign: "right" }, left: { justifyContent: "center", alignItems: "flex-start" },
  center: { justifyContent: "center", alignItems: "center", textAlign: "center" }, right: { justifyContent: "center", alignItems: "flex-end", textAlign: "right" },
  "bottom-left": { justifyContent: "flex-end", alignItems: "flex-start" }, bottom: { justifyContent: "flex-end", alignItems: "center", textAlign: "center" },
  "bottom-right": { justifyContent: "flex-end", alignItems: "flex-end", textAlign: "right" },
};
// vùng an toàn của Shorts: trên ~220px (thanh tìm kiếm), dưới ~420px (tiêu đề, nút), phải ~150px (nút thích/bình luận)
const SOverlays: React.FC<{ items?: Overlay[] }> = ({ items }) => {
  if (!items?.length) return null;
  const groups = new Map<Pos, Overlay[]>();
  for (const o of items) { const p = o.pos ?? "top"; groups.set(p, [...(groups.get(p) ?? []), o]); }
  return <>{[...groups].map(([pos, os]) => (
    <AbsoluteFill key={pos} style={{ padding: "230px 150px 640px 60px", display: "flex", flexDirection: "column", gap: 20, ...POS[pos] }}>
      {os.map((o, i) => <Big key={i} o={o} />)}
    </AbsoluteFill>))}</>;
};

// Phụ đề từng chữ: nhóm ≤ 3 chữ, chữ đang đọc màu vàng
const Captions: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const ws = s.capt ?? [];
  if (!ws.length || s.noCaptions) return null;
  const t = frame / fps;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  for (const w of ws) { cur.push(w); if (cur.length >= 3 || /[.,!?;:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  if (s.capMode === "word") {
    const w = [...ws].reverse().find((x) => t >= x.s - 0.03);
    if (!w || t > w.e + 0.5) return null;
    const sp1 = pop(frame - Math.round(w.s * fps), fps);
    return (
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1190 }}>
        <div style={{ transform: `scale(${0.8 + 0.2 * sp1})`, fontFamily: fonts.round, fontWeight: 700, fontSize: 78, color: "#fff", ...stroke(13), textShadow: "0 6px 0 rgba(0,0,0,.35)" }}>{w.w.replace(/[,;:]$/, "")}</div>
      </AbsoluteFill>
    );
  }
  const c = [...chunks].reverse().find((ch) => t >= ch[0].s - 0.05);
  if (!c || t > c[c.length - 1].e + 0.6) return null;
  const sp = pop(frame - Math.round(c[0].s * fps), fps);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1180 }}>
      <div style={{ transform: `scale(${0.85 + 0.15 * sp})`, fontFamily: fonts.round, fontWeight: 700, fontSize: 84, lineHeight: 1.05, textAlign: "center", maxWidth: 900, color: "#fff", ...stroke(14), textShadow: "0 8px 0 rgba(0,0,0,.35)" }}>
        {c.map((w, i) => <span key={i} style={{ color: t >= w.s && t < w.e + 0.05 ? YEL : "#fff" }}>{w.w.replace(/[.,;:]$/, "")}{i < c.length - 1 ? " " : ""}</span>)}
      </div>
    </AbsoluteFill>
  );
};

const Stat: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const p = interpolate(frame, [2, fps * 0.9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = (s.value ?? 0) * p, dec = Number.isInteger(s.value) ? 0 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 360, gap: 6 }}>
      <div style={{ fontFamily: fonts.round, fontWeight: 700, fontSize: 250, lineHeight: 1, color: "#fff", ...stroke(32), textShadow: "0 14px 0 rgba(0,0,0,.35)", fontVariantNumeric: "tabular-nums" }}>
        {s.prefix}{v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: (s.value ?? 0) >= 10000 })}<span style={{ color: YEL, fontSize: 150 }}>{s.suffix}</span>
      </div>
      {s.label && <div style={{ fontFamily: fonts.round, fontWeight: 700, fontSize: 64, color: YEL, ...stroke(12), opacity: interpolate(frame, [6, 14], [0, 1], clamp) }}>{s.label}</div>}
    </AbsoluteFill>
  );
};

const Card: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 80px 300px" }}>
      <div style={{ transform: `scale(${pop(frame, fps)})`, fontFamily: fonts.round, fontWeight: 700, fontSize: s.size ?? 130, lineHeight: 1.05, color: "#fff", textAlign: "center", whiteSpace: "pre-wrap", ...stroke(18) }}>
        {(s.text ?? "").split(/(\*[^*]+\*)/).map((t, i) => t.startsWith("*") ? <span key={i} style={{ color: YEL }}>{t.slice(1, -1)}</span> : t)}
      </div>
    </AbsoluteFill>
  );
};

// Cảnh "chat": khung chat kiểu game, các dòng hiện dần (câu đùa giữa các nước)
const Chat: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 260 }}>
      <div style={{ width: 900, background: "rgba(22,20,18,.94)", border: "6px solid #8a7350", borderRadius: 12, padding: "26px 34px", boxShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
        <div style={{ fontFamily: fonts.round, fontWeight: 600, fontSize: 34, color: "#cdb98f", letterSpacing: 3, marginBottom: 14 }}>{s.title ?? "ALL CHAT"}</div>
        {(s.items ?? []).map((line, i) => {
          const f = frame - (i * 0.7 + 0.15) * fps; if (f < 0) return null;
          const [who, ...rest] = line.split(":"); const col = (s.colors ?? {})[who.trim()] ?? "#e9d7a8";
          return <div key={i} style={{ fontFamily: fonts.round, fontWeight: 600, fontSize: 50, lineHeight: 1.35, color: "#eee", opacity: interpolate(f, [0, 5], [0, 1], clamp) }}><span style={{ color: col }}>{who}:</span>{rest.join(":")}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// Ảnh tư liệu dẫn chứng: khung ảnh trắng rơi xuống, zoom/pan chậm kiểu phim tài liệu, tên + giấy phép bên dưới.
const Framed: React.FC<{ src: string; name?: string; credit?: string; color?: boolean; w: number; h: number; rot: number; delay: number; pan: number }> = ({ src: file, name, credit, color, w, h, rot, delay, pan }) => {
  const frame = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const f = frame - delay * fps;
  if (f < 0) return null;
  const sp = spring({ frame: f, fps, config: { damping: 13, mass: 0.7 } });
  const t = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  return (
    <div style={{ transform: `translateY(${(1 - sp) * -260}px) rotate(${rot * (1.6 - 0.6 * sp)}deg) scale(${0.85 + 0.15 * sp})`, opacity: Math.min(1, sp * 1.4), display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ width: w, height: h, background: "#fff", padding: 16, boxShadow: "0 24px 60px rgba(0,0,0,.6)", border: "4px solid #111" }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden", background: "#222" }}>
          <Img src={src(file)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + 0.12 * t}) translate(${pan * (t - 0.5) * 30}px, ${-(t - 0.5) * 18}px)`, filter: color ? "contrast(1.05)" : "grayscale(1) contrast(1.12) sepia(.15)" }} />
        </div>
      </div>
      {name && <div style={{ background: YEL, color: INK, fontFamily: fonts.round, fontWeight: 700, fontSize: 54, padding: "6px 26px 8px", borderRadius: 14, border: `5px solid ${INK}`, marginTop: -40, zIndex: 2, transform: `rotate(${-rot / 2}deg)` }}>{name}</div>}
      {credit && <div style={{ fontFamily: fonts.ui, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,.85)", textShadow: "0 2px 6px #000", maxWidth: w, textAlign: "center" }}>{credit}</div>}
    </div>
  );
};
const PhotoS: React.FC<{ s: Scene }> = ({ s }) => {
  const imgs = s.images?.length ? s.images : s.image ? [{ src: s.image, name: s.name, credit: s.credit, color: s.color }] : [];
  const two = imgs.length > 1, tall = s.side === "center" ? false : true;
  return (
    <AbsoluteFill style={{ justifyContent: two ? "center" : "flex-start", alignItems: two ? "flex-start" : "center", paddingTop: two ? 250 : 230, flexDirection: two ? "row" : "column", gap: two ? 30 : 0, paddingLeft: two ? 40 : 0, paddingRight: two ? 40 : 0 }}>
      {imgs.map((im, i) => (
        <Framed key={i} src={im.src} name={im.name} credit={im.credit} color={im.color} w={two ? 470 : tall ? 620 : 940} h={two ? 560 : tall ? 700 : 600} rot={two ? (i ? 3 : -3) : (s.rotate ?? -2)} delay={i * 0.35} pan={i ? -1 : 1} />
      ))}
    </AbsoluteFill>
  );
};

const Backdrop: React.FC<{ s: Scene }> = ({ s }) => {
  if (s.bg) return <AbsoluteFill><Img src={src(s.bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
  if (s.set) return <Set3D s={s.set} />;
  if (s.map) return <MapLayer map={s.map} terrain dim={s.type === "map" ? 0 : s.type === "photo" || s.type === "portrait" ? 0.55 : 0.35} />;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #2d6f85 0%, #0f2a3a 100%)" }} />;
};

const BODY: Record<string, React.FC<{ s: Scene }> | undefined> = { stat: Stat, card: Card, chat: Chat, photo: PhotoS, portrait: PhotoS };

export const ShortScene: React.FC<{ s: Scene }> = ({ s }) => {
  if (s.type === "clip") return <AbsoluteFill><OffthreadVideo src={src(s.src!)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
  const Body = BODY[s.type];
  return (
    <AbsoluteFill style={{ background: "#0f2a3a" }}>
      <Backdrop s={s} />
      {Body && <Body s={s} />}
      <DoodleCast items={s.cast} props={s.props} />
      <SOverlays items={s.overlays} />
      <Captions s={s} />
    </AbsoluteFill>
  );
};

// Bìa Short (1080×1920): bản đồ vệ tinh + chữ hook khổng lồ + nhân vật. Đây cũng là khung hình đầu của video.
export type ShortThumbProps = { style: "short"; set?: Scene["set"]; map?: Scene["map"]; bg?: string; text: string; highlight?: string; size?: number; textTop?: number; cast?: Scene["cast"]; props?: Scene["props"] };
export const ShortThumb: React.FC<ShortThumbProps> = ({ set, map, bg, text, highlight, size = 150, textTop = 260, cast, props }) => {
  const i = highlight ? text.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const parts = i < 0 ? [text, "", ""] : [text.slice(0, i), text.slice(i, i + highlight!.length), text.slice(i + highlight!.length)];
  return (
    <AbsoluteFill style={{ background: "#0f2a3a" }}>
      {set ? <Set3D s={set} /> : bg ? <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : map ? <MapLayer map={map} terrain /> : null}
      <DoodleCast items={cast} props={props} still />
      <div style={{ position: "absolute", left: 50, right: 50, top: textTop, textAlign: "center", fontFamily: fonts.round, fontWeight: 700, fontSize: size, lineHeight: 1.02, color: "#fff", ...stroke(Math.round(size / 6)), textShadow: "0 14px 0 rgba(0,0,0,.35)", whiteSpace: "pre-wrap" }}>
        {parts[0]}{parts[1] && <span style={{ color: fill(YEL) }}>{parts[1]}</span>}{parts[2]}
      </div>
    </AbsoluteFill>
  );
};
