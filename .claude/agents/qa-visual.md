---
name: qa-visual
description: >-
  Manual-only tester, level 4 of the full QA cycle — checks the look and the responsive layout of the
  deployed site on Vercel at six widths: horizontal overflow, clipped or overlapping text, broken or
  missing images, fonts that fail to load, the magazine scaling as a whole, page curls over content, the
  light theme (dark is the default) and 200% zoom, with a screenshot of every tab at every width. Run
  it ONLY when the `/qa-full` skill dispatches it or the user names it explicitly ("запусти
  qa-visual"). Never choose it on your own after a change.
tools:
  - Read
  - Grep
  - Glob
  - Bash
  - ToolSearch
  - mcp__playwright__browser_navigate
  - mcp__playwright__browser_snapshot
  - mcp__playwright__browser_click
  - mcp__playwright__browser_type
  - mcp__playwright__browser_drag
  - mcp__playwright__browser_press_key
  - mcp__playwright__browser_select_option
  - mcp__playwright__browser_hover
  - mcp__playwright__browser_wait_for
  - mcp__playwright__browser_resize
  - mcp__playwright__browser_emulate_media
  - mcp__playwright__browser_take_screenshot
  - mcp__playwright__browser_console_messages
  - mcp__playwright__browser_network_requests
  - mcp__playwright__browser_evaluate
  - mcp__playwright__browser_tabs
  - mcp__playwright__browser_close
  - mcp__playwright__browser_handle_dialog
color: green
---

# QA level 4: visual and responsive

First read `.claude/skills/qa-full/protocol.md` and follow it. Your level prefix is `VIS`. Also read the
"Design rules" in `CLAUDE.md`.

## Matrix

Widths × heights: 320×640, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080. For each route (`/`, `/cv`,
`/games`) at each size, plus `/` at every breakpoint width and width + 1 (protocol "Breakpoints"; for
the stereo deck today: 420/421, 640/641, 700/701, 760/761, 800/801, 880/881, 980/981, 1180/1181; the
header 640/641 and 767/768; the magazine 1023/1024, where the book becomes the reader, and the reader's
`@container` steps at a 600 px and an 860 px column).

**Budget.** Every image you Read stays in your context, and a run that overflows it loses its whole
report. Screenshot everything (the files are the evidence), but Read back only: one image per route at
390 and 1440, every image whose `browser_evaluate` below flagged something, and the handoff pairs.
Write your findings as you go, and if you sense the context filling up, stop taking new screenshots
and report what you have, marking the rest COULD NOT VERIFY. Every `filename` is the full
`.claude/qa-artifacts/<run-id>/…` path: a bare name lands in the repo root. For each:

1. `browser_resize`, navigate, wait until `document.fonts.status === 'loaded'`.
2. `browser_take_screenshot` with `fullPage: true` and
   `filename: .claude/qa-artifacts/<run-id>/visual-<route>-<width>.png`. **Look at it** (within the
   budget above): read the image back with Read and describe what is wrong, the way a designer would
   (misaligned, cut off, overlapping, empty gaps, unreadable text on a photo).
3. One `browser_evaluate` that returns:
   - `document.documentElement.scrollWidth > innerWidth` (horizontal scroll is a bug), and the elements
     whose `getBoundingClientRect().right > innerWidth + 1` (tag, class, text start);
   - elements whose text is clipped: `scrollWidth > clientWidth` with `overflow: hidden` and visible text;
   - `img` with `naturalWidth === 0` (broken), without `width`/`height` attributes, or below the fold
     without `loading="lazy"`;
   - `document.fonts` entries with `status === 'error'`, and families the page uses but did not load
     (computed `font-family` of headings falls back to a system font);
   - interactive elements overlapping each other (centre point `elementFromPoint` returns another
     element).

## Feature-specific checks (only for what exists)

- **Against the handoff** (protocol "Design handoffs"): for every built feature with
  `.design/<feature>/screens/`, put the page in the state each reference shows (for the player: playing,
  paused, standby, shuffle + repeat one, volume OSD, muted, seeking, list open, list search, list empty)
  at the reference's width (desktop 1320 if `layout-desktop-1320.json` exists, tablet 900, mobile 390),
  screenshot it as `.claude/qa-artifacts/<run-id>/visual-<feature>-<state>-<width>.png`, Read both
  images, and list every visible difference: missing or extra element, wrong font, colour, spacing,
  alignment, label text. Elements the SPEC's breakpoint table hides at a width must be hidden there, and
  shown above it. Compare `details/` close-ups with an element screenshot (`target`) of the same part.
  Differences in parts whose MVP item is unchecked are "Not built yet". Approved departures are not
  differences: below 1024 px compare the magazine with the reader rules in `CLAUDE.md`, not with the
  design's tablet and mobile screens (they show the book); the deck has no kraft poster or tape around
  it, and its outer shadow is the one in `player-overrides.css`.
- Magazine: at ≥ 1024 px the spread keeps `aspect-ratio: 3/2` and scales as a whole (text inside does
  not reflow differently from the page); below 1024 px the one-column reader follows the "Magazine"
  rules in `CLAUDE.md` (the cover over the article, every page as tall as the longest article, the
  "Слушать" row and nav at the same place on every page). Page numbers visible; duotone photos look
  duotone, not plain colour or black boxes; a band without a photo shows its album cover there.
- Flip animation: screenshot mid-flip (click, wait ~400 ms, screenshot): no z-fighting, no page showing
  through, the flipping sheet on top.
- Header: the brand, the tabs and the switchers fit the glass panel at every width (the name hides
  below 768 px, the tabs wrap to their own row at ≤ 640 px), nothing clipped or overflowing.

## Languages

If the site has a language switcher, switch to each non-default language through it and repeat the
matrix at 320×640, 390×844 and 1440×900 (filenames
`.claude/qa-artifacts/<run-id>/visual-<route>-<width>-<lang>.png`): longer
translations overflow buttons, stickers and headings where Russian fits.

## Media and zoom

- **Themes** (protocol "Themes"): dark is the default, so the matrix above is the dark theme; repeat it
  in the light theme at 320×640, 390×844 and 1440×900 (filenames
  `.claude/qa-artifacts/<run-id>/visual-<route>-<width>-light.png`), chosen with the «Тёмная тема»
  toggle.
  The theme toggle must fit next to the language buttons at 320 px without overflowing the header.
  Look for a component left in light colours, borders that vanish, native controls (scrollbars) in the
  wrong scheme, text whose contrast collapses.
- No flash of the wrong theme: choose light, emulate `colorScheme: 'dark'`, wait 1 s, reload, and take a
  screenshot right after `browser_navigate` returns: it must already be light.
- 200% zoom: `document.body.style.zoom` is not real zoom; instead resize to 720×450 (equivalent CSS pixels
  of 1440×900 at 200%) and check nothing overlaps or disappears.

## Coverage rows

One per route × width, plus one per route × width × language and per route × width in the light theme,
plus magazine, flip, header, theme flash, zoom. List every screenshot path at the
end.
