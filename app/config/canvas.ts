import type { Picture } from "@/app/config/docs";

export type Frame = { label: string; x: number; y: number; width: number; height: number } & (
  | { image: string }
  | { note: string | null }
  | { drawing: Picture }
  | { blank: true }
);

const phoneFrames: Frame[] = [
  { label: "Mobile 1", x: 800, y: 0, width: 300, height: 640, blank: true },
  { label: "Mobile 2", x: 1180, y: 120, width: 300, height: 640, blank: true },
  { label: "Detail", x: 800, y: 820, width: 680, height: 220, blank: true },
];

export const starterFrames: Frame[] = [
  { label: "Notes", x: 0, y: 60, width: 690, height: 240, note: null },
  { label: "Desktop", x: 0, y: 470, width: 690, height: 430, blank: true },
  ...phoneFrames,
];

export const frames: Record<string, Frame[]> = {
  "under-25": [
    { label: "Chat / Direct message", x: 30, y: 0, width: 286, height: 589, image: "/work/phone1.jpg" },
    { label: "Chat / Shared photo", x: 430, y: 86, width: 292, height: 602, image: "/work/phone2.jpg" },
    { label: "Chat Package", x: 0, y: 760, width: 690, height: 330, note: "chat-package" },
    { label: "Moderation", x: 930, y: 20, width: 690, height: 330, note: "space-moderation" },
    { label: "Brand", x: 930, y: 500, width: 420, height: 420, image: "/work/u25.jpg" },
    { label: "KYC Verification", x: 850, y: 1010, width: 690, height: 330, note: "kyc-verification" },
    { label: "Dashboard / Review", x: 1420, y: 500, width: 560, height: 400, drawing: "review" },
  ],
  "bruised-passports": [
    { label: "Notes", x: 0, y: 60, width: 690, height: 240, note: null },
    { label: "Cover", x: 0, y: 470, width: 690, height: 538, image: "/work/bp.jpg" },
    ...phoneFrames,
  ],
};
