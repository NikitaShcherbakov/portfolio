---
name: audio-player
description: >-
  How the portfolio plays its free tracks through one HTML `<audio>` element served from
  Cloudflare R2 — created once outside React's render and never unmounted, first play from a user gesture,
  time and buffering from media events, failed tracks skipped, the Worker that serves the private bucket
  only to the site's origins with range requests.
  Covers React StrictMode's double effects, the media events to listen to, the `play()` promise, preloading
  the next track, Media Session and how to test it. Use when building or changing `AudioPlayer`, the player
  store, the deck, the iPod or chart controls that drive playback, or `SiteTemplate`.
when_to_use: >-
  Also for "audio", "<audio>", "HTMLAudioElement", "player", "play", "pause", "next track", "autoplay",
  "seek", "buffering", "media session", "music stops on tab change", "плеер", "музыка", "трек".
---

# Audio player

CLAUDE.md "Audio player constraints" are the rules; this is how to meet them. Playing the tracks
from R2 is final: do not propose YouTube, streaming services or previews.

## 1. One element, created once

- The one `HTMLAudioElement` lives outside React's render: `src/modules/player/utils/audio-element.ts`
  creates it lazily with `document.createElement('audio')` on first use, appends it (hidden) to `body`
  once, and exposes `loadAudio`/`playAudio`/… that the store calls. React never renders or unmounts it, so
  a tab change cannot re-create it. `AudioPlayer` (mounted once by `SiteTemplate`, through
  `use-audio-player.ts`) subscribes to its events and runs `useMediaSession` (metadata, `playbackState`,
  action handlers) and `useNextTrackPreload` (below).
- The store persists the track (by id), position, volume, mute, shuffle and repeat through zustand
  `persist` (`utils/player-persistence.ts`: Zod-checked and clamped on restore).
- `src/main.tsx` renders in `<StrictMode>`, which runs effects twice in development: subscribe in an
  idempotent effect that removes its listeners in the cleanup, never create a second element. Never "fix"
  it by removing `StrictMode`.
- `crossOrigin = 'anonymous'` is set before the first `src`, and `preload = 'metadata'`.

## 2. Playing

- The first `play()` runs inside the ▶ click handler. It returns a promise: `await` it and handle
  `NotAllowedError` (autoplay blocked) by showing the paused state, not by retrying in a loop.
- Changing track (`startTrack`: next, previous, a pick, `ended`, an error skip) always starts playback.
  Seeking: set `currentTime`.
- Drive the store from events, not timers: `timeupdate` (time), `play` / `pause` (also from outside the
  deck), `waiting` / `playing` (buffering), `ended` (next track), `error`. Duration is `durationSec` from
  `tracks.json`.
- Volume is `element.volume` (0–1); keep the deck's volume in the store and apply it on change.
- The next track preloads in the last 30 s of the current one through a detached second `Audio`
  (`utils/audio-preloader.ts`: `crossOrigin = 'anonymous'`, `preload = 'auto'`, never played, never in the
  DOM), which fills the HTTP cache the playing element then reads (the Worker serves `immutable`). Not a
  `fetch` with a `Range` header: outside the CORS-safelisted forms it sends an `OPTIONS` preflight, and the
  Worker answers only `GET`/`HEAD`.
- `navigator.mediaSession`: metadata (title, artist, album, cover) and the play/pause/next/previous
  handlers, so lock-screen and hardware keys work.

## 3. Errors

- `error` event → report it with the track id and `element.error.code`, then next track.
- Every track failing: stop after one full cycle and show a message instead of looping.

## 4. The bucket

- The R2 bucket is private. The `portfolio-audio` Worker (`worker/src/index.ts`) serves
  `/audio/<id>.<hash8>.mp3` only when the request's `Origin` is in `ALLOWED_ORIGINS`
  (`worker/wrangler.jsonc`), answers range requests with `206` and `Content-Range`, and sets
  `Access-Control-Allow-Origin` to that origin. Without `crossOrigin = 'anonymous'` the element sends no
  `Origin` and every track fails with `403`.
- A new origin the site runs on (a custom domain, a Vercel preview, another local port) must be added to
  `ALLOWED_ORIGINS`, then `pnpm worker:types` and `pnpm worker:deploy` (only when the user asks for the deploy).
- Object keys contain a content hash, so `Cache-Control: public, max-age=31536000, immutable` is safe.

## 5. Testing

How to stub the media element in jsdom and serve a fixture mp3 in e2e: the **testing** skill §4–5. Sound
itself cannot be verified headless: say so.

## Must not

- Must not create a second audio element that plays or sits in the DOM (the detached, never-played
  preloader in `utils/audio-preloader.ts` is the one exception), or remove `StrictMode` to hide a double
  effect.
- Must not unmount or recreate the element on navigation.
- Must not call `play()` outside a user-gesture handler (▶, a playlist pick, «Слушать», next/previous)
  before the first one, or ignore its rejected promise.
- Must not drive time from a timer once the element exists.
- Must not loop forever over a playlist whose every track fails.
- Must not commit audio files or put R2 credentials in a `VITE_` variable.
