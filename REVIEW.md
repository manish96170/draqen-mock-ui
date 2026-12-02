# Draqen mock UI: QA / integration review

Reviewer pass over the work of the ten parallel builders (91 inventory routes, 106 ui-kit components). Everything below was produced with the scripts in
`scripts/` and `tests/smoke/` (all re-runnable, see [How to re-run](#how-to-re-run)). Headless Chrome via Playwright; the dev server runs on any free port.

## Numbers

| Check | Result |
|---|---|
| Routes crawled | **91** inventory routes x 12 personas (Enterprise) + Admin on Free / Plus + Admin on tablet (820), phone (390), dark = **1,547 page visits**, `review/crawl.json` |
| Console errors / uncaught exceptions / failed requests / crash or 404 screens / missing translation keys | **0** after fixes (found: 2 distinct console errors on 15 visits, 1 missing key introduced and caught by the suite during the pass) |
| Axe (WCAG 2.0/2.1 A+AA + best practice), 20 staff pages x light/dark + 4 customer pages | **0 serious / critical** (before: 198 violations, 127 serious/critical). 71 moderate/minor remain, listed below |
| Layout overflow at 390 px | **91 routes -> 0**; at 820 px 3 -> 1 (`view-detail` tabs row) |
| First-load JS (entry + modulepreload, gzip) | **169.7 KB** (budget 180 KB, target 160 KB). Before: entry chunk 1.38 MB raw / **395 KB gzip** alone (about 455 KB gzip with preloads). Entry chunk now 133.8 KB gzip |
| 10k issues, list scroll | 60 fps (p95 frame 16.7 ms, 0 frames over 20 ms), 40 DOM rows for 4,259 rows; board 840 cards, same frame stats (`scripts/perf.mjs`, production build) |
| Unit tests | 30 passing (added: sibling-order drag result, keymap scope-conflict rules, persistence helper) |

## What was fixed (cross-builder)

**Shell and personas**
- Customer personas (customer admin, customer user) and Guest now get the customer shell: no "New issue" button (it is "New ticket"), no "Customise sidebar", no team tree, no sync/bell in the top bar, customer bottom tab bar, command menu limited to portal pages and preferences, no entity prefix search, no create dialog, nav chords limited to `G M` (my tickets) and `G K` (knowledge base).
- Settings: admin pages and Preferences now both show a headed left menu; the admin menu is generated from page metadata, filtered by permission and shows plan locks.
- Theme: `prefs.themeMode` defaulted to "light" independently from the toolbar theme (the Preferences page said Light while the app was dark, and "System" was applied once and never followed the OS). Now a single source: toolbar/command theme, Preferences shows the real value, "System" follows `prefers-color-scheme` live.
- **Root cause of buttons with wrong text colour** (primary buttons showed dark text on the accent): `.dq-root :where(button...) { color: inherit }` had the same specificity as `.dq-btn--primary` and won depending on stylesheet order. All element resets are now `:where(.dq-root) :where(...)` (zero specificity).
- Scrim: dialogs dim the app (verified by pixel in `review/screens/admin/_dialog-create-*.png`); the review toolbar sat above the scrim and is now below it. Embedded mode intentionally leaves the host bar undimmed (the app root is the containing block).
- Focus: closing a Dialog/Drawer left focus on `<body>`, which killed every keyboard shortcut until the next click. Focus now returns to the opener (shadow-DOM aware, `ui-kit/_core/useReturnFocus.js`).
- `useHotkeys` (inbox, triage, views) listened on `document`, so single-letter keys fired while focus was in the host page. It now only reacts inside `<draqen-app>`, as the host-conflict policy in `docs/08-keyboard-shortcuts.md` requires.
- Sidebar reorder: `SortableList` now has pointer drag (mouse, touch, pen, drop indicator) plus Alt+Up/Down; the Sidebar edit mode uses it per sibling group (`setSiblingOrder` in `navModel.js`, tested). The up/down buttons were removed in favour of it; pin and hide stay as buttons.
- Phone/tablet: shared responsive rules in `src/shell/responsive.css` (list header wrap, detail page width, tabs scroll, inline flex/grid rows from pages, dashboard grid `minmax(0,1fr)`, support workspace stacks).
- Console errors: `inert=""` in `PermissionGate`, whitespace text node inside `<tr>` in `MatrixTable`.
- 12 inventory routes had no page: 11 now redirect to the built page that covers them (`src/pages/aliases.js`, e.g. `/billing` -> `/admin/billing`, `/admin/calendars` -> `/admin/sla?tab=calendars`); only `/instance` (instance console) remains a placeholder.

**Persistence** (`src/store/usePersistentState.js`, IndexedDB-backed `src/store/kv.js` under `draqen-mock-state:v1:<key>`, bump `STATE_VERSION` to invalidate)
- `usePersistentState(key, seed)` is a drop-in `useState` shared between components with the same key. `loadPersisted/savePersisted/onPersistentReset/maxIdSuffix` back the module stores.
- Converted 40 page-local state hooks in 29 admin/instance/preferences pages (roles draft/published/overrides, workflows visibility, rules, webhooks, API keys, OAuth apps, SLA, blueprints, security levels, groups, labels/components/versions, retention, sync, translation, licences, workspaces, jobs, abuse, sessions...), Home widgets, and the KB/docs, support (canned, macros, requests, tickets, messages) and views/dashboards stores. Id counters restart above the persisted ids.
- "Reset data" (toolbar, also the issue-scale change) clears everything. Verified by `npm run smoke:persist`.
- Not converted on purpose (UI state, not data): filters, sort, open dialogs, wizard steps. Issue-list layout prefs and recent searches keep their own keys.

**Keyboard** (`src/keymap/shortcuts.js` vs `docs/08-keyboard-shortcuts.md`)
- Conflicts found: (1) `useHotkeys` captured keys outside the app (fixed); (2) `I` is both "assign to me" (issue) and "claim ticket" (queue): allowed, scopes are disjoint, now covered by a test; (3) `project-detail` pushes the `issue` scope although it has no issue handlers (harmless, listed in gaps); (4) `Triage` page hotkeys (`Enter`, `1/2/3/H`) overlap the `list` scope bindings (`Enter` opens twice if both handlers are active; not changed); (5) browser-reserved chords: the Draqen-originated `Mod+Shift+N/T/I` were replaced (owner decision, Nov 2026): composer actions use the leader chord `Mod+Shift+Space` then a letter (`I` internal/external, `T` translate, `R` canned, `M` macros, `A` attach, `S` send and set status; menu is the new `ActionChordMenu`), claim next ticket is `N` in the queue, the rule editor uses `T` (test panel), `Mod+Shift+Enter` (publish) and `Mod+S` (save draft), fullscreen is `G F`. `RESERVED` in `src/keymap/shortcuts.js` lists browser/OS keys; a test fails if a non-Linear binding uses one, and Linear-kept ones (`Mod+K`, `Mod+B`, `Mod+I`, `Alt+C`) are flagged `linear: true`, get a command-menu entry and a help-dialog warning mark. Rebinding to a reserved key is rejected (`preferences-shortcuts/conflicts.js`). Full audit table: docs/08-keyboard-shortcuts.md 'Browser conflicts' (claims from memory, partly unverified).
- Added missing chords from the spec: `G Shift+P` (plan), `G Shift+B` (billing), `G Shift+I` (instance console), customer-shell `G M` / `G K`. Tests now fail on duplicate bindings inside a scope and on repeated keys across global/chord scopes.
- Spec bindings still not implemented (pages are mock): `Mod+Shift+Enter`, `Mod+F`, `O` chords, `Mod+J`, `Mod+Alt+T`, `G X`, `Shift+X` range select, `Alt+Shift+Up/Down`, `Alt+V` (partly), `T` swimlane, `Shift+P/E/D/C/S`, `H` snooze in inbox, `Mod+Alt+*` KB/doc/automation editor bindings, dashboard `E/A/R/T`, roadmap `T/+/-`, customer `Alt+N`, `Alt+1..8`.

**i18n**
- Shell, sidebar, top bar, command menu (commands, groups, empty state), shortcut help (labels generated from the binding table + group names), review toolbar, create dialog team select, toast Undo, and the shared kit/templates are now translated (en/es/fr): 40 kit strings (`<UiKitRoot labels>` fed from `src/i18n/catalogs/kit.js`, English defaults in `ui-kit/_core/labels.jsx`; new components should call `useKitLabels()` instead of hard-coding defaults).
- `window.__dqMissingKeys` records any `t()` key without an English entry; the smoke suite fails on it.
- Remaining pages with hard-coded English (approximate counts of JSX literals; `node scripts/i18n-audit.mjs`):

```
  55 literals /   0 t()  admin-rules
  49 literals /  11 t()  project-detail
  39 literals /   1 t()  kb
  38 literals /   4 t()  admin-integrations
  38 literals /  10 t()  cycles
  31 literals /   1 t()  admin-import
  31 literals /   0 t()  docs
  29 literals /   1 t()  triage
  26 literals /   4 t()  admin-sla
  25 literals /   1 t()  dashboard-detail
  24 literals /   1 t()  admin-members
  23 literals /   2 t()  admin-access-tools
  22 literals /   2 t()  admin-customers
  22 literals /   2 t()  admin-security-levels
  22 literals /   1 t()  admin-webhooks
  20 literals /   2 t()  admin-roles
  19 literals /   3 t()  admin-workflows
  16 literals /   1 t()  admin-fields
  16 literals /  12 t()  issue-detail
  15 literals /   0 t()  admin-blueprints
  15 literals /  10 t()  releases
```

## Code reviews (F29 prototype: Reviews, PR page, settings)

Built from `docs/ui/reviews.md`, `docs/features/F29-code-reviews.md` and the "Code reviews - F29" keyboard section. Routes: `/reviews` (`reviews`), `/review/:id` (`review-detail`; the spec says `/reviews/:prId`), `/admin/reviews` (`admin-repos`, repo code access), `/preferences/code-reviews` (`preferences-code`). Team and project `reviews.mode` extend the existing Teams page (new **Reviews** tab in `admin-teams`). The issue detail gets a **Pull requests** tab with rich cards.

| Area | What exists |
|---|---|
| Seed | `src/data/seeds/reviews.js` (+ `src/data/review/`): 5 repos, 25 PRs/MRs on GitLab (MR), GitHub, Bitbucket linked to ENG/DSN/OPS issues (ENG-1 is retitled "Test stub beginNetepayAttempt in NetepayCheckout mock"); draft, merged, closed, changes-requested, failing checks, high and very-high risk, stacks (3 + 2), agent "on behalf of" authors, preview links. Diffs are generated lazily (async import, not in the first-load path): PR 1 about 180 rows, PR 2 about 1.5k, PR 3 about 5.3k rows. Counts in the list match the generated diffs |
| Kit (12 new in the first pass, 13 more in the F29 coverage pass) | `DiffViewer` (extends `DiffView`; falls back to it without `file`; file header, hunks, unified/split, thread/composer slots, variable-height windowing: a 5k-line file renders about 50 DOM rows, J/K file nav, diagonal option, code themes), `DiffFileTree` (categories, hide tests/generated/reviewed), `ReviewThread` + `ReviewComposer` (replies, emoji reactions, resolve, agent badge), `PullRequestCard` (+ `Reviewers`), `ReviewSubmitBar`, `MergeControl` (strategy picker, blockers, permission reason), `ChecksList`, `RiskScore` (areas tree), `StackBar`, `SizeChip` (`[*]` impl / total), `ProviderIcon`, `CodeThemePicker` |
| Pages | Reviews list: Created / To review tabs, filter (status, author, repo, team, size, priority, label), group, sort, draft / closed / snoozed toggles, snooze menu (1 h, tomorrow, until comment, until re-review), J/K/Enter. PR page: Overview / Files / Guide (Guide only for `full_ai`), sidebar with reviewers, checks, size, risk, labels, preview, branch, linked issue; stack bar; submit bar; merge control; commit filter; reviewed marks; inline comments persisted in localStorage |
| Modes | `reviews.mode` off / list / full / full_ai, resolved project > team > workspace (workspace `list`, Engineering `full_ai`, Operations `full`, Support `off`). `off` hides the PRs and the page; `list` shows Overview only with an "open in provider" hint; plan: Pro has `reviews`, **Plus** has `reviews_full` (Files and Guide tabs and the full/full_ai options show an `EntitlementLock` below Plus) |
| Personas | Admin and Developer lead can merge (`review.merge`); Developer and QA review (`review.write`); PM and Viewer read-only (`review.view`); support, customers and guests: no sidebar entry, 403 on the route |
| Providers | wording from `src/data/review/providers.js` (MR / PR, `!` / `#`, "Open in GitLab"); icons from `ProviderIcon`. It is not wired into the admin terminology tokens |
| Preferences | merge strategy, open in Draqen / provider (applies to the issue PR cards), auto-convert drafts, review notification toggles, code theme (light and dark pickers with previews, diagonal lines). Keys live in `usePrefs` |

Keyboard (`src/keymap/shortcuts.js`, matches `docs/08-keyboard-shortcuts.md` F29): `G Shift+R` = Reviews and plain `G R` stays Roadmap (spec D-F29-1; the request asked for `G R`, which would shadow Roadmap), `O R` = quick finder (opens the command menu), `Shift+O` = open in provider, scope `review-diff`: `Mod+B` split/unified, `J` / `K` next/previous file, `V` mark reviewed. Reviews list reuses the `list` scope (`J K Enter`). Not built from the F29 table: `1/2`, `Alt+1/2/3`, `T`, `S`, `H`, `] [`, `N P`, `X`.

Checks run after the change: `npm run check` (37 unit tests, +7 for seed sizes, windowing, split pairing, tokenizer, mode resolution), `npm run build`, `npm run size` (first load **172.5 KB gzip**, budget 180), `npm run smoke` (95 routes x 9 runs = 855 loads, 0 failing), `npm run smoke:a11y` (30 pages sample incl. the 4 new ones: 0 serious/critical), `npm run smoke:keys`, `smoke:persist`, new `npm run smoke:reviews` (28 checks: list, G Shift+R / G R / O R, 5k-line diff windowing, J/K, Mod+B, inline comment, Guide, mode off/list, merge permission per persona, Free/Pro locks, team settings, repo page, prefs). Axe was also run by hand on the Files tab (unified and split, light and dark, PR 1-3) and the Guide tab: no serious or critical findings after fixing `aria-label` on spans, comment-token contrast and nested `header` landmarks. While adding pages to the axe sample the previously skipped `support-workspace` surfaced a scrollable region without keyboard access; fixed in `WorkspacePage` (`tabIndex=0`, labelled region).

Screenshots: `review/screens/reviews/<page>-{light,dark}-{desktop,phone}.png` (`node scripts/screens-reviews.mjs <url>`): list, PR overview, files unified and split, guide, issue PR tab, repo access, code preferences, team reviews mode. No horizontal overflow at 390 px.

### F29 coverage pass (Nov 18)

Full table: `docs/features/F29-mock-coverage.md` (61 rows: before 10 done / 37 partial / 14 missing, after 58 / 3 / 0).

Added: Reviews list tab reorder, 11 group keys + sub-group, pin group (right-click), per-tab display options, extra fields, snooze (periods, date, until comment / re-review, wake text), team review request toggles and a sidebar badge; PR page toolbar (unified / split, structural highlighting, hide test / generated / reviewed, commit range filter, `+A -D [*] in N files`), file tree grouped by the 7 review categories driven by an editable mock `.gitattributes` (Admin > Repositories), provider label editing, preview links, risk areas with explanations and stale marker, agent badges, native / inferred stack bar with merge-affects-N, merge dialog (methods, commit message, delete branch, stack warning), merge queue state and removal, provider-rights and linked-account gating, Guide states; open-by-URL dialog; review notification settings (Preferences) and Inbox types `review_request`, `review_activity`, `review_checks`; code theme font / line height / background / colour-blind themes; code access model screens (consent dialogs, AI consent, per-person token status with connect / disconnect, egress IPs, shared cache disabled with "later").

Tests: `npm run check` now 52 unit tests (`src/data/review/f29.test.js`), `npm run smoke:reviews` 82 checks, new `npm run smoke:a11y:reviews` (axe over list, menus, dialogs, PR tabs, settings, inbox; light and dark; 0 serious / critical, a few moderate landmark / heading-order items shared with other pages). Bundle: first load measured 200.4 KB gzip after this pass (budget 180); the review code on the first-load path adds roughly 4 KB gzip (PR seed enrichment, badge hook, rule defaults); the overage is not from the review feature alone and needs a separate trim (see Performance).

Known gaps for this feature: `/r/*` interstitial route (dialog only); tree-sitter / moved-block structural highlighting (word-level fallback only); snooze wake sweep, auto-convert and queue jobs are click-driven; keys `1/2`, `Alt+1/2/3`, `T`, `S`, `H`, `N/P`, `] [`, `X` not bound; pending-comment batching, own-comment edit / delete, hunk collapse, binary / large / generated file states other than binary; split below 900 px not disabled; es/fr missing for the new strings.

## Settings shell and menus (Nov 23, batch 26; autopilot picks, proposals awaiting owner)
Cause of "I cannot see the settings" (`../docs/review/linear-settings-parity.md` section 1): no entry point and no single settings sidebar. Added in `src/shell` and `src/pages/settings-shell`:

| Piece | What | Where |
|---|---|---|
| Workspace menu | Settings `G S`, Invite and manage members, Download desktop app (host flag, hidden by default), Switch workspace `O W` (2+ workspaces), Log out | `WorkspaceMenu.jsx`, `WorkspaceSwitcher.jsx` |
| Help menu | Keyboard shortcuts; Docs, Contact us, Community, Status, What's new only when the host sets the links (off by default) | `HelpMenu.jsx`, `hostConfig.js` |
| User menu | Profile, Preferences, theme, language, Log out (host event `draqen:sign-out`) | `UserMenu.jsx` |
| Settings shell | one side nav: Personal, Issues, Projects, Features, Integrations, Administration, Your teams; `/preferences/*` inside it; planned pages are placeholders | `settingsNav.js`, `settings-shell/index.jsx`, `settings-planned/page.jsx` |
| Keymap | `G S` (nav.settings), `O W` (workspace.switch); no Log out key (Alt+Shift forbidden; command menu entry) | `keymap/shortcuts.js` |

New routes: `/settings` (alias of `/preferences`) and `/settings/planned/:item` (inventory 98 to 100 rows); `/admin/team/:team` now opens the team settings (`/admin/teams?team=KEY`). Tests: 152 unit tests (18 files; +19: `shell/menus.test.js`, `shell/settingsNav.test.js`), `npm run smoke:settings` (new). First load 159.5 KB gzip (`npm run size`; target 160). Known gaps: Slack and Teams rows in Connected accounts, the create-team dialog, planned pages are placeholders, the customer persona cannot open `/preferences` (existing 403 rule, not changed).

## Names, work structure and gates (Nov 24, batches 26 to 28)

Changelog of this pass (one commit per block). Every Linear and Jira behaviour statement stays UNVERIFIED, as in the docs; the page shapes are autopilot picks awaiting owner.

| Block | What changed |
|---|---|
| Names: Linear first | All user-facing strings, nav labels, page titles, command-menu entries and breadcrumbs use the glossary names: Security & access and Profile (two nav entries, one page), Workspace security, Issue security levels, Permissions, Applications, Usage & limits, Billing, Import & export (one entry, two tabs), Customer requests, Labels, components, releases, Views, SLAs, Workspace, Code & reviews, AI & agents, Asks. Term `version` now defaults to Release. One **Download apps** entry in the Help menu (gone from the workspace menu). New test `src/naming.test.js` is a port of `docs/tools/naming-check.py` (retired-name list, allow-list for the importer screens and sample data). |
| Work structure | **Initiatives** (`/initiatives`, `/initiatives/:slug`: owner, target date, health from the latest update, projects side by side, updates feed, settings; flat, no percentage) behind the workspace switch in the Review toolbar and Settings > Features > Initiatives (off by default: no sidebar entry, no command, the route explains the setting). **Project statuses** by category (five fixed categories, custom statuses, default, archive and Replace status dialog). **Project labels, updates (schedule and Slack route), templates**; **Issue templates**; **Document templates**; **Asks** (read-only intake overview); **Notification defaults** (admin matrix with locked cells, channels, digest, quiet hours, team overrides); **Usage & limits** split from **Billing** (plan, voucher, payment, invoices). **Epic** is an issue type per team (switch in team settings and Settings > Features > Initiatives); the issue page shows epic, project and parent with ADR-015 rules in `src/store/hierarchy.js` (same-team parent, no cycle, epic has no parent, depth cap, project copied from the epic once, sub-issue needs a parent, move carries descendants). **Project roles** (lead and member) in project settings. **Connected accounts** page with Slack and Teams rows (visible when the integration is installed, link, unlink, expired). **Create-team dialog** (name, key rules, blueprint, privacy, parent depth 3, plan limit). Settings side nav entries are real pages; placeholders remain only for the after-first-release items (agent personalization, AI & agents, Loops, Pulse, custom emojis, MCP connectors, Google Sheets). |
| Fixes | `elkjs` (EPL-2.0 OR GPL-3.0) removed: npm `overrides` point it at an MIT stub (`vendor/elkjs-stub`) and mermaid is initialised with `layout: dagre` (mermaid 12.3 defaults to ELK, so without that every diagram failed); `smoke:docs` renders all 245 mermaid blocks. `hub.test.js` no longer hard-codes doc counts: it counts the files of `../docs` and compares them with the manifest, and `src/hub/manifest.json` is regenerated with `npm run hub:sync`. **localStorage is gone** (MOCK-TODO 1): `src/store/kv.js` is a synchronous map hydrated from IndexedDB before the app element is defined, with write-through; the store is created lazily (`getStore()`); smoke tests seed through `window.__DQ_SEED` and `window.__dqKv`; `src/noLocalStorage.test.js` guards it. **Board cards move with `[` and `]`** (MOCK-TODO 2). Leader chord is `Mod+Shift+Space`, matched on `event.code` (MOCK-TODO 11). |
| Gates | `npm run check` 189 unit tests (was 152); `smoke` 113 routes x 9 runs; `smoke:a11y`, `smoke:keys`, `smoke:hub`, `smoke:docs`, `smoke:settings`, `smoke:persist` pass; new `smoke:structure` (axe on 17 new or changed pages, flows for initiatives, statuses, hierarchy rules, create team, sub-issue). `npm run size`: first load **159.3 KB gzip**. To get there the `pages` chunk no longer lists the JS imports of every lazy page (`build.modulePreload.resolveDependencies` keeps only CSS), and `structure.js` imports its seed directly instead of the eager `SEEDS` glob. |

Not done: roadmap group-by Initiative, initiative sub-pages for archived items, per-team project status override, form-style issue templates (not planned), Alt+Left/Right and Mod+K cases in rich text (not present in this mock), the tablet 44 px touch targets, the 8-colour chart palette and the font-size steps (MOCK-TODO 6 to 9, 15), `Shift+letter` shortcut renames (MOCK-TODO 12).

## Issue context menu and list surfaces (Dec 2, batch 33; proposals awaiting owner)
Everything below lives inside the **existing** screens: `/team/:team/issues` (list, board, peek, tab strip, toolbar, bulk bar), `/issue/:key`, the command menu, the sidebar and `/view/:id`. There is no demo page or standalone route for the menu. The only new route is **`/drafts`** (Drafts is a sidebar destination of the spec and the mock had no equivalent). Spec: `docs/ui/issue-context-menu.md`, `docs/ui/issue-list-surfaces.md`; task list `docs/review/ui-design/MOCK-TODO.md`.

**Existing components extended (not duplicated):** `IssueRow` (project, cycle and created cells, hover More, display-property flags, right-click), `GroupHeaderRow` (hover `+` and menu), `IssueCard` (right-click, More), `PeekPanel` (header actions slot), `Tabs` (`wrapTab` for the tab context menu), `ListPage` template (`tabs` slot), `IssueListView`, `BoardView` (column `+`, menu, WIP, Hidden columns list), `BulkBar` (Labels, Project, Cycle, Move, Archive, Actions), `ListToolbar` (the Display menu is now `DisplayOptions`; Insights button), `useListState` and `queryEngine` (manual sort, status type and cycle grouping, completed window, triage, nested, group order, hidden and empty groups, archived), `PeekIssue`, the `issue-detail` page (`...` is now **Issue options**), `CommandMenu` (n-issues pill, issue actions first), `Sidebar` / `SidebarItem` / `navModel` (Inbox badge, item menus, Favorites folders, Drafts), `CreateIssueDialog` (pre-linked relation chip, relation written after create), `view-detail` (`...` Issue view options), `shortcuts.js`, `eventKey.js`, `ShortcutHelp`, `DevPanel` (flags). The submenus call the same store thunks as the inline pickers (`updateIssue`, `createIssue`, `deleteIssue`) and the same Undo toasts, gate prompt (`GatePromptDialog`) and mock-api permission guards.

New code: `src/actions/` (registry, gating, dateparse, issue operations, copy text, lazy runtime and dialogs), `src/ui-kit/ActionMenu` (cascading menu with filter box, submenus, checkmarks, aria-live), `DisplayOptions`, `InsightsChart`, `src/store/personalSlice.js` (favorites and folders, subscriptions, reminders, drafts, pins, display, insights) and `src/store/insights.js`. The menu code is a lazy chunk (first load only carries `IssueActionsProvider`).

| Row | Done | Where to look, tests |
|---|---|---|
| M-KEY-1 | Shift+D/P/E/C/S/W/M/U/F/H, Mod+Shift+. , `M` then R/B/X/M, `Y` then I/U/T/L/M/E/B, Shift+I, G Shift+D, G Shift+H, Alt+Up/Down moves, Shift+F10 and the menu key; `issue.labels` and `issue.delete` handled through `useIssueKeys` | `src/keymap/shortcuts.js`; `keymap.test.js` (issue menu bindings); `registry.test.js` keymap parity; `smoke:menu` keys |
| M-KEY-2 | `Shift+O` only in scope `reviews` (provider) and `issue` (create sub-issue); `Enter` peeks, `Mod+Shift+Enter` opens the full page | `keymap.test.js`; `smoke:menu` "Enter opens the peek" |
| M-KEY-3 | `eventKey` maps Backspace and Delete with Mod; one `issue.delete` action, not in text fields; single-key switch also covers Shift chords | `keymap.test.js` |
| M-MENU-1 | Menu on rows, cards, peek (right-click, Shift+F10, hover More) with submenus and filter box (`ui-kit/ActionMenu`) | `smoke:menu` |
| M-MENU-2 | One registry (`actions/registry`), surfaces row, board, peek, detail, bulk, command; `can()` visible, hidden or disabled | `registry.test.js`, `registry.gating.test.js` |
| M-MENU-3 | Status (category groups, number keys, `0` triage), Priority, Assignee (me, no assignee, filter), Project, Cycle (Current, Upcoming, Previous, More...), Estimate per team scale (omitted for none) | tests above; `smoke:menu` each submenu |
| M-MENU-4 | Due date: parser, hint row, presets, Custom... dialog; shared with Remind me | `dateparse.test.js` (32 cases) |
| M-MENU-5 | Labels multi-select, Suggestions, tri-state in bulk, `Create new label: "<text>"` (adds to the seed, needs `planning.edit`), one Undo per session | registry tests, `menuThunks.test.js`, `smoke:menu` |
| M-MENU-6 | Create related (pre-linked create dialog with relation chip), Mark as (issue picker disables same-team and cycle cases) | `issueOps.test.js`, `menuThunks.test.js`, `smoke:menu` |
| M-MENU-7 | Copy submenu incl. title as link, Markdown, everything as Markdown, branch name; Y chords | `copyText.test.js` |
| M-MENU-8 | Make a copy dialog (defaults per spec 4.8), Convert to rows (Sub-issue of, Epic, Issue, Template; Project omitted, after first release) | `issueOps.test.js` (clone, convert) |
| M-MENU-9 | Move (order rows only with manual sort, edge rows hidden), Move to team dialog with preview and status mapping, Open in (New tab, Peek, Full page, Desktop app via host flag, Pull request) | `issueOps.test.js` (move), `registry.gating.test.js` |
| M-MENU-10 | Favorite, Subscribe, Manage subscribers, Remind me (presets, parser, Remove reminder, Custom dialog) | `personalSlice.test.js`, `dateparse.test.js` |
| M-MENU-11 | Delete (sub-issue dialog) or Archive with Undo toast, Mod+Backspace | `smoke:menu` |
| M-MENU-12 | Mod+K issue actions first with the `n issues` pill, bulk bar Actions and extra buttons | `smoke:menu` |
| M-MENU-13 | Inbox unread badge (count, dot, none), item menus | `smoke:menu` |
| M-MENU-14 | Favorites folders, nested items, Move to, Copy URL, Remove, drag in and out | `personalSlice.test.js`, `smoke:menu` |
| M-MENU-15 | `/drafts` (inventory row, sidebar item with count), Resume and Delete | `smoke:menu`, `smoke:a11y` sample |
| M-MENU-16 | Tab strip with pinned view tabs and tab context menu | `smoke:menu` |
| M-MENU-17 | Project, cycle and created cells | `smoke:menu` screenshots |
| M-MENU-18 | Group header `+` (opens the create dialog with the group value prefilled) and menu | `smoke:menu` |
| M-MENU-19 | Board column `+`, menu, WIP limit, Hidden columns list | `smoke:menu` |
| M-MENU-20 | Display options v1.2 | `queryEngine.test.js`, `smoke:menu` |
| M-MENU-21 | Insights side panel of the list (Measure, Slice, Segment, chart plus table, `...` menu, Save current insight, Plus badge, Shift+I), behind the flag `issueInsights` (DevPanel, default on in the mock) | `insights.test.js`, `smoke:menu` |
| M-MENU-22 | Issue view options menu and (partly) details; Owner, Move to, Duplicate, Export CSV, Delete | `smoke:menu` is list-only; manual |

Not done or deviating: the group `+` opens the full create dialog (not the inline QuickAdd row); the view details side panel (icon, counts tabs) and Slack notifications row of M-MENU-22 are not built; the insights time measures are approximations (no status history in the seed); multi-assignee with a primary is not modelled (the mock issue has one assignee); display pills for Creator, Milestone, Links, Estimate and others have no row cell, so they are omitted; Convert to Project, coding tools and image export of insights are after the first release; the WIP limit uses `window.prompt`. Screenshots: `screenshots/issue-menu/` (`node scripts/screens-menu.mjs`, fake seed data only).

Gates: `npm run check` (303 tests), `npm run build`, `npm run size` first load 163.2 KB gzip (target 160, cap 180; baseline 159.5), `smoke` 1026 loads 0 failing, `smoke:a11y` 0 serious, `smoke:keys` all pass, `smoke:menu` 114/114 (axe 0 serious on the open menu, submenus, dialogs, Display options, insights, Drafts), `smoke:reviews` 82/82 (the badge check now targets the Reviews item), `smoke:a11y:reviews`, `smoke:hub`, `smoke:settings`, `smoke:structure` pass. `smoke:persist` "label survives reload" fails the same way on the untouched `main` checkout. `smoke:docs` needs the embedded catalogue (`npm run catalog:embed`).

## Accessibility

`npm run smoke:a11y`: axe-core 4.x on 20 staff pages (light and dark) and the 4 customer pages: **0 serious, 0 critical**. Fixed: tab `aria-controls` pointing at unmounted panels, listbox `aria-rowcount`, grid/rowgroup/row structure of `DataTable` (rows now `rowgroup > row` with `aria-rowindex`), interactive controls inside `option` rows (issue list, inbox, my issues, triage, search use `role="list"` rows), `role=combobox` buttons without a name (Picker triggers are plain buttons with `aria-haspopup`), `aria-readonly` on a plain div, unread dot name, unlabeled switches in tables, colour contrast (tertiary text, danger badge, kbd in primary button, and the button colour bug above).
Remaining (moderate/minor, not blocking): duplicate `banner` landmark (the host page header plus the Draqen top bar), heading order on 8 pages, `empty-table-header` on 5 pages (checkbox/action columns without header text), duplicate unlabeled `navigation` landmark on one page.

`npm run smoke:keys` (16 checks, all pass): Dialog opens with `C`, moves focus in, traps Tab, Esc closes and returns focus; command menu opens with `Mod+K`, Enter navigates, Esc closes; Picker opens on Enter, focuses its search, Esc closes and returns to the trigger; Tabs roving tabindex and arrows; list container is one tab stop and arrows move the active row; 25 consecutive Tab stops on Preferences all show a focus ring.
Not covered: `Menu` (kebab) component Esc/Enter was only exercised through the command menu; screen reader testing was not done.

## Performance and bundle

- Entry chunk was 1.38 MB raw because it contained: TipTap + ProseMirror (about 1.2 MB of source, now a lazy chunk behind `ui-kit/RichTextEditor`, opened on first use), the raw source text of every page (loaded only by the Design map now) and the Create dialog / Command menu / Shortcut help (now `LazyOverlay` chunks that prefetch when the browser is idle).
- Pages were already route-split (`import.meta.glob`). Charts are in the kit and not heavy. `@floating-ui/react` (about 25 KB gzip) is the largest remaining first-load item; lazy-loading the Review toolbar (about 1.5 KB) and es/fr catalogs would get under the 160 KB target.
- `npm run size` builds and prints the budget check (fails above 180 KB gzip).
- Scrolling 10k issues: virtualised list and board hold 60 fps; the worker query path loads the team list in about 0.5 s after the 10k seed exists (first generation of the IndexedDB seed is slower and not measured here). No re-render counting was done (React DevTools profiler not available headless); the list rows are `memo` and only the first visible index is state.

## Known gaps

- 12 inventory pages are not real pages (11 redirect to a covering page, `instance-console` is a placeholder); the Design map still labels them `stub`.
- `view-detail` overflows by a few px at 820 px (tab row); all 91 routes fit at 390 px.
- i18n: about 880 hard-coded English strings remain in 63 page folders (largest: admin-rules, project-detail, kb, admin-integrations, cycles, admin-import, docs, triage); command-menu "Go to" entries use English inventory titles; the shortcut help for es/fr falls back to English labels.
- Keyboard: see the list above; project-detail uses the `issue` scope; no per-persona override check.
- Customers/guests can open `/design-map` (meta page) by design.
- Dark theme branding ramp is approximate (README); no RTL pass; high-contrast was checked for token breakage only (large wrongly-lit blocks in dark/light, none found) not with axe.
- Browser-reserved Draqen bindings were replaced (see Keyboard note 5); remaining Linear-compatible conflicts are flagged in the help dialog.
- Crawl "Opens for" only reflects the 403 screen; page-level actions hidden by permissions inside a page were not enumerated.
- Screenshots are 1440x900 (admin all routes, light and dark) and 390x844 for 12 key pages; they are 31 MB and regenerable with `node scripts/screens.mjs`.
- Mod-click / middle-click navigation, back/forward in embedded mode with a host router, and Shadow DOM (`?shadow=1`) were not re-crawled (only light DOM).

## Ten-minute demo

Start `npm run dev`, open the gear (bottom-right) for the Review toolbar. Defaults: Admin, Enterprise, light, 300 issues.

1. **0:00 Shell and keyboard.** Show the sidebar (teams tree, Favorites). Press `Mod+K`, type `my issues`, Enter. Press `?` for the shortcut help. `C` opens create; Esc returns focus. In the sidebar press *Customise sidebar* and drag a team or section by its handle (or Alt+Up/Down), pin one, Done.
2. **1:30 Issue flow.** `G` `A` (active issues), `J/K` through the list, `Space` quick look, `S` set status inline, `Mod+B` board (`[` and `]` move a card), click an issue, add an internal vs external comment, undo with `Mod+Z`.
3. **3:00 Gate prompt.** Open an issue that is not Done (e.g. ENG-2), set the status to In Progress and then Done: the workflow gate asks for resolution notes (`gate_failed`), submit with notes, Undo toast.
4. **3:45 Plans.** Toolbar -> Plan Free: Cycles, Roadmap, Dashboards, Customers show an "Available on Pro/Plus" lock; Plus unlocks customers/automation/SLA; Enterprise unlocks audit/retention/blueprints. Return to Enterprise.
5. **4:30 Personas.** Developer: no Admin menu items (403 if you open `/admin/roles`). Support agent: Support queue (`G Q`), open a ticket in the workspace (composer leader chord `Mod+Shift+Space` then `R` canned responses / `I` internal-external; `N` claims the next ticket in the queue). Persists across reload.
6. **5:30 Customer portal.** Customer user: customer shell (My tickets, New ticket, Knowledge base only), create a ticket, see it listed. Guest: knowledge base only.
7. **6:15 Admin matrices.** Back to Admin: Settings menu -> Roles and permissions (Allow/Deny/Inherit, draft bar, "Review changes" diff, Publish), Workflows (transitions matrix), then Rules and gates (list, test panel, draft/publish). Edit something and reload: it stays; toolbar -> Reset data clears it.
8. **7:45 Dashboards with hidden counts.** Developer or Viewer persona: Dashboards -> open the SLA or Support dashboard. Widgets on the SLA and Support dashboards show "2 restricted issues you cannot see" for work they may not view; switch to Admin to compare (Admin sees everything, no annotation; a Guest gets 403).
9. **8:45 Superadmin and ban preview.** Superadmin persona: Instance -> Workspaces, Licences and trials, Abuse flags, then Ban screen preview (what users see plus the machine-readable flags). Toolbar -> `workspace_state = banned` to show the full-page ban screen for everyone, then switch it back.
10. **9:30 Embedding and i18n.** Language Español/Français (shell, command menu, help translated), Theme dark, High contrast, "Rename Issue to Ticket" terminology, fullscreen (`Mod+Shift+F`), `?shadow=1` Shadow DOM mode.

## Design docs (owner view, same dev URL)
Start `npm run dev:all`, then open `http://localhost:5173/#/diagrams` (Diagrams / Specs tabs, search) and `http://localhost:5173/catalog/` (component catalogue). Any diagram: `#/diagram/diagrams--A01-system-context`, `#/diagram/diagrams--flows--FL01-auth-and-session`, `#/diagram/diagrams--jobs--01-runtime-topology`. Sources are `../docs` read in place (no copy).

## How to re-run

| Command | What |
|---|---|
| `npm run check` | kit index, reuse rules, eslint, 37 unit tests |
| `npm run smoke` | every route x 9 persona/plan/theme runs (SMOKE_FULL=1: all 12 personas); fails on console errors, exceptions, failed requests, crash/404/blank pages, missing translations (about 45 s; starts its own Vite) |
| `npm run smoke:a11y` | axe sample (A11Y_VERBOSE=1 for nodes, A11Y_ALL=1 for every route) |
| `npm run smoke:keys` / `smoke:persist` | keyboard behaviour; persistence and reset |
| `npm run smoke:reviews` | code review flows (list, PR page, 5k-line diff, keys, permissions, plan locks, settings) |
| `npm run smoke:a11y:reviews` | axe over review pages and their open menus / dialogs, light and dark |
| `npm run smoke:docs` | every design doc route (diagrams + specs): mermaid blocks rendered/failed per file, `/catalog/` served, axe light and dark (last run: 132 docs, 179 blocks, 179 rendered, 0 failed) |
| `npm run dev:all` / `npm run catalog:embed` | dev server with the embedded Ladle catalogue at `/catalog/` (built once, reused); rebuild the catalogue |
| `npm run smoke:all` | all seven |
| `npm run size` | build + first-load gzip vs the 180 KB budget |
| `npm run smoke:structure` | initiatives, project statuses, hierarchy rules, templates, notifications, usage, create team; axe on the new pages |
| `node scripts/crawl.mjs <url>` | full crawl to `review/crawl.json` (overflow at 3 sizes, theme token blocks, locks) |
| `node scripts/screens-reviews.mjs <url>` | `review/screens/reviews/*` (light/dark, desktop/phone) |
| `node scripts/screens.mjs <url>` | rebuild `review/screens/<persona>/<route>-{light,dark}.png` |
| `node scripts/perf.mjs <url-of-prod-build>` | 10k list and board scroll frame times |
| `node scripts/theme-check.mjs <url>` | light/dark/high-contrast root theme and wrongly-lit block check (0 findings) |
| `node scripts/i18n-audit.mjs` | hard-coded English per page |

Playwright uses the installed Google Chrome (`channel: 'chrome'`) and falls back to its bundled Chromium.

## Screenshots

`review/screens/<persona>/<route>-{light,dark}.png`: `admin/` (all 91 routes, desktop 1440x900, plus `_dialog-create-*`), `admin-phone/` (12 key pages at 390x844), `superadmin/` (instance + billing), `support_agent/` (support, customers, KB), `customer_user/` and `customer_user-phone/` (portal), `guest/`.

## Route-by-route status

Status: **works** = renders for every persona that may open it, no console errors, no blank/404, fits 390 px; **partial** = a known gap in the Notes column (redirect instead of its own page, or small overflow); **stub** = placeholder only.
"Opens for": A admin, S superadmin, D developer, DL developer lead, QA, PM, SA support agent, SL support lead, V viewer, CA customer admin, CU customer user, G guest (a persona missing here sees the 403 screen or, for customers, the portal only). "Plan" says what Free shows. Screenshots for a route: `review/screens/admin/<route>-light.png`.

<!-- 78 works, 12 partial, 1 stub -->
| Route | Path | Area | Status | Opens for (Enterprise) | Plan | Phone 390 | i18n gaps | Notes |
|---|---|---|---|---|---|---|---|---|
| inbox | `/inbox` | Work | works | D PM S DL V QA A SA SL | all | ok | 9 |  |
| my-issues | `/my-issues` | Work | works | D PM S DL V QA A SA SL | all | ok | 3 |  |
| team-issues | `/team/:team/issues` | Work | works | PM D S V DL QA A SL SA | all | ok | 6 |  |
| issue-detail | `/issue/:key` | Work | works | PM D S DL V A QA SL SA | all | ok | 16 |  |
| home | `/home` | Work | works | D PM S DL V A QA SA SL | Free locked (needs Plus) | ok | 4 |  |
| triage | `/triage` | Work | works | PM D S DL V A QA SL SA | all | ok | 29 |  |
| search | `/search` | Work | works | PM D S DL V QA A SL SA | all | ok | 12 |  |
| views | `/views` | Views | works | PM D S DL V SL SA A QA | all | ok | 9 |  |
| view-detail | `/view/:id` | Views | partial | PM D S DL V SL A SA QA | all | ok | 15 | small horizontal overflow (tablet) |
| projects | `/projects` | Planning | works | D S PM DL SL V A QA SA | all | ok |  |  |
| team-projects | `/team/:team/projects` | Planning | works | D PM S DL V QA SL A SA | all | ok | 1 |  |
| project-detail | `/project/:id` | Planning | works | D PM S DL SL QA V A SA | all | ok | 49 | many hard-coded English strings |
| cycles | `/team/:team/cycles` | Planning | works | D S PM DL SL QA A V SA | Free locked (needs Pro) | ok | 38 | many hard-coded English strings |
| roadmap | `/roadmap` | Planning | works | D S PM DL SL QA A V SA | Free locked (needs Pro) | ok | 12 |  |
| releases | `/releases` | Planning | works | D S PM DL QA SL A V SA | all | ok | 15 |  |
| customers | `/customers` | Customers | works | S PM SL A SA | Free locked (needs Plus) | ok |  |  |
| customer-detail | `/customer/:id` | Customers | works | D S PM DL QA V SL A SA | Free locked (needs Plus) | ok | 1 |  |
| support-queue | `/support/queue` | Customers | works | S SL A SA | all | ok |  |  |
| support-workspace | `/support/ticket/:id` | Customers | works | S SL A SA | all | ok |  |  |
| dashboards | `/dashboards` | Insights | works | D PM DL QA V S A SL | Free locked (needs Pro) | ok | 8 |  |
| dashboard-detail | `/dashboard/:id` | Insights | works | D PM DL QA V S SA A SL | Free locked (needs Pro) | ok | 25 |  |
| reports | `/reports` | Insights | partial | D DL PM QA V S SL A | Free locked (needs Pro) | ok |  | no page of its own: redirects to `/dashboards` |
| admin-workspace | `/admin/workspace` | Admin | partial | S A | all | ok |  | no page of its own: redirects to `/admin/general` |
| admin-terminology | `/admin/terminology` | Admin | partial | S A | all | ok |  | no page of its own: redirects to `/admin/general` |
| admin-blueprints | `/admin/blueprints` | Admin | works | S A | Free locked (needs Enterprise) | ok | 15 |  |
| admin-branding | `/admin/branding` | Admin | works | S A | all | ok | 14 |  |
| admin-regional | `/admin/regional` | Admin | partial | S A | all | ok |  | no page of its own: redirects to `/admin/general` |
| admin-team | `/admin/team/:team` | Admin | partial | S A | all | ok |  | no page of its own: redirects to `/admin/teams` |
| admin-fields | `/admin/fields` | Admin | works | DL S A | all | ok | 16 |  |
| admin-labels-components-versions | `/admin/labels` | Admin | works | S A | all | ok | 7 |  |
| admin-workspace-general | `/admin/general` | Admin | works | S A | all | ok | 13 |  |
| admin-teams | `/admin/teams` | Admin | works | S A | all | ok | 12 |  |
| admin-members | `/admin/members` | Admin | works | S A | all | ok | 24 |  |
| admin-roles | `/admin/roles` | Admin | works | S A | all | ok | 20 |  |
| admin-groups | `/admin/groups` | Admin | works | S A | all | ok | 7 |  |
| admin-auth | `/admin/auth` | Admin | works | S A | Free locked (needs Enterprise) | ok | 6 |  |
| admin-customers | `/admin/customers` | Admin | works | S A | Free locked (needs Plus) | ok | 22 |  |
| admin-access-tools | `/admin/access-tools` | Admin | works | S A | all | ok | 23 |  |
| admin-security-levels | `/admin/security-levels` | Admin | works | S A | Free locked (needs Enterprise) | ok | 22 |  |
| admin-security-policy | `/admin/security` | Admin | works | S A | all | ok | 5 |  |
| admin-issue-types | `/admin/issue-types` | Admin | works | DL S A | all | ok | 11 |  |
| admin-workflows | `/admin/workflows` | Admin | works | DL S A | all | ok | 19 |  |
| admin-statuses | `/admin/statuses` | Admin | partial | DL S A | all | ok |  | no page of its own: redirects to `/admin/workflows?tab=statuses` |
| admin-rules | `/admin/rules` | Admin | works | SL S A | Free locked (needs Plus) | ok | 55 | many hard-coded English strings |
| admin-webhooks | `/admin/webhooks` | Admin | works | SL S A | Free locked (needs Pro) | ok | 22 |  |
| admin-integrations | `/admin/integrations` | Admin | works | S A | all | ok | 38 | many hard-coded English strings |
| admin-api-keys | `/admin/api-keys` | Admin | works | S A | all | ok | 14 |  |
| admin-oauth-apps | `/admin/oauth-apps` | Admin | works | S A | all | ok | 5 |  |
| admin-mcp | `/admin/mcp` | Admin | works | S A | all | ok | 6 |  |
| admin-api-usage | `/admin/api-usage` | Admin | works | S A | all | ok | 2 |  |
| admin-import | `/admin/import` | Admin | works | S A | Free locked (needs Plus) | ok | 31 | many hard-coded English strings |
| admin-export | `/admin/export` | Admin | works | S A | all | ok | 11 |  |
| admin-audit | `/admin/audit` | Admin | works | S A | Free locked (needs Enterprise) | ok | 12 |  |
| admin-retention | `/admin/retention` | Admin | works | S A | Free locked (needs Enterprise) | ok | 9 |  |
| admin-glossary | `/admin/glossary` | Admin | partial | S A | all | ok |  | no page of its own: redirects to `/admin/translation` |
| admin-sla | `/admin/sla` | Admin | works | S A | Free locked (needs Plus) | ok | 26 |  |
| admin-calendars | `/admin/calendars` | Admin | partial | S A | Free locked (needs Plus) | ok |  | no page of its own: redirects to `/admin/sla?tab=calendars` |
| admin-escalations | `/admin/escalations` | Admin | partial | S A | Free locked (needs Plus) | ok |  | no page of its own: redirects to `/admin/sla?tab=pause` |
| preferences | `/preferences` | Personal | works | D PM QA V DL SA SL S A | all | ok |  |  |
| preferences-shortcuts | `/preferences/shortcuts` | Personal | works | D PM QA V DL SA SL S A | all | ok |  |  |
| preferences-notifications | `/preferences/notifications` | Personal | works | D PM QA V DL SA SL S A | all | ok |  |  |
| preferences-account | `/preferences/account` | Personal | works | D PM QA V DL SA SL S A | all | ok |  |  |
| new-issue | `/new` | Work | works | D PM QA V DL SA SL S A | all | ok |  |  |
| onboarding | `/onboarding` | Work | works | D PM QA V DL SA SL S A | all | ok |  |  |
| forbidden | `/403` | System | works | - | all | ok |  |  |
| kb | `/kb` | Content | works | D PM QA V DL SA SL S A | Free locked (needs Pro) | ok | 39 | many hard-coded English strings |
| kb-site | `/kb/site` | Content | works | D PM QA DL SA SL S A | Free locked (needs Plus) | ok | 9 |  |
| docs | `/docs` | Content | works | D PM V QA DL SA SL S A | all | ok | 31 | many hard-coded English strings |
| plan-usage | `/plan` | Platform | partial | S A | all | ok |  | no page of its own: redirects to `/admin/billing` |
| billing | `/billing` | Platform | partial | S A | all | ok |  | no page of its own: redirects to `/admin/billing` |
| instance-console | `/instance` | Platform | stub | S A | Free locked (needs Enterprise) | ok |  | placeholder page (spec only) |
| portal-tickets | `/portal/tickets` | Customer shell | works | CA G CU D PM V QA DL SA SL S A | all | ok |  |  |
| portal-new | `/portal/new` | Customer shell | works | CA G CU D PM V QA DL SA SL S A | all | ok |  |  |
| portal-kb | `/portal/kb` | Customer shell | works | CA CU G D PM V QA DL SA SL S A | all | ok | 13 |  |
| admin-sync | `/admin/sync` | Admin | works | S A | all | ok | 10 |  |
| admin-translation | `/admin/translation` | Admin | works | S A | all | ok | 9 |  |
| admin-billing | `/admin/billing` | Admin | works | S A | all | ok | 8 |  |
| instance-workspaces | `/instance/workspaces` | Superadmin | works | S | all | ok | 5 |  |
| instance-licences | `/instance/licences` | Superadmin | works | S | all | ok | 7 |  |
| instance-ban-preview | `/instance/ban-preview` | Superadmin | works | S | all | ok | 7 |  |
| instance-abuse | `/instance/abuse` | Superadmin | works | S | all | ok | 4 |  |
| instance-automation | `/instance/automation` | Superadmin | works | S | all | ok | 2 |  |
| instance-vouchers | `/instance/vouchers` | Superadmin | works | S | all | ok | 6 |  |
| instance-jobs | `/instance/jobs` | Superadmin | works | S | all | ok | 4 |  |
| instance-health | `/instance/health` | Superadmin | works | S | all | ok | 2 |  |
| customer-requests | `/customers/requests` | Customers | works | PM SA SL A S | Free locked (needs Plus) | ok |  |  |
| support-csat | `/support/csat` | Customers | works | SA SL A S | all | ok |  |  |
| support-canned | `/support/canned` | Customers | works | SA SL A S | all | ok |  |  |
| support-macros | `/support/macros` | Customers | works | SA SL A S | all | ok |  |  |
| portal-ticket | `/portal/ticket/:id` | Customer shell | works | CA G CU D V QA PM DL SA SL A S | all | ok |  |  |
| reviews | `/reviews` | Work | works | D DL QA PM V A S | Free locked (needs Pro) | ok |  | Created / To review; hides teams with mode off |
| review-detail | `/review/:id` | Work | works | D DL QA PM V A S | Free locked (needs Pro); Files and Guide need Plus | ok |  | `/review/pr-1`..`pr-25` |
| admin-repos | `/admin/reviews` | Admin | works | A S | Free locked (needs Pro) | ok |  | code access per repo, shared cache (later) disabled |
| preferences-code | `/preferences/code-reviews` | Personal | works | D PM S DL V A QA SA SL | all | ok |  |  |
| design-map | `/design-map` | Meta | works | CA G CU D V QA PM DL SA SL A S | all | ok | 2 |  |


## Bundle trim (first load 200.4 KB to 157.1 KB gzip)

Cause: the sidebar review badge imported `data/seeds/index.js`, whose eager glob pulled every seed area (about 18 KB gzip) into first load; `?inline` all.css (about 18 KB gzip) was also bundled for Shadow DOM mode only.
Fixes: review stores import `data/seeds/reviews.js` directly; the badge is a lazy headless `ReviewBadgeSource`; the Shadow DOM stylesheet is a dynamic import (shadow mode only). `npm run size` prints per-chunk sizes, warns above 160 KB and fails above 180 KB.

| Chunk (first load) | gzip KB |
|---|---|
| index (react-dom, shell, router, i18n, kit core) | 120.5 |
| selectors | 11.7 |
| floating-ui.dom | 7.8 |
| mock-api | 7.5 |
| react | 2.9 |
| Icon | 1.7 |
| queryEngine, people, labels, personas x2, queryClient, runtime, prng, jsx-runtime | 4.0 |
| **Total (15 chunks)** | **157.1** |

## Modern web pass (Nov 19)

Applied the ranked items of `MODERN-WEB-AUDIT.md` (see its "Applied changes log"): HTML sanitiser for every rendered string (42 XSS tests), rem type tokens and rem breakpoints, IME-safe Enter, live-region announcements on every reorder surface, Toast pause, `:user-invalid`, reduced motion, content-visibility, array methods. Native dialog/popover and view transitions were evaluated and not adopted (reasons in the log).

Checks: `npm run check` (121 tests), `smoke` 873 loads 0 failing, `smoke:a11y` 0 serious/critical, `smoke:reviews` 82/82, `smoke:keys` 0 FAIL, `smoke:docs` 179/179 diagrams, 0 serious/critical. `npm run size`: first load **160.8 KB gzip** (0.8 KB over the 160 target, within the 180 budget).

## Review hub (Nov 20)
`#/hub` (bookmark `/hub/`) links every artifact in review order with per-card Reviewed checkbox and notes, export and AI-reviewer prompt; `/db/explorer/` serves the standalone DB explorer from `../docs/db` (dev and preview read from disk, `vite build` copies it). `npm run smoke:hub` (route, new-tab attributes, persistence, export, axe light/dark, desktop/phone: all pass) and `npm run smoke:hub:links` (256 unique URLs: 8 server URLs HEAD+GET, 239 app and document routes opened in Chrome, 0 problems; also against `vite preview`). Screenshots: `review/screens/hub`.
First-load JS 160.8 KB -> 154.9 KB gzip: the Review toolbar panel is a lazy chunk (`DevPanel.jsx`) and the page-source globs of the Design map moved to `pages/uses.js`. Note: in `smoke:docs` two large ER diagrams (`plans-billing`, `licensing-code-reviews`) occasionally miss the 30 s settle window under full-suite load; both render when opened alone.
