import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import land from "../assets/land.png";
import { colors, fonts } from "../theme";
import type { Scene } from "../types";
import { MapLayer } from "./MapLayer";
import { Credit, Headline } from "./Overlays";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const src = (p: string) => (/^https?:/.test(p) ? p : staticFile(p));

// Nền cho cảnh không phải bản đồ: bản đồ làm mờ (nếu có `map`) hoặc nền tối có vân.
export const Backdrop: React.FC<{ s: Scene }> = ({ s }) =>
  s.map ? <MapLayer map={s.map} dim={0.5} /> : (
    <AbsoluteFill style={{ background: "#0a0b0d" }}>
      <AbsoluteFill style={{ backgroundImage: `url(${land})`, backgroundSize: "1500px", opacity: 0.16 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,.85) 100%)" }} />
    </AbsoluteFill>
  );

const Tape: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div style={{ position: "absolute", width: 150, height: 44, background: "rgba(222,214,190,.78)", boxShadow: "0 2px 5px rgba(0,0,0,.35)", ...style }} />
);

export const Photo: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 15, mass: 0.7 } });
  const rot = s.rotate ?? (s.side === "right" ? 2.5 : -3);
  const zoom = 1 + 0.045 * (frame / durationInFrames);
  const side = s.side ?? "left";
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: side === "left" ? "flex-start" : side === "right" ? "flex-end" : "center", padding: "0 110px" }}>
      <div style={{ position: "relative", transform: `translateY(${(1 - sp) * 90}px) rotate(${rot * sp}deg) scale(${(0.9 + 0.1 * sp) * zoom})`, opacity: Math.min(1, sp * 1.6),
        background: colors.paper, padding: "26px 26px 30px", boxShadow: "0 30px 80px rgba(0,0,0,.75), 0 0 0 1px rgba(0,0,0,.4)" }}>
        <Tape style={{ left: -52, top: -14, transform: "rotate(-38deg)" }} />
        <Tape style={{ right: -52, bottom: -14, transform: "rotate(-38deg)" }} />
        <div style={{ border: "3px solid #111", overflow: "hidden", lineHeight: 0 }}>
          <Img src={src(s.image!)} style={{ display: "block", maxWidth: side === "center" ? 1300 : 1020, maxHeight: 720, filter: s.color ? "contrast(1.05)" : "grayscale(1) contrast(1.12) brightness(.96)" }} />
        </div>
      </div>
      <Credit text={s.credit} ai={s.ai} />
    </AbsoluteFill>
  );
};

export const Portrait: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 16, mass: 0.8 } });
  const right = (s.side ?? "right") === "right";
  const o = 7, outline = [[o, 0], [-o, 0], [0, o], [0, -o], [o * .7, o * .7], [-o * .7, o * .7], [o * .7, -o * .7], [-o * .7, -o * .7]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(" ");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: right ? "flex-end" : "flex-start", padding: "0 130px" }}>
      <div style={{ transform: `translateY(${(1 - sp) * 140}px)`, opacity: Math.min(1, sp * 1.5), display: "flex", flexDirection: "column", alignItems: "center", marginBottom: s.cutout ? 0 : 120 }}>
        {s.cutout ? (
          <div style={{ filter: outline }}><Img src={src(s.image!)} style={{ display: "block", maxHeight: 860, maxWidth: 820, filter: s.color ? undefined : "grayscale(1) contrast(1.15)" }} /></div>
        ) : (
          <div style={{ border: "10px solid #fff", boxShadow: "0 30px 80px rgba(0,0,0,.8)", lineHeight: 0 }}>
            <Img src={src(s.image!)} style={{ display: "block", maxHeight: 700, maxWidth: 640, filter: s.color ? undefined : "grayscale(1) contrast(1.15)" }} />
          </div>
        )}
        {s.name && (
          <div style={{ marginTop: s.cutout ? -70 : -34, zIndex: 2, textAlign: "center" }}>
            <div style={{ background: colors.yellow, color: colors.ink, fontFamily: fonts.head, fontWeight: 700, fontSize: 54, padding: "4px 26px", textTransform: "uppercase", letterSpacing: 1 }}>{s.name}</div>
            {s.role && <div style={{ background: "rgba(12,12,12,.92)", color: colors.text, fontFamily: fonts.type, fontSize: 30, padding: "10px 18px 5px", letterSpacing: 2, textTransform: "uppercase" }}>{s.role}</div>}
          </div>
        )}
      </div>
      <Credit text={s.credit} ai={s.ai} />
    </AbsoluteFill>
  );
};

export const Quote: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const a = interpolate(frame, [fps * 0.9, fps * 1.3], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 190px", textAlign: "center", gap: 46 }}>
      <div style={{ fontFamily: fonts.head, fontSize: 220, lineHeight: 0.5, color: colors.yellow, height: 80 }}>“</div>
      <Headline o={{ kind: "headline", text: s.text ?? "", highlight: s.highlight, size: (s.text ?? "").length > 90 ? 70 : 92 }} />
      {s.author && <div style={{ opacity: a, fontFamily: fonts.type, fontSize: 40, letterSpacing: 4, color: colors.text, textTransform: "uppercase", background: "rgba(12,12,12,.9)", padding: "14px 26px 8px" }}>— {s.author}</div>}
    </AbsoluteFill>
  );
};

export const Stat: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const p = interpolate(frame, [4, fps * 1.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = (s.value ?? 0) * p, decimals = Number.isInteger(s.value) ? 0 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26 }}>
      <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 290, lineHeight: 1, color: colors.yellow, textShadow: "0 10px 50px rgba(0,0,0,.9)", fontVariantNumeric: "tabular-nums" }}>
        {s.prefix}{v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{s.suffix}
      </div>
      {s.label && <div style={{ opacity: interpolate(frame, [10, 22], [0, 1], clamp), background: "rgba(12,12,12,.92)", color: colors.text, fontFamily: fonts.type, fontSize: 50, letterSpacing: 4, padding: "18px 34px 10px", textTransform: "uppercase" }}>{s.label}</div>}
    </AbsoluteFill>
  );
};

export const Timeline: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps, width } = useVideoConfig();
  const ev = s.events ?? [], x0 = 330, x1 = width - 330;
  const line = interpolate(frame, [0, fps * 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shown = ev.filter((e, i) => frame >= (e.at ?? i * 0.8) * fps).length;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: x0, top: 540, height: 6, width: (x1 - x0) * line, background: colors.text }} />
      {ev.map((e, i) => {
        const f = frame - (e.at ?? i * 0.8) * fps;
        if (f < 0) return null;
        const a = interpolate(f, [0, 10], [0, 1], clamp), x = ev.length === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (ev.length - 1), cur = i === shown - 1, up = i % 2 === 0;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 543, opacity: a }}>
            <div style={{ position: "absolute", left: -17, top: -17, width: 34, height: 34, borderRadius: 17, background: cur ? colors.yellow : colors.text, border: "5px solid #0a0b0d" }} />
            <div style={{ position: "absolute", left: 0, [up ? "bottom" : "top"]: 46, transform: `translateX(-50%) translateY(${(1 - a) * (up ? 16 : -16)}px)`, textAlign: "center", width: 460 }}>
              <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 124, lineHeight: 1.05, color: cur ? colors.yellow : "#fff" }}>{e.year}</div>
              <div style={{ fontFamily: fonts.type, fontSize: 40, letterSpacing: 2, lineHeight: 1.3, color: colors.text, textTransform: "uppercase", marginTop: 10 }}>{e.label}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Chapter: React.FC<{ s: Scene }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const a = interpolate(frame, [0, 12], [0, 1], clamp), bar = interpolate(frame, [6, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, opacity: out }}>
      {s.number && <div style={{ opacity: a, fontFamily: fonts.type, fontSize: 46, letterSpacing: 12, color: colors.yellow, textTransform: "uppercase" }}>{s.number}</div>}
      <div style={{ opacity: a, transform: `translateY(${(1 - a) * 24}px)`, fontFamily: fonts.head, fontWeight: 700, fontSize: 132, lineHeight: 1.08, color: "#fff", textTransform: "uppercase", textAlign: "center", maxWidth: 1500 }}>{s.title}</div>
      <div style={{ height: 8, width: 420 * bar, background: colors.yellow }} />
      {s.subtitle && <div style={{ opacity: interpolate(frame, [fps * 0.6, fps], [0, 1], clamp), fontFamily: fonts.type, fontSize: 40, letterSpacing: 4, color: colors.text, textTransform: "uppercase" }}>{s.subtitle}</div>}
    </AbsoluteFill>
  );
};

export const Clip: React.FC<{ s: Scene }> = ({ s }) => (
  <AbsoluteFill><OffthreadVideo src={src(s.src!)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>
);
