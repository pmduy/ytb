import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../theme";
import type { Overlay, Pos } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Bar: React.FC<{ o: Overlay }> = ({ o }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const f = frame - (o.at ?? 0) * fps;
  if (f < 0) return null;
  const yellow = o.kind === "yellow";
  const wipe = interpolate(f, [0, 9], [100, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const chars = Math.floor(interpolate(f, [3, 3 + Math.min(28, o.text.length * 0.55)], [0, o.text.length], clamp));
  return (
    <div style={{ clipPath: `inset(0 ${wipe}% 0 0)`, background: yellow ? colors.yellow : "rgba(12,12,12,0.9)", color: yellow ? colors.ink : colors.text,
      fontFamily: fonts.type, fontSize: o.size ?? 46, letterSpacing: 3, textTransform: "uppercase", padding: "16px 28px 10px", lineHeight: 1.25,
      border: yellow ? "none" : "1px solid rgba(255,255,255,.14)", boxShadow: "0 8px 30px rgba(0,0,0,.55)", maxWidth: 1250, whiteSpace: "pre-wrap" }}>
      <span>{o.text.slice(0, chars)}</span><span style={{ opacity: 0 }}>{o.text.slice(chars)}</span>
    </div>
  );
};

export const Headline: React.FC<{ o: Overlay }> = ({ o }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const f = frame - (o.at ?? 0) * fps;
  if (f < 0) return null;
  const i = o.highlight ? o.text.toLowerCase().indexOf(o.highlight.toLowerCase()) : -1;
  const parts = i < 0 ? [o.text, "", ""] : [o.text.slice(0, i), o.text.slice(i, i + o.highlight!.length), o.text.slice(i + o.highlight!.length)];
  const inn = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sweep = interpolate(f, [8, 22], [0, 100], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ opacity: inn, transform: `translateY(${(1 - inn) * 22}px)`, fontFamily: fonts.head, fontWeight: 700, fontSize: o.size ?? 86, lineHeight: 1.18,
      color: "#fff", textTransform: "uppercase", letterSpacing: 1, textShadow: "0 4px 22px rgba(0,0,0,.95), 0 0 4px #000", maxWidth: 1500 }}>
      {parts[0]}
      {parts[1] && (
        <span style={{ backgroundImage: `linear-gradient(${colors.yellow},${colors.yellow})`, backgroundRepeat: "no-repeat", backgroundSize: `${sweep}% 100%`,
          color: sweep > 55 ? colors.ink : "#fff", textShadow: sweep > 55 ? "none" : undefined, padding: "0 12px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
          {parts[1]}
        </span>
      )}
      {parts[2]}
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

export const Overlays: React.FC<{ items?: Overlay[] }> = ({ items }) => {
  if (!items?.length) return null;
  const groups = new Map<Pos, Overlay[]>();
  for (const o of items) { const p = o.pos ?? "bottom-left"; groups.set(p, [...(groups.get(p) ?? []), o]); }
  return (
    <>
      {[...groups].map(([pos, os]) => (
        <AbsoluteFill key={pos} style={{ padding: "80px 90px 110px", display: "flex", flexDirection: "column", gap: 22, ...POS[pos] }}>
          {os.map((o, i) => (o.kind === "headline" ? <Headline key={i} o={o} /> : <Bar key={i} o={o} />))}
        </AbsoluteFill>
      ))}
    </>
  );
};

export const Credit: React.FC<{ text?: string; ai?: boolean }> = ({ text, ai }) =>
  text || ai ? (
    <div style={{ position: "absolute", right: 28, bottom: 22, fontFamily: fonts.ui, fontWeight: 500, fontSize: 20, color: "rgba(255,255,255,.62)", textShadow: "0 1px 4px #000" }}>
      {[ai ? "AI-generated illustration" : null, text].filter(Boolean).join(" · ")}
    </div>
  ) : null;
