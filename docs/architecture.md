# Architecture

How the pieces fit, and why they are shaped this way.

## Shape of the system

| Workspace | Role | Runtime |
|---|---|---|
| `apps/dashboard` | Widget builder, OAuth, contribution editing, public embed route, OG images | Vercel (Next.js 16, React 19) |
| `apps/embed-api` | Public embed API + serves `widget.js` | Cloudflare Worker (Hono) |
| `packages/widget` | The thing that runs on other people's sites | Browser (Preact, Shadow DOM) |
| `packages/widget-components` | Layouts, PR card, theme tokens — shared by dashboard and widget | React + Preact |
| `packages/db` | Drizzle schema, embed query, origin matching | libSQL/Turso |
| `packages/types` | Shared types, presets, validation, URL safety | Isomorphic |
| `packages/ui` | Dashboard-only UI primitives | React |

The renderer is deliberately decoupled from the backend: `packages/widget` never imports the database or the dashboard. It fetches a JSON payload and renders it. That is what makes both the static export and the public Worker possible.

## Request flow (live mode)

1. A page includes `<script src="…/widget.js" data-widget-id="abc">`.
2. The bundle creates a shadow root, injects its CSS as a `<style>` element, and mounts into it.
3. It fetches `{baseUrl}/api/embed/abc`.
4. The Worker (or the dashboard route) resolves the widget, checks `isPublic`, loads the owner's contributions ordered by `mergedAt` desc, applies `selectedPRs` then `maxItems`, and normalizes the config.
5. Origin check: `matchesAllowlist(origin, widget.allowedOrigins)`. Failure → `403` with no payload and no `Access-Control-Allow-Origin`.
6. Success → JSON with `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`, `Access-Control-Allow-Origin` echoed, `Vary: Origin`.
7. The renderer applies theme tokens as CSS custom properties inside the shadow root and renders the selected layout.

The dashboard route (`apps/dashboard/src/app/api/embed/[widgetId]/route.ts`) and the Worker (`apps/embed-api/src/index.ts`) are mirrors of the same contract. Change both or neither.

## Static mode

`packages/widget` also accepts `data-src="/widget-data.json"`. The payload has the same shape as the API response, so the renderer does not care which mode it is in. `pnpm export:widget` generates `widget.js`, `widget-data.json`, and `.embed-manifest.json` from the database — useful when you want cacheable, zero-runtime embeds.

## Data model

```
users ──┬── sessions
        ├── accounts        (better-auth OAuth tokens)
        ├── widgets ──── embeds
        └── contributions
```

- `widgets.config` is JSON typed as `WidgetConfig` (layout, preset, overrides, repos, maxItems, selectedPRs, titleOverrides).
- `contributions` holds one row per merged PR, plus user-authored fields (`titleOverride`, `description`, `blogUrl`, `blogOpenInNewTab`, `labels`).
- Every table has `deletedAt`; queries filter soft-deleted rows.
- `account_deletions` is an audit row written when an account is deleted.

Contribution sync uses the GitHub GraphQL API with the signed-in user's token:

```
is:pr is:merged is:public author:{username} archived:false
```

The upsert deliberately omits user-authored columns so edits survive a re-sync.

## Payload contract

`getEmbedPayload()` in `packages/db/src/queries/embed.ts` is the single serializer. It:

- refuses non-public or deleted widgets,
- applies `selectedPRs` and `maxItems` **server-side**,
- strips `preset`, `repos`, `selectedPRs`, and `maxItems` from the shipped config,
- ships only `layout`, `titleOverrides`, and a fully resolved `themeOverrides` token map,
- never includes user profile fields.

The renderer is therefore not trusted with filtering decisions, and the payload does not leak the builder's private state.

## Theming

Five presets (`default`, `neutral`, `violet`, `rose`, `mono`), each with light and dark values for six tokens:

```
--color-background  --color-foreground  --color-card
--color-border      --color-brand       --color-muted
```

Overrides are validated as OKLCH on write (`sanitizeOverrides`) and injected into the shadow root as `:host`/`.dark` custom properties. Theme detection order: explicit `data-theme` → host page classes/attributes → `localStorage.theme` → `prefers-color-scheme`. It also listens for `postMessage({ type: 'oe-theme', theme })`.

## Renderer bundles

`packages/widget/build.mjs` emits nine artifacts:

| Artifact | Purpose | Budget (gzip) |
|---|---|---|
| `widget.js` | All layouts, IIFE, dynamic imports inlined | 25 KB (actual ~18 KB) |
| `widget-<layout>.js` × 7 | One layout each, IIFE | 22 KB (actual ~14 KB) |
| `index.mjs` | ESM, Preact external | 11 KB |

Budgets are enforced by `scripts/check-bundle-size.mjs` in `pnpm build:widget`. The IIFE global is `OpenEmbedUI`, exposing `mount(element, options)` and `unmount(element)`.

Per-layout bundles exist so a static-site user can ship only the layout they use. They import `bootWithLayout()` and never pull in `layout-map.ts`.

## Security model

- **Origin allowlist, default-deny.** Exact origins, `*.example.com` wildcards (apex excluded), and `http://localhost:*`. Max 20 entries per widget.
- **Neutral errors.** `403` says the widget is unavailable on this site; `404` says not found. Neither confirms what exists.
- **`Vary: Origin` on every embed response** so the edge cache cannot serve one origin's response to another.
- **Rate limits at the edge** (Worker): 300 req/min/IP and 1000 req/min/widget, applied before any database work.
- **URL sanitization** in the renderer: `safeHref` / `safeImgSrc` allow only http(s).
- **Origin checks are re-done on the dashboard route**, not just the Worker, so self-hosting without the Worker is still safe.

## Edge constraints

Everything in `apps/embed-api`, `packages/db`, and `packages/types` must run on Workers:

- no `fs`, `path`, `child_process`, `net`, `stream`
- no `import … from 'crypto'` — use global `crypto`
- no per-process mutable state in request handlers
- database access over HTTP (libSQL), not a local file, in production
