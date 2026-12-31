# Libre Science Simulate — runtime

The browser runtime for Libre Science interactive figures. It provides Lit 3
custom elements (`<lss-*>`), a shared state/controller, house tokens and a
KaTeX hook. It has no MediaWiki, MCP or server dependencies; animations load
the built bundle from the wiki's `Special:Simulate/` endpoint.

- `contract.json` — the element/attribute/event contract (single source of
  truth for the runtime, the `librescience-simulate-mcp` server and the wiki).
- `npm run build` — bundles `dist/lssim-<version>.js` + copies `contract.json`.
- `npm test` — contract checks + Playwright conformance (needs Chromium).
- Global: `LibreScienceSimulate` (never abbreviated). Elements: `lss-stage`,
  `lss-button`, `lss-slider`, `lss-toggle`, `lss-select`, `lss-segmented`,
  `lss-stepper`, `lss-tabs`, `lss-drag-surface`, `lss-readout`, `lss-math`.

Licence: GPL-2.0-or-later.
