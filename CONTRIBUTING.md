# Contributing

Thanks for taking a look. This is a side project with a small maintenance budget: best-effort reviews, no SLA, and the maintainer has the final say on architecture. Bug reports and layout contributions are genuinely welcome.

## The zero-account setup

You do **not** need Turso, a GitHub OAuth app, Vercel, or Cloudflare to work on layouts, styles, or widget rendering.

```bash
pnpm install       # Node 20.9+ and pnpm 10
pnpm dx:contrib    # builds the widget and starts the preview at http://localhost:4173
```

That serves the renderer against a static fixture — `apps/preview/public/fixtures/demo.json`. Edit a layout in `packages/widget-components/src/layouts/`, then re-run `pnpm dx:contrib` (the widget is a ~1s build; there is no hot reload for the bundle).

Preview URLs:

```
http://localhost:4173/                                   # fixture data
http://localhost:4173/?id=WIDGET_ID&baseUrl=http://localhost:3000   # live data
```

Live-data mode needs the full stack — see [`docs/self-hosting.md`](docs/self-hosting.md) or `pnpm dx`.

## Adding a layout

See [`docs/layouts.md`](docs/layouts.md). Short version: create the component, export it, register it in `layout-map.ts`, add it to the `WidgetLayout` union, add an entry in `packages/widget/src/entries/`, and add the slug to `PER_LAYOUT_ENTRIES` in `packages/widget/build.mjs`. The gzipped bundle-size check (`pnpm build:widget`) is the acceptance test.

## Before you open a PR

```bash
pnpm lint
pnpm build:widget       # also runs the gzipped bundle-size budget check
pnpm --filter @openembedui/dashboard exec tsc --noEmit
```

Guidelines:

- Keep changes focused. One layout or one fix per PR.
- No new runtime dependencies without an issue first. The renderer ships to other people's sites.
- `packages/widget-components` must stay React-only-dependency-free (no `lucide-react`, no `radix-ui`, no `next/*`) — it is compiled for both React and Preact.
- Respect the gzip budgets in `scripts/check-bundle-size.mjs`. If a layout needs more budget, say why in the PR.
- Public-facing copy must be true. If you change a number, measure it.

## Licensing

Contributions are accepted under **AGPL-3.0**, inbound = outbound. There is no CLA and no copyright assignment. By opening a PR you agree your contribution is licensed under the same terms as the project.

## Maintainership

- BDFL: architectural decisions and merges are the maintainer's call.
- Reviews are best-effort. If a PR sits for a while, a polite ping is fine.
- If your employer restricts AGPL contributions, an issue describing the problem is just as useful as a PR.

## Security

Do not open a public issue for a vulnerability. See [`SECURITY.md`](SECURITY.md).
