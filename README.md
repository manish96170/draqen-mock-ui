# Draqen mock UI (design-review prototype)

Fake data, no backend. Plain JavaScript + JSDoc (no TypeScript). Built to review the Draqen design system, shell, keyboard model and
embed model, and to let several people build pages in parallel without stepping on each other.

Specs live in `../docs` (`design-system.md`, `ui/*.md`, `08-keyboard-shortcuts.md`, `13-ui-pages-inventory.md`, `i18n-keys.md`).

## Commands
| Command | What |
|---|---|
| `npm install` | install |
| `npm run dev` | app at http://localhost:5173 (`?shadow=1` renders inside a Shadow root with adoptedStyleSheets) |
| `npm run dev:all` | builds the embedded catalogue only if `public/catalog` is missing, then `vite` (use this the first time) |
| `npm run catalog` | live Ladle component catalog (own port, hot reload; every ui-kit component, all states, a11y addon) |
| `npm run catalog:embed` | `ladle build --outDir public/catalog --base /catalog/` (about 20 s). Re-run after changing kit components; `dev`, `preview` and `build` then serve it at `/catalog/` |
| `npm run smoke:docs` | opens every design doc, reports mermaid blocks rendered/failed per file, checks `/catalog/` and runs axe |
| `npm run build` | production build |
| `npm test` | vitest (query engine, mock API gates/permissions, i18n, router, keymap, nav model) |
| `npm run kit:index` | regenerate `src/ui-kit/index.js`, `src/ui-kit/all.css`, `COMPONENTS.md` from the folders |
| `npm run check:reuse` | guard rails (see Rules) |
| `npm run check` | kit:index + check:reuse + eslint + tests |
| `npm run smoke` / `smoke:a11y` / `smoke:keys` / `smoke:menu` / `smoke:persist` / `smoke:reviews` / `smoke:all` | headless-Chrome suites in `tests/smoke` (every route per persona, axe, keyboard behaviour, persistence); see `REVIEW.md` |
| `npm run size` | production build + first-load gzip vs the 180 KB budget (current first load 159.5 KB gzip, under the 160 KB target; the menus load Floating UI on first click) |
| `npm run hub:sync` | regenerates `src/hub/manifest.json` (Review hub content, counts and sizes from `../docs`; deterministic, committed; runs automatically before `dev` and `build`, about 0.2 s) |
| `npm run smoke:settings` | headless Chrome: workspace, help and user menus, `G S` and `O W`, the one settings side nav, customer shell has no workspace menu |
| `npm run smoke:hub` / `npm run smoke:hub:links` | hub route, new-tab attributes, persistence, export, axe / crawl of every hub URL against a dev server started and stopped by the test |

## Review hub and every URL (same server, http://localhost:5173)
One page links everything created so far, in a recommended review order, with a Reviewed checkbox and note per card, an overall progress ring, **Export my review notes** (markdown download) and **Copy as prompt for an AI reviewer**. Every artifact opens in a new tab (`target=_blank rel=noopener`). First run: `npm run dev:all` (also builds the component catalogue once).
| URL | What |
|---|---|
| http://localhost:5173/#/hub | **Review hub** (also the bookmark http://localhost:5173/hub/ which redirects there; sidebar button "Review hub" for every persona; command menu `go hub`; Review toolbar). Lazy chunk, not in first load |
| http://localhost:5173/db/explorer/ | standalone database explorer (`../docs/db/explorer/index.html`), served from disk on every request so `bash docs/db/build.sh` is visible without restart; copied into `dist/db/explorer/` by `vite build`. Its relative `.md` links open in the document viewer |
| http://localhost:5173/catalog/ | component catalogue (Ladle build in `public/catalog`, `npm run catalog:embed`) |
| http://localhost:5173/#/diagrams | all diagrams and specs (search; tabs Diagrams and Specs) |
| http://localhost:5173/#/diagram/<id> | one document; id = path under `../docs` without `.md`, `/` as `--` (`repo--HANDOFF`, `mock--REVIEW` are `../HANDOFF.md` and this app's own `REVIEW.md`) |
| http://localhost:5173/files/pricing-model.csv | data files linked from the hub (`work-units.csv/json`, `permissions.merged.yaml`, `events.merged.yaml`) |
| http://localhost:5173/?persona=support_agent&plan=Pro#/ | open the mock as a persona and plan (`admin`, `developer`, `support_agent`, `customer_user`, `superadmin`, ...; plans Free/Pro/Plus/Enterprise). The params are saved and removed from the URL. The default landing without params is unchanged |

The Specs tab reads every markdown file under `../docs` (except `catalogs/addenda`), the draqen root files (`HANDOFF`, `NEXT-SESSION-PROMPT`, `GOLDFISH-REVIEW-PROMPT`, `README`) and this app's `README`, `REVIEW`, `MODERN-WEB-AUDIT`, `COMPONENTS`. Documents over 80 KB (data-model files, big F-docs, merged catalogues) open with a sticky table of contents and render each `##` section lazily (`LargeDoc`).
Hub content lives in `scripts/hub/*.mjs` (cards, questions, steps); counts, sizes, status lines, spike verdicts and the Docs health panel are read from the docs by `scripts/hub-sync.mjs`. New ui-kit pieces: `HubHero`, `HubSection`, `HubCard`, `ArtifactTile`, `ReviewChecklist`, `ReviewStepper`, `LargeDoc`, template `HubPage`.

## Design docs and component catalogue (same URL)
Sidebar group **Design docs** (every persona, also the customer shell) and command menu `go diagrams` / `go component catalogue`.
| URL | What |
|---|---|
| http://localhost:5173/#/diagrams | index with search, tabs **Diagrams** (Architecture A01-A13, Flows FL01-FL16, Jobs 01-11) and **Specs** (README index, features, UI specs, ADRs, spikes, jobs-and-schedulers, REVIEW-PACK) |
| http://localhost:5173/#/diagram/diagrams--A01-system-context | one document; id = path under `../docs` without `.md`, `/` as `--` |
| http://localhost:5173/catalog/ | Ladle catalogue (static build in `public/catalog`, git-ignored; opens in a new tab from the sidebar) |

The docs are read in place from `../docs` through `import.meta.glob(..., { query: '?raw' })` (`src/docsrc/sources.js`, `server.fs.allow` in `vite.config.js`), so there is no copy or sync step and editing a markdown file hot-reloads the page. Works offline. `marked` and `mermaid` are loaded lazily (dynamic import) only on these routes; first-load JS is unchanged. Diagrams: drag to pan, ctrl/cmd+wheel or `+` `-` to zoom, `0` to fit, Fullscreen, Copy source; they follow the light/dark theme, and a block with a syntax error shows the message plus its source.
First run: `npm run dev:all` (builds the catalogue once, then reuses it). `npm run dev` never builds it, so start-up stays fast; without `public/catalog` the sidebar entry shows a 404.

## Review toolbar (bottom-right gear)
Persona (Admin, Developer, Developer lead, QA, PM, Support agent, Support lead, Viewer, Customer admin, Customer user, Guest), plan
(Free/Pro/Plus/Enterprise, locks show in UI), theme, density, language (en/es/fr), mode (embedded/fullscreen), issue scale
(300 / 1000 / 10000, regenerates the IndexedDB seed), latency 0-80 ms, high contrast, accent branding, terminology rename
(Issue -> Ticket), "fail next request", reset data.

## Layout
```
src/tokens      design tokens as CSS variables (light/dark/high-contrast, density, branding accent)
src/ui-kit      one folder per component: index.jsx, styles.css, <Name>.stories.jsx (+ generated index.js, all.css)
src/templates   ListPage, DetailPage, SettingsPage, MatrixEditorPage, WizardPage, DashboardPage (kit-only composition)
src/pages       one folder per page: src/pages/<id>/page.jsx   (+ inventory.js = every page from the docs)
src/shell       Shell, Sidebar (reorder/hide/pin), TopBar, CommandMenu (prefix search), ModeToggle, CreateIssueDialog
src/keymap      chords, scopes, KeymapProvider, ShortcutHelp (bindings are data in shortcuts.js)
src/data        IndexedDB store (idb) + deterministic seed generator (seeded PRNG)
src/mock-api    in-memory facade: latency, persona permission checks, gate_failed, optimistic-friendly errors
src/store       Redux Toolkit slices (entity adapters), thunks, selectors, query engine + Web Worker
src/personas    personas, plans/entitlements, DevToolbar
src/i18n        terminology tokens + en/es/fr stubs + tiny ICU subset
src/router      hash router (~100 lines)
src/element     <draqen-app> custom element (light DOM or Shadow DOM)
```

## How to add a page (parallel builders)
1. Find your page in `src/pages/inventory.js` (id, path, spec doc). Only add a row if the page is genuinely new.
2. Create `src/pages/<id>/page.jsx` with a **default export** component `({ params, query }) => ...`. That is the only registration:
   pages are auto-discovered (`import.meta.glob`), the stub is replaced, and **Design map** (`#/design-map`) shows status and the kit
   components your page imports. You never edit a shared file.
3. Compose from `src/templates/*` and `src/ui-kit/*`. Read data with `useSelector` (`sel.*` from `src/store/selectors.js`),
   `useRefs(teamId)`, `useIssueQuery(query)` (worker), mutate with `useIssueActions()` (optimistic, Undo toast, gate prompt) or the thunks.
4. Keys: `useKeyScope('list')` + `useAction('issue.status', fn)`; command-menu entries: `useCommands([...])`.
5. Text: `const t = useT()`; use terminology tokens (`{term.issue.one}`), never hard-code "issue" where the admin may rename it.
6. Need a new visual thing? Add `src/ui-kit/<Name>/` (index.jsx, styles.css, stories), run `npm run kit:index`, commit the generated files.
   Parallel builders: if `index.js`/`COMPONENTS.md` conflict, just re-run `npm run kit:index`.
7. Run `npm run check`.

Reference implementations: `src/pages/team-issues/` (list/board, grouping, inline pickers, bulk select, peek, quick create, keyboard) and
`src/pages/issue-detail/` (two-column, tabs, internal/external comments, properties sidebar, gate prompt). `design-map` is a dashboard template example.

## Rules (enforced by `npm run check:reuse` + eslint)
- Pages never contain bespoke styled primitives and never have their own CSS. New component -> new `src/ui-kit/<Name>/` folder, never page-local.
- A page folder never imports from another page folder; shared logic goes to `src/store`, `src/ui-kit` or `src/templates`.
- `src/ui-kit` is store-free (no imports of app code). Permissions/entitlements arrive through `CapabilityContext`.
- Max 150 non-blank lines per file; page components over 60 lines are flagged.
- Every ui-kit folder has a story. Roles/keyboard per `design-system.md` section 5 (Picker: combobox/listbox + arrows/Enter/Esc; Menu: menu roles;
  Dialog: focus trap + Esc; Tabs: roving; VirtualList: arrows/Home/End/Page keys; Board: [ and ] move a card).
- Colour is never the only carrier of meaning (status/priority icons differ by shape).
- Performance: lists are virtualised (fixed row height) and queries run in a Web Worker (10k issues scroll at 60 fps in dev, headless Chrome).

## Embed model
`<draqen-app>` renders in the light DOM by default; with `?shadow=1` it attaches a Shadow root and adopts one constructable stylesheet built from
`src/element/styles.css` (`?inline`). Popovers/dialogs portal into a `.dq-layers` element inside the root so tokens keep applying.
Fullscreen lifts the host element (`fullscreen` attribute -> `position: fixed`) and fires `draqen:mode`.

## Known gaps
Most pages are stubs by design. Branding ramp for dark theme is approximated. No RTL pass yet.
Worker query results are not paged (fine at 10k). Ladle a11y addon reports are not wired into CI.

See `REVIEW.md` for the route-by-route status, the QA findings, the screenshot gallery (`review/screens`) and the 10-minute demo script.

## Menus and settings shell (Nov 23, batch 26; proposals awaiting owner)
- **Workspace menu** (top of the sidebar, staff only): Settings (`G S`), Invite and manage members, Download desktop app (hidden unless the host enables it), Switch workspace (`O W`, only with 2+ host workspaces), Log out. **User menu** (bottom of the sidebar): Profile, Preferences, theme, language, Log out. **Help menu** (top bar): Keyboard shortcuts; Docs, Contact us, Community, Status and What's new only when the host sets the links. Log out raises the host event `draqen:sign-out` and has no key binding (command menu entry only).
- The **Review toolbar** has three switches for the host config (`Host: help links`, `Host: download app link`, `Host: several workspaces`); defaults are all off, stored in `localStorage` key `host`.
- **Settings shell**: `/settings` (alias of `/preferences`) and every Admin and Personal page share one side nav (Personal, Issues, Projects, Features, Integrations, Administration, Your teams; `src/shell/settingsNav.js`). Planned pages without a mock page open `/settings/planned/:item` ("Planned, not in mock", spec document named). `/admin/team/:team` opens the team settings. The menus load their popover code on first click (`src/shell/LazyMenu.jsx`).

## Issue menu (Dec 2, batch 33)
One action registry (`src/actions/registry`) feeds the right-click, keyboard (Shift+F10, menu key) and hover More menu of the existing issue list rows, board cards and peek, the issue detail **Issue options** menu, the bulk bar Actions menu and the command menu. Keys: single issue keys open the submenu on the focused row (`src/actions/keys.js`). Add an action by adding one definition to `src/actions/registry/*.jsx`; the registry tests fail if a surface or the keymap names an action that does not exist. Per-user state (favorites and folders, reminders, subscriptions, drafts, pinned view tabs, display options, insights) is the `personal` Redux slice. `npm run smoke:menu` drives all of it; `node scripts/screens-menu.mjs` refreshes `screenshots/issue-menu/`.

## Persistence
Pages that keep mock data outside Redux use `usePersistentState(key, seed)` (`src/store/usePersistentState.js`): IndexedDB-backed key-value store (`src/store/kv.js`, no localStorage), versioned key, shared between components, cleared by "Reset data". Module stores use `loadPersisted/savePersisted/onPersistentReset`.

## Kit labels (i18n)
Strings the kit renders itself live in `src/ui-kit/_core/labels.jsx` (`useKitLabels()`); `UiKitRoot labels` receives the translated map from `src/i18n/catalogs/kit.js`.

Browser support policy: evergreen Chromium, Firefox, Safari 16.4+. Widely available features without fallbacks, newer features only with a guide-backed fallback (`../docs/design-system.md` 6.9).

Status: planning/prototype, private repository, not yet published.

## Status and licence

- **Status:** pre-release, under active development. Content may change without notice.
- **Licence:** proprietary, all rights reserved. The source is visible for review and evaluation only. No open-source licence is granted, and there is no permission to use, run, deploy, host, copy, modify or distribute it without a separate paid licence agreement.
- **Draft:** the [LICENSE](LICENSE) is a DRAFT pending legal review and is not legal advice.
- **Security:** see [SECURITY.md](SECURITY.md) for private vulnerability reporting.

### Licence detail

Proprietary, all rights reserved. A separate paid licence agreement is required to use, run, deploy, host, copy, modify or distribute this software. Reading the source for evaluation is allowed under the terms in [LICENSE](LICENSE) (DRAFT, pending legal review). Third-party components: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
