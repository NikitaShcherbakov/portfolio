---
name: new-module
description:
  Creates a new feature module under `src/modules/` by hand (there is no generator) — only the folders the
  module needs, the root `index.ts` barrel, a first component (with its Testing Library
  test unless tests are paused) — and wires a page and route if the module has a screen. Run it as `/new-module <module-name>` when a
  feature from the MVP plan (chart, cv, games) has no home yet.
disable-model-invocation: true
argument-hint: '[module-name]'
---

# Create module `$ARGUMENTS`

One name, three casings: folder `rock-chart` → components `RockChart…`, hooks `useRockChart…` → route key
`routes.RockChart` if it has a screen. File and folder names are kebab-case; ESLint's `check-file` rules reject
anything else under `src/`.

**No name, no run.** If no module name was passed (the heading above shows none or still the placeholder),
ask for it and create nothing.

## Step 1 — is a module warranted?

Read `src/modules/` first. A module owns one feature area of CLAUDE.md's MVP plan (`magazine`, `player`,
`chart`, `cv`, `games`); `common` holds what two or more modules render (header, footer, switchers, the
layout template, `FeatureBoundary`, `SectionHeading`). Extend the owner instead of creating a twin.

## Step 2 — the folders it needs, nothing more

CLAUDE.md "Feature module layout": `components/`, `hooks/`, `stores/`, `utils/`, `types/`. Create only the
ones the first real file needs, never empty placeholders. Folders get no barrels: the module's public API is
its root `index.ts`, with one named export per public item:

```ts
// src/modules/<name>/index.ts
export { RockChart } from './components/rock-chart';
```

Barrel lines are sorted by `simple-import-sort/exports` (an ESLint error); the edit hook's `eslint --fix`
sorts them when you save with Edit/Write.

**Knip and barrels.** Knip reports a barrel that nothing imports as an unused file, and a test that imports
the component directly does not count, so `pnpm check` fails on a module nobody renders yet. In
the same change, render the module from its consumer through `@/modules/<name>` (its page in `src/pages/`,
or `SiteTemplate` for something on every page). Never silence it with a `knip.json` entry.

## Step 3 — the first component

```tsx
// src/modules/<name>/components/<component-name>.tsx
type ComponentNameProps = {
  isActive?: boolean;
};

export function ComponentName({ isActive }: ComponentNameProps) {
  // ...
}
```

Next to it, `<component-name>.test.tsx` (`.tsx`, so it runs in jsdom) that renders it and queries by role
and accessible name — skipped while CLAUDE.md says tests are paused. Port the markup and sizes from the
design the user sent; the **styling** skill has the rules. Every UI string, aria-labels included, goes into
`src/i18n/locales/{ru,en,uk}.json` in the same change.

- A store: `stores/<name>-store.ts`, Zustand, wrapped with `createSelectors` from `@/utils/create-selectors`
  as the player store is. Its test (once tests resume) resets it in `beforeEach` with
  `setState(store.getInitialState(), true)`.
- A pure helper: `utils/<verb-noun>.ts` (with a `.test.ts` next to it once tests resume, node project).
- Content types: derived from the Zod schemas in `src/content/schemas.ts`, never redeclared.

## Step 4 — page and route, only if the module has a screen

1. `src/pages/<name>-page.tsx` (flat, like `cv-page.tsx`) with a named export, a thin wrapper around the
   module's components, not exported from `src/pages/index.ts`: a page other than Home is imported only by
   its route's `lazy()`, or it lands in the main bundle.
2. A key in the `routes` `as const` object in `src/router/routes.ts` (PascalCase: `routes.RockChart`) — never a
   path literal elsewhere.
3. A child of the layout route in `src/router/route-objects.tsx` with `lazy` and
   `HydrateFallback: PageFallback`, so the header, footer and player stay mounted.
4. A rewrite for the new path in `vercel.json` (the `vercel-config` plugin fails the build otherwise).

## Step 5 — verify

```bash
pnpm check
```

Then run the `qa` subagent on the screen, with a screenshot to compare with the design (it needs the
`playwright` MCP server; without it, say that the visual check is still open).

## Must not

- Must not create empty folders or barrels "for later".
- Must not import the module's own root barrel from inside the module: an import cycle that tsc misses
  (`import-x/no-cycle` fails it in lint) and that breaks module-level values at runtime. Use relative paths inside the module and `@/` from
  outside.
- Must not leave a helper inside a component file (`react-refresh/only-export-components` also flags it).
- Must not add a dependency while scaffolding without the user agreeing.
- Must not add a component without its test, unless tests are paused (CLAUDE.md "Testing").
