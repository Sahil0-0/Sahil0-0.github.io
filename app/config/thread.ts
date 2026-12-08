export type Vec = { x: number; y: number };

export type Sticker = Vec & { src: string; size: number };

export type ThreadItem = {
  id: string;
  src: string;
  label: string;
  w: number;
  h: number;
  at: Vec;
  tilt: number;
  anchor: Vec;
  cloudAnchor: Vec;
  stickers?: Sticker[];
};

export const FRAME_W = 100;
export const FRAME_H = 134;

export const PLACE = { jitter: 0.012, tiltJitter: 4 };

export const THREAD_ITEMS: ThreadItem[] = [
  {
    id: "camera",
    src: "/landing/camera.png",
    label: "Sony digital camera",
    w: 38,
    h: (38 * 470) / 306,
    at: { x: 0.9, y: 0.56 },
    tilt: -5.71,
    anchor: { x: -14, y: 2 },
    cloudAnchor: { x: 0.68, y: 0.92 },
  },
  {
    id: "tv",
    src: "/landing/tv.png",
    label: "Yellow retro television",
    w: 74,
    h: (74 * 637) / 568,
    at: { x: 0.755, y: 0.23 },
    tilt: 5.61,
    anchor: { x: 0, y: 28 },
    cloudAnchor: { x: 0.8, y: 0.88 },
  },
  {
    id: "work",
    src: "/landing/work-folder.png",
    label: "Work folder covered in stickers from places I have worked",
    w: 87,
    h: (87 * 498) / 608,
    at: { x: 0.455, y: 0.2 },
    tilt: 13.02,
    anchor: { x: -26, y: 22 },
    cloudAnchor: { x: 0.42, y: 0.92 },
    stickers: [
      { src: "/landing/logo-1.png", x: 0.35, y: 0.35, size: 0.21 },
      { src: "/landing/logo-viked.png", x: 0.59, y: 0.35, size: 0.21 },
      { src: "/landing/logo-vikasana.png", x: 0.82, y: 0.35, size: 0.29 },
      { src: "/landing/logo-under25.png", x: 0.42, y: 0.6, size: 0.4 },
      { src: "/landing/logo-redbull.png", x: 0.76, y: 0.6, size: 0.42 },
      { src: "/landing/logo-bluestone.png", x: 0.57, y: 0.82, size: 0.39 },
    ],
  },
  {
    id: "art",
    src: "/landing/art-card.png",
    label: "Painting of a racing driver beside a paint program toolbar",
    w: 66,
    h: (66 * 499) / 700,
    at: { x: 0.21, y: 0.32 },
    tilt: -21.53,
    anchor: { x: 12, y: 12 },
    cloudAnchor: { x: 0.2, y: 0.9 },
  },
];
