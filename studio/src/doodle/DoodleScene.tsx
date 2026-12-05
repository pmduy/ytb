import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MapLayer } from "../scenes/MapLayer";
import { fill, fonts } from "../theme";
import type { Overlay, Pos, Scene } from "../types";
import { BROWN, DoodleCast, INK } from "./Figures";

// Phong cách "Nét Vẽ Tay": nền giấy trắng, bản đồ cổ, chữ hoạt hình nâu đỏ viền trắng, thanh chủ đề "#8 …" trên cùng.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const src = (p: string) => (/^https?:/.test(p) ? p : staticFile(p));
export const PAPER = "#fbfaf6";
const outline = (w: number, c = "#fff") => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" }) as React.CSSProperties;

const pop = (f: number, fps: number) => spring({ frame: f, fps, config: { damping: 12, mass: 0.55 } });

const TopicBar: React.FC<{ text?: string }> = ({ text }) => text ? (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74, background: "#fff", borderBottom: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: fonts.round, fontWeight: 700, fontSize: 44, letterSpacing: 1.5, color: INK, textTransform: "uppercase", zIndex: 5 }}>{text}</div>
) : null;

// overlay: caption = ngày/thời điểm vàng viền đen · headline = chữ to nâu đỏ viền trắng · yellow = nhãn tay trên băng giấy
const DText: React.FC<{ o: Overlay }> = ({ o }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const f = frame - (o.at ?? 0) * fps;
  if (f < 0) return null;
  const sp = pop(f, fps);
  if (o.kind === "caption") return <div style={{ transform: `scale(${sp})`, transformOrigin: "left center", fontFamily: fonts.doodle, fontSize: o.size ?? 64, color: "#f2c230", ...outline(12, INK), whiteSpace: "pre-wrap", lineHeight: 1.05 }}>{o.text}</div>;
  if (o.kind === "yellow") return <div style={{ transform: `scale(${sp}) rotate(-1.5deg)`, background: "#fffbe8", border: `4px solid ${INK}`, padding: "8px 22px 10px", fontFamily: fonts.hand, fontSize: o.size ?? 48, color: INK, whiteSpace: "pre-wrap", boxShadow: "6px 6px 0 rgba(0,0,0,.18)" }}>{o.text}</div>;
  const i = o.highlight ? o.text.toLowerCase().indexOf(o.highlight.toLowerCase()) : -1;
  const parts = i < 0 ? [o.text, "", ""] : [o.text.slice(0, i), o.text.slice(i, i + o.highlight!.length), o.text.slice(i + o.highlight!.length)];
  return (
    <div style={{ transform: `scale(${sp})`, fontFamily: fonts.doodle, fontSize: o.size ?? 104, lineHeight: 1.04, color: BROWN, ...outline(16), maxWidth: 1600, whiteSpace: "pre-wrap" }}>
      {parts[0]}{parts[1] && <span style={{ color: "#c8322b", textDecoration: "underline", textDecorationThickness: 10, textUnderlineOffset: 12 }}>{parts[1]}</span>}{parts[2]}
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
const DOverlays: React.FC<{ items?: Overlay[]; topic: boolean }> = ({ items, topic }) => {
  if (!items?.length) return null;
  const groups = new Map<Pos, Overlay[]>();
  for (const o of items) { const p = o.pos ?? "top-left"; groups.set(p, [...(groups.get(p) ?? []), o]); }
  return <>{[...groups].map(([pos, os]) => (
    <AbsoluteFill key={pos} style={{ padding: `${topic ? 110 : 56}px 70px 60px`, display: "flex", flexDirection: "column", gap: 18, ...POS[pos] }}>
      {os.map((o, i) => <DText key={i} o={o} />)}
    </AbsoluteFill>))}</>;
};

const Backdrop: React.FC<{ s: Scene }> = ({ s }) => {
  if (s.bg) return <AbsoluteFill><Img src={src(s.bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
  if (s.type === "map" && s.map) return <MapLayer map={s.map} paper />;
  if (s.type === "card") return <AbsoluteFill style={{ background: "#0e0e0e" }} />;
  return <AbsoluteFill style={{ background: PAPER }} />;
};

const Chapter: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const a = pop(frame, fps), b = pop(frame - 8, fps);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 6, paddingTop: 40 }}>
      {s.number && <div style={{ transform: `scale(${a})`, fontFamily: fonts.doodle, fontSize: 230, lineHeight: 1, color: BROWN, ...outline(18) }}>{s.number}</div>}
      <div style={{ transform: `scale(${b})`, fontFamily: fonts.doodle, fontSize: 120, lineHeight: 1.05, color: INK, textAlign: "center", maxWidth: 1500 }}>{s.title}</div>
      {s.subtitle && <div style={{ opacity: interpolate(frame, [fps * 0.5, fps * 0.9], [0, 1], clamp), fontFamily: fonts.hand, fontSize: 56, color: "#555" }}>{s.subtitle}</div>}
    </AbsoluteFill>
  );
};

const Stat: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const p = interpolate(frame, [4, fps * 1.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = (s.value ?? 0) * p, dec = Number.isInteger(s.value) ? 0 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: fonts.doodle, fontSize: 250, lineHeight: 1, color: BROWN, ...outline(20), fontVariantNumeric: "tabular-nums", zIndex: 2 }}>
        {s.prefix}{v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}{s.suffix}
      </div>
      {s.label && <div style={{ opacity: interpolate(frame, [10, 22], [0, 1], clamp), fontFamily: fonts.hand, fontSize: 62, color: INK, background: "rgba(255,255,255,.85)", padding: "0 20px", zIndex: 2 }}>{s.label}</div>}
    </AbsoluteFill>
  );
};

const Card: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <div style={{ opacity: interpolate(frame, [0, 8], [0, 1], clamp), fontFamily: fonts.round, fontWeight: 600, fontSize: s.size ?? 110, color: "#fff", textAlign: "center", maxWidth: 1500, lineHeight: 1.15, whiteSpace: "pre-wrap" }}>{s.text}</div>
    {s.subtitle && <div style={{ opacity: interpolate(frame, [fps * 0.6, fps], [0, 1], clamp), fontFamily: fonts.hand, fontSize: 52, color: "#bbb", marginTop: 24 }}>{s.subtitle}</div>}
  </AbsoluteFill>;
};

// câu trích: tờ giấy cũ ghim giữa màn hình
const Quote: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const a = pop(frame, fps);
  const left = !!s.cast?.length && (s.cast[0].x ?? 50) > 55;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: left ? "flex-start" : s.cast?.length ? "flex-end" : "center", padding: "90px 140px 40px" }}>
      <div style={{ transform: `scale(${a}) rotate(-2deg)`, background: "#f3e6c4", border: `6px solid ${INK}`, borderRadius: 10, padding: "44px 56px 36px", maxWidth: s.cast?.length ? 980 : 1360, boxShadow: "10px 12px 0 rgba(0,0,0,.15)" }}>
        <div style={{ fontFamily: fonts.hand, fontSize: (s.text ?? "").length > 90 ? 64 : 78, lineHeight: 1.18, color: INK }}>“{s.text}”</div>
        {s.author && <div style={{ fontFamily: fonts.hand, fontSize: 40, color: BROWN, marginTop: 22, textAlign: "right" }}>— {s.author}</div>}
      </div>
    </AbsoluteFill>
  );
};

// dòng thời gian: thanh vàng dày, vạch mốc, nhãn viết tay
const Timeline: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps, width } = useVideoConfig();
  const ev = s.events ?? [], x0 = 420, x1 = width - 180, y = 640;
  const line = interpolate(frame, [0, fps * 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: x0, top: y - 14, height: 28, width: (x1 - x0) * line, background: "#f2c230", border: `4px solid ${INK}`, borderRadius: 4 }} />
      {ev.map((e, i) => {
        const f = frame - (e.at ?? i * 0.8) * fps; if (f < 0) return null;
        const a = pop(f, fps), x = ev.length === 1 ? (x0 + x1) / 2 : x0 + 60 + ((x1 - x0 - 120) * i) / (ev.length - 1);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${a})` }}>
            <div style={{ position: "absolute", left: -4, top: -110, width: 8, height: 110, background: INK }} />
            <div style={{ position: "absolute", left: 0, top: -250, transform: "translateX(-50%)", textAlign: "center", width: 420 }}>
              <div style={{ fontFamily: fonts.doodle, fontSize: 84, color: BROWN, lineHeight: 1, ...outline(10) }}>{e.year}</div>
              <div style={{ fontFamily: fonts.hand, fontSize: 44, color: INK }}>{e.label}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// bảng đen đánh số, các dòng hiện dần
const List: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const items = s.items ?? [];
  return (
    <AbsoluteFill style={{ background: "#2f3a33" }}>
      <AbsoluteFill style={{ border: "22px solid #6b4a2a", boxShadow: "inset 0 0 120px rgba(0,0,0,.5)" }} />
      <div style={{ position: "absolute", left: 120, top: s.topic ? 130 : 90, right: 120 }}>
        {items.map((t, i) => {
          const f = frame - (i * 0.55 + 0.2) * fps;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 34, height: 104, borderBottom: "3px solid rgba(255,255,255,.55)" }}>
              <div style={{ width: 70, height: 70, border: "4px solid #eee", fontFamily: fonts.round, fontWeight: 600, fontSize: 46, color: "#eee", display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
              <div style={{ fontFamily: fonts.hand, fontSize: 56, color: (s.highlight && t.includes(s.highlight)) ? "#f2c230" : "#f1f1ea", opacity: interpolate(f, [0, 8], [0, 1], clamp) }}>{t}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Photo: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const a = pop(frame, fps), side = s.side ?? "left";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: side === "left" ? "flex-start" : side === "right" ? "flex-end" : "center", padding: "90px 120px 40px" }}>
      <div style={{ transform: `scale(${a})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ border: `6px solid ${INK}`, lineHeight: 0, background: "#fff" }}>
          <Img src={src(s.image!)} style={{ display: "block", maxWidth: side === "center" ? 1300 : 960, maxHeight: 700, filter: s.color ? undefined : "grayscale(1) contrast(1.1)" }} />
        </div>
        {s.name && <div style={{ fontFamily: fonts.doodle, fontSize: 64, color: BROWN, ...outline(10) }}>{s.name}</div>}
      </div>
      {(s.credit || s.ai) && <div style={{ position: "absolute", right: 24, bottom: 16, fontFamily: fonts.ui, fontSize: 20, color: "#777" }}>{[s.ai ? "AI-generated illustration" : null, s.credit].filter(Boolean).join(" · ")}</div>}
    </AbsoluteFill>
  );
};

const BODY: Record<string, React.FC<{ s: Scene }> | undefined> = { chapter: Chapter, stat: Stat, card: Card, quote: Quote, timeline: Timeline, list: List, photo: Photo, portrait: Photo };

export const DoodleScene: React.FC<{ s: Scene }> = ({ s }) => {
  if (s.type === "clip") return <AbsoluteFill><OffthreadVideo src={src(s.src!)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
  const Body = BODY[s.type];
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Backdrop s={s} />
      {Body && <Body s={s} />}
      <DoodleCast items={s.cast} props={s.props} />
      <DOverlays items={s.overlays} topic={!!s.topic} />
      <TopicBar text={s.topic} />
    </AbsoluteFill>
  );
};

// Thumbnail "Nét Vẽ Tay": nền bản đồ cổ/giấy, chữ trắng tròn viền đen rất dày, nhân vật to.
export type DoodleThumbProps = { style: "net-ve-tay"; map?: Scene["map"]; bg?: string; text: string; highlight?: string; size?: number; textPos?: React.CSSProperties; cast?: Scene["cast"]; props?: Scene["props"] };
export const DoodleThumb: React.FC<DoodleThumbProps> = ({ map, bg, text, highlight, size = 190, textPos, cast, props }) => {
  const i = highlight ? text.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const parts = i < 0 ? [text, "", ""] : [text.slice(0, i), text.slice(i, i + highlight!.length), text.slice(i + highlight!.length)];
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {bg ? <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : map ? <MapLayer map={map} paper /> : null}
      <DoodleCast items={cast} props={props} still />
      <div style={{ position: "absolute", left: 70, bottom: 70, maxWidth: 1250, ...textPos, fontFamily: fonts.round, fontWeight: 700, fontSize: size, lineHeight: 1.02, color: "#fff",
        WebkitTextStroke: `${Math.round(size / 7)}px ${INK}`, paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.25)", whiteSpace: "pre-wrap" }}>
        {parts[0]}{parts[1] && <span style={{ color: fill("#f2c230") }}>{parts[1]}</span>}{parts[2]}
      </div>
    </AbsoluteFill>
  );
};
