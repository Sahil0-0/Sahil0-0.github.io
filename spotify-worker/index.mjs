const accounts = "https://accounts.spotify.com";
const player = "https://api.spotify.com/v1/me/player";
const scopes = "user-read-currently-playing user-read-recently-played";
const fresh = 20_000;
const giveUp = 10 * 60_000;
const minPassword = 16;
const tokenKey = "refresh_token";
const cookie = "spotify_state";

let access = null;
let answer = null;
let asking = null;

const text = new TextEncoder();
const hex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

async function sign(secret, value) {
  const key = await crypto.subtle.importKey("raw", text.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, text.encode(value)));
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

function requestToken(env, body) {
  return fetch(`${accounts}/api/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
    },
    body: new URLSearchParams(body),
  });
}

async function accessToken(env) {
  if (access && access.until > Date.now()) return access.token;
  const stored = await env.TOKENS.get(tokenKey);
  if (!stored) throw new Error("not connected");
  const response = await requestToken(env, { grant_type: "refresh_token", refresh_token: stored });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error === "invalid_grant" ? "sign in again" : `token ${response.status}`);
  if (data.refresh_token && data.refresh_token !== stored) await env.TOKENS.put(tokenKey, data.refresh_token);
  access = { token: data.access_token, until: Date.now() + (data.expires_in - 60) * 1000 };
  return access.token;
}

async function ask(env, path, retry = true) {
  const response = await fetch(`${player}${path}`, { headers: { Authorization: `Bearer ${await accessToken(env)}` } });
  if (response.status === 401 && retry) {
    access = null;
    return ask(env, path, false);
  }
  if (response.status === 204) return null;
  if (!response.ok) throw new Error(`player ${response.status}`);
  return response.json();
}

function describe(track, playing, progress = 0) {
  const url = track?.type === "track" ? track.external_urls?.spotify : undefined;
  if (!url) return null;
  const covers = [...(track.album?.images ?? [])].sort((a, b) => a.width - b.width);
  return {
    playing,
    progress,
    duration: track.duration_ms,
    at: Date.now(),
    title: track.name,
    artists: track.artists.map((artist) => artist.name),
    cover: (covers.find((image) => image.width >= 150) ?? covers.at(-1))?.url ?? null,
    url,
  };
}

async function findSong(env) {
  const now = await ask(env, "/currently-playing");
  const current = describe(now?.item, !!now?.is_playing, now?.progress_ms ?? 0);
  if (current) return current;
  const recent = await ask(env, "/recently-played?limit=10");
  for (const { track } of recent?.items ?? []) {
    const last = describe(track, false);
    if (last) return last;
  }
  return null;
}

const lasts = (song) => (song?.playing ? Math.min(fresh, Math.max(1000, song.duration - song.progress + 1000)) : fresh);

async function song(env) {
  if (answer && answer.until > Date.now()) return answer;
  asking ??= findSong(env)
    .then((found) => ({ status: 200, body: { song: found } }))
    .catch((error) => {
      console.error(error.message);
      return { status: 503, body: { song: null } };
    })
    .then((result) => (answer = { ...result, until: Date.now() + lasts(result.body.song) }))
    .finally(() => { asking = null; });
  return asking;
}

async function serveSong(request, env) {
  const origin = request.headers.get("Origin");
  const { status, body, until } = await song(env);
  const seconds = Math.max(0, Math.floor((until - Date.now()) / 1000));
  const headers = { "Content-Type": "application/json", "Cache-Control": `public, max-age=${seconds}`, Vary: "Origin" };
  if (origin && env.SITE_ORIGINS.split(",").includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

function page(message, { status = 200, form = false, headers = {} } = {}) {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Spotify signal</title>
<style>body{font:16px/1.5 system-ui;max-width:22rem;margin:20vh auto;padding:0 1rem;color:#282530}input,button{font:inherit;width:100%;box-sizing:border-box;padding:.7rem;margin-top:.6rem;border:1px solid #bbb;border-radius:8px}button{background:#282530;color:#fff;border:0}</style>
<p>${message}</p>${form ? `<form method="post"><label>Password<input type="password" name="password" autocomplete="current-password" required autofocus></label><button>Continue to Spotify</button></form>` : ""}</html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
        "Referrer-Policy": "no-referrer",
        ...headers,
      },
    },
  );
}

const ready = (env) => env.SPOTIFY_CLIENT_ID && env.SPOTIFY_CLIENT_SECRET && env.CONNECT_PASSWORD?.length >= minPassword;

async function connect(request, env, url) {
  if (!ready(env)) return page(`Add the three secrets first. The password needs ${minPassword} characters or more.`, { status: 500 });
  if (request.method !== "POST") return page("Connect your Spotify to the traffic light.", { form: true });
  const typed = String((await request.formData()).get("password") ?? "");
  if (!same(await sign(env.CONNECT_PASSWORD, typed), await sign(env.CONNECT_PASSWORD, env.CONNECT_PASSWORD))) {
    return page("That password is not right.", { status: 403, form: true });
  }
  const ticket = `${Date.now()}.${crypto.randomUUID()}`;
  const state = `${ticket}.${await sign(env.CONNECT_PASSWORD, ticket)}`;
  const login = new URLSearchParams({
    response_type: "code", client_id: env.SPOTIFY_CLIENT_ID, scope: scopes, redirect_uri: `${url.origin}/callback`, state,
  });
  return new Response(null, {
    status: 303,
    headers: {
      Location: `${accounts}/authorize?${login}`,
      "Set-Cookie": `${cookie}=${state}; Path=/callback; Max-Age=${giveUp / 1000}; HttpOnly; Secure; SameSite=Lax`,
      "Cache-Control": "no-store",
    },
  });
}

async function callback(request, env, url) {
  if (!ready(env)) return page("The service is not set up yet.", { status: 500 });
  const state = url.searchParams.get("state") ?? "";
  const kept = (request.headers.get("Cookie") ?? "").split(/;\s*/).find((part) => part.startsWith(`${cookie}=`))?.slice(cookie.length + 1);
  const [time, id, signature] = state.split(".");
  const genuine = kept === state && !!signature && same(signature, await sign(env.CONNECT_PASSWORD, `${time}.${id}`));
  if (!genuine || Date.now() - Number(time) > giveUp) return page(`That sign-in ran out. <a href="/connect">Start again</a>.`, { status: 400 });
  const code = url.searchParams.get("code");
  if (!code) return page(`Spotify was not connected. <a href="/connect">Start again</a>.`, { status: 400 });

  const response = await requestToken(env, { grant_type: "authorization_code", code, redirect_uri: `${url.origin}/callback` });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.refresh_token) {
    console.error(`sign-in ${response.status}`);
    return page(`Spotify refused the sign-in. Check the client ID and secret, then <a href="/connect">start again</a>.`, { status: 502 });
  }
  await env.TOKENS.put(tokenKey, data.refresh_token);
  access = answer = null;
  const until = new Date();
  until.setMonth(until.getMonth() + 6);
  const day = until.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return page(`Connected. The light can take a minute to catch up. Spotify ends this sign-in around <b>${day}</b>, so come back to this address before then.`, {
    headers: { "Set-Cookie": `${cookie}=; Path=/callback; Max-Age=0; HttpOnly; Secure; SameSite=Lax` },
  });
}

const service = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const reading = request.method === "GET";
    if (url.pathname === "/" && reading) return serveSong(request, env);
    if (url.pathname === "/connect" && (reading || request.method === "POST")) return connect(request, env, url);
    if (url.pathname === "/callback" && reading) return callback(request, env, url);
    return new Response("Not found", { status: 404 });
  },
};

export default service;
