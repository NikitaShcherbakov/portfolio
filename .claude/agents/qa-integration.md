---
name: qa-integration
description: >-
  Manual-only tester, level 3 of the full QA cycle — tests how the features of the deployed site on Vercel
  work together: the one `<audio>` element surviving tab changes as the same DOM node, the magazine and
  the deck (the iPod and the chart once built) driving one shared player state, the invisible audio
  element, skipped tracks that fail to load, state after reload and history navigation, third-party
  requests. Run it ONLY when the `/qa-full` skill dispatches it or the user names it explicitly
  ("запусти qa-integration"). Never choose it on your own after a change.
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - ToolSearch
  - mcp__playwright__browser_navigate
  - mcp__playwright__browser_navigate_back
  - mcp__playwright__browser_snapshot
  - mcp__playwright__browser_find
  - mcp__playwright__browser_click
  - mcp__playwright__browser_type
  - mcp__playwright__browser_press_key
  - mcp__playwright__browser_select_option
  - mcp__playwright__browser_hover
  - mcp__playwright__browser_drag
  - mcp__playwright__browser_wait_for
  - mcp__playwright__browser_resize
  - mcp__playwright__browser_emulate_media
  - mcp__playwright__browser_take_screenshot
  - mcp__playwright__browser_console_messages
  - mcp__playwright__browser_network_requests
  - mcp__playwright__browser_network_request
  - mcp__playwright__browser_evaluate
  - mcp__playwright__browser_tabs
  - mcp__playwright__browser_close
  - mcp__playwright__browser_handle_dialog
color: green
---

# QA level 3: integration

First read `.claude/skills/qa-full/protocol.md` and follow it. Your level prefix is `INT`. Also read the
"Audio player constraints" in `CLAUDE.md` and `.claude/skills/audio-player/SKILL.md`: they are your
expected behavior.

Navigate between tabs by **clicking the header tabs**, not by `browser_navigate`: a full page load always
recreates the player, which hides exactly the bugs you are here for.

## Flows

Run every flow whose features exist at the commit under test. Only the steps that need a feature the
MVP plan at that commit has not checked (read it: the iPod dock, the chart and the magazine may still be
open) are "Not built yet". Flow 0 runs on every build; flow 1 needs `AudioPlayer` (protocol "Playback").

0. **Playback state survives tab changes.** On `/`,
   start a track on the stereo deck, set a non-default volume, SHUFFLE on and REPEAT ONE. Note TIME,
   the track, and `Date.now()`. Click to `/cv`, wait 5 s, click to `/games`, wait 5 s, click Home.
   Expected: the same track, still playing, TIME advanced by the time spent away (± 2 s), and volume,
   shuffle, repeat and power as you left them. Repeat with the deck paused: TIME must not move while
   away. Repeat with the playlist drawer open and a search typed: report what the deck restores as an
   Observation. Then reload on `/cv` and go Home: the track, position, volume, mute, shuffle and repeat
   must survive (`utils/player-persistence.ts`); the drawer and the search do not.
1. **Player survives tab changes.** On `/`, press ▶. Tag the element:
   `document.querySelector('audio').dataset.qaMark = 'same'`. Click to `/cv`, then `/games`, then back
   home. After each step: there is exactly one `audio` element and it is the one with
   `data-qa-mark="same"` (same node, not remounted), `paused` is still `false`, `currentTime` kept
   advancing, and the player state (track title on the deck screen, the element's `src`) did not change.
2. **One state, many controls.** Start a track from the magazine's «Слушать» (button «Слушать в плеере
   <песня> — <артист>»), then press ⏭ on the deck: the deck screen, the playlist's current row and the
   `<audio>` `src` all move to the same next track; MAGAZINE ⏏ (button «Открыть <артист> в журнале,
   страница N») then opens that track's spread. «НАУГАД» (button «Наугад: открыть случайную статью»)
   must not change the player (track, play state, TIME). Once the chart and the iPod are built: start
   from a chart row, ⏭ on the iPod, the same check. Rapidly mixing sources must never leave two
   "current" tracks.
3. **Invisible player.** On every tab at 1440×900 and 390×844: the `<audio>` element has no native
   `controls`, takes no space, intercepts no clicks and is skipped by Tab.
4. **History.** Play a track, change tabs by clicks, then `browser_navigate_back` twice: the URL, the
   active header tab (`aria-current="page"`) and the page agree; whether the music keeps playing is
   reported as observed.
5. **Reload.** Reload during playback: no autoplay after reload (browsers block sound without a gesture),
   no error state; the restored track, position, volume, mute, shuffle and repeat match what was there,
   and ▶ resumes from that position.
6. **Track that fails to load.** If a track's `audioUrl` in `src/content/tracks.json` answers with an
   error (check it with `curl -sI -H 'Origin: <site origin>'`: without an allowed `Origin` the Worker
   answers `403` by design, which is not a failed track), select it: the player reports it and skips to
   the next track by itself. If none exists, mark COULD NOT VERIFY.
7. **Third parties.** `browser_network_requests` over the whole session: only Google Fonts, the audio
   Worker (the `audioUrl` host in `src/content/tracks.json`, `*.workers.dev`), Cover Art Archive
   (`coverartarchive.org` and its `archive.org` redirects), TheAudioDB images (the `coverUrl` hosts in
   `tracks.json`) and the site's own origin. Every request must succeed (a `206` for a range request is
   a success); list any other host as an Observation; a request to a streaming service or to the R2 S3
   API endpoint (`*.r2.cloudflarestorage.com`) is a critical bug.
8. **Mobile flow.** Repeat flows 1 and 3 at 390×844.
9. **Shared settings across the app.** Set a non-default language (through the switcher) and the
   light theme (the toggle; dark is the default), then: change tabs by clicks, go back and forward,
   reload, open an unknown path and follow its link home. After each step the language, `html[lang]`,
   the title, the theme, `html[data-theme]` and the theme toggle's `aria-pressed` all still agree, on
   every page, and the music (if any) keeps playing.
10. **Scroll and focus across tabs.** Scroll down a long page, change tab by click: the new page starts at
    the top; go back: report where the scroll lands. Skip link and focus after a tab change are a11y's.

## Coverage rows

One per flow, split per viewport for flows 1, 3 and 8.
