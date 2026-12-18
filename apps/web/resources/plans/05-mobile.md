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

## [ ] 7. Pickers as bottom sheets

The appearance picker, category picker, date range filter and command palette are centred dialogs or popovers. On a phone they're hard to reach with a thumb, and the date range popover runs off the bottom of the screen under the tab bar, so the last week of the month can't be tapped.

- `components/ui/drawer.tsx` (Base UI's drawer) is already in the project. Show these as a bottom drawer below `md`, using the existing `useIsMobile()` hook, and keep the dialog or popover from `md` up.
- Rather than repeating the switch in every picker, add one `ResponsivePopup` element in `components/elements` that renders a `Drawer` or a `Dialog` with the same title and content, and use it in `AppearanceInput`, `CategoryInput`, `DateRangeFilter` and `CommandPalette`.
- Sheets get `max-h-[85dvh]` and a scrollable body, so the title and close button stay put while the list scrolls. Replace `max-h-[80vh]` with `dvh` in the dialogs too, since `vh` on iOS includes the area behind the browser bars.
- In the date range filter, the presets list and calendar stack on phones today with the list limited to `max-h-48`. In the sheet, show the presets as a two-column grid of chips above the calendar instead of a scrolling list.

## [ ] 8. Don't open the keyboard when a picker opens

The category picker, appearance picker and command palette focus their search box as soon as they open. On a phone the keyboard then covers half the list before you've decided whether you need to search.

- Only autofocus the search when not on mobile (`autoFocus={!isMobile}`), or move focus to the sheet itself. Typing still works after tapping the search box.
- The same goes for `autoFocus` on the first field of the account, category and transaction forms: on a phone it opens the keyboard over the form on page load. Keep it on desktop only. The auth pages can keep it, since typing is the only thing to do there.

## [ ] 9. Appearance picker: labels break mid-word

In the icon grid, longer names break inside the word: "Investme / nt", "Grocerie / s".

- Use `break-words hyphens-auto` with `lang="en"` on the label, or `truncate` with the full name in `title`. Three columns instead of four below `sm` (`grid-cols-3 sm:grid-cols-4 md:grid-cols-6`) also gives each name enough room.

## Filters

## [ ] 10. Filters take up the whole first screen

On Transactions the filter card is about 330px tall on a phone (date, search, sort, type tabs, account, category), so the first transaction starts below the fold. Accounts and Categories have the same stacked card, about 230px tall.

- On phones, show only the search box and a "Filters" button with a count of active filters ("Filters · 2"). The button opens the rest (date, sort, type, status, account, category) in a bottom sheet with "Apply" and "Clear". From `md` up keep today's inline filters.
- The transaction type tabs overflow the screen: "All types, Income, Expense, Transfer" is 376px wide inside a 324px card, so the whole Transactions page scrolls sideways (the only page that does). In the sheet they have the full width; outside it, make the tabs `w-full` with `flex-1` triggers and shorter text ("All" instead of "All types") below `sm`, or let the list scroll inside itself with `overflow-x-auto`.
- Put a `min-w-0` on the filter row and an `overflow-x-clip` on the page frame as a safety net, so a future wide control can't make the page scroll sideways again.
- Keep the filters' state in the URL the way it is now, so the sheet is only a different way of showing the same inputs.

## Page by page

## [ ] 11. Dashboard

- Header and tab bar: see 1 and 3. Recent transactions: see 4 and 5. Top spending: see 4.
- The four period cards are each about 240px tall, so the cash-flow chart starts on the third screen. On phones make the period cards a horizontal swipe (`snap-x snap-mandatory overflow-x-auto`, one card at about 85% width so the next one peeks in), or collapse them to one card with Today / Week / Month / Year tabs.
- Cash flow chart: the y-axis labels ("−900K") take a quarter of the width and only every other month gets a label. Shorten the axis width on phones and show the month labels as single letters ("J F M A…") or every other month on purpose, and let the tooltip open on tap.
- "View all" is a 20px-tall text link; give it `py-2` or make the whole card header the link.

## [ ] 12. Accounts

- List: see 6 (type badge) and 10 (filters).
- The "+" button next to the title has no text on phones. It's fine as an icon button but needs an `aria-label` ("New account"), and the same on Categories and Transactions. The tab bar's "+" already has one.
- Account page: the add / edit / delete buttons are three icon-only squares with no labels. Give them `aria-label`s, and on phones consider moving edit and delete into a "⋯" menu in the header row, with "Add transaction" as a full-width button, since that's the common action.
- The "787 transactions" link in the details is 20px tall; make the whole detail row the link.

## [ ] 13. Categories

- List: see 6 and 10.
- Category page: the subcategory rows wrap their amounts (see 6). The "Add subcategory" button sits next to the "Subcategories (5)" heading and pushes the count onto its own line; below `sm`, make it an icon button with an `aria-label`, or move it under the list as a full-width button.
- The "Created" value wraps to two lines ("Dec 18, 2026, 4:28 PM / (+06:00)"). Drop the time zone on phones, or show it in the label ("Created (+06:00)").

## [ ] 14. Transactions

- List: see 4, 5 and 10. The page also scrolls sideways today (see 10).
- Pagination is fine at 390px. At 320px, show only the previous/next arrows and "Page 1 of 2" instead of every page number.
- Transaction page: same as Accounts for the icon-only edit/delete buttons (12) and the time zone in dates (13). The category path "Lifestyle › Shopping › Clothing" wraps; that's fine.
- Form: the date & time field is the browser's native picker, which works well on phones; keep it. The amount field has `type="number"` with spinner arrows; hide the spinners on phones (they're too small to tap) and keep `inputMode="decimal"`.
- On phones, make "Save" and "Save & add another" full-width and sticky at the bottom of the screen above the tab bar, so you don't have to scroll down after picking a category. Same for the account and category forms.

## [ ] 15. Settings

- The Profile / Security / Appearance tabs fit at 390px but only just. At 320px "Appearance" is cut off. Let the tab list scroll sideways inside itself (`overflow-x-auto`), or show icons only below 360px.
- Profile: fine. "Delete account" opens a dialog; check it on a phone with the keyboard open, since it has a password field (see 7 for `dvh`).
- Security: couldn't be checked in the browser without confirming the password, so this is from the code. The two-factor setup modal puts the QR code and the manual key side by side (`flex space-x-5`); stack them below `sm`. The recovery codes grid and passkey rows already stack. Copying the manual key should be one tap (a copy button next to it) since you can't scan a QR code on the same phone.
- Appearance: fine.

## [ ] 16. Auth pages and welcome

- Login, register, forgot/reset password and confirm password use `AuthSimpleLayout` and look fine at 390px and 320px. Check the two-factor challenge's OTP boxes at 320px (six boxes plus gaps need about 300px), and add `autoComplete="one-time-code"` so iOS offers the code from Messages.
- `/` is still Laravel's starter page, with the "Laravel 13" artwork spilling past the screen edge. Replace it with a Kosh landing page, or redirect to the dashboard or login; that's a separate piece of work, but it's the first thing a new phone visitor sees.

## Polish

## [ ] 17. App-like touches

- Add `<meta name="theme-color">` for light and dark (`media="(prefers-color-scheme: dark)"`) so the browser bar matches the header, and `viewport-fit=cover` on the viewport meta, since the tab bar already uses `env(safe-area-inset-bottom)` and that only works with it.
- Add a `manifest.webmanifest` (name, icons, `display: standalone`, colours) so Kosh can be added to the home screen and open without browser bars.
- Add `-webkit-tap-highlight-color: transparent` and `touch-action: manipulation` on links and buttons, per element, not as a global override in `app.css` (the project keeps those per usage).
- Hover styles (`hover:bg-muted/50`) stay stuck after a tap on iOS. Tailwind v4's `hover:` already only applies on devices that can hover, so check this on a real iPhone rather than changing anything blindly.
- The sticky header and fixed tab bar together take 144px. Consider hiding the header when scrolling down and showing it when scrolling up, the way most mobile apps do; leave this for last, after everything else is done.

## How to check

- Chrome DevTools device toolbar at 390 × 844, 360 × 800 and 320 × 568, light and dark, on every page above.
- On each page, `document.documentElement.scrollWidth` should equal the screen width (no sideways scrolling), and nothing should be hidden under the tab bar at the bottom of the page.
- Open every popup (pickers, date range, command palette, delete dialogs, profile and notifications menus) and make sure the whole thing can be reached with the keyboard open.
- Finish with a pass on a real iPhone and a real Android phone, since the safe areas, the keyboard and the native date picker behave differently from DevTools.
