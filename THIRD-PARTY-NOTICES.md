# Third-party notices: draqen-mock-ui

Audited on Dec 5, 2026 from `package-lock.json` at commit 5449a713 (219 runtime and 625 dev-only distinct name/version/licence entries). The `dev` flag of the lockfile decides the table; a build tool that a runtime package lists as a dependency or optional peer can appear under runtime without being in the shipped bundle. Licence strings come from the lockfile `license` fields (npm registry metadata); the entries without one (khroma, only, and the local elkjs stub) are marked individually. Note: mermaid depends on elkjs, which is dual-licensed EPL-2.0 OR GPL-3.0-or-later (see DEPENDENCY-LICENCE-AUDIT.md in draqen-docs); this repo replaces it with a local stub authored in this repository (`vendor/elkjs-stub`, covered by the repository licence; its package.json says MIT but it has no LICENSE file, see its row below; npm `overrides`) and sets mermaid `layout: dagre`, so no ELK code is installed or shipped.

Each component stays under its own licence; the Draqen Commercial Licence (see LICENSE) does not apply to them. Full licence texts are in each package's own LICENSE file (`node_modules/<name>/`). Copyright lines were read from those files for packages listed in the previous revision of this file; entries added since then point to the package LICENSE file instead of a copied line.

Attributions required (permissive licences): MIT and ISC (keep the copyright and permission notice), BSD-2/3-Clause (reproduce the notice and conditions in documentation for binary or bundled redistribution), Apache-2.0 (keep the licence and any NOTICE), Unlicense (none), 0BSD (none). Weak copyleft: `dompurify` is MPL-2.0 OR Apache-2.0 (used under Apache-2.0); axe-core and lightningcss (MPL-2.0) are dev only and not shipped.

## Runtime dependencies (shipped)

| Package | Version | Licence | Copyright line |
|---|---|---|---|
| @antfu/install-pkg | 2.1.0 | MIT | Copyright (c) 2021 Anthony Fu <https://github.com/antfu> |
| @braintree/sanitize-url | 7.1.2 | MIT | Copyright (c) 2017 Braintree |
| @chevrotain/cst-dts-gen | 13.2.0 | Apache-2.0 | see the package LICENSE file |
| @chevrotain/gast | 13.2.0 | Apache-2.0 | see the package LICENSE file |
| @chevrotain/regexp-to-ast | 13.2.0 | Apache-2.0 | see the package LICENSE file |
| @chevrotain/types | 13.2.0 | Apache-2.0 | see the package LICENSE file |
| @chevrotain/utils | 13.2.0 | Apache-2.0 | see the package LICENSE file |
| @esbuild/aix-ppc64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/android-arm | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/android-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/android-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/darwin-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/darwin-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/freebsd-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/freebsd-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-arm | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-ia32 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-loong64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-mips64el | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-ppc64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-riscv64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-s390x | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/linux-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/netbsd-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/netbsd-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/openbsd-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/openbsd-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/openharmony-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/sunos-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/win32-arm64 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/win32-ia32 | 0.28.2 | MIT | see the package LICENSE file |
| @esbuild/win32-x64 | 0.28.2 | MIT | see the package LICENSE file |
| @floating-ui/core | 1.8.0 | MIT | Copyright (c) 2021-present Floating UI contributors |
| @floating-ui/dom | 1.8.0 | MIT | Copyright (c) 2021-present Floating UI contributors |
| @floating-ui/react | 0.27.20 | MIT | Copyright (c) 2021-present Floating UI contributors |
| @floating-ui/react-dom | 2.1.9 | MIT | Copyright (c) 2021-present Floating UI contributors |
| @floating-ui/utils | 0.2.12 | MIT | Copyright (c) 2021-present Floating UI contributors |
| @iconify/types | 2.0.0 | MIT | Copyright (c) 2021 - 2022 Vjacheslav Trushkin / Iconify OÜ |
| @iconify/utils | 3.1.7 | MIT | Copyright (c) 2021-PRESENT Vjacheslav Trushkin |
| @mermaid-js/parser | 2.0.1 | MIT | Copyright (c) 2023 Yokozuna59 |
| @reduxjs/toolkit | 2.15.0 | MIT | Copyright (c) 2018 Mark Erikson |
| @standard-schema/spec | 1.1.0 | MIT | Copyright (c) 2024 Colin McDonnell |
| @standard-schema/utils | 0.3.0 | MIT | Copyright (c) 2024 Fabian Hiller |
| @tiptap/core | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-blockquote | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-bold | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-bubble-menu | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-bullet-list | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-code | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-code-block | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-document | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-dropcursor | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-floating-menu | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-gapcursor | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-hard-break | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-heading | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-horizontal-rule | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-italic | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-link | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-list | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-list-item | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-list-keymap | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-mention | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-ordered-list | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-paragraph | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-placeholder | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-strike | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-table | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-task-item | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-task-list | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-text | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extension-underline | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/extensions | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/pm | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/react | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/starter-kit | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @tiptap/suggestion | 3.35.0 | MIT | Copyright (c) 2025, Tiptap GmbH |
| @types/d3 | 7.4.3 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-array | 3.2.2 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-axis | 3.0.6 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-brush | 3.0.6 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-chord | 3.0.6 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-color | 3.1.3 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-contour | 3.0.6 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-delaunay | 6.0.4 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-dispatch | 3.0.7 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-drag | 3.0.7 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-dsv | 3.0.7 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-ease | 3.0.2 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-fetch | 3.0.7 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-force | 3.0.10 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-format | 3.0.4 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-geo | 3.1.1 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-hierarchy | 3.1.7 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-interpolate | 3.0.4 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-path | 3.1.1 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-polygon | 3.0.2 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-quadtree | 3.0.6 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-random | 3.0.4 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-scale | 4.0.9 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-scale-chromatic | 3.1.0 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-selection | 3.0.12 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-shape | 3.2.0 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-time | 3.0.4 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-time-format | 4.0.3 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-timer | 3.0.2 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-transition | 3.0.9 | MIT | Copyright (c) Microsoft Corporation. |
| @types/d3-zoom | 3.0.9 | MIT | Copyright (c) Microsoft Corporation. |
| @types/geojson | 7946.0.16 | MIT | Copyright (c) Microsoft Corporation. |
| @types/react | 19.3.0 | MIT | Copyright (c) Microsoft Corporation. |
| @types/react-dom | 19.3.0 | MIT | Copyright (c) Microsoft Corporation. |
| @types/trusted-types | 2.0.7 | MIT | Copyright (c) Microsoft Corporation. |
| @types/use-sync-external-store | 0.0.6 | MIT | Copyright (c) Microsoft Corporation. |
| @upsetjs/venn.js | 2.0.0 | MIT | Copyright (c) 2013 Ben Frederickson |
| chevrotain | 13.2.0 | Apache-2.0 | see the package LICENSE file |
| commander | 15.1.0 | MIT | Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca> |
| commander | 7.2.0 | MIT | Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca> |
| cose-base | 1.0.3 | MIT | Copyright (c) 2019 - present, iVis@Bilkent. |
| cose-base | 2.2.0 | MIT | Copyright (c) 2019 - present, iVis@Bilkent. |
| csstype | 3.2.4 | MIT | Copyright (c) 2017-2018 Fredrik Nicol |
| cytoscape | 3.35.0 | MIT | Copyright (c) 2016-2026, The Cytoscape Consortium. |
| cytoscape-cose-bilkent | 4.1.0 | MIT | Copyright (c) 2016-2018, The Cytoscape Consortium. |
| cytoscape-fcose | 2.2.0 | MIT | Copyright (c) 2018 - present, iVis-at-Bilkent. |
| d3 | 7.9.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-array | 2.12.1 | BSD-3-Clause | Copyright 2010-2026 Mike Bostock |
| d3-array | 3.2.5 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-axis | 3.0.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-brush | 3.0.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-chord | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-color | 3.1.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-contour | 4.0.3 | ISC | Copyright 2012-2026 Mike Bostock |
| d3-delaunay | 6.0.6 | ISC | Copyright 2018-2026 Observable, Inc. |
| d3-dispatch | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-drag | 3.0.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-dsv | 3.0.2 | ISC | Copyright 2013-2026 Mike Bostock |
| d3-ease | 3.0.2 | BSD-3-Clause | Copyright 2010-2026 Mike Bostock |
| d3-fetch | 3.0.2 | ISC | Copyright 2016-2026 Mike Bostock |
| d3-force | 3.0.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-format | 3.1.3 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-geo | 3.1.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-hierarchy | 3.1.3 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-interpolate | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-path | 1.0.9 | BSD-3-Clause | Copyright 2015-2026 Mike Bostock |
| d3-path | 3.1.1 | ISC | Copyright 2015-2026 Mike Bostock |
| d3-polygon | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-quadtree | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-random | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-sankey | 0.12.3 | BSD-3-Clause | Copyright 2015, Mike Bostock |
| d3-scale | 4.0.3 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-scale-chromatic | 3.1.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-selection | 3.0.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-shape | 1.3.7 | BSD-3-Clause | Copyright 2010-2026 Mike Bostock |
| d3-shape | 3.2.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-time | 3.1.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-time-format | 4.1.1 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-timer | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-transition | 3.0.2 | ISC | Copyright 2010-2026 Mike Bostock |
| d3-zoom | 3.0.1 | ISC | Copyright 2010-2026 Mike Bostock |
| dagre-d3-es | 7.0.14 | MIT | Copyright (c) 2022-2024 Thibaut Lassalle, David Newell, Alois Klink, Sidharth Vinod and dagre-es contributors |
| dayjs | 1.11.23 | MIT | Copyright (c) 2018-present, iamkun |
| delaunator | 5.1.0 | ISC | Copyright (c) 2026, Mapbox |
| dompurify | 3.5.0 | (MPL-2.0 OR Apache-2.0) | see the package LICENSE file |
| elkjs | 0.0.0-draqen-stub | local stub authored in this repository (`vendor/elkjs-stub`), covered by the repository licence; its package.json declares `MIT` but the stub has no LICENSE file (UNVERIFIED which licence applies, owner to decide); replaces elkjs 0.12.1 | not applicable (own code) |
| es-toolkit | 1.53.2 | MIT | Copyright (c) 2024 Viva Republica, Inc. |
| esbuild | 0.28.2 | MIT | see the package LICENSE file |
| fast-equals | 5.4.5 | MIT | Copyright (c) 2025 Tony Quetano |
| hachure-fill | 0.5.2 | MIT | Copyright (c) 2023 Preet Shihn |
| iconv-lite | 0.6.3 | MIT | Copyright (c) 2011 Alexander Shtuchkin |
| idb | 8.0.4 | ISC | Copyright (c) 2016, Jake Archibald <jaffathecake@gmail.com> |
| immer | 11.2.10 | MIT | Copyright (c) 2017 Michel Weststrate |
| import-meta-resolve | 4.2.0 | MIT | Copyright (c) Titus Wormer <mailto:tituswormer@gmail.com> |
| internmap | 1.0.1 | ISC | Copyright 2021 Mike Bostock |
| internmap | 2.0.3 | ISC | Copyright 2021 Mike Bostock |
| katex | 0.18.10 | MIT | Copyright (c) 2013-2020 Khan Academy and other contributors |
| khroma | 2.1.0 | MIT (read from the package license file; no licence field in package.json) | Copyright (c) 2019-present Fabio Spampinato, Andrew Maney |
| layout-base | 1.0.2 | MIT | Copyright (c) 2019 iVis@Bilkent |
| layout-base | 2.0.1 | MIT | Copyright (c) 2019 iVis@Bilkent |
| linkifyjs | 4.4.0 | MIT | Copyright (c) 2024 Nick Frasser |
| lodash-es | 4.18.1 | MIT | see the package LICENSE file |
| marked | 16.4.2 | MIT | Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/) |
| marked | 18.3.0 | MIT | Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/) |
| mermaid | 12.3.0 | MIT | Copyright (c) 2014 - 2022 Knut Sveidqvist |
| orderedmap | 2.1.1 | MIT | Copyright (C) 2016 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| package-manager-detector | 1.9.0 | MIT | Copyright (c) 2020-PRESENT Anthony Fu <https://github.com/antfu> |
| path-data-parser | 0.1.0 | MIT | Copyright (c) 2020 Preet Shihn |
| points-on-curve | 0.2.0 | MIT | Copyright (c) 2020 Preet Shihn |
| points-on-path | 0.2.1 | MIT | Copyright (c) 2020 Preet |
| prosemirror-changeset | 2.4.6 | MIT | Copyright (C) 2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-commands | 1.7.2 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-dropcursor | 1.8.4 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-gapcursor | 1.4.1 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-history | 1.5.2 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-inputrules | 1.7.0 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-keymap | 1.2.3 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-model | 1.25.13 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-schema-list | 1.6.1 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-state | 1.4.4 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-tables | 1.8.5 | MIT | Copyright (C) 2015-2016 by Marijn Haverbeke <marijnh@gmail.com> and others |
| prosemirror-transform | 1.12.7 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| prosemirror-view | 1.43.1 | MIT | Copyright (C) 2015-2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |
| react | 19.3.1 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates. |
| react-dom | 19.3.1 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates. |
| react-redux | 9.3.1 | MIT | Copyright (c) 2015-present Dan Abramov |
| redux | 5.0.1 | MIT | Copyright (c) 2015-present Dan Abramov |
| redux-thunk | 3.1.0 | MIT | Copyright (c) 2015-present Dan Abramov |
| reselect | 5.3.0 | MIT | Copyright (c) 2015-2018 Reselect Contributors |
| robust-predicates | 3.0.3 | Unlicense | see the package LICENSE file |
| rope-sequence | 1.3.4 | MIT | Copyright (C) 2016 by Marijn Haverbeke <marijn@haverbeke.berlin> |
| roughjs | 4.6.6 | MIT | Copyright (c) 2019 Preet Shihn |
| rw | 1.3.3 | BSD-3-Clause | Copyright (c) 2014-2016, Michael Bostock |
| safer-buffer | 2.1.2 | MIT | Copyright (c) 2018 Nikita Skovoroda <chalkerx@gmail.com> |
| scheduler | 0.28.0 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates. |
| stylis | 4.4.0 | MIT | Copyright (c) 2016-present Sultan Tarimo |
| tabbable | 6.5.2 | MIT | Copyright (c) 2015 David Clark |
| tinyexec | 1.3.1 | MIT | Copyright (c) 2024 Tinylibs |
| ts-dedent | 2.3.0 | MIT | Copyright (c) 2018 Tamino Martinius |
| use-sync-external-store | 1.7.0 | MIT | Copyright (c) Meta Platforms, Inc. and affiliates. |
| w3c-keyname | 2.2.8 | MIT | Copyright (C) 2016 by Marijn Haverbeke <marijn@haverbeke.berlin> and others |

## Development and build tooling (not shipped in runtime bundles)

| Package | Version | Licence |
|---|---|---|
| @babel/code-frame | 7.29.7 | MIT|
| @babel/compat-data | 7.29.7 | MIT|
| @babel/core | 7.29.13 | MIT|
| @babel/generator | 7.29.15 | MIT|
| @babel/helper-compilation-targets | 7.29.13 | MIT|
| @babel/helper-globals | 7.29.7 | MIT|
| @babel/helper-module-imports | 7.29.7 | MIT|
| @babel/helper-module-transforms | 7.29.14 | MIT|
| @babel/helper-plugin-utils | 7.29.7 | MIT|
| @babel/helper-string-parser | 7.29.15 | MIT|
| @babel/helper-validator-identifier | 7.29.7 | MIT|
| @babel/helper-validator-option | 7.29.7 | MIT|
| @babel/helpers | 7.29.15 | MIT|
| @babel/parser | 7.29.15 | MIT|
| @babel/plugin-transform-react-jsx-self | 7.29.7 | MIT|
| @babel/plugin-transform-react-jsx-source | 7.29.7 | MIT|
| @babel/runtime | 7.29.15 | MIT|
| @babel/template | 7.29.7 | MIT|
| @babel/traverse | 7.29.15 | MIT|
| @babel/types | 7.29.15 | MIT|
| @cacheable/memory | 2.2.0 | MIT|
| @cacheable/utils | 2.5.0 | MIT|
| @emnapi/core | 2.0.0-beta.2 | MIT|
| @emnapi/runtime | 2.0.0-beta.2 | MIT|
| @emnapi/wasi-threads | 2.2.0 | MIT|
| @esbuild/aix-ppc64 | 0.25.12 | MIT|
| @esbuild/android-arm | 0.25.12 | MIT|
| @esbuild/android-arm64 | 0.25.12 | MIT|
| @esbuild/android-x64 | 0.25.12 | MIT|
| @esbuild/darwin-arm64 | 0.25.12 | MIT|
| @esbuild/darwin-x64 | 0.25.12 | MIT|
| @esbuild/freebsd-arm64 | 0.25.12 | MIT|
| @esbuild/freebsd-x64 | 0.25.12 | MIT|
| @esbuild/linux-arm | 0.25.12 | MIT|
| @esbuild/linux-arm64 | 0.25.12 | MIT|
| @esbuild/linux-ia32 | 0.25.12 | MIT|
| @esbuild/linux-loong64 | 0.25.12 | MIT|
| @esbuild/linux-mips64el | 0.25.12 | MIT|
| @esbuild/linux-ppc64 | 0.25.12 | MIT|
| @esbuild/linux-riscv64 | 0.25.12 | MIT|
| @esbuild/linux-s390x | 0.25.12 | MIT|
| @esbuild/linux-x64 | 0.25.12 | MIT|
| @esbuild/netbsd-arm64 | 0.25.12 | MIT|
| @esbuild/netbsd-x64 | 0.25.12 | MIT|
| @esbuild/openbsd-arm64 | 0.25.12 | MIT|
| @esbuild/openbsd-x64 | 0.25.12 | MIT|
| @esbuild/openharmony-arm64 | 0.25.12 | MIT|
| @esbuild/sunos-x64 | 0.25.12 | MIT|
| @esbuild/win32-arm64 | 0.25.12 | MIT|
| @esbuild/win32-ia32 | 0.25.12 | MIT|
| @esbuild/win32-x64 | 0.25.12 | MIT|
| @eslint-community/eslint-utils | 4.10.1 | MIT|
| @eslint-community/regexpp | 4.12.3 | MIT|
| @eslint/config-array | 0.23.6 | Apache-2.0|
| @eslint/config-helpers | 0.7.0 | Apache-2.0|
| @eslint/core | 1.2.1 | Apache-2.0|
| @eslint/js | 10.0.1 | MIT|
| @eslint/object-schema | 3.0.5 | Apache-2.0|
| @eslint/plugin-kit | 0.7.3 | Apache-2.0|
| @exodus/bytes | 1.16.0 | MIT|
| @humanfs/core | 0.19.2 | Apache-2.0|
| @humanfs/node | 0.16.8 | Apache-2.0|
| @humanfs/types | 0.15.0 | Apache-2.0|
| @humanwhocodes/module-importer | 1.0.1 | Apache-2.0|
| @humanwhocodes/retry | 0.4.3 | Apache-2.0|
| @inquirer/ansi | 2.1.1 | MIT|
| @inquirer/confirm | 6.4.1 | MIT|
| @inquirer/core | 12.1.1 | MIT|
| @inquirer/figures | 2.1.1 | MIT|
| @inquirer/type | 4.3.1 | MIT|
| @isaacs/nonrecursive-glob-match | 1.1.0 | BlueOak-1.0.0|
| @jridgewell/gen-mapping | 0.3.13 | MIT|
| @jridgewell/remapping | 2.3.5 | MIT|
| @jridgewell/resolve-uri | 3.1.3 | MIT|
| @jridgewell/sourcemap-codec | 1.6.0 | MIT|
| @jridgewell/trace-mapping | 0.3.31 | MIT|
| @keyv/bigmap | 1.3.1 | MIT|
| @keyv/serialize | 1.1.1 | MIT|
| @ladle/react | 5.1.1 | MIT|
| @ladle/react-context | 1.0.1 | MIT|
| @mdx-js/mdx | 3.1.1 | MIT|
| @mdx-js/react | 3.1.1 | MIT|
| @mswjs/interceptors | 0.41.9 | MIT|
| @napi-rs/wasm-runtime | 1.2.6 | MIT|
| @nodelib/fs.scandir | 2.1.5 | MIT|
| @nodelib/fs.stat | 2.0.5 | MIT|
| @nodelib/fs.walk | 1.2.8 | MIT|
| @open-draft/deferred-promise | 2.2.0 | MIT|
| @open-draft/deferred-promise | 3.0.0 | MIT|
| @open-draft/logger | 0.3.0 | MIT|
| @open-draft/until | 2.1.0 | MIT|
| @oxc-project/types | 0.156.0 | MIT|
| @rolldown/binding-android-arm-eabi | 1.2.19 | MIT|
| @rolldown/binding-android-arm64 | 1.2.19 | MIT|
| @rolldown/binding-darwin-arm64 | 1.2.19 | MIT|
| @rolldown/binding-darwin-x64 | 1.2.19 | MIT|
| @rolldown/binding-freebsd-x64 | 1.2.19 | MIT|
| @rolldown/binding-linux-arm-gnueabihf | 1.2.19 | MIT|
| @rolldown/binding-linux-arm64-gnu | 1.2.19 | MIT|
| @rolldown/binding-linux-arm64-musl | 1.2.19 | MIT|
| @rolldown/binding-linux-ppc64-gnu | 1.2.19 | MIT|
| @rolldown/binding-linux-s390x-gnu | 1.2.19 | MIT|
| @rolldown/binding-linux-x64-gnu | 1.2.19 | MIT|
| @rolldown/binding-linux-x64-musl | 1.2.19 | MIT|
| @rolldown/binding-openharmony-arm64 | 1.2.19 | MIT|
| @rolldown/binding-wasm32-wasi | 1.2.19 | MIT|
| @rolldown/binding-win32-arm64-msvc | 1.2.19 | MIT|
| @rolldown/binding-win32-x64-msvc | 1.2.19 | MIT|
| @rolldown/pluginutils | 1.0.0-beta.27 | MIT|
| @rolldown/pluginutils | 1.1.1 | MIT|
| @rollup/rollup-android-arm-eabi | 4.68.8 | MIT|
| @rollup/rollup-android-arm64 | 4.68.8 | MIT|
| @rollup/rollup-android-x64 | 4.68.8 | MIT|
| @rollup/rollup-darwin-arm64 | 4.68.8 | MIT|
| @rollup/rollup-darwin-x64 | 4.68.8 | MIT|
| @rollup/rollup-freebsd-arm64 | 4.68.8 | MIT|
| @rollup/rollup-freebsd-x64 | 4.68.8 | MIT|
| @rollup/rollup-linux-arm-gnueabihf | 4.68.8 | MIT|
| @rollup/rollup-linux-arm-musleabihf | 4.68.8 | MIT|
| @rollup/rollup-linux-arm64-gnu | 4.68.8 | MIT|
| @rollup/rollup-linux-arm64-musl | 4.68.8 | MIT|
| @rollup/rollup-linux-loong64-gnu | 4.68.8 | MIT|
| @rollup/rollup-linux-loong64-musl | 4.68.8 | MIT|
| @rollup/rollup-linux-ppc64-gnu | 4.68.8 | MIT|
| @rollup/rollup-linux-ppc64-musl | 4.68.8 | MIT|
| @rollup/rollup-linux-riscv64-gnu | 4.68.8 | MIT|
| @rollup/rollup-linux-riscv64-musl | 4.68.8 | MIT|
| @rollup/rollup-linux-s390x-gnu | 4.68.8 | MIT|
| @rollup/rollup-linux-x64-gnu | 4.68.8 | MIT|
| @rollup/rollup-linux-x64-musl | 4.68.8 | MIT|
| @rollup/rollup-openbsd-x64 | 4.68.8 | MIT|
| @rollup/rollup-openharmony-arm64 | 4.68.8 | MIT|
| @rollup/rollup-win32-arm64-msvc | 4.68.8 | MIT|
| @rollup/rollup-win32-ia32-msvc | 4.68.8 | MIT|
| @rollup/rollup-win32-x64-gnu | 4.68.8 | MIT|
| @rollup/rollup-win32-x64-msvc | 4.68.8 | MIT|
| @sindresorhus/merge-streams | 2.3.0 | MIT|
| @swc/core | 1.16.22 | Apache-2.0|
| @swc/core-darwin-arm64 | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-darwin-x64 | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-linux-arm-gnueabihf | 1.16.22 | Apache-2.0|
| @swc/core-linux-arm64-gnu | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-linux-arm64-musl | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-linux-ppc64-gnu | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-linux-s390x-gnu | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-linux-x64-gnu | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-linux-x64-musl | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-win32-arm64-msvc | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-win32-ia32-msvc | 1.16.22 | Apache-2.0 AND MIT|
| @swc/core-win32-x64-msvc | 1.16.22 | Apache-2.0 AND MIT|
| @swc/counter | 0.1.3 | Apache-2.0|
| @swc/types | 0.1.28 | Apache-2.0|
| @tybys/wasm-util | 0.10.5 | MIT|
| @types/babel__core | 7.20.5 | MIT|
| @types/babel__generator | 7.27.0 | MIT|
| @types/babel__template | 7.4.4 | MIT|
| @types/babel__traverse | 7.28.0 | MIT|
| @types/chai | 5.2.3 | MIT|
| @types/debug | 4.1.13 | MIT|
| @types/deep-eql | 4.0.2 | MIT|
| @types/esrecurse | 4.3.1 | MIT|
| @types/estree | 1.0.10 | MIT|
| @types/estree-jsx | 1.0.5 | MIT|
| @types/hast | 3.0.5 | MIT|
| @types/json-schema | 7.0.15 | MIT|
| @types/mdast | 4.0.4 | MIT|
| @types/mdx | 2.0.14 | MIT|
| @types/ms | 2.1.0 | MIT|
| @types/node | 26.6.6 | MIT|
| @types/prismjs | 1.26.6 | MIT|
| @types/set-cookie-parser | 2.4.10 | MIT|
| @types/statuses | 2.0.6 | MIT|
| @types/unist | 2.0.11 | MIT|
| @types/unist | 3.0.3 | MIT|
| @ungap/structured-clone | 1.4.0 | ISC|
| @vitejs/plugin-react | 4.7.0 | MIT|
| @vitejs/plugin-react | 6.3.0 | MIT|
| @vitejs/plugin-react-swc | 3.11.0 | MIT|
| @vitest/mocker | 5.1.1 | MIT|
| @vitest/spy | 5.1.1 | MIT|
| accepts | 1.3.8 | MIT|
| acorn | 8.19.0 | MIT|
| acorn-jsx | 5.3.2 | MIT|
| ajv | 6.15.0 | MIT|
| ansi-align | 3.0.1 | ISC|
| ansi-regex | 5.0.1 | MIT|
| ansi-regex | 6.6.0 | MIT|
| ansi-styles | 4.3.0 | MIT|
| ansi-styles | 6.2.3 | MIT|
| assertion-error | 2.0.1 | MIT|
| astring | 1.9.0 | MIT|
| axe-core | 4.14.1 | MPL-2.0|
| bail | 2.0.2 | MIT|
| balanced-match | 4.0.4 | MIT|
| baseline-browser-mapping | 2.11.39 | Apache-2.0|
| bcp-47 | 2.1.2 | MIT|
| bcp-47-match | 2.0.3 | MIT|
| boolbase | 1.0.0 | ISC|
| boxen | 8.0.1 | MIT|
| brace-expansion | 5.1.0 | MIT|
| braces | 3.0.3 | MIT|
| browserslist | 4.29.6 | MIT|
| bundle-name | 4.1.1 | MIT|
| cache-content-type | 1.0.1 | MIT|
| cacheable | 2.5.0 | MIT|
| call-bind-apply-helpers | 1.0.2 | MIT|
| call-bound | 1.0.4 | MIT|
| camelcase | 8.0.0 | MIT|
| caniuse-lite | 1.0.30001827 | CC-BY-4.0|
| ccount | 2.0.1 | MIT|
| chai | 6.3.0 | MIT|
| chalk | 5.6.2 | MIT|
| character-entities | 2.0.2 | MIT|
| character-entities-html4 | 2.1.0 | MIT|
| character-entities-legacy | 3.0.0 | MIT|
| character-reference-invalid | 2.0.1 | MIT|
| chokidar | 4.0.3 | MIT|
| classnames | 2.5.1 | MIT|
| cli-boxes | 3.0.0 | MIT|
| cli-width | 4.1.0 | ISC|
| cliui | 8.0.1 | ISC|
| cliui | 9.0.1 | ISC|
| clsx | 2.1.1 | MIT|
| co | 4.6.0 | MIT|
| collapse-white-space | 2.1.0 | MIT|
| color-convert | 2.0.1 | MIT|
| color-name | 1.1.4 | MIT|
| comma-separated-tokens | 2.0.3 | MIT|
| commander | 12.1.0 | MIT|
| content-disposition | 0.5.4 | MIT|
| content-type | 1.0.5 | MIT|
| convert-source-map | 2.0.0 | MIT|
| cookie | 1.1.1 | MIT|
| cookies | 0.9.2 | MIT|
| cross-spawn | 7.0.6 | MIT|
| css-selector-parser | 3.3.0 | MIT|
| data-urls | 8.0.0 | MIT|
| debug | 4.4.3 | MIT|
| decimal.js | 10.6.0 | MIT|
| decode-named-character-reference | 1.3.0 | MIT|
| decode-uri-component | 0.5.1 | MIT|
| deep-equal | 1.0.1 | MIT|
| deep-is | 0.1.4 | MIT|
| default-browser | 5.5.1 | MIT|
| default-browser-id | 5.0.1 | MIT|
| define-lazy-prop | 3.0.0 | MIT|
| delegates | 1.0.0 | MIT|
| depd | 1.1.2 | MIT|
| depd | 2.0.0 | MIT|
| dequal | 2.0.3 | MIT|
| destroy | 1.2.0 | MIT|
| detect-libc | 2.1.2 | Apache-2.0|
| devlop | 1.1.0 | MIT|
| direction | 2.0.1 | MIT|
| dunder-proto | 1.0.1 | MIT|
| ee-first | 1.1.1 | MIT|
| electron-to-chromium | 1.5.493 | ISC|
| emoji-regex | 10.6.0 | MIT|
| emoji-regex | 8.0.0 | MIT|
| encodeurl | 1.0.4 | MIT|
| entities | 9.0.0 | BSD-2-Clause|
| es-define-property | 1.0.1 | MIT|
| es-errors | 1.3.0 | MIT|
| es-module-lexer | 2.3.2 | MIT|
| es-object-atoms | 1.1.2 | MIT|
| esast-util-from-estree | 2.0.0 | MIT|
| esast-util-from-js | 2.0.1 | MIT|
| esbuild | 0.25.12 | MIT|
| escalade | 3.2.0 | MIT|
| escape-html | 1.0.3 | MIT|
| escape-string-regexp | 4.0.0 | MIT|
| escape-string-regexp | 5.0.0 | MIT|
| eslint | 10.15.0 | MIT|
| eslint-plugin-react-hooks | 7.1.1 | MIT|
| eslint-scope | 9.1.2 | BSD-2-Clause|
| eslint-visitor-keys | 3.4.3 | Apache-2.0|
| eslint-visitor-keys | 5.0.1 | Apache-2.0|
| espree | 11.2.0 | BSD-2-Clause|
| esquery | 1.7.0 | BSD-3-Clause|
| esrecurse | 4.3.0 | BSD-2-Clause|
| estraverse | 5.3.0 | BSD-2-Clause|
| estree-util-attach-comments | 3.0.0 | MIT|
| estree-util-build-jsx | 3.0.1 | MIT|
| estree-util-is-identifier-name | 3.0.0 | MIT|
| estree-util-scope | 1.0.1 | MIT|
| estree-util-to-js | 2.0.0 | MIT|
| estree-util-visit | 2.0.0 | MIT|
| estree-walker | 3.0.3 | MIT|
| esutils | 2.0.3 | BSD-2-Clause|
| expect-type | 1.4.0 | Apache-2.0|
| extend | 3.0.2 | MIT|
| fake-indexeddb | 6.2.8 | Apache-2.0|
| fast-deep-equal | 3.1.3 | MIT|
| fast-glob | 3.3.3 | MIT|
| fast-json-stable-stringify | 2.1.0 | MIT|
| fast-levenshtein | 2.0.6 | MIT|
| fast-string-truncated-width | 3.0.3 | MIT|
| fast-string-width | 3.0.2 | MIT|
| fast-wrap-ansi | 0.2.2 | MIT|
| fastq | 1.20.3 | ISC|
| fdir | 6.5.0 | MIT|
| file-entry-cache | 11.1.5 | MIT|
| fill-range | 7.1.1 | MIT|
| filter-obj | 5.1.0 | MIT|
| find-up | 5.0.0 | MIT|
| flat-cache | 6.1.23 | MIT|
| flatted | 3.4.4 | ISC|
| fresh | 0.5.2 | MIT|
| fsevents | 2.3.3 | MIT|
| function-bind | 1.1.2 | MIT|
| generator-function | 2.0.1 | MIT|
| gensync | 1.0.0-beta.2 | MIT|
| get-caller-file | 2.0.5 | ISC|
| get-east-asian-width | 1.7.0 | MIT|
| get-intrinsic | 1.3.0 | MIT|
| get-port | 7.2.0 | MIT|
| get-proto | 1.0.1 | MIT|
| glob-parent | 5.1.2 | ISC|
| glob-parent | 6.0.2 | ISC|
| globals | 17.14.0 | MIT|
| globby | 14.1.0 | MIT|
| globrex | 0.1.2 | MIT|
| gopd | 1.2.0 | MIT|
| graphql | 16.15.0 | MIT|
| has-symbols | 1.1.0 | MIT|
| has-tostringtag | 1.0.2 | MIT|
| hashery | 1.5.1 | MIT|
| hasown | 2.0.4 | MIT|
| hast-util-classnames | 3.0.0 | MIT|
| hast-util-from-parse5 | 8.0.4 | MIT|
| hast-util-has-property | 3.0.0 | MIT|
| hast-util-parse-selector | 4.0.0 | MIT|
| hast-util-raw | 9.2.1 | MIT|
| hast-util-select | 6.0.5 | MIT|
| hast-util-to-estree | 3.1.3 | MIT|
| hast-util-to-jsx-runtime | 2.3.7 | MIT|
| hast-util-to-parse5 | 8.0.1 | MIT|
| hast-util-to-string | 3.0.1 | MIT|
| hast-util-whitespace | 3.0.0 | MIT|
| hastscript | 9.0.3 | MIT|
| headers-polyfill | 5.0.1 | MIT|
| hermes-estree | 0.25.1 | MIT|
| hermes-parser | 0.25.1 | MIT|
| history | 5.3.0 | MIT|
| hookified | 1.15.1 | MIT|
| hookified | 2.2.0 | MIT|
| html-encoding-sniffer | 7.0.0 | MIT|
| html-void-elements | 3.0.0 | MIT|
| http-assert | 1.5.0 | MIT|
| http-errors | 1.8.1 | MIT|
| ignore | 5.3.2 | MIT|
| ignore | 7.0.16 | MIT|
| imurmurhash | 0.1.4 | MIT|
| inherits | 2.0.4 | ISC|
| inline-style-parser | 0.2.7 | MIT|
| inline-style-parser | 0.2.9 | MIT|
| is-alphabetical | 2.0.1 | MIT|
| is-alphanumerical | 2.0.1 | MIT|
| is-decimal | 2.0.1 | MIT|
| is-docker | 3.0.0 | MIT|
| is-extglob | 2.1.1 | MIT|
| is-fullwidth-code-point | 3.0.0 | MIT|
| is-generator-function | 1.1.2 | MIT|
| is-glob | 4.0.3 | MIT|
| is-hexadecimal | 2.0.1 | MIT|
| is-in-ssh | 1.0.0 | MIT|
| is-inside-container | 1.0.0 | MIT|
| is-node-process | 1.2.0 | MIT|
| is-number | 7.0.0 | MIT|
| is-plain-obj | 4.1.0 | MIT|
| is-potential-custom-element-name | 1.0.1 | MIT|
| is-regex | 1.2.1 | MIT|
| is-wsl | 3.1.1 | MIT|
| isexe | 2.0.0 | ISC|
| js-tokens | 4.0.0 | MIT|
| jsdom | 31.0.1 | MIT|
| jsesc | 3.1.0 | MIT|
| json-schema-traverse | 0.4.1 | MIT|
| json-stable-stringify-without-jsonify | 1.0.1 | MIT|
| json5 | 2.2.3 | MIT|
| keygrip | 1.1.0 | MIT|
| keyv | 5.6.0 | MIT|
| koa | 2.16.4 | MIT|
| koa-compose | 4.1.0 | MIT|
| koa-convert | 2.0.0 | MIT|
| levn | 0.4.1 | MIT|
| lightningcss | 1.33.0 | MPL-2.0|
| lightningcss-android-arm64 | 1.33.0 | MPL-2.0|
| lightningcss-darwin-arm64 | 1.33.0 | MPL-2.0|
| lightningcss-darwin-x64 | 1.33.0 | MPL-2.0|
| lightningcss-freebsd-x64 | 1.33.0 | MPL-2.0|
| lightningcss-linux-arm-gnueabihf | 1.33.0 | MPL-2.0|
| lightningcss-linux-arm64-gnu | 1.33.0 | MPL-2.0|
| lightningcss-linux-arm64-musl | 1.33.0 | MPL-2.0|
| lightningcss-linux-x64-gnu | 1.33.0 | MPL-2.0|
| lightningcss-linux-x64-musl | 1.33.0 | MPL-2.0|
| lightningcss-win32-arm64-msvc | 1.33.0 | MPL-2.0|
| lightningcss-win32-x64-msvc | 1.33.0 | MPL-2.0|
| locate-path | 6.0.0 | MIT|
| lodash.merge | 4.6.2 | MIT|
| longest-streak | 3.1.0 | MIT|
| loose-envify | 1.4.0 | MIT|
| lru-cache | 11.5.3 | BlueOak-1.0.0|
| lru-cache | 5.1.1 | ISC|
| magic-string | 1.4.5 | MIT|
| markdown-extensions | 2.0.0 | MIT|
| markdown-table | 3.1.0 | MIT|
| math-intrinsics | 1.1.0 | MIT|
| mdast-util-find-and-replace | 3.0.5 | MIT|
| mdast-util-from-markdown | 2.1.0 | MIT|
| mdast-util-gfm | 3.1.0 | MIT|
| mdast-util-gfm-autolink-literal | 2.1.2 | MIT|
| mdast-util-gfm-footnote | 2.1.0 | MIT|
| mdast-util-gfm-strikethrough | 2.0.1 | MIT|
| mdast-util-gfm-table | 2.0.1 | MIT|
| mdast-util-gfm-task-list-item | 2.0.1 | MIT|
| mdast-util-mdx | 3.0.0 | MIT|
| mdast-util-mdx-expression | 2.0.1 | MIT|
| mdast-util-mdx-jsx | 3.2.2 | MIT|
| mdast-util-mdxjs-esm | 2.0.1 | MIT|
| mdast-util-phrasing | 4.1.0 | MIT|
| mdast-util-to-hast | 13.2.2 | MIT|
| mdast-util-to-markdown | 2.2.4 | MIT|
| mdast-util-to-string | 4.0.0 | MIT|
| media-typer | 0.3.0 | MIT|
| merge2 | 1.4.1 | MIT|
| micromark | 4.0.3 | MIT|
| micromark-core-commonmark | 2.0.4 | MIT|
| micromark-extension-gfm | 3.0.0 | MIT|
| micromark-extension-gfm-autolink-literal | 2.1.0 | MIT|
| micromark-extension-gfm-footnote | 2.1.0 | MIT|
| micromark-extension-gfm-strikethrough | 2.1.0 | MIT|
| micromark-extension-gfm-table | 2.1.2 | MIT|
| micromark-extension-gfm-tagfilter | 2.0.0 | MIT|
| micromark-extension-gfm-task-list-item | 2.1.0 | MIT|
| micromark-extension-mdx-expression | 3.0.1 | MIT|
| micromark-extension-mdx-jsx | 3.0.2 | MIT|
| micromark-extension-mdx-md | 2.0.0 | MIT|
| micromark-extension-mdxjs | 3.0.0 | MIT|
| micromark-extension-mdxjs-esm | 3.0.0 | MIT|
| micromark-factory-destination | 2.0.1 | MIT|
| micromark-factory-label | 2.0.1 | MIT|
| micromark-factory-mdx-expression | 2.0.3 | MIT|
| micromark-factory-space | 2.1.0 | MIT|
| micromark-factory-title | 2.0.1 | MIT|
| micromark-factory-whitespace | 2.0.1 | MIT|
| micromark-util-character | 2.1.1 | MIT|
| micromark-util-chunked | 2.0.1 | MIT|
| micromark-util-classify-character | 2.0.1 | MIT|
| micromark-util-combine-extensions | 2.0.1 | MIT|
| micromark-util-decode-numeric-character-reference | 2.0.2 | MIT|
| micromark-util-decode-string | 2.0.1 | MIT|
| micromark-util-edit-map | 1.0.0 | MIT|
| micromark-util-encode | 2.0.1 | MIT|
| micromark-util-events-to-acorn | 2.0.3 | MIT|
| micromark-util-html-tag-name | 2.0.1 | MIT|
| micromark-util-normalize-identifier | 2.0.1 | MIT|
| micromark-util-resolve-all | 2.0.1 | MIT|
| micromark-util-sanitize-uri | 2.0.1 | MIT|
| micromark-util-subtokenize | 2.1.0 | MIT|
| micromark-util-symbol | 2.0.1 | MIT|
| micromark-util-types | 2.0.3 | MIT|
| micromatch | 4.0.8 | MIT|
| mime-db | 1.52.0 | MIT|
| mime-types | 2.1.35 | MIT|
| minimatch | 11.0.9 | BlueOak-1.0.0|
| ms | 2.1.3 | MIT|
| msw | 2.15.0 | MIT|
| mute-stream | 3.0.0 | ISC|
| nanoid | 3.3.20 | MIT|
| natural-compare | 1.4.0 | MIT|
| negotiator | 0.6.3 | MIT|
| node-releases | 2.0.65 | MIT|
| nth-check | 2.1.1 | BSD-2-Clause|
| object-assign | 4.1.1 | MIT|
| obug | 3.0.0 | MIT|
| on-finished | 2.4.2 | MIT|
| only | 0.0.2 | UNVERIFIED (no licence field and no licence file in the package; the package readme carries MIT text, Copyright 2012 TJ Holowaychuk) |
| open | 10.2.0 | MIT|
| open | 11.0.4 | MIT|
| optionator | 0.9.4 | MIT|
| outvariant | 1.4.3 | MIT|
| p-limit | 3.1.0 | MIT|
| p-locate | 5.0.0 | MIT|
| parse-entities | 4.0.2 | MIT|
| parse5 | 8.1.1 | MIT|
| parse5-parser-stream | 8.1.1 | MIT|
| parseurl | 1.3.3 | MIT|
| path-exists | 4.0.0 | MIT|
| path-key | 3.1.1 | MIT|
| path-to-regexp | 6.3.0 | MIT|
| path-type | 6.0.0 | MIT|
| picocolors | 1.1.1 | ISC|
| picomatch | 2.3.2 | MIT|
| picomatch | 4.0.7 | MIT|
| playwright | 1.65.1 | Apache-2.0|
| playwright-core | 1.65.1 | Apache-2.0|
| postcss | 8.5.33 | MIT|
| powershell-utils | 0.2.1 | MIT|
| prelude-ls | 1.2.1 | MIT|
| prism-react-renderer | 2.4.1 | MIT|
| prop-types | 15.8.1 | MIT|
| property-information | 7.2.0 | MIT|
| punycode | 2.3.1 | MIT|
| qified | 0.10.1 | MIT|
| query-string | 9.5.1 | MIT|
| queue-microtask | 1.2.3 | MIT|
| react-hotkeys-hook | 4.6.2 | MIT|
| react-inspector | 6.0.2 | MIT|
| react-is | 16.13.1 | MIT|
| react-refresh | 0.17.0 | MIT|
| readdirp | 4.1.2 | MIT|
| recma-build-jsx | 1.0.0 | MIT|
| recma-jsx | 1.0.1 | MIT|
| recma-parse | 1.0.0 | MIT|
| recma-stringify | 1.0.0 | MIT|
| rehype-class-names | 2.0.0 | MIT|
| rehype-raw | 7.0.0 | MIT|
| rehype-recma | 1.0.0 | MIT|
| remark-gfm | 4.0.1 | MIT|
| remark-mdx | 3.1.1 | MIT|
| remark-parse | 11.0.0 | MIT|
| remark-rehype | 11.1.2 | MIT|
| remark-stringify | 11.0.0 | MIT|
| require-directory | 2.1.1 | MIT|
| rettime | 0.11.13 | MIT|
| reusify | 1.1.0 | MIT|
| rolldown | 1.2.19 | MIT|
| rollup | 4.68.8 | MIT|
| rollup-plugin-visualizer | 7.1.3 | MIT|
| run-applescript | 7.1.0 | MIT|
| run-parallel | 1.2.0 | MIT|
| safe-buffer | 5.2.1 | MIT|
| safe-regex-test | 1.1.0 | MIT|
| saxes | 6.0.0 | ISC|
| semver | 6.3.2 | ISC|
| set-cookie-parser | 3.2.3 | MIT|
| setprototypeof | 1.2.0 | ISC|
| shebang-command | 2.0.0 | MIT|
| shebang-regex | 3.0.0 | MIT|
| signal-exit | 4.1.0 | ISC|
| slash | 5.1.0 | MIT|
| source-map | 0.7.6 | BSD-3-Clause|
| source-map | 0.8.0 | BSD-3-Clause|
| source-map-js | 1.2.4 | BSD-3-Clause|
| space-separated-tokens | 2.0.2 | MIT|
| split-on-first | 3.0.0 | MIT|
| statuses | 1.5.0 | MIT|
| statuses | 2.0.2 | MIT|
| std-env | 4.3.0 | MIT|
| strict-event-emitter | 0.5.1 | MIT|
| string-width | 4.2.3 | MIT|
| string-width | 7.2.0 | MIT|
| string-width | 8.3.0 | MIT|
| stringify-entities | 4.0.5 | MIT|
| strip-ansi | 6.0.1 | MIT|
| strip-ansi | 7.2.0 | MIT|
| style-to-js | 1.1.21 | MIT|
| style-to-object | 1.0.14 | MIT|
| style-to-object | 2.0.2 | MIT|
| tagged-tag | 1.0.0 | MIT|
| tinybench | 6.2.5 | MIT|
| tinyglobby | 0.2.17 | MIT|
| tldts | 7.5.5 | MIT|
| tldts-core | 7.5.5 | MIT|
| to-regex-range | 5.0.1 | MIT|
| toidentifier | 1.0.1 | MIT|
| tough-cookie | 6.1.0 | BSD-3-Clause|
| tr46 | 7.0.0 | MIT|
| trim-lines | 3.0.1 | MIT|
| trough | 2.2.0 | MIT|
| tsconfck | 3.1.6 | MIT|
| tslib | 2.9.1 | 0BSD|
| tsscmp | 1.0.6 | MIT|
| type-check | 0.4.0 | MIT|
| type-fest | 4.41.0 | (MIT OR CC0-1.0)|
| type-fest | 5.10.0 | (MIT OR CC0-1.0)|
| type-is | 1.6.18 | MIT|
| undici | 8.13.1 | MIT|
| undici-types | 8.9.0 | MIT|
| unicorn-magic | 0.3.0 | MIT|
| unified | 11.0.5 | MIT|
| unist-util-is | 6.0.1 | MIT|
| unist-util-position | 5.0.0 | MIT|
| unist-util-position-from-estree | 2.0.0 | MIT|
| unist-util-stringify-position | 4.0.0 | MIT|
| unist-util-visit | 5.2.0 | MIT|
| unist-util-visit-parents | 6.1.0 | MIT|
| until-async | 3.0.3 | MIT|
| update-browserslist-db | 1.4.0 | MIT|
| uri-js | 4.4.1 | BSD-2-Clause|
| vary | 1.1.2 | MIT|
| vfile | 6.0.3 | MIT|
| vfile-location | 5.0.4 | MIT|
| vfile-message | 4.0.4 | MIT|
| vite | 6.4.6 | MIT|
| vite | 8.3.8 | MIT|
| vite-tsconfig-paths | 5.1.4 | MIT|
| vitest | 5.1.1 | MIT|
| w3c-xmlserializer | 6.0.0 | MIT|
| web-namespaces | 2.0.1 | MIT|
| webidl-conversions | 8.0.1 | BSD-2-Clause|
| whatwg-mimetype | 5.0.0 | MIT|
| whatwg-url | 17.3.0 | MIT|
| which | 2.0.2 | ISC|
| why-is-node-running | 3.2.1 | MIT|
| widest-line | 5.0.0 | MIT|
| word-wrap | 1.2.5 | MIT|
| wrap-ansi | 7.0.0 | MIT|
| wrap-ansi | 9.0.2 | MIT|
| wsl-utils | 0.1.0 | MIT|
| wsl-utils | 1.0.1 | MIT|
| xml-name-validator | 5.0.0 | Apache-2.0|
| xmlchars | 2.2.0 | MIT|
| y18n | 5.0.8 | ISC|
| yallist | 3.1.1 | ISC|
| yargs | 17.7.3 | MIT|
| yargs | 18.2.0 | MIT|
| yargs-parser | 21.1.1 | ISC|
| yargs-parser | 22.0.0 | ISC|
| ylru | 1.4.0 | MIT|
| yocto-queue | 0.1.0 | MIT|
| zod | 4.6.7 | MIT|
| zod-validation-error | 4.0.2 | MIT|
| zwitch | 2.0.4 | MIT|
