import { loadFont as loadElite } from "@remotion/google-fonts/SpecialElite";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadChewy } from "@remotion/google-fonts/Chewy";
import { loadFont as loadPatrick } from "@remotion/google-fonts/PatrickHand";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";

export const fonts = {
  type: loadElite().fontFamily,                                   // máy đánh chữ: caption, số liệu
  head: loadOswald("normal", { weights: ["600", "700"] }).fontFamily, // sans đậm nén: headline
  ui: loadInter("normal", { weights: ["500", "700"] }).fontFamily,   // nhãn nhỏ
  // phong cách "Nét Vẽ Tay"
  doodle: loadChewy().fontFamily,                                  // chữ hoạt hình tròn: nhãn bản đồ, tiêu đề
  hand: loadPatrick().fontFamily,                                   // chữ viết tay: thoại, chú thích
  round: loadFredoka("normal", { weights: ["600", "700"] }).fontFamily, // thanh chủ đề, thumbnail
};

export const colors = {
  ocean: "#07090c",
  landTint: "rgba(120,124,128,0.0)",
  border: "rgba(255,255,255,0.28)",
  paper: "#f4f1e8",
  ink: "#0d0d0d",
  text: "#f1ede2",
  yellow: "#f2c230",
  red: "#c8322b",
  blue: "#2f6fb3",
  green: "#3d8b5f",
  white: "#e9e6dc",
  gray: "#8a8d90",
} as const;

export const fill = (c: string) => (colors as Record<string, string>)[c] ?? c;
