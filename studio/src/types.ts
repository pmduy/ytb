export type LonLat = [number, number];
export type BBox = [LonLat, LonLat]; // [[tây, nam], [đông, bắc]]
export type ColorName = "red" | "blue" | "yellow" | "green" | "white" | "gray";
export type Pos = "top-left" | "top" | "top-right" | "left" | "center" | "right" | "bottom-left" | "bottom" | "bottom-right";

export type Overlay = {
  kind: "caption" | "yellow" | "headline";
  text: string;
  highlight?: string; // chỉ dùng cho headline: cụm từ được quét vàng
  at?: number;        // giây tính từ đầu cảnh
  pos?: Pos;
  size?: number;
};

export type MapProps = {
  basemap?: string;            // "modern" | "usa" | năm lịch sử, vd "1938"
  view: string | BBox;
  viewTo?: string | BBox;      // nếu có: camera trượt/zoom từ view tới viewTo
  highlights?: { names: string[]; color: ColorName; at?: number }[];
  pins?: { label: string; lon: number; lat: number; at?: number }[];
  arrows?: { from: LonLat; to: LonLat; color?: ColorName; at?: number; dur?: number; bend?: number }[];
  labels?: { text: string; lon: number; lat: number; at?: number }[];
  routes?: { points: LonLat[]; color?: ColorName; at?: number; dur?: number }[]; // lộ trình: đường gấp khúc qua nhiều điểm, vẽ dần theo thời gian
  flags?: { lon: number; lat: number; flag: string[]; cross?: boolean; vertical?: boolean; size?: number; at?: number }[]; // cờ cắm trên bản đồ (dải ngang trên→dưới; cross = chữ thập kiểu Anh)
  circles?: { lon: number; lat: number; r: number; color?: ColorName | string; at?: number }[]; // vòng nét đứt (r = độ kinh)
  shapes?: { points: LonLat[]; color: ColorName; at?: number; pattern?: "mountains" }[]; // vùng tự vẽ (lãnh thổ không có trong dữ liệu bản đồ)
};

// Nhân vật hoạt hình "pin people" (studio/src/scenes/Toon.tsx). Dùng được trên MỌI loại cảnh qua trường `cast`.
export type Actor = {
  preset?: "pip" | "soldier" | "officer" | "sailor" | "civilian" | "king" | "diplomat"; // chỉ cho phong cách "net-ve-tay"
  glow?: boolean; glasses?: boolean; scarf?: string; hatColor?: string; belt?: boolean; talking?: boolean;
  walkTo?: number; walkDur?: number; // đi bộ tới x mới (%) trong walkDur giây
  x: number; y?: number;          // vị trí bàn chân, % khung hình (y mặc định 95)
  scale?: number;                 // 1 ≈ cao 570px
  color?: ColorName | string;     // màu áo
  hat?: "crown" | "spike" | "ushanka" | "tophat" | "fez" | "cap" | "helmet" | "beret" | "officer" | "sailor" | "none";
  mood?: "neutral" | "happy" | "angry" | "sad" | "shock" | "smug" | "dead";
  pose?: "idle" | "hold" | "up" | "fists" | "wave" | "point" | "shrug";
  prop?: "flag" | "sign" | "paper" | "suitcase" | "scissors" | "rifle" | "scroll" | "pointer" | "headphones";
  flag?: string[];                // các dải màu của lá cờ (ngang trên → dưới; vertical: trái → phải)
  flagVertical?: boolean;
  propColor?: string; propText?: string; sash?: string;
  say?: string; sayAt?: number; sayOut?: number; saySize?: number; // bong bóng thoại (giây tính từ đầu cảnh)
  label?: string;                 // bảng tên vàng dưới chân
  flip?: boolean; ghost?: boolean; outline?: boolean;
  enter?: "pop" | "left" | "right" | "up" | "fade"; at?: number;
  exit?: "vanish" | "drop" | "left" | "right"; out?: number;
};

// Đạo cụ đứng riêng (phong cách "net-ve-tay"): x, y = tâm, % khung hình
export type Prop = {
  kind: "calendar" | "ship" | "sub" | "house" | "ballot" | "document" | "crown" | "flag" | "waves" | "crowd" | "text" | "x" | "arrow" | "ring" | "pig" | "basin";
  x?: number; y?: number; scale?: number; at?: number; flip?: boolean;
  to?: { x: number; y: number }; dur?: number; run?: boolean; // di chuyển tới (x,y) trong dur giây
  text?: string; text2?: string; flag?: string[]; vertical?: boolean; count?: number; cols?: number; size?: number; color?: string;
};

export type Scene = {
  id: string;
  start: number;
  end?: number;
  type: "map" | "photo" | "portrait" | "quote" | "stat" | "timeline" | "chapter" | "clip" | "toon" | "card" | "list" | "chat";
  cast?: Actor[];
  props?: Prop[];                 // net-ve-tay
  style?: string;                 // tự chép từ storyboard.style
  topic?: string;                 // net-ve-tay: thanh chủ đề trên cùng ("#8 THE SAAR"); tự kế thừa từ cảnh trước, "" để tắt
  bg?: string;                    // net-ve-tay: ảnh nền minh hoạ (public/assets/...)
  items?: string[];
  set?: import("./short/Set3D").SetSpec; // short: cảnh 3D phối cảnh (hall, ward, room, street, canyon, rails, hill, sea, castle)
  capMode?: "word" | "chunk";          // short: phụ đề từng chữ một (tự chép từ storyboard.captions)
  images?: { src: string; name?: string; credit?: string; color?: boolean }[]; // short: 2 ảnh cạnh nhau
  noCaptions?: boolean;           // short: tắt phụ đề cảnh này
  colors?: Record<string, string>; // short: màu tên người nói trong cảnh "chat"
  capt?: { w: string; s: number; e: number }[]; // phụ đề từng chữ (tự sinh cho style "short")
  size?: number;               // net-ve-tay: cảnh "list" (bảng đen)
  narration?: string;
  map?: MapProps;
  overlays?: Overlay[];
  // photo / portrait
  image?: string; side?: "left" | "right" | "center"; rotate?: number; color?: boolean; cutout?: boolean;
  name?: string; role?: string; credit?: string; ai?: boolean;
  // quote
  text?: string; author?: string; highlight?: string;
  // stat
  value?: number; prefix?: string; suffix?: string; label?: string;
  // timeline
  events?: { year: string; label: string; at?: number }[];
  // chapter
  number?: string; title?: string; subtitle?: string;
  // clip (mp4 render sẵn, vd insert HyperFrames)
  src?: string;
};

export type Storyboard = {
  slug: string; title?: string; fps: number; width: number; height: number;
  audio?: string; duration: number; scenes: Scene[];
};

export const sceneFrames = (sb: Storyboard, i: number) => {
  const s = sb.scenes[i];
  const end = s.end ?? sb.scenes[i + 1]?.start ?? sb.duration;
  return Math.max(1, Math.round(end * sb.fps) - Math.round(s.start * sb.fps));
};
export const totalFrames = (sb: Storyboard) => sb.scenes.reduce((a, _, i) => a + sceneFrames(sb, i), 0);
