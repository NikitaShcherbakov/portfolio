---
name: testing
description: >-
  How tests are written in the portfolio — Vitest's two projects (the file extension picks node or jsdom),
  Testing Library queries by role and `userEvent.setup()`, what jsdom cannot do (no `matchMedia`,
  `IntersectionObserver`, `ResizeObserver`, `scrollIntoView`, Web Animations, layout, or `transitionend`) and
  how to test around it, stubbing `HTMLMediaElement` playback, resetting Zustand stores, and Playwright e2e with axe,
  the mobile project, reduced motion and network stubs. Use when writing or fixing any `*.test.ts(x)` or
  `e2e/*.spec.ts`, or when a test fails with "document is not defined", "matchMedia is not a function",
  "scrollIntoView is not a function", or waits forever for an animation.
when_to_use: >-
  Also for "test", "unit test", "component test", "vitest", "testing library", "userEvent", "jsdom",
  "mock", "stub", "fake timers", "playwright", "e2e", "axe", "screenshot test", "flaky", "тест",
  "напиши тест".
---

# Testing

CLAUDE.md "Testing" sets what is tested where. This is how. **While CLAUDE.md says tests are paused, write
no new tests**: keep the existing ones green, and use this skill to fix them.

## 1. Which runner, which environment

`vite.config.ts` has two Vitest projects, chosen by the extension:

| File         | Project | Environment                         |
| ------------ | ------- | ----------------------------------- |
| `*.test.ts`  | `unit`  | node: pure logic, no DOM            |
| `*.test.tsx` | `dom`   | jsdom + `src/test/setup.ts` (below) |

`src/test/setup.ts` loads jest-dom and, around every dom test, stubs `matchMedia` (`stub-match-media.ts`)
and `window.scrollTo`, switches i18n to `ru`, then cleans up and clears `localStorage`, `data-theme` and
the inline `style` on `<html>`.

A test that renders anything is `.test.tsx`. Mocks, stubbed globals and env vars are restored after every
test (`restoreMocks`, `unstubGlobals`, `unstubEnvs`): each test sets up what it needs.

Run one file while iterating: `pnpm exec vitest run src/i18n/languages.test.ts`.

## 2. Component tests

An illustrative shape (`PlayButton` does not exist; the names «Играть»/«Пауза» are the real
`player.controls.play`/`pause`):

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { PlayButton } from './play-button';

describe('PlayButton', () => {
  it('switches to pause after the first press', async () => {
    const user = userEvent.setup();
    render(<PlayButton />);

    await user.click(screen.getByRole('button', { name: 'Играть' }));

    expect(screen.getByRole('button', { name: 'Пауза' })).toBeInTheDocument();
  });
});
```

A component that renders a router `<Link>` (the header tabs) throws outside a router: wrap it in
`<MemoryRouter initialEntries={['/']}>`, or use `renderApp(path)` once it exists (CLAUDE.md "Testing").

- `userEvent.setup()` before `render`, then `await` every interaction. `fireEvent` only for events
  user-event cannot produce (media events, §4).
- Query by role and accessible name, in Russian: `src/test/setup.ts` switches i18n to the default language
  before each test; `findBy…` for what appears asynchronously.
  No test ids, class names or `container.querySelector`: `eslint-plugin-testing-library` (`flat/react`)
  flags node access.
- Assert what the user perceives (text, role, `aria-*` state, `toBeVisible`), not internal state.
- Tests are `it(...)` (`vitest/consistent-test-it`), no `.only` (`vitest/no-focused-tests`), hooks at the top
  of a `describe`.
- `@testing-library/user-event` sits in `knip.json` `ignoreDependencies` until the first test uses it; once
  it is used, that entry is obsolete: tell the user.

## 3. What jsdom cannot do

Verified on the installed jsdom 31: `window.matchMedia`, `IntersectionObserver`, `ResizeObserver`,
`Element.prototype.scrollIntoView` and `Element.prototype.animate` are **undefined**, and
`getBoundingClientRect()` is always zeros. CSS is not applied, so transitions and animations never run and
`transitionend` / `animationend` never fire.

- **A global** (`matchMedia`, the observers): `setup.ts` already stubs `matchMedia`; re-stub it with
  `vi.stubGlobal` only when a test needs a different answer, and stub the observers the same way;
  `unstubGlobals` removes them afterwards. A reduced-motion hook is tested with both answers.
- **A prototype method** (`scrollIntoView`): `vi.stubGlobal` cannot reach it. When the first component needs
  it, add a no-op to `src/test/setup.ts` in the same change, not per test.
- **Animations**: the magazine turns through `Element.animate`, which jsdom lacks; with no mounted book or
  under reduced motion the store turns instantly, so test the store state, and the curl itself in e2e.
- **Geometry, 3D, real layout, visual results**: not a jsdom test at all. That is e2e (§5).
- **Timers** (the deck's transient flags, `useDelayedFlag`): `vi.useFakeTimers()` and
  `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`, or user-event waits forever.

## 4. The audio player and stores

- jsdom does not implement `HTMLMediaElement.prototype.play` / `pause` / `load`: stub them
  (`vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()`, `mockRejectedValue` for a blocked
  autoplay), set `currentTime` / `duration` with `Object.defineProperty`, then fire the media events
  yourself (`fireEvent(audio, new Event('timeupdate'))`, `ended`, `error`). The **audio-player** skill has
  the element facts.
- The "player is the same DOM node after navigation" test (CLAUDE.md): keep a reference to the `<audio>` element,
  navigate with `user.click` on a tab, assert `toBe(sameElement)`. Needs a `renderApp(path)` helper (memory
  router over the route objects in `src/router/`) in `src/test/`: routing exists, the helper does not yet;
  add it with the first test that needs it, once tests resume.
- Zustand: reset in `beforeEach` with `usePlayerStore.setState(usePlayerStore.getInitialState(), true)` (Zustand 5; a hand-written state
  object without the actions would delete them); never rely on test order.

## 5. E2E (Playwright)

`playwright.config.ts`: `e2e/`, projects `desktop` (Desktop Chrome) and `mobile` (Pixel 7, touch), a
production build served on :4173, locale `ru-RU`, traces on first retry and screenshots on failure. With
`E2E_BASE_URL` set, no `webServer` starts and the specs run against that URL (`/qa-full` relies on it).

- Keep the axe check (`@axe-core/playwright`, tags `wcag2a`, `wcag2aa`, `wcag21aa`) in every page-level spec
  and collect `pageerror` as `smoke.spec.ts` does.
- Locate by role and name; rely on auto-waiting `expect(...)`. No `page.waitForTimeout`
  (`playwright/no-wait-for-timeout` is a warning, and warnings fail lint).
- Reduced motion: `await page.emulateMedia({ reducedMotion: 'reduce' })`, then assert that the page still
  switches.
- Touch: the `mobile` project has `hasTouch`; `locator.tap()` works there. Playwright has no swipe API: a
  flip by swipe is driven with `locator.dispatchEvent('pointerdown' | 'pointermove' | 'pointerup', { pointerType: 'touch', clientX, clientY, … })`
  if the flip uses Pointer Events.
- Network: CI must not depend on the audio Worker or Google Fonts being reachable. For deterministic player
  tests serve a tiny fixture mp3 with `page.route` for the Worker's audio URLs (`*.workers.dev`); keep at
  most one opt-in check against the real Worker. Sound itself cannot be verified headless: say so.
- Visual regression (`toHaveScreenshot`): baselines differ between Windows (local) and Linux (CI) font
  rendering. Ask the user before adding any; screenshots for comparison with a design go through the `qa`
  agent instead.

## Must not

- Must not put a rendering test in a `.test.ts` file, or a pure-logic test in jsdom without need.
- Must not query by test id, class or DOM structure, or assert internal state instead of what the user sees.
- Must not load real audio or hit the network in Vitest.
- Must not test geometry, 3D transforms or visual output in jsdom.
- Must not use `waitForTimeout`, `.only`, or a retry loop to hide a flaky test: find the race.
- Must not weaken or skip the axe assertion to get a green run.
- Must not say tests pass without running them in this session.
