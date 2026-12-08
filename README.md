# openembedui

**Open-source, self-hostable widgets for your GitHub contributions.**

Sign in with GitHub → your merged pull requests sync in → pick a layout and theme → copy a `<script>` snippet. The widget renders inside a Shadow DOM, so it inherits nothing from your site and breaks nothing.

- **7 layouts** — grid, list, timeline, single-card, marquee, masonry, highlight
- **Themes** — light/dark/system, 5 presets, per-token overrides (OKLCH)
- **Small** — ~18 KB gzipped for the all-layouts bundle; ~14 KB per layout (~16 KB for highlight)
- **Two data modes** — live API, or a JSON snapshot baked at build time
- **Origin allowlist** — default-deny, per widget
- **No iframes, no cookies, no tracking** — real DOM nodes you can style around

Hosted instance: <https://open-embed-ui.vercel.app> · Docs: [`docs/`](docs/) · License: [AGPL-3.0](LICENSE)

---

## Use the hosted instance

1. Sign in with GitHub at the hosted instance.
2. Your merged public PRs are synced automatically.
3. Create a widget, pick a layout, add the domain it will live on.
4. Copy the snippet:

```html
<script
  async
  src="https://your-instance.example/widget.js"
  data-widget-id="YOUR_WIDGET_ID"
  data-theme="system"
></script>
```

| Attribute | Required | Notes |
|---|---|---|
| `src` | yes | The widget bundle, served by the instance you host |
| `data-widget-id` | yes* | Widget ID from the dashboard |
| `data-src` | yes* | Alternative: URL to a static `widget-data.json` |
| `data-theme` | no | `light` · `dark` · `system` (default) |
| `data-mount` | no | CSS selector to mount into instead of auto-inserting |

\* One of `data-widget-id` or `data-src` is required.

## Self-host it

Self-hosting is documented, not one-click: you need a Turso database, a GitHub OAuth app, Vercel for the dashboard, and a Cloudflare Worker for the public API. Budget ~20 minutes if you know all four services.

See **[`docs/self-hosting.md`](docs/self-hosting.md)**. If you do not want to run any infrastructure, `pnpm export:widget` produces `widget.js` + `widget-data.json` that you can drop on any static host — no database, no auth, no worker.

## Contribute

```bash
pnpm install
pnpm dx:contrib   # builds the widget, serves the preview with fixture data at :4173
```

No Turso account, GitHub OAuth app, Vercel project, or Cloudflare Worker is required to work on layouts and styles. See **[CONTRIBUTING.md](CONTRIBUTING.md)** and **[`docs/layouts.md`](docs/layouts.md)**.

## What exists today

| Area | Status |
|---|---|
| `<script>` embed (live API) | ready |
| Static JSON export | ready |
| 7 layouts, 5 theme presets | ready |
| npm package of the renderer | **not published** — use the script tag or build from source |
| Docker image | not planned (the stack targets Workers + Vercel) |
| New sync sources (issues, commits, releases) | not planned yet |

## Repository layout

```
apps/dashboard      Next.js dashboard, OAuth, widget builder, public API route
apps/embed-api      Cloudflare Worker — public embed API + widget bundle
apps/preview        Vite + Preact preview harness (no backend)
packages/widget     Embeddable renderer (Preact + Shadow DOM)
packages/widget-components  Shared layouts, PR card, theme tokens
packages/db         Drizzle schema, queries, origin matching, seed data
packages/types      Shared types, theme presets, validation
packages/ui         Shared UI primitives (dashboard only)
docs/               Architecture, self-hosting, layout authoring
```

## License

AGPL-3.0. You can use, modify, and self-host this freely; if you run a modified version as a network service, you have to offer its source. There is no CLA — contributions are accepted under the same license.

The "Powered by openembedui" footer is **not** a license term. You can remove it; we just ask that you don't.
