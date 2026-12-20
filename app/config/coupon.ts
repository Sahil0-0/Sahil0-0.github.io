const width = 52;
const height = 48;
const radius = 9;

export const coupon = {
  width,
  height,
  radius,
  paper: `M${radius} 0H${width - radius}A${radius} ${radius} 0 0 1 ${width} ${radius}V${height - radius}A${radius} ${radius} 0 0 1 ${width - radius} ${height}H${radius}A${radius} ${radius} 0 0 1 0 ${height - radius}V${radius}A${radius} ${radius} 0 0 1 ${radius} 0Z`,
  seam: `M0.75 ${radius}V${height - radius}`,
  dots: [0, 3],
  dot: 1.25,
  icon: {
    x: width / 2 - 6,
    y: 12,
    stroke: 1.1,
    copy: [
      "M2 5.5A1.5 1.5 0 0 1 3.5 4h3A1.5 1.5 0 0 1 8 5.5v3A1.5 1.5 0 0 1 6.5 10h-3A1.5 1.5 0 0 1 2 8.5Z",
      "M4 4V3.5A1.5 1.5 0 0 1 5.5 2h3A1.5 1.5 0 0 1 10 3.5v3A1.5 1.5 0 0 1 8.5 8H8",
    ],
    check: ["M2.5 6.25 5 8.75l4.5-5.5"],
  },
  label: {
    x: width / 2,
    y: 36,
    size: 11,
    weight: 600,
    tracking: "0.04em",
    copy: "Copy",
    copied: "Copied",
    failed: "Failed",
  },
};
 