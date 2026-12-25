"use client";

import { useEffect, useState } from "react";
import { song } from "@/app/config/song";

function tintOf(image: HTMLImageElement) {
  const side = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext("2d");
  if (!ctx) return song.tint;
  ctx.drawImage(image, 0, 0, side, side);
  const { data } = ctx.getImageData(0, 0, side, side);
  const sum = [0, 0, 0];
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const rgb = [data[i], data[i + 1], data[i + 2]];
    const weight = (Math.max(...rgb) - Math.min(...rgb)) ** 2 + 1;
    rgb.forEach((value, at) => { sum[at] += value * weight; });
    total += weight;
  }
  const mixed = sum.map((value) => value / total);
  const dim = Math.min(1, 120 / Math.max(...mixed, 1));
  return `rgb(${mixed.map((value) => Math.round(value * dim)).join(" ")})`;
}

export function useTint(cover: string | null) {
  const [found, setFound] = useState<{ cover: string; tint: string } | null>(null);

  useEffect(() => {
    if (!cover) return;
    let live = true;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => { if (live) setFound({ cover, tint: tintOf(image) }); };
    image.src = cover;
    return () => { live = false; };
  }, [cover]);

  return found && found.cover === cover ? found.tint : song.tint;
}
