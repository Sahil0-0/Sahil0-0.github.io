import { showcase } from "@/app/config/motion";
import { site } from "@/app/config/site";

const separator = ` ${site.nav.collabMark} `;

export function drawName(name: string, ratio: number) {
  const { height, size, inset } = showcase.name;
  const canvas = document.createElement("canvas");
  canvas.height = height;
  canvas.width = Math.round(height * ratio);
  const pen = canvas.getContext("2d");
  if (!pen) return canvas;
  const style = getComputedStyle(document.body);
  const colors = getComputedStyle(document.documentElement);
  const font = (pixels: number) => `500 ${pixels}px ${style.fontFamily}`;
  pen.font = font(size);
  const wide = pen.measureText(name).width;
  pen.font = font(Math.min(size, (size * (canvas.width - inset * 2)) / wide));
  pen.textBaseline = "middle";
  let left = (canvas.width - pen.measureText(name).width) / 2;
  name.split(separator).forEach((part, index) => {
    for (const [text, color] of index > 0 ? [[separator, "--color-arrow"], [part, "--color-body"]] : [[part, "--color-body"]]) {
      pen.fillStyle = colors.getPropertyValue(color).trim();
      pen.fillText(text, left, height / 2);
      left += pen.measureText(text).width;
    }
  });
  return canvas;
}
