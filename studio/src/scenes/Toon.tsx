import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fill, fonts } from "../theme";
import type { Actor } from "../types";

// "Pin people": nhân vật hoạt hình riêng của kênh — đầu tròn, thân hình chiếc ghim bản đồ.
// Vẽ hoàn toàn bằng SVG nên không cần ảnh, không vướng bản quyền, đổi mũ/màu/đạo cụ bằng JSON.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#15161a", SKIN = "#f6f1e4";
const K = 1.35;                 // px cho mỗi đơn vị SVG khi scale = 1 → nhân vật cao ~570px
const VB = { x: -110, y: -60, w: 520, h: 490 }, FEET = { x: 150, y: 405 }, HEAD = { x: 150, y: 110, r: 88 };
const stroke = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const Hat: React.FC<{ kind?: string }> = ({ kind }) => {
  switch (kind) {
    case "crown": return <path d="M82 62 L74 -8 L112 28 L150 -22 L188 28 L226 -8 L218 62 Z" fill={colors.yellow} {...stroke} />;
    case "spike": return (<g>
      <path d="M150 -42 L138 18 L162 18 Z" fill="#d9b23a" {...stroke} strokeWidth={7} />
      <path d="M66 78 Q66 12 150 12 Q234 12 234 78 Z" fill="#2a2d33" {...stroke} />
      <path d="M52 80 L248 80" {...stroke} strokeWidth={13} /><circle cx={150} cy={52} r={11} fill="#d9b23a" stroke={INK} strokeWidth={5} /></g>);
    case "ushanka": return (<g>
      <path d="M58 92 Q52 10 150 8 Q248 10 242 92 Z" fill="#6f6257" {...stroke} />
      <path d="M52 70 L52 150 Q70 160 86 146 L86 70 Z" fill="#8d7f72" {...stroke} /><path d="M248 70 L248 150 Q230 160 214 146 L214 70 Z" fill="#8d7f72" {...stroke} />
      <path d="M150 30 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z" fill={colors.red} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>);
    case "tophat": return (<g><path d="M96 58 L100 -52 L200 -52 L204 58 Z" fill="#1c1d22" {...stroke} /><path d="M97 30 L203 30" stroke={colors.red} strokeWidth={14} /><path d="M56 60 L244 60" {...stroke} strokeWidth={15} /></g>);
    case "fez": return (<g><path d="M104 54 L116 -30 L184 -30 L196 54 Z" fill="#b3261e" {...stroke} /><path d="M150 -30 Q196 -34 204 20" fill="none" {...stroke} strokeWidth={6} /><circle cx={204} cy={26} r={8} fill={INK} /></g>);
    case "cap": return (<g><path d="M74 62 Q70 -6 150 -8 Q230 -6 226 62 Z" fill="#59684f" {...stroke} /><path d="M72 46 L228 46" stroke={colors.red} strokeWidth={13} /><path d="M70 64 Q150 44 248 78 Q170 82 70 76 Z" fill="#1c1d22" {...stroke} strokeWidth={7} /></g>);
    case "helmet": return (<g><path d="M56 84 Q54 4 150 4 Q246 4 244 84 Q150 66 56 84 Z" fill="#6b7168" {...stroke} /></g>);
    case "beret": return (<g><path d="M70 60 Q52 8 140 4 Q246 0 236 54 Q150 30 70 60 Z" fill="#283a63" {...stroke} /><path d="M150 4 L156 -14" {...stroke} strokeWidth={7} /></g>);
    default: return null;
  }
};

const Face: React.FC<{ mood: string; blink: boolean; talk: number }> = ({ mood, blink, talk }) => {
  const ex = 30, ey = HEAD.y + 2, L = HEAD.x - ex, R = HEAD.x + ex, my = HEAD.y + 42;
  const line = { stroke: INK, strokeWidth: 8, strokeLinecap: "round", fill: "none" } as const;
  const eyeR = mood === "shock" ? 13 : 10;
  const eyes = mood === "dead"
    ? [L, R].map((x) => <path key={x} d={`M${x - 11} ${ey - 11} L${x + 11} ${ey + 11} M${x + 11} ${ey - 11} L${x - 11} ${ey + 11}`} {...line} />)
    : blink || mood === "smug"
      ? [L, R].map((x) => <path key={x} d={`M${x - 12} ${ey} L${x + 12} ${ey}`} {...line} />)
      : [L, R].map((x) => <circle key={x} cx={x} cy={ey} r={eyeR} fill={INK} />);
  const brow: Record<string, [number, number]> = { angry: [-14, 2], sad: [-2, -14], shock: [-26, -26], smug: [-18, -24] }; // [mép ngoài, mép trong] so với mắt
  const b = brow[mood];
  const mouth = talk > 0.5 ? <ellipse cx={HEAD.x} cy={my + 2} rx={15} ry={6 + talk * 9} fill={INK} />
    : mood === "happy" ? <path d={`M${HEAD.x - 26} ${my - 6} Q${HEAD.x} ${my + 24} ${HEAD.x + 26} ${my - 6}`} {...line} />
    : mood === "angry" || mood === "sad" || mood === "dead" ? <path d={`M${HEAD.x - 22} ${my + 10} Q${HEAD.x} ${my - 12} ${HEAD.x + 22} ${my + 10}`} {...line} />
    : mood === "shock" ? <ellipse cx={HEAD.x} cy={my + 4} rx={15} ry={20} fill={INK} />
    : mood === "smug" ? <path d={`M${HEAD.x - 20} ${my + 4} Q${HEAD.x + 6} ${my + 12} ${HEAD.x + 26} ${my - 10}`} {...line} />
    : <path d={`M${HEAD.x - 16} ${my + 2} L${HEAD.x + 16} ${my + 2}`} {...line} />;
  return (<g>{eyes}
    {b && <><path d={`M${L - 18} ${ey + b[0] - 8} L${L + 16} ${ey + b[1] - 8}`} {...line} /><path d={`M${R + 18} ${ey + b[0] - 8} L${R - 16} ${ey + b[1] - 8}`} {...line} /></>}
    {mood === "sad" && <path d={`M${R + 8} ${ey + 16} q-9 16 0 24 q9 -8 0 -24z`} fill="#6db7e8" stroke={INK} strokeWidth={3} />}
    {mouth}</g>);
};

// Đạo cụ cầm ở tay phải. (hx, hy) = vị trí bàn tay.
const Prop: React.FC<{ a: Actor; hx: number; hy: number; frame: number; flip: boolean }> = ({ a, hx, hy, frame, flip }) => {
  const c = fill(a.propColor ?? "red");
  switch (a.prop) {
    case "flag": {
      const bands = a.flag?.length ? a.flag : [c], w = 128, h = 84, top = hy - 196, sk = Math.sin(frame / 7) * 4;
      return (<g><path d={`M${hx} ${top - 8} L${hx} ${hy + 46}`} {...stroke} strokeWidth={10} />
        <g transform={`translate(${hx + 4} ${top}) skewY(${sk})`}>{bands.map((col, i) => <rect key={i} x={0} y={(h / bands.length) * i} width={w} height={h / bands.length + 0.6} fill={fill(col)} />)}
          <rect x={0} y={0} width={w} height={h} fill="none" {...stroke} strokeWidth={7} /></g></g>);
    }
    case "sign": return (<g><path d={`M${hx} ${hy - 100} L${hx} ${hy + 46}`} {...stroke} strokeWidth={10} />
      <rect x={hx - 52} y={hy - 196} width={184} height={104} rx={8} fill="#f4f1e8" {...stroke} strokeWidth={7} />
      <text x={hx + 40} y={hy - 132} textAnchor="middle" transform={flip ? `translate(${2 * (hx + 40)} 0) scale(-1 1)` : undefined} style={{ fontFamily: fonts.head, fontWeight: 700, fontSize: 46, fill: INK }}>{a.propText ?? ""}</text></g>);
    case "paper": return (<g transform={`rotate(8 ${hx} ${hy})`}><rect x={hx - 34} y={hy - 92} width={76} height={98} fill="#f4f1e8" {...stroke} strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${hx - 20} ${hy - 72 + i * 17} L${hx + 28} ${hy - 72 + i * 17}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
      <circle cx={hx + 22} cy={hy - 8} r={9} fill={colors.red} /></g>);
    case "suitcase": return (<g><path d={`M${hx - 16} ${hy + 14} q16 -22 32 0`} fill="none" {...stroke} strokeWidth={7} />
      <rect x={hx - 44} y={hy + 12} width={88} height={62} rx={8} fill="#8a5a33" {...stroke} strokeWidth={7} /><path d={`M${hx - 44} ${hy + 38} L${hx + 44} ${hy + 38}`} stroke={INK} strokeWidth={5} /></g>);
    case "scissors": return (<g transform={`rotate(${-20 + Math.sin(frame / 4) * 10} ${hx} ${hy})`}>
      <path d={`M${hx} ${hy} L${hx + 78} ${hy - 26} M${hx} ${hy} L${hx + 78} ${hy + 26}`} stroke="#c9ced3" strokeWidth={12} strokeLinecap="round" />
      <path d={`M${hx} ${hy} L${hx + 78} ${hy - 26} M${hx} ${hy} L${hx + 78} ${hy + 26}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={hx - 14} cy={hy - 14} r={13} fill="none" stroke={colors.red} strokeWidth={8} /><circle cx={hx - 14} cy={hy + 14} r={13} fill="none" stroke={colors.red} strokeWidth={8} /></g>);
    default: return null;
  }
};

const Bubble: React.FC<{ text: string; f: number; fps: number; size: number; tail: "left" | "right" }> = ({ text, f, fps, size, tail }) => {
  const sp = spring({ frame: f, fps, config: { damping: 13, mass: 0.5 } });
  return (
    <div style={{ transform: `scale(${sp})`, transformOrigin: tail === "left" ? "20% 100%" : "80% 100%", background: "#fff", color: INK, border: `6px solid ${INK}`, borderRadius: 30, padding: "14px 26px 16px",
      fontFamily: fonts.ui, fontWeight: 700, fontSize: size, lineHeight: 1.2, maxWidth: 560, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.5)", position: "relative", whiteSpace: "pre-wrap" }}>
      {text}
      <div style={{ position: "absolute", bottom: -26, [tail]: "22%", width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: `26px solid ${INK}` }} />
      <div style={{ position: "absolute", bottom: -15, [tail]: "22%", marginLeft: 6, marginRight: 6, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: "17px solid #fff" }} />
    </div>
  );
};

export const ActorView: React.FC<{ a: Actor; i: number; still?: boolean }> = ({ a, i, still }) => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig();
  const f = still ? 60 : frame - (a.at ?? 0) * fps;
  if (f < 0) return null;
  const k = K * (a.scale ?? 1), X = (a.x / 100) * width, Y = ((a.y ?? 95) / 100) * height, flip = !!a.flip;
  const sp = still ? 1 : spring({ frame: f, fps, config: { damping: 12, mass: 0.6 } });
  const enter = a.enter ?? "pop";
  let tx = 0, ty = 0, sc = 1, op = 1, rot = 0;
  if (enter === "pop") sc = sp; else if (enter === "left") tx = -(1 - sp) * (X + 400); else if (enter === "right") tx = (1 - sp) * (width - X + 400); else if (enter === "up") ty = (1 - sp) * 500; else if (enter === "fade") op = Math.min(1, f / 10);
  const walking = (enter === "left" || enter === "right") && sp < 0.97;
  // rời cảnh
  let poof = -1;
  if (!still && a.out !== undefined) {
    const g = frame - a.out * fps;
    if (g >= 0) {
      const p = interpolate(g, [0, 16], [0, 1], clamp), ex = a.exit ?? "vanish";
      if (ex === "vanish") { op *= 1 - p; ty -= p * 60; sc *= 1 + p * 0.12; poof = p; }
      else if (ex === "drop") { rot = p * 82 * (flip ? -1 : 1); ty += p * 30; if (g > 40) op *= interpolate(g, [40, 52], [1, 0], clamp); }
      else if (ex === "left") tx -= p * (X + 500); else if (ex === "right") tx += p * (width - X + 500);
      if (ex !== "drop" && p >= 1) return null;
    }
  }
  const ph = i * 1.7 + a.x * 0.13, bob = still ? 0 : Math.sin(frame / 9 + ph) * 3 + (walking ? Math.abs(Math.sin(frame / 2.4)) * -14 : 0);
  const blink = !still && (frame + Math.round(ph * 23)) % 84 < 4;
  const sayF = a.say ? (still ? 30 : frame - (a.sayAt ?? (a.at ?? 0) + 0.3) * fps) : -1;
  const talk = !still && a.say && sayF >= 0 && sayF < Math.min(70, a.say.length * 2.2) ? (Math.sin(sayF / 1.6) + 1) / 2 : 0;
  const mood = a.mood ?? "neutral", coat = fill(a.color ?? "gray");
  const pose = a.pose ?? (a.prop && a.prop !== "suitcase" ? "hold" : mood === "shock" ? "up" : mood === "angry" ? "fists" : "idle");
  const sway = still ? 0 : Math.sin(frame / 11 + ph) * 5;
  // tay: [vai] → [bàn tay]
  const SH = { l: [100, 236], r: [200, 236] };
  const hands: Record<string, { l: number[]; r: number[] }> = {
    idle: { l: [70, 316 + sway], r: [230, 316 - sway] }, hold: { l: [70, 316 + sway], r: [252, 206] }, up: { l: [52, 150 + sway], r: [248, 150 - sway] },
    fists: { l: [62, 250], r: [238, 250] }, wave: { l: [70, 316], r: [256, 150 + Math.sin(frame / 3) * 16] }, point: { l: [70, 316], r: [278, 232] }, shrug: { l: [52, 232], r: [248, 232] },
  };
  const H = hands[pose] ?? hands.idle, hr = a.prop === "suitcase" ? [232, 318] : a.prop === "sign" ? [272, 214] : H.r;
  const o = 5 * Math.max(0.7, (a.scale ?? 1)), outline = a.outline === false ? "" : [[o, 0], [-o, 0], [0, o], [0, -o], [o * .7, o * .7], [-o * .7, o * .7], [o * .7, -o * .7], [-o * .7, -o * .7]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(" ");
  const bubbleSide = (a.x > 62) !== flip ? "right" : "left";
  return (
    <>
      <div style={{ position: "absolute", left: X - (FEET.x - VB.x) * k, top: Y - (FEET.y - VB.y) * k, width: VB.w * k, height: VB.h * k, opacity: op,
        transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${sc}) scaleX(${flip ? -1 : 1})`, transformOrigin: `${(FEET.x - VB.x) * k}px ${(FEET.y - VB.y) * k}px`, filter: `${outline} drop-shadow(0 14px 18px rgba(0,0,0,.55))` }}>
        <svg width={VB.w * k} height={VB.h * k} viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} style={{ overflow: "visible" }}>
          <g opacity={a.ghost ? 0.55 : 1}>
            {/* thân hình ghim bản đồ */}
            <path d="M86 222 Q86 192 150 192 Q214 192 214 222 Q214 304 150 402 Q86 304 86 222 Z" fill={coat} {...stroke} />
            <path d="M150 196 L150 300" stroke={INK} strokeOpacity={0.35} strokeWidth={5} /><circle cx={164} cy={232} r={5} fill={INK} opacity={0.6} /><circle cx={164} cy={258} r={5} fill={INK} opacity={0.6} />
            {a.sash && <path d="M92 214 L206 300 L198 322 L88 240 Z" fill={fill(a.sash)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
            {/* tay trái */}
            <path d={`M${SH.l[0]} ${SH.l[1]} L${H.l[0]} ${H.l[1]}`} {...stroke} strokeWidth={15} /><circle cx={H.l[0]} cy={H.l[1]} r={15} fill={SKIN} stroke={INK} strokeWidth={7} />
            {/* đầu */}
            <g transform={`translate(0 ${bob})`}>
              <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill={a.ghost ? "#dfe6ee" : SKIN} {...stroke} />
              <Face mood={mood} blink={blink} talk={talk} />
              <Hat kind={a.hat} />
            </g>
            {/* đạo cụ + tay phải */}
            <Prop a={a} hx={hr[0]} hy={hr[1]} frame={still ? 0 : frame} flip={flip} />
            <path d={`M${SH.r[0]} ${SH.r[1]} L${hr[0]} ${hr[1]}`} {...stroke} strokeWidth={15} /><circle cx={hr[0]} cy={hr[1]} r={15} fill={SKIN} stroke={INK} strokeWidth={7} />
          </g>
          {poof >= 0 && [0, 1, 2, 3, 4, 5].map((j) => { const ang = (j / 6) * Math.PI * 2, d = 40 + poof * 150; return <circle key={j} cx={150 + Math.cos(ang) * d} cy={230 + Math.sin(ang) * d * 0.8} r={34 * (1 - poof * 0.4)} fill="#fff" opacity={0.9 * (1 - poof)} />; })}
        </svg>
      </div>
      {a.label && op > 0.5 && sc > 0.6 && (
        <div style={{ position: "absolute", left: X + tx, top: Math.min(Y + 8, height - 78), transform: "translateX(-50%)", zIndex: 2, background: colors.yellow, color: colors.ink, fontFamily: fonts.head, fontWeight: 700, fontSize: 34 * Math.max(0.8, a.scale ?? 1), padding: "2px 18px 4px", textTransform: "uppercase", letterSpacing: 1.5, whiteSpace: "nowrap", boxShadow: "0 6px 18px rgba(0,0,0,.6)" }}>{a.label}</div>
      )}
      {a.say && sayF >= 0 && op > 0.5 && (a.sayOut === undefined || frame < a.sayOut * fps) && (
        <div style={{ position: "absolute", left: X + tx + (bubbleSide === "left" ? -60 : 60) * k, top: Y - (FEET.y - HEAD.y + HEAD.r + (a.hat && a.hat !== "none" ? 70 : 14)) * k, transform: `translate(${bubbleSide === "left" ? "-22%" : "-78%"}, -100%)` }}>
          <Bubble text={a.say} f={sayF} fps={fps} size={a.saySize ?? 40} tail={bubbleSide} />
        </div>
      )}
    </>
  );
};

export const Cast: React.FC<{ items?: Actor[]; still?: boolean }> = ({ items, still }) =>
  items?.length ? <AbsoluteFill>{items.map((a, i) => <ActorView key={i} a={a} i={i} still={still} />)}</AbsoluteFill> : null;
