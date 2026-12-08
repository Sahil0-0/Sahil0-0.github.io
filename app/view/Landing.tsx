/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import Watermark from "@/app/components/Watermark";

const W = 1728;
const H = 1117;

const pc = (v: number, total: number) => `${(v / total) * 100}%`;

function Pin({
  l, t, w, h, className = "", children,
}: {
  l: number; t: number; w: number; h?: number; className?: string; children: ReactNode;
}) {
  const style: CSSProperties = { left: pc(l, W), top: pc(t, H), width: pc(w, W) };
  if (h !== undefined) style.height = pc(h, H);
  return <div className={`absolute ${className}`} style={style}>{children}</div>;
}

function Rot({
  w, h, pw, ph, t, className = "", children,
}: {
  w: number; h: number; pw: number; ph: number; t: string; className?: string; children: ReactNode;
}) {
  return (
    <div className="flex size-full items-center justify-center">
      <div
        className={`flex-none ${className}`}
        style={{ width: pc(w, pw), height: pc(h, ph), transform: t }}
      >
        {children}
      </div>
    </div>
  );
}

const STRINGS = [
  { l: 256.04, t: 333.5, w: 766.658, h: 775.584, iw: 475.658, ih: 632.597, r: "rotate(-146.51deg) skewX(-2.3deg)", inset: "inset-[-0.16%_-0.21%]", src: "string-1.svg" },
  { l: 956.6, t: 601.49, w: 659.117, h: 516.733, iw: 656.946, ih: 190.174, r: "scaleY(-1) rotate(-33.49deg) skewX(2.3deg)", inset: "inset-[-0.53%_-0.15%]", src: "string-2.svg" },
  { l: 179.02, t: 578.22, w: 535.276, h: 479.217, iw: 435.055, ih: 294.854, r: "rotate(-146.51deg) skewX(-2.3deg)", inset: "inset-[-0.34%_-0.23%]", src: "string-3.svg" },
  { l: 143.1, t: 392, w: 735.156, h: 690.502, iw: 544.061, ih: 481.18, r: "rotate(-146.51deg) skewX(-2.3deg)", inset: "inset-[-0.21%_-0.18%]", src: "string-4.svg" },
  { l: 721.34, t: 285.5, w: 917.377, h: 858.435, iw: 684.24, ih: 592.858, r: "scaleY(-1) rotate(-33.49deg) skewX(2.3deg)", inset: "inset-[-0.17%_-0.15%]", src: "string-5.svg" },
];

const STICKERS = [
  { src: "logo-1.png", l: 647.58, t: 90.08, w: 95.01, h: 87.14 },
  { src: "logo-viked.png", l: 701.88, t: 183.65, w: 81.437, h: 94.282 },
  { src: "logo-under25.png", l: 824.04, t: 173.65, w: 147.515, h: 86.783 },
  { src: "logo-bluestone.png", l: 814.04, t: 260.08, w: 144.301, h: 69.998 },
];

const HERO_TEXT = "text-hero font-medium lowercase leading-none tracking-ui";

export default function Landing() {
  return (
    <>
      <section className="relative aspect-[1728/1117] w-full overflow-clip bg-canvas">
        {STRINGS.map((s) => (
          <Pin key={s.src} l={s.l} t={s.t} w={s.w} h={s.h}>
            <Rot w={s.iw} h={s.ih} pw={s.w} ph={s.h} t={s.r} className="relative">
              <div className={`absolute ${s.inset}`}>
                <img alt="" aria-hidden src={`/landing/${s.src}`} className="block size-full max-w-none" />
              </div>
            </Rot>
          </Pin>
        ))}

        <Watermark />

        <Pin l={475} t={467} w={778} className="flex flex-col items-center justify-center rounded-panel bg-panel px-f6 py-f3">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-f4">
              <p className={`shrink-0 whitespace-nowrap text-body ${HERO_TEXT}`}>hey, I am</p>
              <div className="shrink-0 rounded-panel bg-name-chip px-f3 py-f2">
                <p className={`whitespace-nowrap text-name ${HERO_TEXT} normal-case`}>sahil</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-f3">
              <p className={`whitespace-nowrap text-accent ${HERO_TEXT}`}>A product engineer</p>
              <div className="flex w-full items-center justify-end gap-f6">
                <p className={`whitespace-nowrap text-accent ${HERO_TEXT}`}>FROM</p>
                <div className="skew-x-[0.88deg] rounded-control border-2 border-solid border-black bg-canvas px-f5 py-f1">
                  <p className="whitespace-nowrap font-hand text-hand leading-none tracking-ui text-black">BLR</p>
                </div>
              </div>
            </div>
          </div>
        </Pin>

        <Pin l={351} t={603} w={1084} h={109} className="flex flex-col items-center justify-center rounded-panel bg-panel px-f6 py-f3">
          <div className="flex w-full items-center justify-between">
            <div className={`flex flex-col items-end gap-f3 text-right text-body ${HERO_TEXT}`}>
              <p className="whitespace-nowrap">I may not have 10 years</p>
              <p className="whitespace-nowrap">of experience</p>
            </div>
            <div className={`flex flex-col gap-f3 text-body ${HERO_TEXT}`}>
              <p className="whitespace-nowrap">but I can make windmills</p>
              <p className="whitespace-nowrap">from a dead remote car</p>
            </div>
          </div>
        </Pin>

        <Pin l={1149.76} t={131.6} w={255.465} h={228.284}>
          <Rot w={236.453} h={206.168} pw={255.465} ph={228.284} t="rotate(5.61deg)" className="relative overflow-hidden">
            <img alt="" src="/landing/card-trading-inner.gif" className="absolute left-[-55.67%] top-[-21.47%] h-[152.54%] w-[236.45%] max-w-none" />
          </Rot>
        </Pin>
        <Pin l={1118} t={12.01} w={383.459} h={419.933}>
          <Rot w={347.211} h={387.877} pw={383.459} ph={419.933} t="rotate(5.61deg)" className="relative overflow-hidden shadow-near">
            <img alt="Television" src="/landing/card-trading.png" className="absolute left-[-13.08%] top-[-4.16%] h-[113.41%] w-[126.68%] max-w-none" />
          </Rot>
        </Pin>

        <Pin l={202} t={225} w={311.085} h={259.421}>
          <Rot w={262.897} h={175.992} pw={311.085} ph={259.421} t="rotate(-21.53deg) skewX(0.68deg)" className="flex items-center drop-shadow-[0_10px_10px_rgba(0,0,0,0.25)]">
            <div className="mr-[-1px] h-full w-[17.145%] shrink-0 overflow-hidden" style={{ transform: "rotate(-0.33deg) skewX(-0.68deg)" }}>
              <img alt="" src="/landing/card-side.png" className="absolute left-[-110.14%] top-[-21.15%] h-[142.47%] w-[320.27%] max-w-none" />
            </div>
            <div className="relative h-[99.677%] min-w-px flex-1 overflow-hidden" style={{ transform: "rotate(-0.33deg) skewX(-0.68deg)" }}>
              <img alt="Art print" src="/landing/card-art.png" className="absolute left-[0.1%] top-[-12.14%] h-[124.63%] w-full max-w-none" />
            </div>
          </Rot>
        </Pin>

        <Pin l={70} t={579.54} w={249.533} h={218.19}>
          <Rot w={214.042} h={170.652} pw={249.533} ph={218.19} t="rotate(14.29deg)">
            <img alt="Record player" src="/landing/record-player.png" className="size-full max-w-none object-cover" />
          </Rot>
        </Pin>
        <Pin l={116.76} t={633.28} w={134.28} h={133.501}>
          <Rot w={110.661} h={109.584} pw={134.28} ph={133.501} t="rotate(14.29deg)" className="relative overflow-hidden rounded-full">
            <img alt="" src="/landing/record-label.png" className="absolute left-[-0.23%] top-[-0.03%] h-full w-[100.27%] max-w-none" />
          </Rot>
        </Pin>
        <Pin l={166.37} t={682.3} w={35.879} h={35.879}>
          <Rot w={29.51} h={29.51} pw={35.879} ph={35.879} t="rotate(14.29deg)">
            <img alt="" aria-hidden src="/landing/ellipse-2.svg" className="size-full max-w-none" />
          </Rot>
        </Pin>
        <Pin l={178.64} t={694.43} w={11.434} h={11.434}>
          <Rot w={9.404} h={9.404} pw={11.434} ph={11.434} t="rotate(14.29deg)">
            <img alt="" aria-hidden src="/landing/ellipse-1.svg" className="size-full max-w-none" />
          </Rot>
        </Pin>

        <Pin l={1482.25} t={511.03} w={175.308} h={248.929}>
          <Rot w={234.896} h={152.683} pw={175.308} ph={248.929} t="rotate(84.29deg)">
            <img alt="Handheld console" src="/landing/console-body.jpg" className="size-full max-w-none rounded-panel object-cover" />
          </Rot>
        </Pin>
        <Pin l={1500.72} t={533.83} w={115.995} h={147.546}>
          <Rot w={106} h={141} pw={115.995} ph={147.546} t="rotate(-5.71deg)" className="relative">
            <img alt="" src="/landing/console-screen.png" className="absolute inset-0 size-full max-w-none object-cover" />
            <div className="absolute left-0 top-[24.27%] h-[32.22%] w-[43.982%] overflow-hidden" style={{ transform: "scaleY(-1) rotate(161.08deg)" }}>
              <img alt="" src="/landing/console-detail.png" className="absolute left-0 top-0 h-[175.16%] w-[127.97%] max-w-none" />
            </div>
            <img alt="" src="/landing/console-detail.png" className="absolute left-[43.764%] top-[24.27%] h-[27.554%] w-[31.752%] max-w-none rotate-[-15.25deg] object-cover" />
          </Rot>
        </Pin>

        <Pin l={642} t={1088} w={460} h={11} className="pointer-events-none">
          <img alt="" aria-hidden src="/landing/ellipse-shadow.svg" className="size-full max-w-none" />
        </Pin>

        <Pin l={69} t={1011} w={95} h={70}>
          <img alt="" aria-hidden src="/landing/hamster.png" className="size-full max-w-none object-cover" />
        </Pin>
        <p
          className="absolute left-0 w-fit whitespace-nowrap bg-flag px-f3 py-f2 text-flag font-medium lowercase leading-none tracking-ui text-ink"
          style={{ top: pc(1081, H) }}
        >
          Available for work
        </p>

        <Pin l={600} t={499} w={528} h={562} className="overflow-hidden">
          <img alt="Sahil, meditating on a golden cloud" src="/landing/cloud-portrait.png" className="absolute left-[-3.2%] top-[-6.81%] h-[110.04%] w-[175.48%] max-w-none" />
        </Pin>

        <Pin l={1471.74} t={888.66} w={261.681} h={266.443}>
          <Rot w={219.205} h={225.409} pw={261.681} ph={266.443} t="rotate(12.13deg)" className="relative overflow-hidden shadow-far">
            <img alt="Manga stack" src="/landing/manga.png" className="absolute left-0 top-[-12.9%] h-[134.51%] w-[103.77%] max-w-none" />
          </Rot>
        </Pin>

        <Pin l={550.43} t={0} w={476.57} h={425.74}>
          <Rot w={342.174} h={410.003} pw={476.57} ph={425.74} t="rotate(-76.98deg)" className="relative overflow-hidden">
            <img alt="Folder of past work" src="/landing/folder.png" className="absolute left-[-20.58%] top-[-9.31%] h-[118.14%] w-[141.54%] max-w-none" />
          </Rot>
        </Pin>
        {STICKERS.map((s) => (
          <Pin key={s.src} l={s.l} t={s.t} w={s.w} h={s.h}>
            <img alt="" src={`/landing/${s.src}`} className="size-full max-w-none object-cover" />
          </Pin>
        ))}
        <Pin l={783.32} t={115.08} w={83.58} h={87.14} className="overflow-hidden">
          <img alt="" src="/landing/logo-vikasana.png" className="absolute left-[-23.93%] top-[-22.95%] h-[144.67%] w-[150.85%] max-w-none" />
        </Pin>
        <Pin l={634.01} t={230.79} w={216.705} h={180.673}>
          <Rot w={190.728} h={102.857} pw={216.705} ph={180.673} t="rotate(28.15deg)">
            <img alt="" src="/landing/logo-redbull.png" className="size-full max-w-none object-cover" />
          </Rot>
        </Pin>
        <Pin l={542} t={191} w={156.241} h={181.306}>
          <Rot w={122.205} h={156.535} pw={156.241} ph={181.306} t="rotate(13.9deg)">
            <img alt="" src="/landing/logo-group206.png" className="size-full max-w-none object-cover" />
          </Rot>
        </Pin>
      </section>

    </>
  );
}
