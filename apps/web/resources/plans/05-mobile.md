# Mobile

What's still broken or awkward on phones, page by page, and how to fix it. Every page was checked in Chrome at 390px (iPhone 12–15), 360px (most Android phones) and 320px (iPhone SE, the smallest we support), plus 768px for tablets. Tablets already look fine; everything below is about phones.

The app is in good shape overall: every input is 16px so iOS doesn't zoom in on focus, the amount field already opens the decimal keypad, the tab bar respects the home-indicator safe area, and only one page scrolls sideways. Most problems are rows that run out of room and popups that were built for a mouse.

The order to build them in: shared layout (1–3) → shared rows and amounts (4–6) → popups (7–9) → filters (10) → page by page (11–16) → polish (17). Fix the shared pieces first, since most page issues go away with them.

## Shared layout

## [x] 1. Header: icons overlap the balance pill on tab pages

On Dashboard, Accounts, Categories and Transactions the search icon sits on top of the "Tap for balance" pill, which reads "Tap for bala🔍". At 320px the pill text is cut to "Tap for…".

- The header is a three-column grid, `minmax(0,1fr) auto minmax(0,1fr)`, and the pill is a fixed `w-40`. At 390px each side column gets about 91px, but search + bell + avatar need about 128px, so the right group spills into the pill.
- Make the pill narrower below `sm`: `w-32 sm:w-48`, and shorten the label to "Balance" below `sm` (keep "Tap for balance" from `sm` up). The coins icon already says what it is.
- Drop the gap between the right icons to `gap-0` below `sm` and make the search and bell buttons `size-9` there, so the three fit in about 108px.
- Check at 320px: logo (32px) | pill (128px) | icons (108px) plus padding has to fit in 320px.

## [x] 2. Header: inner pages leave a gap on the right and cut the title short

On every inner page (an account, a form, settings) the search, bell and avatar stop around two-thirds across and leave empty space at the right edge, while the title is cut to "Edit …", "New t…", "Profi…".

- The balance column is `hidden sm:flex`. `display: none` takes it out of the grid, so the right-hand group moves into the middle `auto` column, and the back arrow and title get squeezed into the first column.
- On inner pages below `sm`, switch the grid to two columns, `grid-cols-[minmax(0,1fr)_auto]`, and don't render the balance cell at all. From `sm` up keep the three columns.
- With the full width, "Edit transaction", "New category", "Appearance" and most account names fit without "…".

## [x] 3. Tab bar: "Categories" and "Transactions" run into each other

Below about 400px the labels touch ("CategoriesTransactions"), and at 320px they overlap and get cut off.

- Each tab is a fifth of the bar, so about 78px at 390px and 64px at 320px. "Transactions" in the app font is about 85px wide.
- `mainLinks` in `lib/links.ts` has a `shortTitle` ("Home", "Accounts", "Categories", "Activity") that the tab bar shows below `sm`; from `sm` up it shows the full `title`. The sidebar and command palette keep the full names, and each tab's `aria-label` is the full name.
- Below 400px the label is `text-[10px] tracking-tight`, so "Categories" fits a 64px tab at 320px. From 400px up it's back to `text-xs`.
- Each tab has `min-w-0` and `truncate`, so a long label can never push the grid wider than the screen.

## Shared rows and amounts

## [x] 4. Amounts show a double minus

Every expense reads "--৳3,794.52" (dashboard, account and category pages, the transactions list and a transaction's page). This happens on desktop too, but it stands out more on a narrow row.

- The app stores every amount as positive (`StoreTransactionRequest` and `UpdateTransactionRequest` require `gt:0`) and the `type` says which way the money moves; `Account` balances add income and subtract expenses on that basis. Only the seeded data broke this: `TransactionFactory::signedAmount` made expenses negative, and `TransactionSeeder::createTransfer` stored the outgoing side as `-$amount`.
- Fixed at the source instead of hiding it with `Math.abs` in the formatters: the factory's `amountFor()` returns positive amounts for both types, and the seeder's transfer stores `$amount` on both sides. `formatSignedCurrency` already adds the one sign it needs.
- The negative seeded rows also inflated every balance (subtracting a negative expense adds it), broke "Top spending" (every share 0% with empty bars, since the month's expense total was negative), and made seeded expenses fail validation when edited ("-3794.52" in the amount field).
- The local database still has the old rows until it's reseeded with `php artisan migrate:fresh --seed`.

## [x] 5. Transaction rows: dates cut off

In the dashboard and the account and category "Recent transactions" lists, the second line reads "Dec 18, 2026, 4:…", so the time is lost.

- `formatShortDateTime` in `lib/formats.ts` gives "Dec 18 · 4:08 PM", adding the year only when it isn't this year. `TransactionRow` uses it for every row that isn't time-only, since the full date and time zone are on the transaction's own page.
- The second line is `text-xs` below `sm`, and the row's gap is `gap-3` there, so the date fits next to the amount at 320px.
- The date and the account name are separate spans. The account part shrinks first (`shrink-[100]`), and on date rows it's hidden below `sm`, since on the account and category pages it's already known and on the dashboard the date matters more. The Transactions list, whose rows show only the time, keeps "4:08 PM · Wallet".

## [x] 6. Category rows: the name disappears

On Categories the names are cut to "Fa…", "Fi…", "Li…", and at 320px they're gone completely. The totals and the "5 SUBCATEGORIES" badge take all the room. On a category's page the subcategory amounts wrap onto two lines ("+" on one, "৳7,281.35" on the next).

- Below `sm` the category row stacks: name, description, then a line with the totals and "5 subcategories" under them. The right-hand totals and the subcategories badge show from `sm` up. The "Archived" badge stays on the right at every size.
- `CategoryTotals` is `whitespace-nowrap`, so the sign never wraps away from the number, and exports `hasTotals()` so the list only adds the extra line when there's something to show.
- Subcategory rows on a category's page show their totals under the name below `sm`, and hide the subcategories badge there.
- Accounts: the type badge is hidden below `sm` (the icon already shows the type), and the balance is `whitespace-nowrap` and never shrinks.

## Popups

## [x] 7. Pickers as bottom sheets

The appearance picker, category picker, date range filter and command palette are centred dialogs or popovers. On a phone they're hard to reach with a thumb, and the date range popover runs off the bottom of the screen under the tab bar, so the last week of the month can't be tapped.

- `ResponsivePopup` in `components/elements` renders a bottom `Drawer` (from `components/ui/drawer.tsx`, Base UI's drawer, with a swipe handle) below `md`, using `useIsMobile()`, and a `Dialog` from `md` up. It takes `open`, `onOpenChange`, `title`, an optional `trigger` element and the content. The sheet has its own title row and close button, a scrollable body, and bottom padding for the home indicator.
- `CategoryInput` and `AppearanceInput` use it, with a plain `<button>` as the trigger. The dialog body is `max-h-[80dvh]` instead of `80vh`, since `vh` on iOS includes the area behind the browser bars. The sheet's height is capped by the drawer at `100dvh - 6rem`.
- `DateRangeFilter` switches on `useIsMobile()` itself, since its desktop version is a popover, not a dialog. On phones it's a "Date range" sheet with the presets as a two-column grid of buttons and one month of calendar under them, starting on the current month. Desktop keeps the presets list next to two months.
- `CommandPalette` shows the same `Command` in a "Search" sheet on phones and in `CommandDialog` on desktop. Its input is `text-base` below `sm`, so iOS doesn't zoom in when it's focused, and the list fills the sheet and scrolls.

## [x] 8. Don't open the keyboard when a picker opens

The category picker, appearance picker and command palette focus their search box as soon as they open. On a phone the keyboard then covers half the list before you've decided whether you need to search.

- Base UI already handles the pickers: when a dialog or drawer is opened by touch it focuses the popup itself, not the first field, so the keyboard stays closed until you tap the search box. Opened with a mouse or keyboard it still focuses the search, which is what you want on desktop. No change needed.
- The account, category and transaction forms autofocus their first field only when not on mobile (`autoFocus={!isMobile}`), so a phone doesn't open the keyboard over the form on page load. The auth pages keep `autoFocus`, since typing is the only thing to do there.

## [x] 9. Appearance picker: labels break mid-word

In the icon grid, longer names break inside the word: "Investme / nt", "Grocerie / s".

- The label no longer uses `wrap-break-word`; it's `text-balance hyphens-auto`, so names wrap only between words ("Mobile / wallet") and a single long word could only break with a hyphen (the page has `lang` set).
- The grid is three columns below 400px and four from there up, also in the desktop dialog, where six columns squeezed "Investment" too. Every name fits on one or two lines.

## Filters

## [x] 10. Filters take up the whole first screen

On Transactions the filter card is about 330px tall on a phone (date, search, sort, type tabs, account, category), so the first transaction starts below the fold. Accounts and Categories have the same stacked card, about 230px tall.

- `MobileFilters` in `components/filters` shows the search box and a "Filters" button, with the number of active filters ("Filters · 2"), below `md`. The button opens the other filters in a "Filters" sheet (`ResponsivePopup`) with "Clear" (only while a filter is set) and "Done". `countActiveFilters()` counts the filters that differ from their defaults, leaving out search and, on Transactions, `to`, so a date range counts once.
- Filters still apply as soon as they change, and the sheet stays open while they do, so there's no "Apply" button. The state stays in the URL as before; the sheet is only another way of showing the same inputs. The date range opens its own sheet on top of the filters sheet.
- Each page's `Filters` builds its inputs once and lays them out either in the sheet (phones) or in today's card (`md` up). The desktop layout is unchanged.
- The type tabs fill the sheet (`TabsInput` takes a `listClassName`; the type filters pass `w-full md:w-fit`), and the transaction type filter says "All" instead of "All types" on phones, so "All, Income, Expense, Transfer" fits. The sort and status selects and the date range button are full width below `md`.
- The page frame in `AppLayout` has `min-w-0 overflow-x-clip` as a safety net, so a future wide control can't make the page scroll sideways again. No page scrolls sideways at 390, 360 or 320px now.

## Page by page

## [x] 11. Dashboard

- Header and tab bar: see 1 and 3. Recent transactions: see 4 and 5. Top spending: see 4.
- The four period cards are a horizontal swipe below `sm` (`snap-x snap-mandatory overflow-x-auto`, each card 85% wide so the next one peeks in, scrollbar hidden), so the cash-flow chart starts on the first screen. From `sm` up they're the same two-column grid as before. Their income and expense amounts are `whitespace-nowrap`, so the sign stays with the number at 320px.
- Cash flow chart on phones (`useIsMobile()`): the y-axis is 40px wide instead of 56px, and every month gets a one-letter label ("J F M A…", `interval={0}`) instead of every other month's short name. Recharts already opens the tooltip on tap.
- "View all" has `-my-2 py-2`, so it's about 36px tall to tap without changing the card header's height.

## [x] 12. Accounts

- List: see 6 (type badge) and 10 (filters).
- The "+" buttons on Accounts, Categories and Transactions, and the add / edit / delete buttons on the account, category and transaction pages, already have `aria-label`s, so they read fine with a screen reader. They stay as they are; moving edit and delete into a "⋯" menu would change the page design, so that's left for a separate decision.
- The small links in detail rows ("787 transactions", the account and category on a transaction's page) have `-my-2 py-2`, so they're about 36px tall to tap without making the rows taller.

## [x] 13. Categories

- List: see 6 and 10.
- Category page: the subcategory rows are fixed in 6. "Add subcategory" is an icon-only "+" button below `sm` (with `aria-label="Add subcategory"`), like the other "+" buttons, so "Subcategories (5)" stays on one line.
- Dates in detail rows use a `DateTime` element (`components/elements/date-time.tsx`) that hides the UTC offset below `sm`, so "Created", "Archived", "Date & time" and "Recorded" fit on one line on the account, category and transaction pages. `formatDateTime` takes a third `withOffset` argument for it. From `sm` up the offset shows as before.
- The "5 transactions" link stays on one line next to its icon at 320px (`whitespace-nowrap`).
## [x] 14. Transactions

- List: see 4, 5 and 10. The page no longer scrolls sideways (see 10).
- Pagination (`PageLinks`) shows the previous/next arrows around "1 / 2" below `sm` instead of every page number, so it fits at 320px however many pages there are. From `sm` up it shows the page numbers as before.
- Transaction page: the edit/delete buttons already have `aria-label`s (12), and its dates drop the UTC offset on phones (13). The category path "Lifestyle › Shopping › Clothing" wraps; that's fine.
- Form: the date & time field stays the browser's native picker, which works well on phones. The amount field needs no change: phone browsers don't draw spinner arrows on number inputs (only desktop browsers and DevTools emulation do), and it already has `inputMode="decimal"`.
- The account, category and transaction forms' buttons are a sticky bar above the tab bar below `sm`, with full-width buttons, so you don't have to scroll down to save. Cancel is hidden there, since the header's back arrow does the same. The transaction form's buttons read "Save" and "Save & new" on phones, and "Create transaction" / "Save changes" and "Save & add another" from `sm` up.

## [x] 15. Settings

- The Profile / Security / Appearance tabs drop their icons below 400px (`hidden min-[400px]:block`) and never wrap (`whitespace-nowrap`), so "Appearance" fits at 320px. From 400px up they show the icons as before.
- Profile: fine. "Delete account" opens a regular dialog that fits a phone screen.
- Security (checked from the code, since the page needs the password confirmed first): the two-factor setup modal already stacks the QR code above the manual key, and the key already has a one-tap copy button next to it. The recovery codes and passkey rows already stack. No change needed.
- Appearance: fine.

## [x] 16. Auth pages

- Login, register, forgot/reset password and confirm password use `AuthSimpleLayout` and look fine at 390px and 320px.
- The two-factor challenge needs no change: `input-otp` already sets `autocomplete="one-time-code"` (so iOS offers the code from Messages) and the numeric keypad, and its six 40px boxes take 240px, which fits at 320px.
## Polish

## [x] 17. App-like touches

- The viewport meta has `viewport-fit=cover`, so the tab bar's `env(safe-area-inset-bottom)` padding now works on iPhones; the tab bar's spacer and the sticky form buttons account for it too. The header layout's root has left and right safe-area padding, so nothing slides under the notch in landscape.
- One `<meta name="theme-color">`: the server writes it from the `appearance` cookie, and `applyTheme()` in `use-appearance.ts` updates it whenever the theme changes, so the browser bar matches the app's own light/dark setting (`#ffffff` / `#0a0a0a`, the `--background` colours), not just the system's.
- `public/manifest.webmanifest` (name, `start_url: /dashboard`, `display: standalone`, colours, the SVG and 166px icons) is linked from `app.blade.php`, so Kosh can be added to the home screen and opens without browser bars.
- The tab bar's tabs have `[-webkit-tap-highlight-color:transparent]`, since they show their own active state. `touch-action: manipulation` isn't needed: browsers already drop the tap delay for pages with `width=device-width`.
- Sticky hover after a tap: Tailwind v4's `hover:` only applies on devices that can hover, so nothing to change; worth confirming on a real iPhone.
- Not done: hiding the header while scrolling down. It's optional and changes how the app feels, so it's left for a separate decision.

## [ ] 18. Welcome page

- `/` is still Laravel's starter page, with the "Laravel 13" artwork spilling past the screen edge on phones. Replace it with a Kosh landing page, or redirect to the dashboard or login. That's a product decision and a separate piece of work, but it's the first thing a new phone visitor sees.

## How to check

- Chrome DevTools device toolbar at 390 × 844, 360 × 800 and 320 × 568, light and dark, on every page above.
- On each page, `document.documentElement.scrollWidth` should equal the screen width (no sideways scrolling), and nothing should be hidden under the tab bar at the bottom of the page.
- Open every popup (pickers, date range, command palette, delete dialogs, profile and notifications menus) and make sure the whole thing can be reached with the keyboard open.
- Finish with a pass on a real iPhone and a real Android phone, since the safe areas, the keyboard and the native date picker behave differently from DevTools.
