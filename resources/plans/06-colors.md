# Colorize the app

Today the app is almost all gray. Every neutral token in `app.css` has zero chroma (`oklch(L 0 0)`), the only color is the rose `--primary`, and the five chart tokens are five shades of that same rose. Income, expense and transfer colors are hardcoded per file (`text-emerald-600 dark:text-emerald-400` in 6 files, `bg-sky-600`, `var(--color-emerald-500)`), and some screens still use raw `neutral-*`, `zinc-*`, `red-*` and `green-*` classes left over from the starter kit.

The goal: one rose-tinted palette that reads as Kosh in both light and dark mode, money colors that mean the same thing everywhere, and color where it helps people scan (accounts, categories, totals, active states), not decoration everywhere.

Rules for the whole plan:

- Colors come from tokens in `resources/css/app.css` (`:root` and `.dark`), so light and dark are set once. Changing token values is fine; no new global rules on elements.
- Never edit `components/ui/**`. Color for shadcn parts (Badge, Button, Tabs…) goes in `className` at each usage.
- Pages and components use token classes (`text-income`, `bg-primary/10`), never raw palette shades (`emerald-600`, `neutral-700`). The one exception is `lib/colors.ts`, the per-account/category palette.
- Soft backgrounds use opacity on a token (`bg-income/10 dark:bg-income/15`) instead of adding `-soft` tokens.

The order to build them in: tokens → money colors → clean up raw classes → color in screens → check.

## [x] 1. Tokens

All in `resources/css/app.css`. Values below are starting points to tune by eye in the browser.

### Tinted neutrals

Give the grays a little of the primary's hue (≈17) so surfaces feel warm instead of flat gray. Keep the chroma tiny so it never looks pink.

| Token                              | Light                   | Dark                                   |
| ---------------------------------- | ----------------------- | -------------------------------------- |
| `--background`                     | `oklch(0.995 0.002 17)` | `oklch(0.16 0.008 17)`                 |
| `--card`, `--popover`              | `oklch(1 0 0)`          | `oklch(0.2 0.01 17)`                   |
| `--foreground` (+ card/popover fg) | `oklch(0.17 0.01 17)`   | `oklch(0.97 0.004 17)`                 |
| `--muted`, `--secondary`           | `oklch(0.965 0.005 17)` | `oklch(0.26 0.012 17)`                 |
| `--muted-foreground`               | `oklch(0.53 0.012 17)`  | `oklch(0.72 0.012 17)`                 |
| `--accent`                         | `oklch(0.955 0.02 17)`  | `oklch(0.28 0.04 17)`                  |
| `--accent-foreground`              | `oklch(0.4 0.14 17)`    | `oklch(0.9 0.05 17)`                   |
| `--border`, `--input`              | `oklch(0.915 0.008 17)` | `oklch(1 0 0 / 10%)`, `/ 15%` (as now) |
| `--sidebar`                        | `oklch(0.98 0.005 17)`  | `oklch(0.19 0.012 17)`                 |
| `--sidebar-accent`                 | same as `--accent`      | same as `--accent`                     |

`--accent` is what menus, selects and the command palette use for the hovered item, so a light rose tint there colors every dropdown in one go.

### Primary and ring

- Light `--primary` stays `oklch(0.514 0.222 16.935)`.
- Dark `--primary` is too dim today (`0.455`). Raise it to `oklch(0.68 0.19 17)`, with dark text on it (`--primary-foreground: oklch(0.16 0.008 17)`): rose text then reads at 5.8:1 on cards, and button text at 6.2:1. White text on a rose bright enough for dark mode can't reach 4.5:1.
- `--ring` and `--sidebar-ring` become the primary (`oklch(0.514 0.222 16.935)` light, `oklch(0.68 0.19 17)` dark), so focus rings are rose instead of gray. The base layer's `outline-ring/50` picks it up.
- `--sidebar-primary` matches `--primary` in each mode.

### Money tokens

Add three aliases in `@theme inline`, so the meaning lives in one place and the shade can change later without touching screens:

```css
--color-income: var(--success);
--color-expense: var(--destructive);
--color-transfer: var(--info);
```

`--success`, `--destructive` and `--info` already have light and dark values. In light mode they were darkened to pass contrast as text: `--success: oklch(0.5 0.125 163)`, `--info: oklch(0.5 0.15 242)`, `--destructive: oklch(0.54 0.23 27)`. Dark `--destructive` moved to hue 25 to stay apart from the primary. In dark mode the solid income, expense and transfer fills (the type tabs and the notification count) use `text-background`, since white on them is only 2.5–2.9:1.

### Charts

Replace the five rose shades with five different hues, so stacked or side-by-side series can be told apart. Same lightness within each mode.

| Token       | Hue     | Light                 | Dark                   |
| ----------- | ------- | --------------------- | ---------------------- |
| `--chart-1` | rose    | `oklch(0.58 0.2 17)`  | `oklch(0.68 0.18 17)`  |
| `--chart-2` | emerald | `oklch(0.6 0.14 163)` | `oklch(0.7 0.15 163)`  |
| `--chart-3` | sky     | `oklch(0.6 0.15 240)` | `oklch(0.7 0.14 240)`  |
| `--chart-4` | amber   | `oklch(0.7 0.16 70)`  | `oklch(0.78 0.15 70)`  |
| `--chart-5` | violet  | `oklch(0.56 0.2 295)` | `oklch(0.68 0.17 295)` |

### Blade shell

`resources/views/components/layouts/app.blade.php` hardcodes the first-paint background (`oklch(1 0 0)` / `oklch(0.145 0 0)`) and the `theme-color` meta (`#ffffff` / `#0a0a0a`). Update both to the new `--background` values, or the page flashes the old color before CSS loads and the phone status bar doesn't match.

## [x] 2. Money colors everywhere

Swap the hardcoded classes for the new tokens. Nothing else in these files changes.

- `text-emerald-600 dark:text-emerald-400` → `text-income` in `period-summary.tsx` (3), `transactions/amount.tsx`, `transactions/day-header.tsx`, `transactions/icon.tsx`, `categories/totals.tsx`.
- `text-destructive` where it means an expense amount → `text-expense` in the same files. Keep `text-destructive` for errors and delete buttons.
- `transaction-type-input.tsx`: `data-active:bg-emerald-600` / `bg-destructive` / `bg-sky-600` → `data-active:bg-income` / `bg-expense` / `bg-transfer` (and the matching `dark:data-active:border-*`).
- `cash-flow-chart.tsx`: `income.color` → `var(--success)`, `expense.color` → `var(--destructive)`. Not the `--color-income` aliases: `ChartContainer` defines `--color-<key>` from this config, so `var(--color-income)` there would point at itself.
- `top-categories.tsx`: the fallback bar for a category with no color, `bg-destructive` → `bg-expense`; the uncategorized row's bar → `bg-muted-foreground/40`.
- Transfers stay neutral in lists (`transactions/amount.tsx` keeps no color), but the ⇄ icon box in `transactions/icon.tsx` becomes `bg-transfer/10 text-transfer`.

## [x] 3. Remove raw palette classes

| File                                                              | Today                                                        | Becomes                                                                                                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `forms/input-error.tsx`                                           | `text-red-600 dark:text-red-400`                             | `text-destructive`                                                                                                                          |
| `pages/auth/login.tsx`, `forgot-password.tsx`, `verify-email.tsx` | `text-green-600` status text                                 | `text-success`                                                                                                                              |
| `settings/profile/delete-user.tsx`                                | `border-red-100 bg-red-50 text-red-600`, `dark:…red-700/10…` | `border-destructive/20 bg-destructive/5 text-destructive dark:bg-destructive/10`                                                            |
| `settings/appearance/appearance-tabs.tsx`                         | `neutral-100/200/700/800`, `text-neutral-*`                  | `bg-muted`, active tab `bg-background text-foreground shadow-xs`, idle `text-muted-foreground hover:bg-accent hover:text-accent-foreground` |
| `layouts/app-layout/app-header.tsx`, `user-info.tsx`              | avatar fallback `bg-neutral-200 dark:bg-neutral-700`         | `bg-primary/10 text-primary`                                                                                                                |
| `layouts/app-layout/nav-footer.tsx`                               | `text-neutral-600 … dark:text-neutral-300`                   | `text-muted-foreground hover:text-foreground`                                                                                               |
| `layouts/auth-layout/auth-split-layout.tsx`                       | `bg-zinc-900` panel, `text-black` logo                       | `bg-primary` panel with `text-primary-foreground`, logo `text-primary`                                                                      |

After this, `grep -rnE '(neutral|zinc|gray|slate|red|green|emerald|sky)-[0-9]' resources/js --include=*.tsx | grep -v components/ui` should only find `lib/colors.ts`.

## [x] 4. Color in screens

Where color is added, and why. Everything uses tokens or the entity's own `COLORS[color]`.

### Shared

- `lib/colors.ts`: add two keys per color next to `tint` and `solid`:
    - `band`: a faint tint and border for the header on account and category pages.
    - `edge`: `border-l-red-500/60`, a left edge only, so the rows' `divide-y` lines stay gray.
- `elements/empty-state.tsx`: icon box `bg-primary/10 text-primary` instead of gray.
- `elements/page-header.tsx`: no change; headings stay `text-foreground`.

### Navigation

- `app-tab-bar.tsx`: the active indicator bar `bg-foreground` → `bg-primary`, and the active tab's icon and label `text-primary`. Idle tabs `text-muted-foreground`.
- `nav-main.tsx` (sidebar): the active item uses the new tinted `--sidebar-accent` automatically; add `text-primary` to the active icon.
- `header-balance.tsx`: the pill `bg-muted` → `bg-primary/10 text-primary hover:bg-primary/15` so the balance reads as the header's centre.
- `notification-bell.tsx`: keep the red count (`bg-destructive`); the unread dot in each row becomes `bg-primary`.
- `theme-switch.tsx`: selected button `bg-primary/10 text-primary`.

### Dashboard

- Total balance card (`pages/dashboard.tsx`): `border-primary/20 bg-primary/5 dark:bg-primary/10`. The one tinted card on the page, so the main number is found first.
- `period-summary.tsx`: the `Change` text becomes a small pill, `bg-income/10 text-income` or `bg-expense/10 text-expense` (`dark:` at `/15`). Net stays `text-foreground` when positive, `text-expense` when negative.
- `cash-flow-chart.tsx`: grid lines `stroke-border`, axis text `fill-muted-foreground` (already); bars pick up the money tokens from section 2.
- `top-categories.tsx`: bars already use the category color; the bar track `bg-muted` stays.
- `welcome-guide.tsx`: done steps' check icon `text-success`, open steps `text-muted-foreground`; add a thin progress bar under the title, `bg-primary` on `bg-muted`.

### Transactions

- `transactions/row.tsx`: the type badge gets the type's soft color in `className` (`border-income/20 bg-income/10 text-income`, same for expense and transfer). The account badge stays `outline`.
- `pages/transactions/show.tsx`: same badge colors as the row; the big amount uses `text-income` / `text-expense`.
- `transactions/day-header.tsx`: day totals already colored; the header strip `bg-muted/50` stays.

### Accounts and categories

- `pages/accounts/index.tsx`, `pages/categories/index.tsx`: each row gets a 2px left edge in the entity's color (`border-l-2` + `COLORS[color].edge`, `border-l-transparent` when no color), so the list scans by color without more avatars.
- `pages/accounts/show.tsx`, `pages/categories/show.tsx`: the header area gets the entity's `band` behind the avatar and name. No color → `bg-muted/50`. The balance keeps the normal text color: an account colored green made a negative balance look like income.
- `categories/totals.tsx`: money tokens only (section 2).

### Filters and forms

- Filters with a value other than their default get `activeFilterClassName` (`border-primary/40 text-primary`, in `form-field.tsx`): status, sort and date range through an `isActive` prop, the account and category selects through `triggerClassName`. The type filters are tabs and already show their value. The mobile "Filters" button does the same while any filter is set, and the active date preset is `bg-primary/10 text-primary`.
- `filters/clear-filter.tsx`: `text-primary` link style.
- Pickers: the selected category's check icon is `text-primary`, and the selected color swatch's outline is `outline-primary`. Select items (`SelectInput`, status and sort filters) color their check with `*:[span]:last:text-primary` on the item, so `components/ui/select.tsx` stays untouched.
- `forms/file-upload.tsx`: drop zone on drag-over `border-primary bg-primary/5`.

### Settings and auth

- `settings-layout.tsx`: the active settings link `bg-accent text-accent-foreground` (was `bg-muted`).
- `security/manage-two-factor.tsx`: a new "Enabled" label, `border-success/20 bg-success/10 text-success`, while 2FA is on.
- `security/passkey-item.tsx`: key icon box `bg-primary/10 text-primary`.
- Auth pages: links (`auth/text-link.tsx`) `text-primary`; the split layout's panel is primary from section 3.

## [x] 5. Check

- Walked the dashboard, accounts, an account page, transactions, the transaction form and settings in light and dark; the dashboard at 390, 360 and 320px in iframes (no sideways scroll); and login, register and forgot password, logged out, in `credentialless` iframes, in both modes.
- Contrast, measured in the browser for both modes: text, muted text, income, expense, transfer and primary on `--background`, `--card` and `--muted`; colored text on its own `/10` or `/15` pill; text on the solid primary, income, expense and transfer fills. Every pair is at least 4.5:1.
- Money colors are never the only signal: amounts keep their `+`/`−` sign and the transaction icon keeps its arrow, for color-blind users.
- Hidden amounts keep their color. Masked amounts already show their `+`/`−` sign, so the color gives away nothing more.
- Toasts (`elements/sonner.tsx`) already use `success`/`info`/`warning`/`destructive` and pick up any token changes.
- The grep from section 3 finds nothing outside `lib/colors.ts`.
