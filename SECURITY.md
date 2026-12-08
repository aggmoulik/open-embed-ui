# Security Policy

## Supported versions

There are no versioned releases yet. Fixes land on `main`, and the hosted instance tracks `main`. If you self-host, track `main` or pin a commit.

## Reporting a vulnerability

Please use GitHub's private vulnerability reporting: **Security → Report a vulnerability** on this repository. Do not open a public issue.

Include the affected route or package, reproduction steps, and impact. Best-effort response, no SLA — this is a side project, not a company.

## What is worth reporting

- An origin-allowlist bypass: a site not on a widget's `allowedOrigins` successfully reading its embed payload.
- Cross-site scripting through contribution fields (`title`, `titleOverride`, `description`, `blogUrl`, labels) or theme overrides.
- Disclosure of data from widgets that are not public (`isPublic = false`), or of another user's contributions.
- Authentication or session flaws in the dashboard (better-auth, GitHub OAuth).
- SQL injection or unsafe query construction in `packages/db`.
- Rate-limit bypass on the public Worker.

## By design, not vulnerabilities

- **Embedded contribution data is public.** Widgets render merged PRs from public repositories, and the payload is served with permissive CORS to allowlisted origins. That data is already public on GitHub.
- **The watermark is removable.** It is a courtesy, not a license term.
- **`data-src` fetches a URL you choose.** Static mode loads a JSON file from wherever you point it; that is the user's own trust decision.
- **Error responses are deliberately vague.** `403` says the widget is unavailable on that site; it does not confirm whether a widget ID exists.
- **Denial of service against your own self-hosted instance** with your own credentials.

## Defensive notes for self-hosters

- `allowedOrigins` is default-deny: a widget with no entries returns `403` everywhere.
- Set `TURSO_AUTH_TOKEN` in production; never ship a local `file:` database.
- Keep `BETTER_AUTH_SECRET` at 256 bits of entropy and unique per environment.
- Deploy the Worker with its rate limits enabled (`wrangler.jsonc`), and do not remove them.
