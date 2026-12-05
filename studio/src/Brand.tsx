import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import land from "./assets/land.png";
import { MapLayer } from "./scenes/MapLayer";
import { colors, fonts } from "./theme";
import type { Actor, MapProps } from "./types";
import { Cast } from "./scenes/Toon";
import { DoodleThumb } from "./doodle/DoodleScene";

export type Channel = { name: string; highlight: string; tagline: string; sub?: string };
export type ThumbProps = { map: MapProps; text: string; highlight?: string; stamp?: string; stampAt?: [number, number]; image?: string; side?: "left" | "right"; size?: number; cast?: Actor[]; textPos?: React.CSSProperties; dim?: number };

const Name: React.FC<{ c: Channel; size: number; stack?: boolean }> = ({ c, size, stack }) => {
  const i = c.name.indexOf(c.highlight), a = i < 0 ? c.name : c.name.slice(0, i).trim(), b = i < 0 ? "" : c.highlight;
  return (
    <div style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: "#fff", textTransform: "uppercase", textAlign: "center", letterSpacing: 2, whiteSpace: stack ? "normal" : "nowrap" }}>
      {a}{stack ? <br /> : " "}{b && <span style={{ background: colors.yellow, color: colors.ink, padding: `0 ${size * 0.14}px`, display: "inline-block", marginTop: stack ? size * 0.08 : 0 }}>{b}</span>}
    </div>
  );
};
const Dark: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#0a0b0d" }}>
    <AbsoluteFill style={{ backgroundImage: `url(${land})`, backgroundSize: "1400px", opacity: 0.2 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,.8) 100%)" }} />
    {children}
  </AbsoluteFill>
);

// Thumbnail video: bản đồ + chữ lớn 2–4 từ + dấu đóng + chân dung. Render 1920×1080 rồi thu về 1280×720.
export const Thumb: React.FC<ThumbProps> = (props) => (props as any).style === "net-ve-tay" ? <DoodleThumb {...(props as any)} /> : <ThumbDark {...props} />;
const ThumbDark: React.FC<ThumbProps> = ({ map, text, highlight, stamp, stampAt = [50, 40], image, side = "right", size = 210, cast, textPos, dim }) => {
  const i = highlight ? text.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const parts = i < 0 ? ["", text, ""] : [text.slice(0, i), text.slice(i, i + highlight!.length), text.slice(i + highlight!.length)];
  return (
    <AbsoluteFill>
      <MapLayer map={map} dim={dim} />
      {stamp && (
        <div style={{ position: "absolute", left: `${stampAt[0]}%`, top: `${stampAt[1]}%`, transform: "translate(-50%,-50%) rotate(-11deg)", border: `16px solid ${colors.red}`, color: colors.red, fontFamily: fonts.head, fontWeight: 700, fontSize: size * 0.95, lineHeight: 1, padding: "8px 44px 18px", whiteSpace: "nowrap", letterSpacing: 10, textTransform: "uppercase", background: "rgba(10,10,10,.35)", textShadow: "0 0 30px rgba(0,0,0,.6)", boxShadow: "0 0 60px rgba(0,0,0,.5)" }}>{stamp}</div>
      )}
      {image && (
        <div style={{ position: "absolute", [side]: 70, bottom: 0, border: "14px solid #fff", borderBottom: "none", boxShadow: "0 0 90px rgba(0,0,0,.9)", lineHeight: 0 }}>
          <Img src={staticFile(image)} style={{ display: "block", height: 800 }} />
        </div>
      )}
      <Cast items={cast} still />
      <div style={{ position: "absolute", ...(textPos ?? { [side === "right" ? "left" : "right"]: 60, bottom: 60 }), fontFamily: fonts.head, fontWeight: 700, fontSize: size, lineHeight: 1.22, textTransform: "uppercase", color: "#fff", textShadow: "0 8px 40px #000, 0 0 8px #000", maxWidth: image ? 1080 : 1700 }}>
        {parts[0]}<span style={{ background: colors.yellow, color: colors.ink, textShadow: "none", padding: "0 26px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{parts[1]}</span>{parts[2]}
      </div>
    </AbsoluteFill>
  );
};

// Ảnh đại diện 800×800: biểu tượng tấm bản đồ gấp ba, có đường biên giới "dịch chuyển" cắt ngang.
// Chỉ dùng hình khối lớn để vẫn nhận ra ở cỡ 40px; YouTube cắt tròn nên mọi thứ nằm trong vòng tròn bán kính ~300.
export const Avatar: React.FC<{ channel: Channel }> = () => {
  const Y = colors.yellow, Y2 = "#d9a81c", INK = "#0d0d0d";
  // ba tấm của bản đồ gấp (trái thấp – giữa cao – phải thấp)
  const panels = [
    { pts: "190,250 330,200 330,600 190,650", fill: Y },
    { pts: "330,200 470,250 470,650 330,600", fill: Y2 },
    { pts: "470,250 610,200 610,600 470,650", fill: Y },
  ];
  // đường biên giới zigzag đi theo nếp gấp
  const border = "M190 470 L262 418 L330 452 L400 372 L470 430 L542 352 L610 388";
  return (
    <AbsoluteFill style={{ background: "#0b0c0f" }}>
      <AbsoluteFill style={{ backgroundImage: `url(${land})`, backgroundSize: "900px", opacity: 0.22 }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.75) 100%)" }} />
      <svg width={800} height={800} viewBox="0 0 800 800" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="map">{panels.map((p, i) => <polygon key={i} points={p.pts} />)}</clipPath>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#000" floodOpacity="0.65" /></filter>
        </defs>
        <g filter="url(#sh)">{panels.map((p, i) => <polygon key={i} points={p.pts} fill={p.fill} />)}</g>
        {/* phần lãnh thổ phía trên đường biên tô đỏ — "bản đồ đang đổi màu" */}
        <g clipPath="url(#map)">
          <path d={border + " L610 150 L190 150 Z"} fill={colors.red} opacity={0.92} />
          <path d={border} fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        {/* nếp gấp */}
        <line x1={330} y1={200} x2={330} y2={600} stroke={INK} strokeOpacity={0.28} strokeWidth={6} />
        <line x1={470} y1={250} x2={470} y2={650} stroke={INK} strokeOpacity={0.28} strokeWidth={6} />
        {/* ghim thành phố */}
        <circle cx={400} cy={520} r={34} fill={INK} />
        <circle cx={400} cy={520} r={15} fill="#fff" />
      </svg>
    </AbsoluteFill>
  );
};

// Banner 2560×1440; vùng an toàn hiển thị trên mọi thiết bị là 1546×423 ở chính giữa
export const Banner: React.FC<{ channel: Channel }> = ({ channel }) => (
  <AbsoluteFill>
    <MapLayer map={{ view: [[-100, 12], [45, 66]], highlights: [{ names: ["United States of America"], color: "blue" }, { names: ["France", "Germany", "Italy"], color: "red" }] }} dim={0.45} />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26 }}>
      <Name c={channel} size={170} />
      <div style={{ fontFamily: fonts.type, fontSize: 52, letterSpacing: 8, color: colors.yellow, textTransform: "uppercase" }}>{channel.tagline}</div>
      {channel.sub && <div style={{ fontFamily: fonts.ui, fontWeight: 500, fontSize: 38, color: colors.text, opacity: 0.9 }}>{channel.sub}</div>}
    </AbsoluteFill>
  </AbsoluteFill>
);
