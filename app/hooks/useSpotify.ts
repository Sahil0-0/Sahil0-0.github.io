"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { spotify } from "@/app/config/about";

type Playback = { position: number; duration: number; isPaused: boolean };

type Controller = {
  loadUri: (uri: string) => void;
  play: () => void;
  togglePlay: () => void;
  destroy: () => void;
  addListener: (event: string, callback: (event: { data: Playback }) => void) => void;
};

type IFrameApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: Controller) => void,
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameApi) => void;
  }
}

let api: Promise<IFrameApi> | null = null;

function loadApi() {
  api ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = spotify.api;
    script.async = true;
    document.body.appendChild(script);
  });
  return api;
}

export function useSpotify() {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const [uri, setUri] = useState<string | null>(null);
  const [playback, setPlayback] = useState<Playback | null>(null);

  const play = useCallback(
    (next: string) => {
      setUri(next);
      const current = controller.current;
      if (current) {
        if (next === uri) {
          current.togglePlay();
          return;
        }
        setPlayback(null);
        current.loadUri(next);
        current.play();
        return;
      }
      loadApi().then((loaded) => {
        const wrapper = host.current;
        if (!wrapper || controller.current) return;
        const element = document.createElement("div");
        wrapper.appendChild(element);
        loaded.createController(element, { uri: next, width: "100%", height: spotify.height }, (created) => {
          controller.current = created;
          created.addListener("ready", () => created.play());
          created.addListener("playback_update", (event) => setPlayback(event.data));
        });
      });
    },
    [uri],
  );

  useEffect(() => () => controller.current?.destroy(), []);

  return { host, uri, playback, play };
}
