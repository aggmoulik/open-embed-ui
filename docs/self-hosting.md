# Self-hosting

Self-hosting is documented rather than one-click. The full stack needs four things:

| What | Why | Free tier? |
|---|---|---|
| [Turso](https://turso.tech) database | Widgets, contributions, sessions | yes |
| GitHub OAuth app | Sign-in and PR sync | yes |
| [Vercel](https://vercel.com) project | Dashboard + `/api/embed` | yes (hobby) |
| [Cloudflare](https://workers.cloudflare.com) account | Public embed Worker + `widget.js` | yes |

You can skip the Worker entirely: the dashboard also serves `/widget.js` and `/api/embed/:id`. The Worker exists so the public API can be served from the edge with its own rate limits.

Requirements: Node 20.9+, pnpm 10.

---

## 1. Clone and configure

```bash
git clone https://github.com/aggmoulik/openembedui
cd openembedui
pnpm install
node scripts/setup-env.mjs   # copies .env.example → .env for db + dashboard
```

## 2. Create the database

```bash
turso db create openembedui
turso db show openembedui --url          # libsql://openembedui-<org>.turso.io
turso db tokens create openembedui       # long-lived token
```

Put both values in **two** files:

- `packages/db/.env` — used by `db:push`, the seed script, and `export:widget`
- `apps/dashboard/.env` — used by the Next.js app at runtime

```bash
TURSO_DATABASE_URL=libsql://openembedui-<org>.turso.io
TURSO_AUTH_TOKEN=...
```

For local-only development you can leave both as `file:...` and skip Turso entirely.

## 3. Create a GitHub OAuth app

<https://github.com/settings/applications/new>

- **Homepage URL**: `http://localhost:3000` for dev, then your production URL
- **Authorization callback URL**: `<BETTER_AUTH_URL>/api/auth/callback/github`

Set:

```bash
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
BETTER_AUTH_SECRET=$(openssl rand -base64 32)
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 4. Create the schema

```bash
pnpm db:push
```

Optionally seed demo data (two fake users, a set of merged PRs):

```bash
pnpm db:seed
```

## 5. Run it locally

```bash
pnpm dev        # dashboard at :3000
```

Sign in with GitHub, sync your contributions, build a widget. Add `http://localhost:3000` (or whatever origin you are testing from) to the widget's allowed origins, or the embed API will return `403` — it is default-deny.

## 6. Deploy the dashboard

Import the repository into Vercel and set **Root Directory** to `apps/dashboard`. `apps/dashboard/vercel.json` already defines the monorepo build command (it builds the widget first, then the dashboard) and restricts deployments to `main`.

Set these environment variables in Vercel:

```
TURSO_DATABASE_URL
TURSO_AUTH_TOKEN
GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET
BETTER_AUTH_SECRET
BETTER_AUTH_URL=https://your-domain
NEXT_PUBLIC_APP_URL=https://your-domain
```

Update the GitHub OAuth callback URL to `https://your-domain/api/auth/callback/github`.

## 7. Deploy the embed Worker (optional but recommended)

```bash
cd apps/embed-api
pnpm exec wrangler login
pnpm exec wrangler secret put TURSO_DATABASE_URL
pnpm exec wrangler secret put TURSO_AUTH_TOKEN
pnpm --filter @openembedui/embed-api run deploy
```

The deploy script copies the built widget into `apps/embed-api/public/` so the Worker can serve `/widget.js` from its assets binding. Edit the worker name in `apps/embed-api/wrangler.jsonc` if `openembedui-api` is taken.

Point your embed snippets at whichever host serves `/widget.js`:

```html
<script async src="https://your-worker.workers.dev/widget.js" data-widget-id="…"></script>
```

Keep the rate limit bindings in `wrangler.jsonc`. They are the difference between a widget and a bandwidth amplifier.

## 8. Static embeds (no runtime at all)

If you do not want an API serving your widget, export it at build time:

```bash
pnpm export:widget --widget-id <id> --out ./public/embed
```

That writes:

```
public/embed/widget.js
public/embed/widget-data.json
public/embed/.embed-manifest.json
```

```html
<script async src="/embed/widget.js" data-src="/embed/widget-data.json"></script>
```

Re-run the export (for example in CI) to refresh the data. No database, auth, or Worker is involved at request time.

---

## Upgrades

```bash
git pull
pnpm install
pnpm db:push     # apply schema changes
pnpm build:widget
```

## Operational notes

- Keep `BETTER_AUTH_SECRET` stable; rotating it invalidates every session.
- Back up the Turso database before schema changes.
- **AGPL-3.0 applies to your deployment.** If you run a modified version as a public network service, section 13 requires you to offer its source to users. Most self-hosters satisfy this by linking back to their fork.
- The hosted instance is offered as-is for 24 months from launch, with 90 days' notice and an `export:widget` migration path if it ever shuts down. Self-hosting means you never depend on that.
