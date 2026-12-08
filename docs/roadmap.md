# Roadmap

Small scope, honestly stated. Everything here is best-effort; there is no SLA.

## Shipped in v0.1.0

- Public repository under AGPL-3.0, no CLA.
- Architecture, self-hosting, and layout-authoring documentation.
- `pnpm dx:contrib` — zero-account contributor path (fixture data, no database, no OAuth).
- Marketing copy and claims reconciled with what actually ships: 7 layouts, measured bundle sizes, no npm package, no `DEPLOY_MODE` guard that did not exist.

## Next

- Install recipes for Hugo, Jekyll, and 11ty (the three targets still marked "soon").
- Community layout PRs — in-tree, reviewed, held to the bundle budgets.
- A few more theme presets, if they earn their bundle size.

## Not planned

- **npm package.** The published surface is the `<script>` tag and the static export. Versioning a renderer API is a compatibility promise this project cannot keep.
- **Docker image.** The stack targets Workers + Vercel + Turso; a container would be a second deployment story to maintain.
- **New sync sources** (issues, commits, releases). PRs are the product.
- **Paid tiers, teams, or org accounts.** One user, one account, no billing.
- **Signup caps.** The hosted instance is open; if it ever becomes a burden it gets public notice and a migration path, not a paywall.
