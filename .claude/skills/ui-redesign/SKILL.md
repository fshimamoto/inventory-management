---
name: ui-redesign
description: Redesign this Vue 3 app's UI into a modern SaaS-style interface with a collapsible vertical sidebar on the left instead of the top nav bar, design tokens, consistent spacing and a polished professional look. Use when asked to redesign the UI, replace the top navigation with a sidebar, or standardize spacing and styling across views.
---

# UI Redesign: SaaS-style sidebar layout

Turn the current top-navigation layout of `client/` into a modern SaaS shell: a vertical sidebar on the left, a slim page bar above the content, and a single set of design tokens used everywhere.

This skill changes **presentation only**. Do not change data loading, filters logic, API calls or routes.

## Hard rules

- **Delegate `.vue` work to the `vue-expert` subagent.** Project rule: any time a `.vue` file is created or significantly modified, use the Task/Agent tool with `subagent_type: "vue-expert"`. Give it the relevant sections of this skill as its brief.
- **Do not touch** `server/`, `server/data/*.json` or API contracts.
- **No emojis in the UI.** Icons are inline SVG. Do not add an icon library or any new dependency.
- **Keep i18n.** Every user-visible string goes through `t()`. New strings must be added to both `client/src/locales/en.js` and `ja.js`.
- **Unique `v-for` keys** (`route.path`, `sku`, `month`, ...). Never the array index.
- **Do not commit** `client/package-lock.json` and do not edit `client/.npmrc`. The repository is public: no credentials or internal hostnames.
- Add a short comment for any non-obvious logic (breakpoint handling, `localStorage` restore, forced collapse on narrow screens).

## Workflow

### 1. Audit (read-only)

Read and summarize:

- `client/src/App.vue`: current shell (`.top-nav`, `.nav-container`, `.nav-tabs`, `.main-content`) and the global styles (`.card`, `.stat-card`, `.badge`, `table`, `.page-header`, `.loading`, `.error`).
- `client/src/main.js`: the route list (this is the source of truth for sidebar items).
- `client/src/components/FilterBar.vue`, `ProfileMenu.vue`, `LanguageSwitcher.vue`.
- The `<style>` block of each view and modal. List hard-coded colors, paddings, radii and shadows that should become tokens.

Known findings to handle:

- The "Reports" nav link in `App.vue` has hard-coded text. Add a `nav.reports` key and use `t()`.
- Every view/component has its own `<style>` block (only `Backlog.vue` has none), so migration is file by file.
- `ProfileMenu` currently opens downward from the top bar. In the sidebar footer it must open upward (or sideways when collapsed).

### 2. Design tokens

Define them once, in a `:root` block at the top of the global `<style>` in `App.vue`. Keep the project palette (slate/gray) and status colors.

```css
:root {
  /* Color */
  --color-text: #0f172a;
  --color-text-muted: #64748b;
  --color-border: #e2e8f0;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-primary: #2563eb;
  --color-primary-soft: #eff6ff;
  --color-success: #059669;
  --color-info: #2563eb;
  --color-warning: #ca8a04;
  --color-danger: #dc2626;

  /* Spacing: 4px scale */
  --space-1: 0.25rem;  --space-2: 0.5rem;   --space-3: 0.75rem;
  --space-4: 1rem;     --space-5: 1.25rem;  --space-6: 1.5rem;
  --space-8: 2rem;

  /* Shape and depth */
  --radius-sm: 6px;  --radius-md: 10px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);

  /* Sidebar (dark slate by default; change only these to re-theme it) */
  --sidebar-bg: #0f172a;
  --sidebar-text: #cbd5e1;
  --sidebar-text-muted: #94a3b8;
  --sidebar-active-bg: rgba(37, 99, 235, 0.18);
  --sidebar-border: #1e293b;

  /* Layout */
  --sidebar-w: 240px;
  --sidebar-w-collapsed: 72px;
  --pagebar-h: 64px;
  --content-max: 1600px;
  --transition: 0.2s ease;
}
```

Rules for using tokens:

- Spacing values come only from `--space-*`. No new one-off paddings or margins.
- Replace repeated hex colors with the matching token. Leave one-off chart colors (SVG fills) alone unless they duplicate a token.
- Keep the existing global classes (`.card`, `.badge`, ...) and point them at tokens instead of renaming them, so views keep working.

### 3. Shell layout

In `App.vue`:

- Replace the column-flex `.app` with a two-column grid: `sidebar | main column`.
- Remove `.top-nav`, `.nav-container` and `.nav-tabs` (markup and CSS).
- Main column: sticky **page bar**, then `<main class="main-content">` with `<router-view />`.
- The sidebar width follows the collapsed state through a class on `.app` (for example `.app.sidebar-collapsed`), animated with `var(--transition)`.
- Keep `ProfileDetailsModal` and `TasksModal` mounted at the root, unchanged.

### 4. Sidebar

**`client/src/composables/useSidebar.js`** (singleton, same pattern as `useFilters.js`):

- `collapsed` (ref, restored from `localStorage` key `sidebar-collapsed`, persisted on change)
- `isNarrow` (ref, kept in sync with `matchMedia('(max-width: 1023px)')`) and `isCollapsed` (computed: `collapsed || isNarrow`)
- `toggleCollapsed()`
- Guard `localStorage` access (private mode can throw).

**`client/src/components/AppSidebar.vue`**:

- Top: logo and subtitle (`t('nav.companyName')`, `t('nav.subtitle')`). When collapsed, show only a compact mark (first letter or an inline SVG mark).
- Middle: one `<router-link>` per route in `main.js` (`/`, `/inventory`, `/orders`, `/spending`, `/demand`, `/reports`), each with an inline SVG icon (24x24 viewBox, `stroke="currentColor"`, `aria-hidden="true"`) and a label from `t('nav.*')`.
- Bottom: `ProfileMenu`, then the collapse button (chevron SVG that rotates).
- Active link: soft primary background plus a 3px primary bar on the left edge; set `aria-current="page"`.
- Collapsed: labels hidden visually, links keep an `aria-label` and `title`.
- Visible focus ring on every interactive element (`:focus-visible`).
- Scroll inside the nav list if the viewport is short; the footer stays pinned.

**Responsive behavior (below 1024px):**

- The sidebar stays in the grid but is forced into the 72px icons-only mode. No drawer, no overlay, no hamburger button.
- Implement with `matchMedia('(max-width: 1023px)')` in `useSidebar.js` (`isNarrow`); the effective state is `isCollapsed = collapsed || isNarrow`. The collapse button is hidden while `isNarrow` is true, and the saved preference is left untouched so it applies again on wide screens.
- Icons-only items keep `title` and `aria-label` so they stay understandable.

### 5. Page bar

A slim sticky bar (`height: var(--pagebar-h)`) at the top of the main column, with a white surface and a bottom border:

- Left: the existing `FilterBar`, restyled as a compact single row of labeled selects (wrapping on small screens). Do not change its v-model bindings or the `useFilters` state.
- Right: `LanguageSwitcher`.
- No page title in the bar: each view already renders its own `.page-header` `h2`, so a title here would be duplicated. Only add one if the views stop rendering theirs.

### 6. Migrate views and components

For each file in `client/src/views/` and `client/src/components/`:

1. Replace hard-coded colors, radii, shadows and spacing with tokens.
2. Align page headers (`.page-header`), cards, stat grids and tables to one rhythm: `--space-6` between sections, `--space-5` card padding, `--space-4` inside dense blocks.
3. Make sure modals still sit above the sidebar (check `z-index`: sidebar < page bar < modals).
4. Do not alter script logic.

Do the migration in small batches (shell first, then one view at a time) and verify in the browser between batches.

## Dark mode (light/dark switch)

Add this on top of the token system above. Dark mode only works if **no neutral color is hard-coded anywhere**, so migrate views and modals too, not just the shell.

### Token contract

- `:root` in `App.vue` is the light theme. `[data-theme="dark"]` overrides the **same token names** and sets `color-scheme: dark` (light sets `color-scheme: light`).
- Beyond the base tokens, define a token for every neutral role the views use: surfaces (`--color-surface`, `--color-surface-subtle`, `--color-surface-hover`, `--color-surface-raised` for modals and dropdowns, `--color-input-bg`), text levels (`--color-text`, `-secondary`, `-muted`, `-faint`, `--color-on-accent`), borders (`--color-border`, `-strong`, `-subtle`, `-hover`, `--color-input-border`), chart structure (`--color-track`, `--color-track-strong`), `--color-overlay` (modal scrim), `--color-focus`, `--focus-ring` and `--shadow-sm|md|lg|xl`.
- Semantic colors: keep the hue in both themes. Provide `*-soft`/`*-ink` pairs for chips, `*-surface`/`*-border` pairs for tinted panels, and `--color-chart-*` for fills only.
- **Colored text is not a chart fill.** Saturated chart hexes (`#10b981`, `#f59e0b`, `#ef4444`) fail 4.5:1 on white. Text uses `--color-success|info|warning|danger`; `--color-chart-*` is only for fill, stroke, legend dots and bars. Primary as text or link uses `--color-primary-ink` (lighter in dark).
- Dark layering: `--color-surface-raised` (modals, dropdowns) is lighter than `--color-surface` (cards). Inner panels in modals use `--color-surface-subtle`. Table headers and row hover never use `--color-bg`.
- Keep the sidebar dark in both themes, using its own `--sidebar-*` tokens (a bit darker than the page in dark mode).
- No `transition` on `body`/root background: it causes a flash.

### Runtime

- **`client/src/composables/useTheme.js`** (singleton like `useSidebar.js`): `theme` (`'light' | 'dark'`), `toggleTheme()`. Initial value is `localStorage['theme']` (guarded with try/catch), otherwise `matchMedia('(prefers-color-scheme: dark)')`. Without a manual choice it follows system changes live; once the user toggles, persist the choice and stop following. Apply it with `document.documentElement.dataset.theme`.
- **`client/index.html`**: a tiny inline script in `<head>`, before the module script, that sets `dataset.theme` from the same sources, so there is no flash of the wrong theme. Keep it in sync with `useTheme.js`.
- **`ThemeToggle.vue`**: icon button (moon in light mode, sun in dark mode, inline SVG), same size and style as `LanguageSwitcher`, `aria-label` and `title` from `t('theme.switchToDark'|'theme.switchToLight')`. Place it in the page bar next to the language switcher. Add the keys to `en.js` and `ja.js`.

### Migrating views and modals

- Neutrals (backgrounds, text, borders, tracks, hover, tables, inputs) become `var(--token)`. No hex, `rgb()`, `white` or `black` outside the token blocks, except semantic chart colors that have no token (justify each one).
- SVG: replace neutral presentation attributes (`stroke="#e2e8f0"`) with `:style`/classes using `var(...)`. JS color constants and `:style` objects take `'var(--token)'` strings.
- This is mechanical and file-disjoint, so run one `vue-expert` agent per group of files (for example Dashboard; Spending/Reports/Demand; Inventory/Orders/Backlog and their modals; the other modals) **after** the token table is final. Hand each agent the full token table and these rules.

### Dark-mode verification

For every route and every modal, in both themes:

1. Toggle changes the theme instantly and survives a reload; with no stored value it follows the system; a reload in dark mode shows no light flash.
2. Scan for leftovers with `browser_evaluate`: in dark mode list visible elements whose `background-color` has all channels above 235 (and alpha above 0.5), or whose text is near-black on a dark background. The list must be empty, apart from justified cases.
3. `grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(|\bwhite\b|\bblack\b'` over the migrated files shows only justified exceptions.
4. Contrast of body text, muted text, links and status chips is at least 4.5:1 in dark mode (sample with `getComputedStyle`).
5. Charts (tracks, gridlines, legends, labels, bars) are readable in both themes; the light theme looks essentially unchanged from before.

## Verification checklist

Servers must be running (`/start`): frontend `http://localhost:3000`, API `http://localhost:8001`. Use the Playwright MCP tools (`mcp__playwright__*`).

1. Sidebar shows on the left with all 6 items; the top nav bar is gone.
2. Each item navigates to the right route; the active state follows the route (also after a direct URL load).
3. Collapse and expand work, and the choice survives a page reload.
4. At 1440px wide: layout is sidebar + content, no horizontal scroll.
5. At 1023px and below (test 768px and 375px): sidebar is a fixed 72px icons-only column, the content stays readable and there is no horizontal scroll.
6. Switching the language (en/ja) updates the sidebar labels (including "Reports").
7. Changing a filter still reloads data on every view (compare with the behavior before the redesign).
8. Profile dropdown and the Tasks/Profile modals are not clipped and sit above the sidebar.
9. Keyboard: Tab reaches every sidebar item with a visible focus ring.
10. `browser_console_messages` shows no errors or Vue warnings.
11. `cd client && npm run build` succeeds.
12. Take screenshots at 1440px (expanded and collapsed) and 375px (icons-only) and compare against the "before" screenshots from the audit step.

## Final report

When done, report (in the user's language): what changed per file, the token list, any hard-coded values deliberately left as is (and why), and anything that needs a decision. Do not claim the redesign is verified unless the checklist above was actually run.
