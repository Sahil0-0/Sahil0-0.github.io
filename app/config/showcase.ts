export type Shot = { src?: string; ratio: number; tone?: string; whole?: boolean; name?: string; slug?: string };

const blanks = [1.15, 1.78, 1.5, 1.78];

export const starterShots = (index: number): Shot[] =>
  blanks.map((_, step) => ({ ratio: blanks[(index + step) % blanks.length] }));

const night = "#1f1f1f";

export const shots: Record<string, Shot[]> = {
  "under-25": [
    { src: "/work/u25.jpg", ratio: 1.15 },
    { src: "/work/shot-chat.jpg", ratio: 1.6 },
    { src: "/work/shot-review.png", ratio: 1.6 },
    { src: "/work/shot-form.png", ratio: 1.6 },
    { src: "/work/shot-event.png", ratio: 1.6 },
    { src: "/work/shot-polish.png", ratio: 1.6 },
  ],
  "bruised-passports": [{ src: "/work/bp.jpg", ratio: 1.28 }, { ratio: 1.78 }, { ratio: 1.5 }, { ratio: 1.78 }],
  "rip-tide": [
    { src: "/work/olive.jpg", ratio: 1.5 },
    { src: "/work/crosswind.webp", ratio: 1.78, tone: night, whole: true },
    { src: "/work/water.jpg", ratio: 1.5 },
    { src: "/work/scarab.webp", ratio: 1.78, tone: night, whole: true },
    { src: "/work/reef.jpg", ratio: 1.2 },
    { src: "/work/wake.jpg", ratio: 1.5 },
  ],
  pikcii: [
    { src: "/work/pikcii-app.mp4", ratio: 1.07 },
    { src: "/work/pikcii-mark.mp4", ratio: 1.6 },
    { src: "/work/pikcii-turn.mp4", ratio: 0.8 },
    { src: "/work/pikcii-load.mp4", ratio: 1.2 },
    { src: "/work/pikcii-looks.webp", ratio: 1.78 },
    { src: "/work/pikcii-icon.webp", ratio: 1 },
    { src: "/work/pikcii-cut.mp4", ratio: 0.91 },
  ],
};
