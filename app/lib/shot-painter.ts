import { showcase } from "@/app/config/motion";
import type { Shot } from "@/app/config/showcase";
import { isClip } from "@/app/lib/clip";
import type { Curve } from "@/app/lib/curve";
import { drawName } from "@/app/lib/name-card";

const vertex = `#version 300 es
in vec2 corner;
uniform vec2 view;
uniform vec4 curve;
uniform vec4 box;
out vec2 at;
void main() {
  at = corner * box.zw;
  float along = box.x + at.x;
  float turn = min(abs(along) / curve.x, curve.w);
  float rest = abs(along) - turn * curve.x;
  float side = curve.x * sin(turn) + rest * cos(turn);
  float away = curve.x * (1.0 - cos(turn)) + rest * sin(turn);
  float w = (curve.y + away) / curve.y;
  vec2 middle = vec2(curve.z, view.y / 2.0);
  vec2 point = middle + vec2(sign(along) * side, box.y + at.y - middle.y) / w;
  gl_Position = vec4((point / view * 2.0 - 1.0) * vec2(1.0, -1.0) * w, 0.0, w);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 box;
uniform vec3 tone;
uniform float corner;
uniform vec2 fit;
uniform float shown;
uniform sampler2D picture;
out vec4 color;
void main() {
  vec2 from = at - box.zw / 2.0;
  vec2 edge = abs(from) - box.zw / 2.0 + corner;
  float gap = length(max(edge, 0.0)) + min(max(edge.x, edge.y), 0.0) - corner;
  float soft = max(fwidth(gap), 0.0001);
  vec2 uv = from / fit + 0.5;
  vec4 paint = texture(picture, uv);
  float inside = step(0.0, min(min(uv.x, uv.y), min(1.0 - uv.x, 1.0 - uv.y)));
  paint *= shown * inside;
  vec3 mixed = paint.rgb + tone * (1.0 - paint.a);
  float line = smoothstep(-1.5 * soft, -0.5 * soft, gap);
  mixed *= 1.0 - 0.07 * line;
  float cover = clamp(0.5 - gap / soft, 0.0, 1.0);
  color = vec4(mixed, 1.0) * cover;
}`;

type Picture = { texture: WebGLTexture; width: number; height: number; since: number; video?: HTMLVideoElement; seen: boolean };

const parse = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);

export function createPainter(canvas: HTMLCanvasElement, tile: string, still: boolean, wake: () => void) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const slices = showcase.slices;
  const points = Array.from({ length: slices + 1 }, (_, index) => [index / slices, 0, index / slices, 1]).flat();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const spot = (name: string) => gl.getUniformLocation(program, name);
  const spots = {
    view: spot("view"),
    curve: spot("curve"),
    box: spot("box"),
    tone: spot("tone"),
    fit: spot("fit"),
    shown: spot("shown"),
  };
  gl.uniform1f(spot("corner"), showcase.corner);

  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  const empty = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, empty);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  const pictures = new Map<string, Picture | null>();
  const plain = parse(tile);
  let closed = false;

  const add = (src: string, source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement, width: number, height: number) => {
    if (closed) return;
    const video = source instanceof HTMLVideoElement ? source : undefined;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    pictures.set(src, { texture, width, height, since: performance.now(), video, seen: true });
    wake();
  };

  const load = (src: string) => {
    pictures.set(src, null);
    if (isClip(src)) {
      const video = document.createElement("video");
      Object.assign(video, { muted: true, loop: true, playsInline: true, src });
      video.addEventListener(still ? "seeked" : "loadeddata", () => add(src, video, video.videoWidth, video.videoHeight), { once: true });
      if (still) video.currentTime = showcase.poster;
      return;
    }
    const image = new Image();
    image.src = src;
    image.decode().then(
      () => add(src, image, image.naturalWidth, image.naturalHeight),
      () => {},
    );
  };

  const write = (name: string, ratio: number) => {
    pictures.set(name, null);
    document.fonts.ready.then(() => {
      const card = drawName(name, ratio);
      add(name, card, card.width, card.height);
    });
  };

  return {
    begin(curve: Curve, ratio: number) {
      const width = Math.round(curve.width * ratio);
      const height = Math.round(curve.height * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(spots.view, curve.width, curve.height);
      gl.uniform4f(spots.curve, curve.radius, curve.depth, curve.center, curve.bend);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      pictures.forEach((picture) => picture && (picture.seen = false));
    },
    draw(shot: Shot, x: number, y: number, width: number, height: number, now: number) {
      const key = shot.src ?? shot.name;
      if (key && !pictures.has(key)) {
        if (shot.src) load(shot.src);
        else write(key, shot.ratio);
      }
      const picture = key ? pictures.get(key) : null;
      gl.uniform4f(spots.box, x, y, width, height);
      gl.uniform3fv(spots.tone, shot.tone ? parse(shot.tone) : plain);
      gl.bindTexture(gl.TEXTURE_2D, picture?.texture ?? empty);
      let shown = 0;
      if (picture) {
        if (picture.video && !picture.seen) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture.video);
          gl.generateMipmap(gl.TEXTURE_2D);
          if (!still && picture.video.paused) picture.video.play().catch(() => {});
        }
        picture.seen = true;
        shown = Math.min(1, (now - picture.since) / (showcase.fade * 1000));
        const scale = (shot.whole ? Math.min : Math.max)(width / picture.width, height / picture.height);
        gl.uniform2f(spots.fit, picture.width * scale, picture.height * scale);
      }
      gl.uniform1f(spots.shown, shown);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (slices + 1) * 2);
      return shown < 1 && !!picture;
    },
    end() {
      let playing = false;
      pictures.forEach((picture) => {
        if (!picture?.video) return;
        if (picture.seen) playing = !still;
        else picture.video.pause();
      });
      return playing;
    },
    close() {
      closed = true;
      pictures.forEach((picture) => picture?.video?.pause());
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
