import { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { geoArea, geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-50m.json";
import us from "us-atlas/states-10m.json";
import views from "./views.json";
import type { BBox, MapProps } from "./types";

export const VIEWS = views as unknown as Record<string, BBox>;
const WORLD_FAMILY = new Set(["world", "pacific", "north-atlantic", "russia"]);

export const resolveView = (v: string | BBox): BBox => {
  if (typeof v !== "string") return v;
  const b = VIEWS[v];
  if (!b) throw new Error(`View không tồn tại: "${v}". Hợp lệ: ${Object.keys(VIEWS).join(", ")} hoặc [[tây,nam],[đông,bắc]]`);
  return b;
};

export const makeProjection = (m: MapProps): GeoProjection => {
  const names = [m.view, m.viewTo].filter((v) => typeof v === "string") as string[];
  const wide = [m.view, m.viewTo].filter(Boolean).some((v) => { const b = resolveView(v!); return b[1][0] - b[0][0] > 150; });
  const p = names.some((n) => WORLD_FAMILY.has(n)) || wide ? geoNaturalEarth1() : geoMercator();
  if (names.includes("pacific")) p.rotate([-180, 0]);
  return p.scale(1000).translate([0, 0]);
};

export type Cam = { k: number; cx: number; cy: number };
export const fitView = (proj: GeoProjection, v: string | BBox, W: number, H: number): Cam => {
  const [[w, s], [e, n]] = resolveView(v);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i <= 20; i++) {
    const lon = w + ((e - w) * i) / 20, lat = s + ((n - s) * i) / 20;
    for (const pt of [[lon, s], [lon, n], [w, lat], [e, lat]] as [number, number][]) {
      const p = proj(pt); if (!p) continue;
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
  }
  return { k: Math.min(W / (x1 - x0), H / (y1 - y0)), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
};
export const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
  k: a.k * Math.pow(b.k / a.k, t), cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t,
});

type Feat = { name: string; layer: "country" | "state"; geo: any };

// GeoJSON chuẩn RFC quay vòng ngược với d3 → đa giác bị tô "cả địa cầu". Đảo lại khi cần.
const fixWinding = (g: any) => {
  const fixPoly = (rings: number[][][]) =>
    geoArea({ type: "Polygon", coordinates: rings } as any) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
  if (!g) return g;
  if (g.type === "Polygon") return { ...g, coordinates: fixPoly(g.coordinates) };
  if (g.type === "MultiPolygon") return { ...g, coordinates: g.coordinates.map(fixPoly) };
  return g;
};

const modern = (): Feat[] =>
  (feature(world as any, (world as any).objects.countries) as any).features.map((f: any) => ({ name: f.properties.name, layer: "country", geo: f }));
const states = (): Feat[] =>
  (feature(us as any, (us as any).objects.states) as any).features.map((f: any) => ({ name: f.properties.name, layer: "state", geo: f }));

export const useBasemap = (basemap = "modern"): Feat[] | null => {
  const builtin = useMemo(() => (basemap === "modern" ? modern() : basemap === "usa" ? [...modern(), ...states()] : null), [basemap]);
  const [hist, setHist] = useState<Feat[] | null>(null);
  const [handle] = useState(() => (builtin ? null : delayRender(`basemap ${basemap}`)));
  useEffect(() => {
    if (builtin) return;
    fetch(staticFile(`geo/world_${basemap}.geojson`))
      .then((r) => { if (!r.ok) throw new Error(`Thiếu public/geo/world_${basemap}.geojson — chạy: npm run geo -- fetch ${basemap} <slug>`); return r.json(); })
      .then((j) => {
        setHist(j.features.filter((f: any) => f.geometry).map((f: any) => ({
          name: f.properties.NAME ?? f.properties.name ?? "", layer: "country", geo: { ...f, geometry: fixWinding(f.geometry) },
        })));
        continueRender(handle!);
      });
  }, [basemap, builtin, handle]);
  return builtin ?? hist;
};

const ALIAS: Record<string, string> = {
  usa: "united states of america", "united states": "united states of america", us: "united states of america",
  uk: "united kingdom", britain: "united kingdom", "great britain": "united kingdom",
  "soviet union": "ussr", czechia: "czech republic", holland: "netherlands",
};
export const norm = (s: string) => s.trim().toLowerCase();
export const matchName = (feats: Feat[], name: string) => {
  const n = norm(name), a = ALIAS[n];
  const hit = feats.filter((f) => norm(f.name) === n);
  return hit.length ? hit : a ? feats.filter((f) => norm(f.name) === a) : [];
};
export const pathFor = (proj: GeoProjection) => geoPath(proj);
