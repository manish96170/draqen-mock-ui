# UI kit components (generated)

Regenerate with `npm run kit:index`. Add a component by creating `src/ui-kit/<Name>/{index.jsx,styles.css,<Name>.stories.jsx}`; never edit this file by hand.

| Component | Exports | Story | Notes |
|---|---|---|---|
| AccountStatusRow | AccountStatusRow | `AccountStatusRow/AccountStatusRow.stories.jsx` | One provider account of one person: "uses your own provider token" status with Connect / Reconnect / Disconnect. |
| ActionChordMenu | ActionChordMenu | `ActionChordMenu/ActionChordMenu.stories.jsx` | Leader-chord action menu: small list of actions with the letter that triggers each (opened by Mod+Shift+Space in editors). |
| ActionMenu | ActionMenu, filterItems | `ActionMenu/ActionMenu.stories.jsx` | Cascading action menu (kit): filter box, submenus, checkmarks, multi-select, number keys, aria-live announcements. Positioned at a point ({x,y}) or beside a rect ({rect}). |
| AgentBadge | AGENTS, AgentBadge | `AgentBadge/AgentBadge.stories.jsx` | Known agents (F29 RULE-42); any other value renders as a generic agent. |
| ArticleSuggestions | rankArticles, ArticleSuggestions | `ArticleSuggestions/ArticleSuggestions.stories.jsx` | Rank articles by shared words with the query (title x3, tags x2, body x1). |
| ArtifactTile | ArtifactTile | `ArtifactTile/ArtifactTile.stories.jsx` | Link to one reviewable artifact. Opens in a new tab (`target=_blank rel=noopener`). `variant="button"` renders the primary "Open" button. |
| AttrRules | AttrRules, CATEGORY_DEFS, categorize, parseAttrs, globRe, DEFAULT_RULES | `AttrRules/AttrRules.stories.jsx` | Editor for a repository's `.gitattributes` review rules with a live preview of how sample paths are categorised. |
| Avatar | Avatar, AvatarStack | `Avatar/Avatar.stories.jsx` | Avatar with hashed fallback colour (OKLCH L .50 C .13). |
| Banner | Banner | `Banner/Banner.stories.jsx` | Inline banner. `role=alert` for warning/danger. |
| Board | Board | `Board/Board.stories.jsx` | Kanban columns with HTML5 drag-and-drop. `onMove(itemId, toColumnId)`. |
| BottomTabBar | BottomTabBar | `BottomTabBar/BottomTabBar.stories.jsx` | Phone navigation: fixed bottom tab bar. Hidden by CSS above the phone breakpoint (container query on the shell). |
| Breadcrumbs | Breadcrumbs | `Breadcrumbs/Breadcrumbs.stories.jsx` |  |
| Button | Button | `Button/Button.stories.jsx` |  |
| CapacityBar | CapacityBar | `CapacityBar/CapacityBar.stories.jsx` | Committed vs capacity (points). Over capacity is flagged with an icon and text, not colour alone. |
| Chart | Chart, Kpi, SeriesChart | `Chart/Chart.stories.jsx` | SVG chart. type: bar | line | area | donut. data: [{id,label,value}]. Segments are focusable buttons; `onSelect(datum)` drives drill-down. |
| ChartTypeSwitch | ChartTypeSwitch | `ChartTypeSwitch/ChartTypeSwitch.stories.jsx` | Chart type buttons (Bar, Scatter, Burn-up, Flow). An option with a `reason` (a full sentence) is disabled and the reason is shown once as text under the buttons (and linked with aria-describedby). |
| Checkbox | Checkbox | `Checkbox/Checkbox.stories.jsx` |  |
| Checklist | Checklist | `Checklist/Checklist.stories.jsx` | Onboarding checklist. Each item: done state, optional action. |
| ChecksList | ChecksList | `ChecksList/ChecksList.stories.jsx` | CI checks: `compact` renders one summary chip; otherwise the list with state icons (shape + text, never colour alone). |
| Chip | Chip | `Chip/Chip.stories.jsx` | Chip / badge. `dot` colour is a hex; `tone` picks a semantic tint. |
| CodeBlock | CodeBlock | `CodeBlock/CodeBlock.stories.jsx` | Monospace block for payloads, headers and URLs, with optional copy action. |
| CodeThemePicker | LIGHT_THEMES, DARK_THEMES, CodeThemePicker | `CodeThemePicker/CodeThemePicker.stories.jsx` | `supports` = options a theme declares (F29 9.5): "use theme background" and "diagonal lines" only apply where listed. |
| ColorSwatchPicker | SWATCHES, ColorSwatchPicker | `ColorSwatchPicker/ColorSwatchPicker.stories.jsx` | Colour swatch radio group (shape = ring on the selected swatch, hex in the accessible name). |
| CommentThread | CommentThread | `CommentThread/CommentThread.stories.jsx` | Activity thread + composer with Internal / External (customer-visible) toggle. |
| CommitFilter | nextRange, commitLabel, CommitFilter, CommitBanner | `CommitFilter/CommitFilter.stories.jsx` | Next range after clicking commit `i` (F29 RULE-33: one commit or a contiguous range). Clicking an end shrinks it, a neighbour extends it, anything else starts over. |
| ConsentDialog | ConsentDialog | `ConsentDialog/ConsentDialog.stories.jsx` | Confirmation that needs an explicit acknowledgement (code access, AI consent). `legal` is the note shown above the checkbox. |
| ContrastCheck | contrastRatio, ContrastCheck | `ContrastCheck/ContrastCheck.stories.jsx` | WCAG contrast ratio of two hex colours. |
| ConversationThread | ConversationThread | `ConversationThread/ConversationThread.stories.jsx` | Support conversation. `kind`: customer (inbound), agent (public reply), internal (staff-only note, hatched + lock), system (centered event). |
| DashboardWidget | DashboardWidget | `DashboardWidget/DashboardWidget.stories.jsx` | Widget frame: title, actions, body and the hidden-count annotation ("N restricted issues you cannot see"). |
| DataTable | DataTable | `DataTable/DataTable.stories.jsx` | Sortable, resizable table over fixed-height rows (virtualised). |
| DatePicker | DatePicker | `DatePicker/DatePicker.stories.jsx` | Date picker popover; value is ISO yyyy-mm-dd. |
| Dialog | Dialog | `Dialog/Dialog.stories.jsx` | Modal dialog: focus trap, Esc, scrim click, aria-modal. |
| DiffFileTree | CATEGORIES, visibleFiles, treeNodes, DiffFileTree | `DiffFileTree/DiffFileTree.stories.jsx` | Filter the files shown: hide whole categories (`hide.test`, `hide.generated`, ...) and/or reviewed files (`hide.reviewed`). |
| DiffToolbar | DiffToolbar | `DiffToolbar/DiffToolbar.stories.jsx` | Files-tab toolbar (F29 9.1): unified / split (`Mod+B`), structural highlighting, hide test / generated / reviewed, commit filter and the `+A -D [ |
| DiffView | diffLines, DiffView | `DiffView/DiffView.stories.jsx` | Line diff of two strings (LCS). Used for workflow/blueprint publish review. |
| DiffViewer | DiffViewer | `DiffViewer/DiffViewer.stories.jsx` | Code diff for one file (extends the string-level `DiffView`): file header, hunks, unified/split, thread slots after the commented line, |
| DisplayOptions | GROUPINGS, groupingChoices, ORDERINGS, COMPLETED, NESTED, PILLS, DisplayOptions | `DisplayOptions/DisplayOptions.stories.jsx` | Grouping choices for a layout and scope: Parent issue only with the board, Team only when the scope spans several teams (F08b section 3). |
| DocTree | DocTree | `DocTree/DocTree.stories.jsx` | Grouped, searchable list of documents (hash links, no router dependency). |
| DraftPublishBar | DraftPublishBar | `DraftPublishBar/DraftPublishBar.stories.jsx` | Sticky draft/publish bar for admin config (workflows, blueprints, rules). |
| Drawer | Drawer | `Drawer/Drawer.stories.jsx` | Modal side sheet (end edge) or bottom sheet (`placement="bottom"`, used for filters on phones). |
| Dropzone | Dropzone | `Dropzone/Dropzone.stories.jsx` | Attachments drop zone: drag/drop, click to browse, paste. Lists chosen files as removable chips. |
| EmptyState | EmptyState | `EmptyState/EmptyState.stories.jsx` |  |
| EntitlementLock | EntitlementLock | `EntitlementLock/EntitlementLock.stories.jsx` | Shows children when `feature` is in the plan; otherwise a lock card naming the required plan. |
| FacetPanel | FacetPanel | `FacetPanel/FacetPanel.stories.jsx` | Facet breakdown of a view (F07b): one tab per facet, rows with name and count, "See issues" on hover and on keyboard focus. |
| FilterBuilder | FilterBuilder | `FilterBuilder/FilterBuilder.stories.jsx` | Basic filter builder: add field -> operator -> values. Emits leaves {id, field, op:'in'|'nin', value:[ids]}. |
| FilterChips | FilterChips | `FilterChips/FilterChips.stories.jsx` | Active filter chips: "Field is A, B" with remove. `filters`: [{id,fieldLabel,opLabel,valueLabel}] |
| FormField | FormField | `FormField/FormField.stories.jsx` | Label + control + hint + error wiring (aria-describedby / aria-invalid). A new error is announced once, politely, via the shared live region. |
| GatePromptDialog | GatePromptDialog | `GatePromptDialog/GatePromptDialog.stories.jsx` | Workflow gate prompt (`gate_failed`): asks for the missing field, then retries the transition. |
| GroupTotal | GroupTotal | `GroupTotal/GroupTotal.stories.jsx` | The number beside a group header or board column (F08b section 6): a button that switches between the issue count and the estimate sum. |
| GuideStatus | GuideStatus | `GuideStatus/GuideStatus.stories.jsx` | Guide tab header: status, generated-at, model, head sha, Regenerate (one per head per 10 minutes) and the empty / queued / running / failed / consent states. |
| HealthChip | HEALTH, HealthChip, HealthPicker | `HealthChip/HealthChip.stories.jsx` | Project health chip: icon shape + text carry meaning, tone is secondary. |
| HubCard | STATUS_TONE, HubCard | `HubCard/HubCard.stories.jsx` | Review card for one artifact (or a group): status, size, Open button (new tab), why/questions, link tiles and the per-artifact "Reviewed" checkbox with note. |
| HubHero | HubHero | `HubHero/HubHero.stories.jsx` | Hero of the review hub: eyebrow, title, summary, actions, an aside (progress ring) and a stat strip (children). |
| HubSection | HubSection | `HubSection/HubSection.stories.jsx` | One step of the review order: numbered heading, one line, progress chip and a responsive grid of cards. |
| Icon | Icon, ICON_NAMES | `Icon/Icon.stories.jsx` |  |
| IconButton | IconButton | `IconButton/IconButton.stories.jsx` | Icon-only button; `label` is mandatory (accessible name). |
| Input | Input | `Input/Input.stories.jsx` |  |
| InsightsChart | InsightsChart | `InsightsChart/InsightsChart.stories.jsx` | Stacked bar chart with its data table (the table is the accessible equivalent, spec issue-list-surfaces 6). `data` = {buckets:[{key,label,value,by:{seg:value}}], segments:[{key,label}]}. |
| IntegrationCard | IntegrationCard | `IntegrationCard/IntegrationCard.stories.jsx` | Integration overview card: status (icon + text), scope, last event, plan badge, actions. |
| IssueCard | IssueCard | `IssueCard/IssueCard.stories.jsx` | Board card (fixed min height, draggable). |
| IssueFields | StatusPicker, PriorityPicker, AssigneePicker, LabelPicker | `IssueFields/IssueFields.stories.jsx` | Domain pickers composed from Picker; store-free (options passed in). `bare` = compact trigger for rows. |
| IssueProperties | IssueProperties | `IssueProperties/IssueProperties.stories.jsx` | Details sidebar rows for one issue; store-free (data in, patch out). `terms` renames row labels. |
| IssueRow | IssueRow, GroupHeaderRow | `IssueRow/IssueRow.stories.jsx` | Which cells a row shows (display properties, spec issue-list-surfaces 3.1 and 5). |
| Kbd | Kbd | `Kbd/Kbd.stories.jsx` | Keyboard hint. Accepts "Mod+K" or "G I"; Mod renders as ⌘ on macOS, Ctrl elsewhere. |
| LargeDoc | LargeDoc, isLargeDoc | `LargeDoc/LargeDoc.stories.jsx` | Very large markdown: sticky table of contents plus lazily rendered sections (a section is rendered when it nears the viewport or is picked in the table of contents). |
| MarkdownDoc | MarkdownDoc | `MarkdownDoc/MarkdownDoc.stories.jsx` | Renders markdown (headings, tables, lists, code, links) through the shared Prose styles; ```mermaid blocks become interactive diagrams. |
| MatrixTable | MatrixTable | `MatrixTable/MatrixTable.stories.jsx` | Editable matrix (rows x cols of booleans), used for permissions / transitions / field config. |
| Menu | MenuList, Menu, ContextMenu | `Menu/Menu.stories.jsx` |  |
| MergeControl | STRATEGIES, MergeControl | `MergeControl/MergeControl.stories.jsx` | Merge button with strategy picker. Disabled (with the reason shown) unless `canMerge` (permission review.merge, provider rights, repo allows merging from Draqen) and no `blockers`. |
| MermaidDiagram | MermaidDiagram | `MermaidDiagram/MermaidDiagram.stories.jsx` | Interactive Mermaid diagram. `mermaid` is imported lazily on first render. Drag to pan, ctrl+wheel / buttons / + - 0 keys to zoom, |
| MilestoneList | MilestoneList | `MilestoneList/MilestoneList.stories.jsx` | Milestones with progress. milestones: [{id,name,target(iso),progress(0-100)}]; `today` iso marks overdue. `onOpen(id)` for drill-down. |
| MiniRow | MiniRow | `MiniRow/MiniRow.stories.jsx` | Compact one-line row for widgets and small lists (leading visual, title, meta, trailing). Store-free. |
| NotificationRow | NotificationRow | `NotificationRow/NotificationRow.stories.jsx` | Inbox row: actor, summary, key + title, chip, time, unread dot, group count/expander. Store-free. |
| OpenByUrlDialog | OpenByUrlDialog, parseProviderUrl, ROUTE_PATTERN | `OpenByUrlDialog/OpenByUrlDialog.stories.jsx` | "Open a PR by URL": swap the provider host for the Draqen host. Shows the parsed route and the `/r/{provider}/{owner}/{repo}/pull/{n}` pattern. |
| PeekPanel | PeekPanel | `PeekPanel/PeekPanel.stories.jsx` | Non-modal inline side panel (peek). Esc closes; focus stays with the list unless the user tabs in. |
| PermissionGate | PermissionGate | `PermissionGate/PermissionGate.stories.jsx` | Hides (default), disables, or replaces content when the persona lacks `perm`. |
| PermissionMatrix | stateOf, PermissionMatrix | `PermissionMatrix/PermissionMatrix.stories.jsx` | Summary of a group's children for one column. |
| Picker | Picker | `Picker/Picker.stories.jsx` |  |
| Popover | Popover | `Popover/Popover.stories.jsx` | Anchored popover. `trigger` is one element (ref + aria props are merged in). |
| PrChip | PrChip | `PrChip/PrChip.stories.jsx` | Linked pull request count (F08b section 8): a small button with the number; omitted when the count is zero. |
| PrefRow | PrefRow | `PrefRow/PrefRow.stories.jsx` | One preference: label + select or switch + inherited/overridden/locked source. Store-free. |
| PresenceBar | presenceColor, usePresence, PresenceBar, PresenceCursors | `PresenceBar/PresenceBar.stories.jsx` | MOCK collaboration presence over BroadcastChannel (other tabs of this origin). `bots` = simulated remote editors for single-tab review. |
| PreviewLinks | safePreviews, PreviewLinks | `PreviewLinks/PreviewLinks.stories.jsx` | Only https links are shown (F29 RULE-41); the host is the visible text and links are never fetched by Draqen. |
| PriorityIcon | PRIORITIES, PriorityIcon | `PriorityIcon/PriorityIcon.stories.jsx` | level 0=none,1=urgent,2=high,3=medium,4=low. Shape encodes level. |
| ProgressBar | ProgressBar | `ProgressBar/ProgressBar.stories.jsx` | Determinate (value 0-100) or indeterminate (value undefined) progress. |
| ProgressRing | ProgressRing | `ProgressRing/ProgressRing.stories.jsx` | Circular progress (0-100) with centre content. Shape + number carry meaning, tone is secondary. |
| PropertyRow | PropertyRow | `PropertyRow/PropertyRow.stories.jsx` | Details-sidebar row: label + value slot (value is usually a Picker trigger). |
| Prose | Prose | `Prose/Prose.stories.jsx` | Read-only rich-text rendering (article/doc body HTML from the editor). Optionally highlights inline-comment anchors. |
| ProviderIcon | ProviderIcon | `ProviderIcon/ProviderIcon.stories.jsx` | Provider glyph (GitLab / GitHub / Bitbucket). Decorative unless `title` is set. |
| ProviderLabels | MAX_LABEL_CHANGES, ProviderLabels | `ProviderLabels/ProviderLabels.stories.jsx` | Provider (GitHub-style) labels of a pull request: chips plus a "+" picker that searches the provider's existing labels only (F29 RULE-30). |
| PullRequestCard | Reviewers, PullRequestCard | `PullRequestCard/PullRequestCard.stories.jsx` | Reviewer avatars with a state glyph (shape, not only colour). |
| QueryEditor | QueryEditor, parseQuery, printQuery, suggest | `QueryEditor/QueryEditor.stories.jsx` | Text query editor with autocomplete (fields, values) and inline error hints. Pair with parseQuery/printQuery to sync with a visual builder. |
| QuickFilter | QuickFilter | `QuickFilter/QuickFilter.stories.jsx` | Quick value filter input: a combobox that searches the values of every field at once. `search(query)` returns [{field, id, label, group, multi}] already ranked |
| Radio | RadioGroup | `Radio/Radio.stories.jsx` | Radio group (native radios give arrow-key roving for free). |
| Rating | Rating | `Rating/Rating.stories.jsx` | Star rating, read-only display (`value` may be fractional) or interactive when `onChange` is given. |
| RefreshIndicator | RefreshIndicator | `RefreshIndicator/RefreshIndicator.stories.jsx` | Auto-refresh control with "last updated" text. Calls onRefresh every `interval` seconds (0 = off). |
| ReplyComposer | ReplyComposer | `ReplyComposer/ReplyComposer.stories.jsx` | Agent composer: external reply / internal note, leader chord Mod+Shift+Space (action menu: I internal, T translate, R canned, M macros, A attach, S send and set status), canned responses (`/`), macros, merge fields, translate-my-reply preview, |
| ResultList | ResultList | `ResultList/ResultList.stories.jsx` | Test-run / explainer results. `ok`: true passed, false failed, null skipped (shape + text, not colour alone). |
| ReviewChecklist | ReviewChecklist | `ReviewChecklist/ReviewChecklist.stories.jsx` | "Reviewed" checkbox with an optional note (controlled). |
| ReviewDisplayMenu | GROUP_OPTIONS, SORT_OPTIONS, ReviewDisplayMenu | `ReviewDisplayMenu/ReviewDisplayMenu.stories.jsx` | Display options of the Reviews list: grouping, sub-grouping, ordering, show draft / closed / snoozed, extra fields, |
| ReviewNotifSettings | COMMENT_MODES, ReviewNotifSettings | `ReviewNotifSettings/ReviewNotifSettings.stories.jsx` | Review notification settings (F29 5, RULE-45): comments & reviews (all / exclude bots / none), review requests, team review requests |
| ReviewStepper | ReviewStepper | `ReviewStepper/ReviewStepper.stories.jsx` | Numbered steps. With `onSelect` each step is a button (review order); without it the list is read-only (demo tour, `time` shown). |
| ReviewSubmitBar | ReviewSubmitBar | `ReviewSubmitBar/ReviewSubmitBar.stories.jsx` | Submit a review: optional summary + Comment / Request changes / Approve. `isAuthor` blocks approve/request (you cannot review your own change); `readOnly` blocks everything. |
| ReviewThread | ReviewThread, ReviewComposer | `ReviewThread/ReviewThread.stories.jsx` | Inline review thread anchored to a diff line: comments, emoji reactions, replies, resolve. `people` maps member id to name. |
| RichTextEditor | preloadRichTextEditor, RichTextEditor | `RichTextEditor/RichTextEditor.stories.jsx` | Start downloading the editor chunk (call on hover/focus of anything that will open an editor). |
| RiskScore | sortAreas, areaNodes, RiskScore | `RiskScore/RiskScore.stories.jsx` | Areas ordered by level descending; ties keep the supplied order (F29 RULE-39). |
| RowListEditor | RowListEditor | `RowListEditor/RowListEditor.stories.jsx` | Editable list of single-line rows (sub-issue titles at create). Enter adds a row, Backspace on an empty row removes it. |
| RuleBlock | RuleBlock | `RuleBlock/RuleBlock.stories.jsx` | One block of the rule editor (When / If / Then / Else / Delay). |
| ScatterChart | ScatterChart | `ScatterChart/ScatterChart.stories.jsx` | Scatterplot of a time measure with percentile markers (F08c 9). Points sit in one band per slice; the shape follows the segment (plus colour), the percentile markers |
| ScopeSeriesChart | ScopeSeriesChart | `ScopeSeriesChart/ScopeSeriesChart.stories.jsx` | Time series of a scope (F08c 9): burn-up lines (scope, started, completed) or cumulative flow (stacked areas by status category), with the table as the accessible equivalent. |
| SearchBar | SearchBar | `SearchBar/SearchBar.stories.jsx` | Search input with inline ` |
| SearchResultRow | Highlight, SearchResultRow | `SearchResultRow/SearchResultRow.stories.jsx` | Wraps case-insensitive matches of `terms` in <mark>. |
| SectionCard | SectionCard | `SectionCard/SectionCard.stories.jsx` |  |
| SecurityLevelChip | SecurityLevelChip | `SecurityLevelChip/SecurityLevelChip.stories.jsx` | Lock chip showing an issue's security level (only rendered for people who can see the level). `dot` = level colour. |
| Select | Select | `Select/Select.stories.jsx` | Native select styled to the kit (best a11y + mobile). |
| SettingRow | SettingRow | `SettingRow/SettingRow.stories.jsx` | Settings row with effective value (control slot), source badge (X1), lock and reset-to-inherited. |
| SettingsNav | SettingsLayout | `SettingsNav/SettingsNav.stories.jsx` | Settings layout: grouped left menu (+ search) and content area. Store-free; locked items stay visible with a plan hint. |
| ShareDialog | ShareDialog | `ShareDialog/ShareDialog.stories.jsx` | Share dialog: SharePanel in a Dialog. `extra` renders below (e.g. schedule form). Share links need the Pro plan (shown as a lock otherwise). |
| SharePanel | SharePanel | `SharePanel/SharePanel.stories.jsx` | Share grants (people, groups, roles, teams, workspace; view|edit) plus a share link with expiry. Store-free: grants in, grants out. |
| ShortcutRow | chordOf, display, ShortcutRow | `ShortcutRow/ShortcutRow.stories.jsx` | Turns a KeyboardEvent into the keymap notation ("mod+shift+k"). |
| SimpleTable | SimpleTable | `SimpleTable/SimpleTable.stories.jsx` | Static auto-height table for small admin lists (use DataTable for long, virtualised ones). |
| SiteFrame | SiteFrame, SeoPreview | `SiteFrame/SiteFrame.stories.jsx` | Read-only styled public-site preview: fake browser bar + branded header/search/footer. Honours the workspace accent. |
| SizeChip | sizeClass, StarMark, SizeChip, SizeCounts | `SizeChip/SizeChip.stories.jsx` | Linear-style size class from implementation lines (xs <= 10, s <= 50, m <= 250, l <= 1000, xl above: F29 RULE-15). |
| Skeleton | Skeleton | `Skeleton/Skeleton.stories.jsx` | Loading placeholder (shimmer disabled under reduced motion). |
| SlaCountdown | SlaCountdown | `SlaCountdown/SlaCountdown.stories.jsx` | SLA countdown cell. `minutes` < 0 = breached. Shape + words carry the state (never colour alone); `paused` shows a pause glyph. |
| SmartValueInput | previewSmart, SmartValueInput | `SmartValueInput/SmartValueInput.stories.jsx` | Replace `{{token}}` with the sample value (or leave it visible when unknown). |
| SnoozeMenu | SNOOZE_OPTIONS, wakeText, SnoozeMenu | `SnoozeMenu/SnoozeMenu.stories.jsx` | Snooze choices (F29 RULE-17..19): periods, until a new comment, until a re-review is requested. `now` is injectable for tests. |
| SortableList | SortableList | `SortableList/SortableList.stories.jsx` | Index the pointer is over, from the vertical midpoints of the direct <li> children. |
| SourceBadge | SourceBadge | `SourceBadge/SourceBadge.stories.jsx` | Setting-source badge (X1 inheritance): inherited / overridden / locked. |
| SplitPane | SplitPane | `SplitPane/SplitPane.stories.jsx` | Main content + sticky side pane (e.g. live preview). Stacks below 1100px. |
| Stack | Stack | `Stack/Stack.stories.jsx` | Layout primitive: flex row/column with token gaps. Pages use it instead of inline styles. |
| StackBar | mergeMessage, StackBar | `StackBar/StackBar.stories.jsx` | What merging the current member does (F29 RULE-36): native stacks merge everything below, inferred chains only the selected PR. |
| StatTile | StatTile | `StatTile/StatTile.stories.jsx` | KPI tile: label, big value, optional hint; `tone` tints the value (never the only signal: hint carries text). |
| StateFlow | StateFlow | `StateFlow/StateFlow.stories.jsx` | Horizontal state machine: states with arrows; the current one is marked (aria-current) and past ones are ticked. |
| StatusIcon | StatusIcon | `StatusIcon/StatusIcon.stories.jsx` | Status glyph; shape encodes category (never colour alone). `progress` 0..1 for started. |
| StatusScreen | StatusScreen | `StatusScreen/StatusScreen.stories.jsx` | Full-page system state (403, 404, banned, maintenance). Store-free. |
| Switch | Switch | `Switch/Switch.stories.jsx` |  |
| SyncStatus | SyncStatus | `SyncStatus/SyncStatus.stories.jsx` | Offline / queued-writes indicator with outbox list and conflict resolution. |
| Tabs | Tabs, TabPanel | `Tabs/Tabs.stories.jsx` | Tablist with roving tabindex. Pair with <TabPanel>. |
| TextConditions | TextConditions | `TextConditions/TextConditions.stories.jsx` | Text conditions on fields (title, description ...) combined with ALL / ANY. |
| Textarea | Textarea | `Textarea/Textarea.stories.jsx` |  |
| Timeline | Timeline | `Timeline/Timeline.stories.jsx` | Gantt-style timeline. rows: [{id,label,start,end,progress?,tone?,leading?,markers?:[{date,label}],locked?}], deps: [{from,to}] (arrow from end of `from` to start of `to`; |
| TimerButton | TimerButton | `TimerButton/TimerButton.stories.jsx` | Start, pause and stop controls of one issue's timer (F05b section 7). Store-free: the parent ticks `elapsed` (a formatted string) from a monotonic clock. |
| Toast | useToast, ToastProvider | `Toast/Toast.stories.jsx` | Provider + live region. `push({title, kind, undo, duration})`; Mod+Z calls `undoLast()`. |
| Tooltip | Tooltip | `Tooltip/Tooltip.stories.jsx` | Tooltip around a single child element. |
| TreeView | TreeView | `TreeView/TreeView.stories.jsx` | Nested tree (role=tree). Arrows move/expand, Alt+Right indents, Alt+Left outdents, drag a node onto another to nest it. |
| TriageRow | TriageRow | `TriageRow/TriageRow.stories.jsx` | Triage queue row: source icon (shape differs per source), requester, title, age, SLA clock. Store-free. |
| TvFrame | TvFrame | `TvFrame/TvFrame.stories.jsx` | TV mode: fixed full-viewport frame, large type, no chrome. Rotates `pages` (nodes) every `seconds`; Esc or the close button exits. |
| UpdateFeed | UpdateFeed | `UpdateFeed/UpdateFeed.stories.jsx` | Update feed with optional composer (health + body). updates: [{id,authorId,health,body,at}]; `people` = [{id,name}]. |
| UsageMeter | UsageMeter | `UsageMeter/UsageMeter.stories.jsx` | Usage vs limit with 80% warning / 100% danger states (text + icon, never colour alone). |
| VersionList | VersionList | `VersionList/VersionList.stories.jsx` | Version history list with restore. versions: [{id, n, by, at(iso), summary}] newest first; the first is current. |
| VirtualList | VirtualList | `VirtualList/VirtualList.stories.jsx` | Row role per container role. Use 'list' when rows hold interactive controls (listbox options must be presentational). |
| WidgetGrid | WidgetGrid, compact | `WidgetGrid/WidgetGrid.stories.jsx` | 12-column widget grid. items: [{id,x,y,w,h,node}]. In edit mode widgets drag (handle) and resize (corner) with snap; |

**153 components.**
