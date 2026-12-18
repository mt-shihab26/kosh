# Header

What to add to the mobile-app header: the logo on the left, "Tap for balance" in the centre, and search and the avatar on the right. None of these need new tables. Keep the header to one row and avoid adding more icons than these.

The order to build them in: back arrow → hide amounts → theme switch.

## [x] 1. Back arrow and page title on inner pages

On every page that isn't one of the four tabs (an account, category or transaction page, a form, settings), replace the logo on the left with a "←" back arrow and the page title, the way mobile apps do. The logo stays on Dashboard, Accounts, Categories and Transactions.

- `AppHeader` already gets the `breadcrumbs` every page passes to `AppLayout`. A page whose URL is one of the four tab links (`mainLinks`) shows the logo; every other page shows the back arrow and the title. The settings pages have only one breadcrumb, so counting breadcrumbs isn't enough.
- The arrow links to the parent breadcrumb, `breadcrumbs[breadcrumbs.length - 2].href`, not `history.back()`, so it still works when the page was opened from a link or after a refresh. A page with no parent, such as settings, goes back to the dashboard.
- On phones only the arrow shows; the title appears from the `sm` breakpoint up, since the page's own heading sits right below.
- The edit pages' last breadcrumb was just "Edit"; it's now "Edit bKash" (the account or category name) or "Edit transaction".
- The title is the last breadcrumb's `title`, shown in one line and cut off with "…" so it never pushes the balance pill out of the centre.
- Remove the separate breadcrumbs row under the header (the `breadcrumbs.length > 1` block in `app-header.tsx`). The back arrow replaces it, and the header becomes a single row on every page.
- Deeper pages, like a subcategory under "Living › Food", go back one level at a time. The full path stays on the page itself (`categories/show` already shows the parent as a badge).
- Check the 16 pages that pass `breadcrumbs`, so each one's last breadcrumb reads well as a title and its parent is the right place to go back to.

## [ ] 2. Hide amounts

An eye icon that masks every amount in the app with one tap, for when someone can see your screen, such as "৳ ••••" instead of "৳12,450.00".

- Keep the choice in a small store like `use-appearance.ts` (`useSyncExternalStore`, saved in `localStorage`), exposed as a `useHiddenAmounts()` hook with `isHidden` and `toggle()`.
- The eye button sits in the header next to "Tap for balance", or inside the pill on phones if space is tight. Its icon shows the current state (`RiEyeLine` / `RiEyeOffLine`).
- Amounts are formatted in 34 places across 12 files (`formatCurrency`, `formatSignedCurrency`, `formatCompactNumber`). Add a `<Money>` element in `components/elements` that formats an amount and masks it when hidden, and replace the direct calls in JSX with it.
- Chart axes and tooltips in `cash-flow-chart.tsx` and `top-categories.tsx` mask their numbers too. The bars and shares can stay, since they show proportions, not amounts.
- When amounts are hidden, "Tap for balance" also shows the masked amount when tapped. Hidden wins over revealed.
- Form inputs (`AmountInput`) stay visible, since you're typing the amount yourself.
- Open question: should the choice also mask amounts in the ⌘K palette and page titles if they ever show amounts? Neither does today.

## [x] 3. Light/dark switch in the profile menu

A quick theme switch, without adding another icon to the header.

- Added to `user-menu-content.tsx` under Settings and Repository as `ThemeSwitch`: a "Theme" row with three icon buttons (Light, Dark, System), not a submenu, since submenus are awkward on touch screens. Clicking one keeps the menu open, so the change shows right away.
- Use the existing `useAppearance()` hook (`updateAppearance`), the same one Settings → Appearance uses, so both stay in sync.
- Settings → Appearance stays as it is.

## Left out on purpose

- **Notifications or reminders**: there's nothing to notify about yet. Revisit with recurring transactions or budgets, which need their own tables.
- **More nav links or quick actions**: the bottom tab bar and ⌘K already cover these, and they'd crowd the header on phones.
- **More balances** (total, bank, per account): the pill is a quick cash check; the dashboard shows the full total balance.

## Also

- The welcome guide in `components/screens/dashboard/welcome-guide.tsx` still says "Press N anywhere to start one", but the `N` shortcut was removed from the command palette. Drop that sentence.
