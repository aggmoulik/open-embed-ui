# @openembedui/widget

The embeddable renderer. Renders merged GitHub pull requests inside a Shadow DOM from a JSON payload — either fetched from an API or loaded from a static file.

**This package is not published to npm.** The supported install is the `<script>` tag served by an instance of the dashboard or the embed Worker, or a bundle built from source. See the [root README](../../README.md).

- Preact 10, Shadow DOM style isolation
- 7 layouts, light/dark/system themes
- ~18 KB gzipped for the all-layouts bundle; 13.6–16.4 KB gzipped per single-layout bundle

## Usage

### Live API

```html
<script
  async
  src="https://your-instance.example/widget.js"
  data-widget-id="abc123"
  data-theme="system"
></script>
```

The widget fetches `https://your-instance.example/api/embed/abc123`.

### Static JSON

```html
<script
  async
  src="/embed/widget.js"
  data-src="/embed/widget-data.json"
  data-theme="system"
></script>
```

`widget-data.json` has the same shape as the API response. Generate it with `pnpm export:widget` from the repository root.

### Attributes

| Attribute | Required | Description |
|---|---|---|
| `src` | yes | URL to the widget bundle |
| `data-widget-id` | one of | Widget ID; fetches `${origin}/api/embed/${id}` |
| `data-src` | one of | URL to a static payload; ignores `data-widget-id` |
| `data-theme` | no | `light` · `dark` · `system` (default) |
| `data-mount` | no | Selector of an element to mount into. Omitted → a `<div>` is inserted next to the script |

### Origin allowlist

Every widget declares which origins may embed it, and the API is default-deny: a widget with no configured origins returns `403` everywhere. Configure origins in the widget editor. Wildcard subdomains (`*.example.com`) are supported; the apex is not.

### Theming

The host page can drive the theme by dispatching a message:

```js
window.postMessage({ type: 'oe-theme', theme: 'dark' }, '*');
```

Without it, the widget follows `data-theme`, then the host page's `.dark` class / `data-theme` attribute, then `localStorage.theme`, then `prefers-color-scheme`.

### Programmatic API

The IIFE exposes `OpenEmbedUI`:

```js
OpenEmbedUI.mount(document.querySelector('#host'), {
  widgetId: 'abc123',
  baseUrl: 'https://your-instance.example',
  theme: 'system',
});

OpenEmbedUI.unmount(document.querySelector('#host'));
```

## Build outputs

`pnpm --filter @openembedui/widget build` emits nine artifacts to `dist/`:

| File | Contents |
|---|---|
| `widget.js` | All layouts, IIFE, one self-contained file |
| `widget-<layout>.js` × 7 | One layout each, IIFE |
| `index.mjs` + chunks | ESM, Preact external, with type declarations |

Gzipped budgets are enforced by `scripts/check-bundle-size.mjs` in `pnpm build:widget`. See [`docs/layouts.md`](../../docs/layouts.md) for the layout contract.

## License

AGPL-3.0.
