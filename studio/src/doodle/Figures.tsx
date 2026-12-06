import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fill, fonts } from "../theme";
import type { Actor, Prop } from "../types";

// Phong cách "Nét Vẽ Tay": người que đầu tròn, nét đen, áo màu phẳng — nhân vật riêng của kênh.
// Người dẫn chuyện "Pip" (kính tròn, khăn đỏ, áo khoác be, cầm cuộn bản đồ) dùng `preset: "pip"`.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const INK = "#1b1b1b";
export const BROWN = "#b0432a";
const L = { stroke: INK, strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
// khung SVG: chân ở (0, 0), đầu ở (0, -330)
const HX = 0, HY = -322, HR = 58;

const PRESETS: Record<string, Partial<Actor>> = {
  pip: { color: "#d9c79a", hat: "none", glasses: true, scarf: "#c8322b", prop: "scroll" },
  soldier: { color: "#6b7349", hat: "helmet" },
  officer: { color: "#4a5040", hat: "officer" },
  sailor: { color: "#2c3e5c", hat: "sailor" },
  civilian: { color: "#8a8d90", hat: "none" },
  king: { color: "#8a2b2b", hat: "crown" },
  diplomat: { color: "#2a2d33", hat: "tophat" },
};

const Hat: React.FC<{ kind?: string; c?: string }> = ({ kind, c }) => {
  const y = HY;
  switch (kind) {
    case "helmet": return <path d={`M-66 ${y - 2} Q-66 ${y - 78} 0 ${y - 80} Q66 ${y - 78} 66 ${y - 2} L76 ${y + 6} L-76 ${y + 6} Z`} fill={c ?? "#6b7349"} {...L} />;
    case "officer": return (<g><path d={`M-52 ${y - 22} Q-70 ${y - 78} 0 ${y - 80} Q70 ${y - 78} 52 ${y - 22} Z`} fill={c ?? "#4a5040"} {...L} />
      <path d={`M-56 ${y - 24} L56 ${y - 24} L60 ${y - 6} L-60 ${y - 6} Z`} fill="#2a2a2a" {...L} /><path d={`M-60 ${y - 6} Q0 ${y + 18} 64 ${y - 4}`} fill="#1b1b1b" {...L} />
      <circle cx={0} cy={y - 48} r={8} fill="#d9b23a" stroke={INK} strokeWidth={3} /></g>);
    case "sailor": return (<g><path d={`M-50 ${y - 30} Q-54 ${y - 70} 0 ${y - 72} Q54 ${y - 70} 50 ${y - 30} Z`} fill="#f4f4f0" {...L} /><path d={`M-58 ${y - 30} L58 ${y - 30} L58 ${y - 14} L-58 ${y - 14} Z`} fill="#1b1b1b" {...L} /></g>);
    case "crown": return <path d={`M-48 ${y - 40} L-56 ${y - 104} L-24 ${y - 70} L0 ${y - 112} L24 ${y - 70} L56 ${y - 104} L48 ${y - 40} Z`} fill="#e8b923" {...L} />;
    case "tophat": return (<g><path d={`M-40 ${y - 46} L-38 ${y - 140} L38 ${y - 140} L40 ${y - 46} Z`} fill="#1f1f22" {...L} /><path d={`M-70 ${y - 46} L70 ${y - 46}`} fill="none" {...L} strokeWidth={12} /></g>);
    case "fez": return (<g><path d={`M-34 ${y - 46} L-26 ${y - 110} L26 ${y - 110} L34 ${y - 46} Z`} fill="#b3261e" {...L} /><path d={`M0 ${y - 110} Q34 ${y - 112} 38 ${y - 70}`} fill="none" {...L} strokeWidth={4} /></g>);
    case "ushanka": return (<g><path d={`M-70 ${y - 34} Q-66 ${y - 104} 0 ${y - 106} Q66 ${y - 104} 70 ${y - 34} Z`} fill="#6e5e50" {...L} />
      <path d={`M-74 ${y - 36} Q0 ${y - 54} 74 ${y - 36} L74 ${y - 18} Q0 ${y - 34} -74 ${y - 18} Z`} fill="#c9b8a2" {...L} />
      <path d={`M-74 ${y - 22} L-80 ${y + 22} Q-68 ${y + 32} -56 ${y + 20} L-58 ${y - 22}`} fill="#c9b8a2" {...L} /><path d={`M74 ${y - 22} L80 ${y + 22} Q68 ${y + 32} 56 ${y + 20} L58 ${y - 22}`} fill="#c9b8a2" {...L} />
      <path d={`M0 ${y - 96} l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2z`} fill="#c8322b" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>);
    case "beret": return <path d={`M-62 ${y - 30} Q-70 ${y - 86} 10 ${y - 88} Q74 ${y - 84} 60 ${y - 40} Q0 ${y - 58} -62 ${y - 30} Z`} fill={c ?? "#283a63"} {...L} />;
    case "cap": return (<g><path d={`M-58 ${y - 20} Q-58 ${y - 82} 0 ${y - 84} Q58 ${y - 82} 58 ${y - 20} Z`} fill={c ?? "#59684f"} {...L} /><path d={`M-58 ${y - 22} Q10 ${y - 30} 92 ${y - 14}`} fill="none" {...L} strokeWidth={9} /></g>);
    default: return null;
  }
};

const Face: React.FC<{ mood: string; blink: boolean; talk: number; glasses?: boolean }> = ({ mood, blink, talk, glasses }) => {
  const ey = HY - 4, ex = 22, my = HY + 26;
  const eye = (x: number) => mood === "dead" ? <path key={x} d={`M${x - 9} ${ey - 9} L${x + 9} ${ey + 9} M${x + 9} ${ey - 9} L${x - 9} ${ey + 9}`} fill="none" {...L} strokeWidth={5} />
    : blink || mood === "smug" ? <path key={x} d={`M${x - 9} ${ey} L${x + 9} ${ey}`} fill="none" {...L} strokeWidth={5} />
    : <ellipse key={x} cx={x} cy={ey} rx={mood === "shock" ? 8 : 6} ry={mood === "shock" ? 10 : 8} fill={INK} />;
  const brows: Record<string, number[]> = { angry: [-10, 6], sad: [6, -8], shock: [-10, -10], smug: [-8, -8] }; // [mép ngoài, mép trong]
  const b = brows[mood];
  const mouth = talk > 0.4 ? <ellipse cx={0} cy={my} rx={12} ry={5 + talk * 9} fill={INK} />
    : mood === "happy" ? <path d={`M-20 ${my - 6} Q0 ${my + 16} 20 ${my - 6}`} fill="none" {...L} strokeWidth={5} />
    : mood === "angry" || mood === "sad" || mood === "dead" ? <path d={`M-16 ${my + 6} Q0 ${my - 8} 16 ${my + 6}`} fill="none" {...L} strokeWidth={5} />
    : mood === "shock" ? <ellipse cx={0} cy={my + 2} rx={11} ry={15} fill={INK} />
    : mood === "smug" ? <path d={`M-14 ${my + 2} Q4 ${my + 8} 20 ${my - 8}`} fill="none" {...L} strokeWidth={5} />
    : <path d={`M-10 ${my + 2} L10 ${my + 2}`} fill="none" {...L} strokeWidth={5} />;
  return (<g>{[-ex, ex].map(eye)}
    {b && <><path d={`M${-ex - 12} ${ey - 18 + b[0]} L${-ex + 10} ${ey - 18 + b[1]}`} fill="none" {...L} strokeWidth={5} /><path d={`M${ex + 12} ${ey - 18 + b[0]} L${ex - 10} ${ey - 18 + b[1]}`} fill="none" {...L} strokeWidth={5} /></>}
    {glasses && <g><circle cx={-ex} cy={ey} r={17} fill="none" {...L} strokeWidth={4} /><circle cx={ex} cy={ey} r={17} fill="none" {...L} strokeWidth={4} /><path d={`M${-ex + 17} ${ey} L${ex - 17} ${ey}`} fill="none" {...L} strokeWidth={4} /></g>}
    {mood === "sad" && <path d={`M${ex + 4} ${ey + 14} q-7 13 0 19 q7 -6 0 -19z`} fill="#6db7e8" stroke={INK} strokeWidth={2.5} />}
    {mouth}</g>);
};

// Đạo cụ cầm tay, (hx, hy) = bàn tay phải
const Held: React.FC<{ a: Actor; hx: number; hy: number; frame: number; flip: boolean }> = ({ a, hx, hy, frame, flip }) => {
  switch (a.prop) {
    case "rifle": return <g transform={`rotate(-38 ${hx} ${hy})`}><rect x={hx - 90} y={hy - 9} width={190} height={16} rx={4} fill="#5a4632" {...L} strokeWidth={4} /><rect x={hx + 60} y={hy - 6} width={70} height={9} fill="#333" stroke={INK} strokeWidth={3} /></g>;
    case "flag": {
      const bands = a.flag?.length ? a.flag : [fill(a.propColor ?? "red")], w = 120, h = 80, top = hy - 200, sk = Math.sin(frame / 7) * 4;
      return (<g><path d={`M${hx} ${top - 6} L${hx} ${hy + 40}`} fill="none" {...L} strokeWidth={7} />
        <g transform={`translate(${hx + 3} ${top}) skewY(${sk})`}>{a.flagVertical ? bands.map((c, i) => <rect key={i} x={(w / bands.length) * i} y={0} width={w / bands.length + 0.6} height={h} fill={fill(c)} />) : bands.map((c, i) => <rect key={i} x={0} y={(h / bands.length) * i} width={w} height={h / bands.length + 0.6} fill={fill(c)} />)}<rect x={0} y={0} width={w} height={h} fill="none" {...L} strokeWidth={5} /></g></g>);
    }
    case "sign": return (<g><path d={`M${hx} ${hy - 100} L${hx} ${hy + 40}`} fill="none" {...L} strokeWidth={7} />
      <rect x={hx - 40} y={hy - 196} width={180} height={100} rx={6} fill="#fbf6e6" {...L} strokeWidth={5} />
      <text x={hx + 50} y={hy - 130} textAnchor="middle" transform={flip ? `translate(${2 * (hx + 50)} 0) scale(-1 1)` : undefined} style={{ fontFamily: fonts.doodle, fontSize: 46, fill: BROWN }}>{a.propText ?? ""}</text></g>);
    case "paper": return (<g transform={`rotate(8 ${hx} ${hy})`}><rect x={hx - 30} y={hy - 90} width={74} height={96} fill="#fbf6e6" {...L} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${hx - 16} ${hy - 70 + i * 16} L${hx + 30} ${hy - 70 + i * 16}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}<circle cx={hx + 22} cy={hy - 6} r={8} fill="#c8322b" /></g>);
    case "scroll": return (<g transform={`rotate(-30 ${hx} ${hy})`}><rect x={hx - 14} y={hy - 70} width={28} height={110} rx={12} fill="#efe3bf" {...L} strokeWidth={4} /><ellipse cx={hx} cy={hy - 70} rx={14} ry={6} fill="#d9c79a" {...L} strokeWidth={3} /></g>);
    case "suitcase": return (<g><path d={`M${hx - 14} ${hy + 12} q14 -20 28 0`} fill="none" {...L} strokeWidth={5} /><rect x={hx - 40} y={hy + 10} width={80} height={56} rx={6} fill="#8a5a33" {...L} strokeWidth={5} /></g>);
    case "pointer": return <path d={`M${hx} ${hy} L${hx + 120} ${hy - 110}`} stroke="#6b4a2a" strokeWidth={8} strokeLinecap="round" />;
    case "headphones": return null;
    default: return null;
  }
};

const Bubble: React.FC<{ text: string; f: number; fps: number; size: number; tail: "left" | "right" }> = ({ text, f, fps, size, tail }) => {
  const sp = spring({ frame: f, fps, config: { damping: 13, mass: 0.5 } });
  return (
    <div style={{ transform: `scale(${sp})`, transformOrigin: tail === "left" ? "20% 100%" : "80% 100%", background: "#fff", color: INK, border: `5px solid ${INK}`, borderRadius: 34, padding: "12px 26px 14px",
      fontFamily: fonts.hand, fontSize: size, lineHeight: 1.15, maxWidth: 560, textAlign: "center", position: "relative", whiteSpace: "pre-wrap" }}>
      {text}
      <div style={{ position: "absolute", bottom: -24, [tail]: "22%", width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `24px solid ${INK}` }} />
      <div style={{ position: "absolute", bottom: -14, [tail]: "22%", marginLeft: 5, marginRight: 5, width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: "16px solid #fff" }} />
    </div>
  );
};

export const Doodle: React.FC<{ a: Actor; i: number; still?: boolean }> = ({ a: raw, i, still }) => {
  const a = { ...(raw.preset ? PRESETS[raw.preset] : {}), ...raw } as Actor;
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig();
  const f = still ? 60 : frame - (a.at ?? 0) * fps;
  if (f < 0) return null;
  const wk = a.walkTo !== undefined && !still ? interpolate(f, [0, (a.walkDur ?? 1.6) * fps], [0, 1], clamp) : 0;
  const k = 1.5 * (a.scale ?? 1), X = ((a.x + ((a.walkTo ?? a.x) - a.x) * wk) / 100) * width, Y = ((a.y ?? 96) / 100) * height, flip = !!a.flip;
  const sp = still ? 1 : spring({ frame: f, fps, config: { damping: 12, mass: 0.6 } });
  const enter = a.enter ?? "pop";
  let tx = 0, ty = 0, sc = 1, op = 1, rot = 0;
  if (enter === "pop") sc = sp; else if (enter === "left") tx = -(1 - sp) * (X + 400); else if (enter === "right") tx = (1 - sp) * (width - X + 400); else if (enter === "up") ty = (1 - sp) * 600; else if (enter === "fade") op = Math.min(1, f / 10);
  const walking = ((enter === "left" || enter === "right") && sp < 0.97) || (wk > 0 && wk < 1);
  let poof = -1;
  if (!still && a.out !== undefined) {
    const g = frame - a.out * fps;
    if (g >= 0) {
      const p = interpolate(g, [0, 16], [0, 1], clamp), ex = a.exit ?? "vanish";
      if (ex === "vanish") { op *= 1 - p; sc *= 1 + p * 0.1; poof = p; }
      else if (ex === "drop") { rot = p * 84 * (flip ? -1 : 1); if (g > 40) op *= interpolate(g, [40, 52], [1, 0], clamp); }
      else if (ex === "left") tx -= p * (X + 500); else if (ex === "right") tx += p * (width - X + 500);
      if (ex !== "drop" && p >= 1) return null;
    }
  }
  const ph = i * 1.7 + a.x * 0.13;
  const bob = still ? 0 : Math.sin(frame / 10 + ph) * 2.5;
  const blink = !still && (frame + Math.round(ph * 23)) % 90 < 4;
  const sayF = a.say ? (still ? 30 : frame - (a.sayAt ?? (a.at ?? 0) + 0.3) * fps) : -1;
  const talk = !still && ((a.say && sayF >= 0 && sayF < Math.min(70, a.say.length * 2.2)) || a.talking) ? (Math.sin(frame / 1.7) + 1) / 2 : 0;
  const mood = a.mood ?? "neutral", coat = fill(a.color ?? "#8a8d90");
  const pose = a.pose ?? (a.prop && !["suitcase", "headphones"].includes(a.prop) ? "hold" : mood === "shock" ? "up" : "idle");
  const sw = still ? 0 : Math.sin(frame / 11 + ph) * 4;
  const step = walking ? Math.sin(frame / 2.2) * 26 : 0;
  // vai (±40, -232) → bàn tay
  const hands: Record<string, number[][]> = {
    idle: [[-70, -128 + sw], [70, -128 - sw]], hold: [[-70, -128 + sw], [86, -190]], up: [[-92, -300 + sw], [92, -300 - sw]],
    fists: [[-80, -200], [80, -200]], wave: [[-70, -128], [100, -300 + Math.sin(frame / 3) * 18]], point: [[-70, -128], [130, -232]], shrug: [[-96, -220], [96, -220]],
  };
  const H = hands[pose] ?? hands.idle, hr = a.prop === "suitcase" ? [74, -126] : a.prop === "sign" ? [96, -200] : H[1];
  const s = 1.15; // tỉ lệ khung SVG
  const VBW = 560, VBH = 640, OX = 280, OY = 560;
  return (
    <>
      {a.glow && <div style={{ position: "absolute", left: X + tx - 260 * k, top: Y + ty - 520 * k, width: 520 * k, height: 520 * k, borderRadius: "50%", opacity: op * sc,
        background: "radial-gradient(circle, rgba(255,240,190,.95) 0%, rgba(255,220,140,.55) 35%, rgba(255,200,120,0) 70%)" }} />}
      <div style={{ position: "absolute", left: X - OX * k, top: Y - OY * k, width: VBW * k, height: VBH * k, opacity: op,
        transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${sc}) scaleX(${flip ? -1 : 1})`, transformOrigin: `${OX * k}px ${OY * k}px` }}>
        <svg width={VBW * k} height={VBH * k} viewBox={`${-OX} ${-OY} ${VBW} ${VBH}`} style={{ overflow: "visible" }}>
          <g transform={`scale(${1 / s * 1.0})`} opacity={a.ghost ? 0.5 : 1}>
            {/* chân */}
            <path d={`M-18 -96 L${-24 - step} 0 M18 -96 L${24 + step} 0`} fill="none" {...L} strokeWidth={7} />
            <path d={`M${-24 - step} 0 l-18 0 M${24 + step} 0 l18 0`} fill="none" {...L} strokeWidth={9} />
            {/* thân áo */}
            <path d="M-44 -236 Q-58 -170 -48 -92 L48 -92 Q58 -170 44 -236 Q0 -250 -44 -236 Z" fill={coat} {...L} />
            <path d="M0 -240 L0 -96" stroke={INK} strokeOpacity={0.3} strokeWidth={4} />
            {a.sash && <path d="M-44 -232 L48 -110 L42 -96 L-48 -214 Z" fill={fill(a.sash)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
            {a.belt && <path d="M-50 -130 L50 -130" stroke="#4a3626" strokeWidth={12} />}
            {/* tay trái */}
            <path d={`M-40 -226 L${H[0][0]} ${H[0][1]}`} fill="none" {...L} strokeWidth={7} /><circle cx={H[0][0]} cy={H[0][1]} r={11} fill="#fff" {...L} strokeWidth={4} />
            {/* đầu */}
            <g transform={`translate(0 ${bob})`}>
              <path d={`M-6 ${HY + HR - 4} L-6 -236 M6 ${HY + HR - 4} L6 -236`} fill="none" {...L} strokeWidth={6} />
              {a.scarf && <path d={`M-34 -246 Q0 -228 34 -246 L30 -232 Q0 -214 -30 -232 Z M18 -236 L28 -186 L10 -190 Z`} fill={fill(a.scarf)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
              <circle cx={HX} cy={HY} r={HR} fill={a.ghost ? "#e8eef4" : "#fff"} {...L} />
              <Face mood={mood} blink={blink} talk={talk} glasses={a.glasses} />
              {a.prop === "headphones" && <g><path d={`M-60 ${HY} Q-60 ${HY - 74} 0 ${HY - 76} Q60 ${HY - 74} 60 ${HY}`} fill="none" {...L} strokeWidth={8} /><rect x={-74} y={HY - 20} width={22} height={40} rx={8} fill="#333" {...L} strokeWidth={4} /><rect x={52} y={HY - 20} width={22} height={40} rx={8} fill="#333" {...L} strokeWidth={4} /></g>}
              <Hat kind={a.hat} c={a.hatColor} />
            </g>
            <Held a={a} hx={hr[0]} hy={hr[1]} frame={still ? 0 : frame} flip={flip} />
            <path d={`M40 -226 L${hr[0]} ${hr[1]}`} fill="none" {...L} strokeWidth={7} /><circle cx={hr[0]} cy={hr[1]} r={11} fill="#fff" {...L} strokeWidth={4} />
          </g>
          {poof >= 0 && [0, 1, 2, 3, 4, 5].map((j) => { const ang = (j / 6) * Math.PI * 2, d = 40 + poof * 160; return <circle key={j} cx={Math.cos(ang) * d} cy={-180 + Math.sin(ang) * d * 0.8} r={36 * (1 - poof * 0.4)} fill="#fff" stroke={INK} strokeWidth={4} opacity={0.95 * (1 - poof)} />; })}
        </svg>
      </div>
      {a.label && op > 0.5 && sc > 0.6 && (
        <div style={{ position: "absolute", left: X + tx, top: Math.min(Y + 6, height - 70), transform: "translateX(-50%)", fontFamily: fonts.doodle, fontSize: 40 * Math.max(0.8, a.scale ?? 1), color: BROWN, WebkitTextStroke: "9px #fff", paintOrder: "stroke fill", whiteSpace: "nowrap", textTransform: "uppercase" }}>{a.label}</div>
      )}
      {a.say && sayF >= 0 && op > 0.5 && (a.sayOut === undefined || frame < a.sayOut * fps) && (() => {
        const side = (a.x > 62) ? "right" : "left";
        return (
          <div style={{ position: "absolute", left: X + tx + (side === "left" ? 40 : -40) * k, top: Y - (OY - 120 + (a.hat && a.hat !== "none" ? 60 : 0)) * k / s, transform: `translate(${side === "left" ? "-10%" : "-90%"}, -100%)` }}>
            <Bubble text={a.say} f={sayF} fps={fps} size={a.saySize ?? 44} tail={side} />
          </div>
        );
      })()}
    </>
  );
};

// ── Đạo cụ đứng riêng trên cảnh (props)
const PropView: React.FC<{ p: Prop; still?: boolean }> = ({ p, still }) => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig();
  const f = still ? 60 : frame - (p.at ?? 0) * fps;
  if (f < 0) return null;
  const sp = still ? 1 : spring({ frame: f, fps, config: { damping: 13, mass: 0.6 } });
  const mv = p.to && !still ? interpolate(f, [0, (p.dur ?? 1.5) * fps], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) : p.to && still ? 0 : 0;
  const X = (((p.x ?? 50) + ((p.to?.x ?? p.x ?? 50) - (p.x ?? 50)) * mv) / 100) * width, Y = (((p.y ?? 60) + ((p.to?.y ?? p.y ?? 60) - (p.y ?? 60)) * mv) / 100) * height, k = p.scale ?? 1;
  const moving = !!p.to && !still && mv > 0 && mv < 1;
  const box = (w: number, h: number, children: React.ReactNode, vb = `${-w / 2} ${-h / 2} ${w} ${h}`) => (
    <div style={{ position: "absolute", left: X - (w * k) / 2, top: Y - (h * k) / 2, width: w * k, height: h * k, transform: `scale(${sp})` }}>
      <svg width={w * k} height={h * k} viewBox={vb} style={{ overflow: "visible" }}>{children}</svg>
    </div>
  );
  const drift = still ? 0 : (frame / fps) * 40;
  switch (p.kind) {
    case "calendar": return box(260, 280, <g>
      <rect x={-120} y={-120} width={240} height={250} rx={18} fill="#fff" {...L} />
      <path d="M-120 -120 L120 -120 L120 -50 L-120 -50 Z" fill="#c8322b" {...L} />
      {[-70, -25, 25, 70].map((x) => <rect key={x} x={x - 7} y={-138} width={14} height={36} rx={6} fill="#ddd" {...L} strokeWidth={4} />)}
      <text x={0} y={-68} textAnchor="middle" style={{ fontFamily: fonts.round, fontWeight: 700, fontSize: 44, fill: "#fff" }}>{p.text ?? ""}</text>
      <text x={0} y={90} textAnchor="middle" style={{ fontFamily: fonts.round, fontWeight: 700, fontSize: 130, fill: INK }}>{p.text2 ?? ""}</text></g>);
    case "ship": return box(520, 220, <g transform={`translate(${p.flip ? 0 : 0} 0) scale(${p.flip ? -1 : 1} 1)`}>
      <path d="M-250 20 L250 20 L210 90 L-220 90 Z" fill="#7d8790" {...L} />
      <rect x={-110} y={-40} width={170} height={60} fill="#9aa3ab" {...L} /><rect x={-60} y={-90} width={80} height={50} fill="#9aa3ab" {...L} />
      <path d="M-200 0 L-120 -10 M90 0 L200 -14" fill="none" {...L} strokeWidth={8} /><rect x={-20} y={-130} width={22} height={40} fill="#555" {...L} strokeWidth={4} /></g>);
    case "sub": return box(440, 160, <g transform={`scale(${p.flip ? -1 : 1} 1)`}><ellipse cx={0} cy={20} rx={200} ry={44} fill="#5d666e" {...L} /><rect x={-40} y={-50} width={70} height={56} rx={10} fill="#5d666e" {...L} /><path d="M10 -50 L10 -76 L34 -76" fill="none" {...L} /></g>);
    case "house": return box(200, 200, <g><rect x={-70} y={-20} width={140} height={110} fill="#d9a77a" {...L} /><path d="M-90 -14 L0 -90 L90 -14 Z" fill="#8a3b2b" {...L} /><rect x={-18} y={34} width={36} height={56} fill="#5a3a22" {...L} strokeWidth={4} /><rect x={30} y={10} width={26} height={26} fill="#bfe1ee" {...L} strokeWidth={4} /></g>);
    case "ballot": return box(260, 260, <g><rect x={-100} y={-40} width={200} height={150} fill="#e9e2cf" {...L} /><path d="M-40 -40 L40 -40" stroke={INK} strokeWidth={12} />
      <g transform={`translate(0 ${-70 + Math.min(1, (still ? 1 : f / fps / 1.2)) * 40})`}><rect x={-34} y={-60} width={68} height={70} fill="#fff" {...L} strokeWidth={4} /><path d="M-16 -26 L-4 -12 L18 -44" fill="none" {...L} stroke="#2e7d32" strokeWidth={7} /></g>
      <text x={0} y={70} textAnchor="middle" style={{ fontFamily: fonts.doodle, fontSize: 40, fill: BROWN }}>{p.text ?? "VOTE"}</text></g>);
    case "document": return box(240, 300, <g transform="rotate(-4)"><rect x={-100} y={-130} width={200} height={260} fill="#fbf6e6" {...L} />
      <text x={0} y={-80} textAnchor="middle" style={{ fontFamily: fonts.round, fontWeight: 700, fontSize: 30, fill: INK }}>{p.text ?? ""}</text>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-70 ${-40 + i * 30} L70 ${-40 + i * 30}`} stroke={INK} strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round" />)}
      <circle cx={52} cy={98} r={20} fill="#c8322b" /></g>);
    case "crown": return box(220, 160, <path d="M-90 60 L-100 -50 L-45 0 L0 -70 L45 0 L100 -50 L90 60 Z" fill="#e8b923" {...L} />);
    case "flag": { const bands = p.flag?.length ? p.flag : ["#c8322b"]; return box(260, 340, <g><path d="M-100 -160 L-100 170" fill="none" {...L} strokeWidth={9} />{p.vertical ? bands.map((c, i) => <rect key={i} x={-96 + (210 / bands.length) * i} y={-160} width={210 / bands.length + 0.6} height={150} fill={fill(c)} />) : bands.map((c, i) => <rect key={i} x={-96} y={-160 + (150 / bands.length) * i} width={210} height={150 / bands.length + 0.6} fill={fill(c)} />)}<rect x={-96} y={-160} width={210} height={150} fill="none" {...L} /></g>); }
    case "waves": return (
      <div style={{ position: "absolute", left: 0, right: 0, top: Y, height: height - Y, overflow: "hidden", opacity: Math.min(1, sp * 1.5) }}>
        <svg width={width} height={height - Y} viewBox={`0 0 ${width} ${height - Y}`}>{[0, 1, 2, 3].map((r) => {
          const y0 = 10 + r * 70, off = ((drift * (r % 2 ? -1 : 1)) % 240) - 240;
          let d = `M${off} ${y0}`; for (let x = off; x < width + 240; x += 120) d += ` q30 -22 60 0 t60 0`;
          return <path key={r} d={d + ` L${width + 240} ${height} L${off} ${height} Z`} fill={["#7fb2c9", "#5f9ab6", "#4a86a3", "#3a7290"][r]} stroke={INK} strokeWidth={5} />;
        })}</svg>
      </div>);
    case "crowd": {
      const n = Math.min(400, p.count ?? 120), cols = p.cols ?? Math.ceil(Math.sqrt(n * 2.4)), cell = (p.size ?? 30);
      const shown = still ? n : Math.floor(interpolate(f, [0, fps * 1.4], [0, n], clamp));
      return (
        <div style={{ position: "absolute", left: X - (cols * cell) / 2, top: Y - (Math.ceil(n / cols) * cell * 1.3) / 2 }}>
          <svg width={cols * cell} height={Math.ceil(n / cols) * cell * 1.3}>{Array.from({ length: shown }, (_, j) => {
            const cx = (j % cols) * cell + cell / 2 + ((Math.floor(j / cols) % 2) * cell) / 2, cy = Math.floor(j / cols) * cell * 1.3 + cell * 0.4;
            return <g key={j}><circle cx={cx} cy={cy} r={cell * 0.26} fill="#fff" stroke="#555" strokeWidth={2} /><path d={`M${cx - cell * 0.28} ${cy + cell * 0.85} Q${cx} ${cy + cell * 0.1} ${cx + cell * 0.28} ${cy + cell * 0.85} Z`} fill={fill(p.color ?? "#9a9d98")} stroke="#555" strokeWidth={2} /></g>;
          })}</svg>
        </div>);
    }
    case "text": return (
      <div style={{ position: "absolute", left: X, top: Y, transform: `translate(-50%,-50%) scale(${sp})`, fontFamily: fonts.doodle, fontSize: (p.size ?? 80), color: fill(p.color ?? BROWN), WebkitTextStroke: "12px #fff", paintOrder: "stroke fill", whiteSpace: "pre", textAlign: "center", lineHeight: 1.05 }}>{p.text}</div>);
    case "arrow": return box(420, 260, <g transform={`rotate(${p.size ?? 0})`}>
      <path d="M-180 40 Q-40 -80 120 -20" fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
      <path d="M-180 40 Q-40 -80 120 -20" fill="none" stroke="#e0301e" strokeWidth={30} strokeLinecap="round" />
      <path d="M90 -70 L190 10 L70 50 Z" fill="#e0301e" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>);
    case "ring": return box(300, 300, <circle cx={0} cy={0} r={130} fill="none" stroke="#e0301e" strokeWidth={18} />);
    case "basin": { const bub = still ? 0 : frame / 6; return box(300, 220, <g>
      <path d="M-120 -20 Q-110 80 0 86 Q110 80 120 -20 Z" fill="#f4f4f0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={0} cy={-20} rx={120} ry={26} fill="#9fd6e8" stroke={INK} strokeWidth={7} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-60 + i * 40} cy={-30 - ((bub + i * 9) % 30)} r={8 + (i % 2) * 4} fill="#fff" stroke="#7fb8cc" strokeWidth={3} opacity={0.9} />)}
      {p.text && <text x={0} y={60} textAnchor="middle" style={{ fontFamily: fonts.round, fontWeight: 700, fontSize: 30, fill: INK }}>{p.text}</text>}
    </g>); }
    case "pig": {
      const run = moving || p.run, t = still ? 0 : frame / 2.2, lg = run ? Math.sin(t) * 16 : 0, hop = run ? -Math.abs(Math.sin(t)) * 14 : 0;
      const dir = p.flip ? -1 : 1;
      return box(300, 220, <g transform={`translate(0 ${hop}) scale(${dir} 1)`}>
        <path d={`M-62 40 L${-70 + lg} 92 M-30 46 L${-30 - lg} 94 M30 46 L${30 + lg} 94 M62 40 L${70 - lg} 92`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path d={`M-62 40 L${-70 + lg} 92 M-30 46 L${-30 - lg} 94 M30 46 L${30 + lg} 94 M62 40 L${70 - lg} 92`} stroke="#f4a7b9" strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={0} cy={10} rx={100} ry={62} fill="#f4a7b9" stroke={INK} strokeWidth={6} />
        <path d="M-98 0 q-24 -10 -16 -30 q10 12 -4 22" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={92} cy={-8} r={48} fill="#f4a7b9" stroke={INK} strokeWidth={6} />
        <path d="M70 -50 L84 -78 L98 -50 Z" fill="#e48aa0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={130} cy={2} rx={20} ry={16} fill="#e48aa0" stroke={INK} strokeWidth={5} />
        <circle cx={125} cy={0} r={3.5} fill={INK} /><circle cx={135} cy={0} r={3.5} fill={INK} />
        {p.text === "dead" ? <path d="M88 -24 l14 14 m0 -14 l-14 14" stroke={INK} strokeWidth={5} strokeLinecap="round" /> : <circle cx={96} cy={-16} r={6} fill={INK} />}
      </g>);
    }
    case "x": return box(200, 200, <g opacity={sp}><path d="M-80 -80 L80 80 M80 -80 L-80 80" stroke="#c8322b" strokeWidth={26} strokeLinecap="round" /></g>);
    default: return null;
  }
};

export const DoodleCast: React.FC<{ items?: Actor[]; props?: Prop[]; still?: boolean }> = ({ items, props, still }) => (
  <AbsoluteFill>
    {(props ?? []).map((p, i) => <PropView key={"p" + i} p={p} still={still} />)}
    {(items ?? []).map((a, i) => <Doodle key={"a" + i} a={a} i={i} still={still} />)}
  </AbsoluteFill>
);
