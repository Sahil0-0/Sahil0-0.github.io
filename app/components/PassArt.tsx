import { useId } from "react";

const stars = [
  [30, 40, 0.8],
  [160, 24, 1.4],
  [178, 80, 0.8],
  [22, 120, 0.8],
  [120, 60, 1.4],
  [60, 150, 0.8],
  [150, 140, 1.4],
];

const ridges = Array.from({ length: 14 }, (_, index) => `M${30 + index * 10} ${150 + Math.abs(7 - index) * 2}q6 -3 ${8 + (index % 3)} 2`);

export function PassArt() {
  const lens = useId();

  return (
    <svg aria-hidden viewBox="0 0 200 190" fill="none" strokeWidth={0.8} className="block w-full stroke-canvas">
      <defs>
        <clipPath id={lens}>
          <path d="M0 30Q100 -10 200 10V150Q100 200 0 180Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${lens})`}>
        <rect width="200" height="190" className="fill-ink stroke-none" />
        <ellipse cx="100" cy="120" rx="130" ry="44" transform="rotate(-14 100 120)" opacity={0.5} />
        <ellipse cx="100" cy="120" rx="98" ry="30" transform="rotate(-14 100 120)" opacity={0.35} />
        <circle cx="96" cy="212" r="78" className="fill-pass-night" />
        <g opacity={0.7}>
          {ridges.map((ridge) => (
            <path key={ridge} d={ridge} />
          ))}
        </g>
        <g transform="rotate(-18 100 80)">
          <rect x="76" y="44" width="40" height="72" rx="8" className="fill-ink" />
          <rect x="80" y="52" width="32" height="54" rx="3" />
          <path d="M90 48h12M84 60h24M84 68h16M84 76h20" />
          <rect x="84" y="84" width="10" height="10" rx="2" />
          <rect x="98" y="84" width="10" height="10" rx="2" />
          <path d="M116 66h26v22h-26M70 66h-26v22h26" opacity={0.8} />
          <path d="M122 66v22M128 66v22M134 66v22M64 66v22M58 66v22M52 66v22" opacity={0.4} />
        </g>
        {stars.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} className="fill-canvas stroke-none" />
        ))}
        <circle cx="168" cy="40" r="9" className="fill-pass-night" />
        <circle cx="20" cy="96" r="4" className="fill-pass-night" />
      </g>
      <path d="M0 180Q100 200 200 150" strokeWidth={3} className="stroke-pass-rim" />
    </svg>
  );
}
