"use client";

import { useReducedMotion } from "motion/react";

type ClipProps = { src: string; width?: number; height?: number; className?: string };

export function Clip(props: ClipProps) {
  const reduce = useReducedMotion();
  return <video {...props} aria-hidden muted loop playsInline preload="auto" autoPlay={!reduce} disablePictureInPicture />;
}
