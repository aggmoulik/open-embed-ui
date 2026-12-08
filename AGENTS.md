# Project Workflow Rules

## Worktree Rules
- ALL work happens in worktrees — use `isolation: worktree` for the Agent tool
- NEVER run `git checkout -b` or `git branch` — worktrees create their own branches
- Worktree names MUST be descriptive: `feat/widget-preview`, `fix/hydration-mismatch`
- NEVER auto-commit in worktrees — wait for the user to say "commit"
- NEVER work directly on main — main is read-only except for merges

## Worktree → Branch Workflow
- After work is done in a worktree: commit changes, then remove the worktree
- This frees the branch so the user can `git checkout <branch>` in the main repo for testing
- NEVER delete the branch — only remove the worktree to release the lock
- NEVER auto-merge a branch into main — wait for the user to explicitly say "merge"
- When the user says "merge": merge the branch to main, then delete the branch

## Worktree Tracking
- On session start: run `git worktree list` and report all pending worktrees
- On session end or when asked: report branches pending merge (check `git branch` too, not just worktrees)

## Branch Rebasing
- Before merging ANY branch to main: check if the branch base matches main HEAD
- If the branch is behind main: `git rebase main <branch>` BEFORE merging
- Command: `git log --oneline main..<branch> && git merge-base main <branch>` — if merge-base != main HEAD, rebase first

## Documentation Rules
Two audiences, two locations. Do not mix them.

**Public (`docs/`, committed):** written for people who clone the repo.
```
docs/
├── README.md          ← index
├── architecture.md    ← how the system works
├── self-hosting.md    ← Turso + OAuth + Vercel + Worker
├── layouts.md         ← layout contract + contribution steps
└── roadmap.md         ← shipped / next / not planned
```

**Private (`.internal/`, gitignored, never committed):** PRDs, session logs, decision journals, build-in-public drafts. If it reads like a diary, it goes here.

- Update public docs in the same change as the behavior they describe.
- Every number in public copy must be measured, not estimated. Re-run `pnpm build:widget` before touching a bundle-size claim.

## Monorepo Structure
```
apps/dashboard              — Next.js dashboard (React 19)
apps/embed-api              — Cloudflare Worker: public embed API + widget.js
apps/preview                — Standalone preview app (Vite + Preact), no backend
packages/db                 — Drizzle schema + client + embed query (Turso)
packages/types              — Shared types, theme presets, validation
packages/ui                 — Shared shadcn/ui components (dashboard only)
packages/widget             — Embeddable widget (Preact + Shadow DOM)
packages/widget-components  — Layouts, PRCard, theme tokens (React + Preact safe)
packages/tsconfig           — Shared TypeScript configs
```

## Key Commands
```
pnpm dev            — Dashboard dev server (:3000), needs db:push
pnpm dx             — install + db:push + db:seed (full-stack setup)
pnpm dx:contrib     — build widget + preview at :4173, NO database or OAuth needed
pnpm build          — Build all packages (turbo)
pnpm build:widget   — Build widget + copy to dashboard/public + bundle-size check
pnpm preview        — Preview app dev server (:4173)
pnpm db:push        — Push schema to local DB
pnpm export:widget  — Static export: widget.js + widget-data.json
pnpm ui:add <name>  — Add a shadcn component to packages/ui
```

## Identity & Public Copy
- Brand: `openembedui`. Repo: `openembedui`. Package scope: `@openembedui/*`. CSS/class prefix: `oe-`. IIFE global: `OpenEmbedUI`. Worker: `openembedui-api`.
- License: AGPL-3.0, single license, inbound = outbound, **no CLA**. Do not add license headers or relicense terms without the owner's explicit instruction.
- The "Powered by openembedui" watermark is a courtesy, not a license term. Never describe it as enforceable.
- Public copy must be true. Known traps: layout count (7), npm package (not published), `DEPLOY_MODE` (removed — do not reintroduce it in docs), Worker bundle (~100 KB gzipped, not <100 KB).

## Cloudflare Deployment Compatibility
Target platform is Cloudflare Workers + Pages. Every new feature MUST be compatible.
- NEVER `import { ... } from 'crypto'` — use `crypto.randomUUID()` or `crypto.getRandomValues()`
- NEVER use Node.js-only modules: `fs`, `path`, `child_process`, `net`, `dns`, `stream`
- NEVER create global mutable singletons in API routes (Workers are stateless per-request)
- NEVER use local file paths in production code (`file:./local.db` is dev-only)
- ALWAYS check new dependencies support edge runtimes before adding
- ALWAYS use HTTP-based database connections for production

## UI Component Rules
- NEVER manually create shadcn components — always use `pnpm ui:add <component>`
- After running `pnpm ui:add`, fix imports: replace `@/lib/utils` → `../lib/utils` in generated files
- Components use `radix-ui` (unified package), NOT `@base-ui/react`
- Export new components from `packages/ui/src/index.ts` if they need barrel export
- Dashboard imports: `import { X } from '@openembedui/ui/components/x'`
