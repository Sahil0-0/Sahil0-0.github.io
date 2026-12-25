export type Song = {
  playing: boolean;
  progress: number;
  duration: number;
  at: number;
  title: string;
  artists: string[];
  cover: string | null;
  url: string;
};

export const song = {
  service: "",
  every: 30_000,
  pick: null as Song | null,
  amvs: ["/amv/whatever-it-takes.mp4"] as string[],
  volume: 40,
  tint: "#191414",
  labels: { playing: "Now playing", last: "Last played", pick: "On repeat", none: "Nothing playing right now", open: "Open Spotify", mute: "Mute the AMV", unmute: "Turn the AMV's sound on" },
  logo: { src: "/signature/spotify-icon-white.png", alt: "Spotify", width: 24, height: 24 },
};
