import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../theme";

// Bộ cảnh "3D" phối cảnh thật cho phong cách Kể Chuyện (story): sàn, tường, cột, giường, cửa sổ, băng rôn lùi về điểm tụ;
// máy quay tiến/lùi/lia theo thời gian nên các lớp trôi đúng chiều sâu. Vẽ bằng SVG, không cần ảnh.
export type SetSpec = {
  kind: "hall" | "ward" | "room" | "street" | "canyon" | "rails" | "hill" | "sea" | "castle";
  tone?: "day" | "sunset" | "night";
  cam?: "push" | "pull" | "left" | "right" | "still" | "whip";
  banner?: string;      // chữ trên băng rôn/bảng ở tường cuối (≤ 4 từ)
  color?: string;       // màu chủ đạo (thảm, tường)
};

const SKY: Record<string, [string, string]> = { day: ["#7ec3f0", "#d9f0ff"], sunset: ["#5b4b8a", "#f6a66b"], night: ["#0b1430", "#2b3f73"] };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Set3D: React.FC<{ s: SetSpec }> = ({ s }) => {
  const frame = useCurrentFrame(), { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const cam = s.cam ?? "push";
  const camZ = cam === "push" ? t * 3.2 : cam === "pull" ? 3.2 - t * 3.2 : cam === "whip" ? interpolate(frame, [0, fps * 0.5], [6, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const camX = cam === "left" ? -t * 1.6 : cam === "right" ? t * 1.6 : 0;
  const f = W * 0.95, horizon = H * 0.46, camY = 1.6;
  const P = (x: number, y: number, z: number) => { const d = Math.max(0.3, z - camZ); return [W / 2 + (f * (x - camX)) / d, horizon - (f * (y - camY)) / d] as const; };
  const poly = (pts: (readonly [number, number])[]) => pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const tone = s.tone ?? (s.kind === "canyon" || s.kind === "hill" ? "sunset" : "day");
  const sky = SKY[tone], indoor = ["hall", "ward", "room"].includes(s.kind);
  const far = 40, w = s.kind === "room" ? 3.2 : 5, wallH = s.kind === "hall" ? 7 : 4;
  const els: React.ReactNode[] = [];
  const key = () => els.length;

  if (indoor) {
    const wallC = s.kind === "ward" ? "#e9e1cf" : s.kind === "room" ? "#d8c7a6" : "#b9a27a";
    const floorC = s.kind === "hall" ? "#6b4a2e" : "#a98d68";
    // tường trái, phải, trần, tường cuối
    els.push(<polygon key={key()} points={poly([P(-w, 0, 1), P(-w, wallH, 1), P(-w, wallH, far), P(-w, 0, far)])} fill={wallC} />);
    els.push(<polygon key={key()} points={poly([P(w, 0, 1), P(w, wallH, 1), P(w, wallH, far), P(w, 0, far)])} fill={wallC} filter="brightness(.85)" />);
    els.push(<polygon key={key()} points={poly([P(-w, wallH, 1), P(w, wallH, 1), P(w, wallH, far), P(-w, wallH, far)])} fill={s.kind === "hall" ? "#5a3d28" : "#efe9dc"} />);
    els.push(<polygon key={key()} points={poly([P(-w, 0, far), P(w, 0, far), P(w, wallH, far), P(-w, wallH, far)])} fill={wallC} />);
    // sàn + đường gạch chạy về điểm tụ
    els.push(<polygon key={key()} points={poly([P(-w, 0, 0.6), P(w, 0, 0.6), P(w, 0, far), P(-w, 0, far)])} fill={floorC} />);
    for (let x = -w; x <= w; x += 1) { const a = P(x, 0, 0.6), b = P(x, 0, far); els.push(<line key={key()} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(0,0,0,.18)" strokeWidth={2} />); }
    for (let z = 1; z < far; z += z < 8 ? 1 : 2) { const a = P(-w, 0, z), b = P(w, 0, z); els.push(<line key={key()} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(0,0,0,.14)" strokeWidth={2} />); }
    if (s.kind === "hall") { // thảm đỏ + cột
      els.push(<polygon key={key()} points={poly([P(-1.2, 0.01, 0.6), P(1.2, 0.01, 0.6), P(1.2, 0.01, far), P(-1.2, 0.01, far)])} fill={s.color ?? "#9e1f2b"} />);
      for (let z = 3; z < far; z += 4) for (const sx of [-1, 1]) {
        const x0 = sx * (w - 0.9), a = P(x0 - 0.45, 0, z), b = P(x0 + 0.45, wallH, z);
        els.push(<rect key={key()} x={Math.min(a[0], b[0])} y={b[1]} width={Math.abs(b[0] - a[0])} height={a[1] - b[1]} fill="#d8c08a" stroke="#6b5232" strokeWidth={Math.max(1, 6 / (z - camZ))} />);
      }
    }
    if (s.kind === "ward") { // giường bệnh hai bên + cửa sổ
      for (let z = 2.5; z < far * 0.6; z += 3) for (const sx of [-1, 1]) {
        const x0 = sx * (w - 1.1);
        const top = [P(x0 - 0.5, 0.6, z), P(x0 + 0.5, 0.6, z), P(x0 + 0.5, 0.6, z + 2), P(x0 - 0.5, 0.6, z + 2)] as const;
        els.push(<polygon key={key()} points={poly([P(x0 - 0.5, 0, z), P(x0 + 0.5, 0, z), P(x0 + 0.5, 0.6, z), P(x0 - 0.5, 0.6, z)])} fill="#8b8f94" />);
        els.push(<polygon key={key()} points={poly([...top])} fill="#f7f4ec" stroke="#9aa0a6" strokeWidth={2} />);
        const wn = [P(sx * w, 1.6, z + 0.3), P(sx * w, 3.2, z + 0.3), P(sx * w, 3.2, z + 1.6), P(sx * w, 1.6, z + 1.6)];
        els.push(<polygon key={key()} points={poly(wn)} fill="#bfe3f5" stroke="#6b5a44" strokeWidth={3} />);
      }
    }
    if (s.kind === "room") { const wn = [P(-1.2, 1.4, far), P(1.2, 1.4, far), P(1.2, 3, far), P(-1.2, 3, far)]; els.push(<polygon key={key()} points={poly(wn)} fill="#bfe3f5" stroke="#6b5a44" strokeWidth={4} />); }
  } else {
    // ngoài trời: mặt đất + đồ vật xa
    const groundC = s.kind === "canyon" ? "#b4552e" : s.kind === "sea" ? "#2f6f9a" : s.kind === "street" || s.kind === "castle" ? "#9b8f7c" : "#6f9a4a";
    els.push(<rect key={key()} x={0} y={horizon} width={W} height={H - horizon} fill={groundC} />);
    if (s.kind === "canyon") { // vách núi đỏ hai bên
      for (const sx of [-1, 1]) els.push(<polygon key={key()} points={poly([P(sx * 3, 0, 0.6), P(sx * 3, 9, 0.6), P(sx * 4, 12, far), P(sx * 4, 0, far)])} fill={sx < 0 ? "#c4683c" : "#9e4a28"} />);
    }
    if (s.kind === "hill") els.push(<ellipse key={key()} cx={W / 2} cy={horizon + 40} rx={W * 0.9} ry={160} fill="#557a3a" />);
    if (s.kind === "castle" || s.kind === "street") { // tường thành / dãy nhà
      const zB = s.kind === "castle" ? 22 : 18;
      els.push(<polygon key={key()} points={poly([P(-14, 0, zB), P(14, 0, zB), P(14, 6, zB), P(-14, 6, zB)])} fill={s.kind === "castle" ? "#a7a29a" : "#c9a77c"} />);
      for (let x = -14; x < 14; x += 1.4) { const a = P(x, 6, zB), b = P(x + 0.7, 6.8, zB); els.push(<rect key={key()} x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} fill="#a7a29a" />); }
      if (s.kind === "castle") { const a = P(-1.4, 0, zB), b = P(1.4, 3.8, zB); els.push(<rect key={key()} x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} rx={(b[0] - a[0]) / 2} fill="#3a2f28" />); }
      if (s.kind === "street") for (let z = 3; z < zB; z += 3) for (const sx of [-1, 1]) {
        const x0 = sx * 4, a = P(x0, 0, z), b = P(x0 + sx * 3, 4, z + 2.5);
        els.push(<polygon key={key()} points={poly([P(x0, 0, z), P(x0, 4, z), P(x0, 4, z + 2.5), P(x0, 0, z + 2.5)])} fill={z % 2 ? "#d9b48a" : "#c79b6d"} stroke="#6b4a2e" strokeWidth={2} />);
        void a; void b;
      }
    }
    if (s.kind === "rails" || s.kind === "canyon") { // đường ray + tà vẹt
      for (let z = 0.8; z < far; z += 0.9) { const a = P(-0.9, 0, z), b = P(0.9, 0, z); els.push(<line key={key()} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#5a3d28" strokeWidth={Math.max(1, 26 / (z - camZ))} />); }
      for (const x of [-0.6, 0.6]) { const a = P(x, 0.05, 0.6), b = P(x, 0.05, far); els.push(<line key={key()} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#c9ced3" strokeWidth={10} />); }
    }
    if (s.kind === "sea") for (let z = 1.5; z < far; z += z < 6 ? 1 : 3) { const a = P(-30, 0, z), b = P(30, 0, z); els.push(<line key={key()} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(255,255,255,.25)" strokeWidth={Math.max(1, 12 / (z - camZ))} />); }
  }
  // băng rôn ở chiều sâu
  let banner: React.ReactNode = null;
  if (s.banner) {
    const zB = indoor ? 12 : 14, a = P(-3, indoor ? wallH - 2.2 : 4.5, zB), b = P(3, indoor ? wallH - 0.6 : 6.2, zB);
    const bw = b[0] - a[0], bh = a[1] - b[1];
    banner = <div style={{ position: "absolute", left: a[0], top: b[1], width: bw, height: bh, background: "#1d2a5a", border: `${Math.max(2, bw / 60)}px solid #e8b923`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.round, fontWeight: 700, fontSize: bh * 0.42, color: "#ffd23a", textTransform: "uppercase", textAlign: "center", lineHeight: 1 }}>{s.banner}</div>;
  }
  const whipBlur = cam === "whip" ? interpolate(frame, [0, fps * 0.4], [14, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sky[0]}, ${sky[1]} ${(horizon / H) * 100}%)`, filter: whipBlur ? `blur(${whipBlur}px)` : undefined }}>
      {tone === "sunset" && !indoor && <div style={{ position: "absolute", left: W / 2 - 160, top: horizon - 220, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(#ffe7a8, #f6a66b 60%, rgba(246,166,107,0) 72%)" }} />}
      {tone === "night" && !indoor && <div style={{ position: "absolute", left: W * 0.7, top: H * 0.1, width: 120, height: 120, borderRadius: "50%", background: "#f4f1d8", boxShadow: "0 0 80px #f4f1d8" }} />}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{els}</svg>
      {banner}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      {tone === "night" && <AbsoluteFill style={{ background: "rgba(10,20,60,.35)" }} />}
    </AbsoluteFill>
  );
};
