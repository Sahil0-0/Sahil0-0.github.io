import type { Quaternion } from "three";

export type Seat = { x: number; y: number; unit: number; turn: Quaternion };

export type Pole = {
  seat: () => Seat | null;
  pose: (sunk: number, cleared: number, away: boolean) => void;
  pluck: () => void;
};

type Flight = {
  pole: Pole | null;
  warm: (() => void) | null;
  launch: ((href: string) => boolean) | null;
};

export const flight: Flight = { pole: null, warm: null, launch: null };
