# Spotify signal

A small Cloudflare Worker that tells the site which song is playing, or which one played last. It keeps the Spotify secret and sign-in out of the site, which is public.

## Set up

Run the commands in this folder.

1. `npx wrangler@4 login`, then `npx wrangler@4 deploy`. The deploy prints the service's address, such as `https://spotify-signal.NAME.workers.dev`. It also writes the storage id into `wrangler.jsonc`, which is safe to commit.
2. In the [Spotify dashboard](https://developer.spotify.com/dashboard), create an app. Set its redirect URI to that address plus `/callback`, exactly. If it asks which API you will use, pick Web API.
3. Add three secrets. Each command asks for the value:
   - `npx wrangler@4 secret put SPOTIFY_CLIENT_ID`
   - `npx wrangler@4 secret put SPOTIFY_CLIENT_SECRET`
   - `npx wrangler@4 secret put CONNECT_PASSWORD` (make one up, 16 characters or more, and save it)
4. Open the address plus `/connect`, type that password and approve on Spotify.
5. Put the address in `service` in `app/config/song.ts`.

If Spotify refuses the sign-in, add your own Spotify account under User Management in the app's settings.

## Every 6 months

Spotify ends each sign-in after 6 months. Open `/connect` again before then. If it lapses, the site shows the song set as `pick` in `app/config/song.ts`, or "Nothing playing right now".

## The box on the site

Settings are in `app/config/song.ts`.

- `service`: this service's address. While it is empty, the box shows only an AMV.
- `amvs`: each visit plays one at random, with sound while the pointer is on the signal or the box, and picks up where it stopped. Use a video file in `public`, such as `/amv/one.mp4`, or a YouTube link. The song details sit on top of a file. YouTube's rules forbid drawing over its player or hiding its title and logo, so with a YouTube link in the list the details sit below the video.
- `volume`: 0 to 100. Browsers allow sound only after the visitor's first click or key press.
- `pick`: a song to show when Spotify can't be reached.

## Good to know

- Anyone can see the current or last song. Nothing else from the account is sent.
- Spotify is asked at most about once every 20 seconds, however many people visit.
- A new site address must be added to `SITE_ORIGINS` in `wrangler.jsonc`, then deployed.
- Podcasts and local files are skipped.
