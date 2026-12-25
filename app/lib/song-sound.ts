import { song } from "@/app/config/song";
import { barCount, type SongPulse } from "@/app/lib/signature/signal-face";

export const fadeTime = 0.3;
const bass = 180;
const lowest = 50;
const highest = 12_000;
const settle = 0.35;
const remember = 3;
const quietest = 0.05;
const swell = 0.06;
const relax = 0.14;
const softest = -75;
const fullest = -18;

type Source = { context: AudioContext; analyser: AnalyserNode; bins: Uint8Array<ArrayBuffer>; loud: boolean; pulse: { at: number; usual: number; most: number } & SongPulse };
let heard: Source | null = null;

const soundAllowed = () => navigator.userActivation?.hasBeenActive ?? true;

export function onceSoundAllowed(start: () => void) {
  if (soundAllowed()) { start(); return () => {}; }
  const stop = () => {
    document.removeEventListener("click", go, true);
    document.removeEventListener("keydown", go, true);
  };
  const go = () => { if (soundAllowed()) { stop(); start(); } };
  document.addEventListener("click", go, true);
  document.addEventListener("keydown", go, true);
  return stop;
}

export function openSound(video: HTMLVideoElement) {
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  const gain = context.createGain();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.5;
  analyser.minDecibels = softest;
  analyser.maxDecibels = fullest;
  gain.gain.value = 0;
  context.createMediaElementSource(video).connect(analyser).connect(gain).connect(context.destination);
  const source: Source = { context, analyser, bins: new Uint8Array(analyser.frequencyBinCount), loud: false, pulse: { at: 0, usual: -1, most: 0, beat: 0, levels: Array(barCount).fill(0) } };
  heard = source;
  return {
    setLoud(loud: boolean) {
      source.loud = loud;
      if (loud) {
        video.muted = false;
        void context.resume();
      }
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setTargetAtTime(loud ? song.volume / 100 : 0, context.currentTime, fadeTime / 3);
    },
    close() {
      if (heard === source) heard = null;
      void context.close();
    },
  };
}

export function soundPulse(): SongPulse | null {
  if (!heard?.loud || heard.context.state !== "running") return null;
  const { analyser, bins, context, pulse } = heard;
  const passed = Math.min(0.1, context.currentTime - pulse.at);
  if (passed <= 0) return pulse;
  pulse.at = context.currentTime;
  analyser.getByteFrequencyData(bins);
  const last = Math.ceil((bass * analyser.fftSize) / context.sampleRate);
  const level = bins.slice(1, last + 1).reduce((sum, value) => sum + value, 0) / last / 255;
  pulse.usual = pulse.usual < 0 ? level : pulse.usual + (level - pulse.usual) * (1 - Math.exp(-passed / settle));
  const jump = Math.max(0, level - pulse.usual);
  pulse.most = Math.max(quietest, jump, pulse.most * Math.exp(-passed / remember));
  const target = jump / pulse.most;
  pulse.beat += (target - pulse.beat) * (1 - Math.exp(-passed / (target > pulse.beat ? swell : relax)));
  const width = context.sampleRate / analyser.fftSize;
  pulse.levels.forEach((before, i) => {
    const from = Math.floor((lowest * (highest / lowest) ** (i / barCount)) / width);
    const to = Math.max(from + 1, Math.ceil((lowest * (highest / lowest) ** ((i + 1) / barCount)) / width));
    const loudest = bins.slice(from, to).reduce((most, value) => Math.max(most, value), 0) / 255;
    const level = Math.max(0, Math.min(1, (loudest - 0.25 + (0.25 * i) / barCount) / 0.75)) ** 1.4;
    pulse.levels[i] += (level - before) * (1 - Math.exp(-passed / (level > before ? swell : relax)));
  });
  return pulse;
}
