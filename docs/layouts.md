# Writing a layout

A layout is a plain component that takes contributions and returns markup. Everything renders inside a Shadow DOM with Tailwind utilities compiled against the widget's own CSS.

## The contract

```ts
interface LayoutProps {
  contributions: Contribution[];
  titleOverrides?: Record<string, string>;
}
```

`Contribution` is `BaseContribution` from `@openembedui/types`:

```ts
id, title, titleOverride, url, repo, repoOwner, repoName, mergedAt,
additions, deletions, changedFiles,
description?, blogUrl?, blogOpenInNewTab?, labels?
```

Rules that follow from that:

- Render `c.titleOverride || titleOverrides?.[c.id] || c.title` — the owner may rename a PR in the builder.
- Do not assume `description`, `blogUrl`, or `labels` exist.
- Always render an empty state. `contributions` can be empty.
- Round-trip every URL through `safeHref` / `safeImgSrc` before rendering it.

## Start from a real layout

`packages/widget-components/src/layouts/ListLayout.tsx` is the smallest complete example. Most layouts compose `PRCard`:

```tsx
import { PRCard } from '../PRCard';

export function MyLayout({ contributions, titleOverrides }: LayoutProps) {
  if (contributions.length === 0) return <Empty />;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {contributions.map((c) => (
        <PRCard key={c.id} contribution={c} titleOverride={titleOverrides?.[c.id]} />
      ))}
    </div>
  );
}
```

`PRCard` props: `contribution`, `compact`, `titleOverride`, `showDescription`, `showLabels`, `uniform`.

## Adding one to the widget

Six places, all small:

1. **Component** — `packages/widget-components/src/layouts/MyLayout.tsx`
2. **Export** — add it to `packages/widget-components/src/index.ts`
3. **Type** — add the slug to `WidgetLayout` in `packages/types/src/index.ts`
4. **Resolver** — add it to `importMap` and `exportNames` in `packages/widget/src/layout-map.ts`
5. **Entry** — create `packages/widget/src/entries/my-layout.ts`:
   ```ts
   import { bootWithLayout } from '../boot';
   import { MyLayout } from '@openembedui/widget-components';
   bootWithLayout('my-layout', MyLayout);
   ```
6. **Build** — add `'my-layout'` to `PER_LAYOUT_ENTRIES` in `packages/widget/build.mjs`

Then, so it is selectable in the builder:

7. `apps/dashboard/src/lib/layouts.ts` — add `{ value, label, icon }`
8. `apps/dashboard/src/app/(marketing)/_components/layout-gallery.tsx` — add a mini-preview

## Preview it

```bash
pnpm dx:contrib
```

The preview serves the built bundle against `apps/preview/public/fixtures/demo.json`. To exercise your layout, temporarily set `widget.config.layout` in that fixture to your slug, or edit `packages/widget/dev/widget-data.sample.json` and re-copy it.

There is no hot reload for the bundle — re-run `pnpm dx:contrib` after editing a layout (the widget build is roughly a second).

## Styling rules

- Tailwind utilities only, with the token names already registered: `bg-background`, `text-foreground`, `bg-card`, `border-border`, `text-muted-foreground`, `bg-muted`, `text-brand`, plus `text-violet`, `text-warn`, `text-danger`.
- Dark mode is class-based: `.oe-widget.dark`. Use `dark:` variants.
- Layouts must survive a 300 px column. Test the mobile viewport in the toolbar.
- No React-only dependencies (`lucide-react`, `radix-ui`, `next/*`). This package is compiled for both React 19 and Preact 10. Icons live in `packages/widget-components/src/icons.tsx`.
- Do not import from `packages/db`, `packages/ui`, or `apps/*`.

## Budgets

The per-layout IIFE budget is 22 KB gzipped (currently ~14 KB) and the per-layout shared chunk is 3 KB. `pnpm build:widget` fails the build if a budget is exceeded — that check is the acceptance test for a layout PR.

## Theme tokens

Users can override six tokens per theme:

```
--color-background  --color-foreground  --color-card
--color-border      --color-brand       --color-muted
```

Values are validated as OKLCH and injected as CSS custom properties on the shadow root, so a layout must never hard-code a colour. If you need a new token, add it to `ThemeTokenKey` in `packages/types/src/index.ts`, every preset in `theme-presets.ts`, and the widget CSS — that is a public API change and worth an issue first.
