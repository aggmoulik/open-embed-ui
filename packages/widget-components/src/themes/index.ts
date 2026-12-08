// Re-export from @openembedui/types so the dashboard's existing
// `import { PRESETS, resolveThemeTokens } from '@openembedui/widget-components'`
// keeps working, while the actual data + helper live in `types` (no React
// deps) so server-side code (embed payload normalization in @openembedui/db)
// can also use it without pulling React/Preact in.
export { PRESETS, resolveThemeTokens } from '@openembedui/types';
export type { ThemePreset } from '@openembedui/types';
