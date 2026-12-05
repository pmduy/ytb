import React from "react";
import { AbsoluteFill } from "remotion";
import type { Scene } from "./types";
import { MapLayer } from "./scenes/MapLayer";
import { Overlays } from "./scenes/Overlays";
import { Cast } from "./scenes/Toon";
import { DoodleScene } from "./doodle/DoodleScene";
import { ShortScene } from "./short/ShortScene";
import { Backdrop, Chapter, Clip, Photo, Portrait, Quote, Stat, Timeline } from "./scenes/Scenes";

const BODY: Record<string, React.FC<{ s: Scene }>> = { photo: Photo, portrait: Portrait, quote: Quote, stat: Stat, timeline: Timeline, chapter: Chapter, toon: () => null };

export const SceneView: React.FC<{ s: Scene }> = ({ s }) => {
  if (s.style === "net-ve-tay") return <DoodleScene s={s} />;
  if (s.style === "short") return <ShortScene s={s} />;
  if (s.type === "clip") return <Clip s={s} />;
  if (s.type === "map") {
    if (!s.map) throw new Error(`Cảnh ${s.id}: type "map" cần trường "map"`);
    return <AbsoluteFill><MapLayer map={s.map} /><Cast items={s.cast} /><Overlays items={s.overlays} /></AbsoluteFill>;
  }
  const Body = BODY[s.type];
  if (!Body) throw new Error(`Cảnh ${s.id}: type không hợp lệ "${s.type}"`);
  return <AbsoluteFill><Backdrop s={s} /><Body s={s} /><Cast items={s.cast} /><Overlays items={s.overlays} /></AbsoluteFill>;
};
