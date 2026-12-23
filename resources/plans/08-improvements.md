# Improvements: logic and a simpler app

What's still worth doing after plans 01–07, from a full pass over the web app on 2026-12-19. Two halves: **logic** (the numbers and rules are right but incomplete) and **UX** (the app does a lot, but recording money and finding things takes too many taps).

The goal for the UX half: recording an expense should be "+", the amount, a category and Save, and every page should be reachable without a nested menu.

The order to build them in: quick wins (L1, U4, U6) → navigation (U1) → transaction form (U3) → dashboard (U2) → the rest of the logic, top to bottom.

---

## Logic

## [x] L1. Transactions open on "today", so the list is usually empty

- **Where**: `TransactionController::index()`, `$defaults["from"]` and `$defaults["to"]` are both `Carbon::today()`.
- **Why it hurts**: tapping the Transactions tab most days shows "No transactions today". You have to open the date range to see anything, which is the main thing this page is for.
- **Fix**: default to the current month (`startOfMonth()` → `today`). The day groups and day totals already make a month easy to read. Change the empty-state text to "No transactions this month".
- Pair with U4 (month switcher), so moving to last month is one tap.

## [x] L2. Credit cards and loans

- **Where**: `AccountType` only has `cash`, `bank`, `mfs`.
- **Why**: a credit card is money you owe. Today it can only be added as a bank account with a negative balance, and then "Total balance" and net worth read like you have money you don't.
- **Fix**:
    - Add `CreditCard` and `Loan` to `AccountType` (plus `TAccountType`, the icon map and the account form). No migration if `type` is a string column; check the migration first.
    - `User::balances()` stays the sum of everything (net worth). The dashboard's total card shows "Assets", "Owed" and "Net" when the user has any liability account.
    - A liability's balance shows as "Owed ৳12,000" on its row and page, not "−৳12,000".
    - A payment to the card is a normal transfer (bank → card), which already works.
- Optional later: a credit limit and a statement day on the account.

## [x] L3. Transfers between currencies

- **Where**: `StoreTransactionRequest` / `UpdateTransactionRequest`, `TransactionController::saveTransfer()`, the transaction form (which now hides accounts in another currency, per 07 #2).
- **Why**: moving USD from a Payoneer account to a BDT bank account is common and can't be recorded today.
- **Fix**: a transfer is already two rows, one per account, so each side can keep its own amount with no migration.
    - Add `to_amount` to the requests: required when the two accounts' currencies differ, otherwise ignored.
    - `saveTransfer()` saves `to_amount` on the incoming row.
    - The form stops filtering "To account" by currency. When the currencies differ it shows a second `AmountInput` ("They receive", in the other currency) and the rate under it ("1 USD = 121.50 BDT"), worked out from the two amounts.
    - The transaction page shows both amounts.

## [x] L4. A default currency on the user

- **Where**: the form fallback `?? "BDT"` in `transactions/form`, `BudgetController::create()` guessing from the accounts, `Currency::Bdt` defaults.
- **Fix**: add a `currency` column to `users` (default `BDT`), set in Settings → Profile. Use it for new accounts, new budgets and the form fallbacks. It is also what plan 01 #6 option B (convert totals into one currency) would need later.

## [x] L5. Budget alerts

Plan 04 #4 already lists this as "Next".

- **Fix**: a `BudgetExceededNotification` with the same `title`, `body` and `url` as the others, sent when a budget's spending crosses 80% and again at 100% in a period.
- Check after a transaction is created or updated, after `ImportTransactions` and after `RecurringTransaction::process()`. One method, `Budget::notifyIfCrossed()`, called from those places, keeps it in one spot.
- To send each alert once per period, store `alerted_percent` (null, 80, 100) and `alerted_from` (the period start) on `budgets`. A new period resets it.

## [x] L6. Suggest the category from the description

- **Where**: the import already picks the category from the user's latest transaction with the same description. The transaction form doesn't.
- **Fix**: `transactions/create` gets a `suggestions` prop: the latest 300 distinct descriptions with their category (one grouped query). When the description matches one and no category is chosen yet, fill the category and show "Suggested from earlier" under it. Typing the description first then feels like a shortcut, not extra work.
- No new endpoint, no new table.

## [x] L7. Repeat a transaction, or make it recurring

- **Where**: `pages/transactions/show.tsx` only has edit and delete.
- **Fix**:
    - "Repeat": links to `transactions.create?from={id}`. `create()` reads it (scoped to the user) and pre-fills type, amount, accounts, category, description and tags, with the date set to now. No attachments.
    - "Make recurring": links to `recurring-transactions.create?from={id}` and pre-fills the same fields, monthly, starting a month after this one.
    - Both go in a "⋯" menu on the transaction page (see U6).

## [x] L8. Fix a balance without doing the maths

- **Why**: cash and bKash balances drift, because small spending goes unrecorded. Today the user has to work out the difference and add a transaction for it by hand.
- **Fix**: "Adjust balance" on an account's page opens a small dialog with the actual balance. Saving creates one income or expense for the difference, described as "Balance adjustment", with no category, so it stays out of category reports but the balance is right. A `BalanceAdjustmentRequest` and one action on `AccountController`.

## [x] L9. Search by amount, and treat `%` and `_` as text

- **Where**: the search in `TransactionController::index()` (and the other lists that use `whereContains`).
- **Fix**: when the search is a number ("1500", "1,500"), also match `amount` exactly. Escape `%` and `_` before `whereContains` (07 "Not bugs" already notes this).

## [x] L10. Smaller logic cleanups

- `Account::balance()` adds floats while `User::balances()` uses `Decimal`; switch to `Decimal::from` so the account page and the list can never differ by a cent (07, "Not bugs").
- The header pill ("Tap for balance") only adds up `AccountType::Cash` accounts (`HandleInertiaRequests`, `cashBalances`). That's a fine choice, but the pill should say "Cash" in its tooltip or label, so nobody reads it as their total.
- `WelcomeGuide`: registration already creates the default accounts and categories (`createDefaultAccounts()`, `createDefaultCategories()`), so two of its three steps are always ticked. Replace them with steps that need doing: "Check your account balances" (opens Accounts), "Record a transaction", "Set a budget or import a CSV". Store the dismissal on the user instead of `localStorage`, so it doesn't come back on every new device.

---

## UX: simpler

## [x] U1. Navigation without nested menus

Today the tab bar has two tabs and "+" (Dashboard, Transactions). Everything else (14 pages) sits in the avatar menu under four submenus: Planning, Reports, Files and Settings. Plan 04 #3 already says submenus are awkward on touch screens, and Accounts and Categories, which people open often, are three levels down under Settings → Finance.

- **Tab bar**: Home · Transactions · **+** · Budgets · More. Five slots in the grid (`grid-cols-5`), "+" in the middle as today.
- **More page** (`/space/more`, its own controller and page, no data): one plain list, grouped, one tap to everything:
    - Money: Accounts, Categories, Tags
    - Planning: Budgets, Recurring
    - Reports: Categories, Net worth, Monthly comparison
    - Files: Attachments, Import, Export
    - Settings: Profile, Security, theme switch, Log out
- **Avatar menu**: flat. Name and email, Profile, Settings, Theme, Log out. No submenus.
- **Wide screens**: the same groups as one sidebar or a top nav, built from the same link arrays in `lib/links.ts`, so the More page and the top nav never drift apart.
- The command palette stays as the power-user way in.

## [x] U2. A shorter dashboard

Today the dashboard stacks seven blocks: welcome guide, due recurring, total balance with account balances, four period cards, cash flow chart, top categories, budgets and recent transactions. On a phone the recent transactions are several screens down.

- **1. Balance card**: total (or assets / owed / net, L2) with the account chips, as now.
- **2. This month**: income, expense and net in one card, with "vs last month". Drop the today/week/year swipe cards; week and year belong in reports.
- **3. Needs attention**: one list that only appears when it has something: due recurring transactions (confirm / skip), budgets over 80%, the welcome steps. It replaces three separate blocks.
- **4. Recent transactions**: the last 5, with "View all".
- **5. Top spending** and the **cash flow chart** move below, or behind a "Insights" link to the reports. Keep one of them on the dashboard at most.
- The `Inertia::defer()` props stay deferred, with skeletons.

## [x] U3. A faster transaction form

The form is one long page today: type, amount, date & time, account, category, description, tags, attachments, then the buttons.

- **Order**: Type → Amount → Category → Account → Save. That's all most transactions need.
- **Category**: show the user's 8 most-used categories for the chosen type as tappable chips, with "All categories…" opening today's picker. One tap instead of open → scroll → pick. The counts come from one grouped query in `create()`.
- **Date**: a chip that reads "Now" (or "Today, 4:08 PM"); tapping it shows today's date & time input. Most entries are for now.
- **More details**: description, tags and attachments go under a "Add note, tags or receipt" toggle, open by default when editing or when any of them has a value.
- **Account**: default to the account used last, not the newest cash account (`create()` already picks one; change the query to the latest transaction's account).
- With L6, typing a description still fills the category, so both ways in work.

## [x] U4. Move between months in one tap

- On Transactions, a "‹ December 2026 ›" switcher above the list, next to the search. It sets `from` and `to` to that month. The date range filter stays for custom ranges and shows "Custom" in the switcher when the range isn't a whole month.
- Use the same switcher on an account's, category's and tag's page, so their totals and recent lists can be read month by month.

## [x] U5. Empty states with a next step

- `EmptyState` takes only an icon, title and description. Add an optional `action` (a button or link) and use it where there's an obvious next step: "New budget", "New recurring transaction", "Import a CSV" on an empty Transactions page, "Clear filters" when filters hide everything.

## [x] U6. Edit and delete in a "⋯" menu

Plan 05 #12 left this as a separate decision. With L7 and L8 adding actions, it's time.

- Account, category, tag and transaction pages: one "Edit" button plus a "⋯" menu (Repeat, Make recurring, Adjust balance, Archive, Delete, whichever apply). Delete stays behind `DeleteDialog`.
- Budget rows link to their category's transactions for the budget's period (what you want to see when a budget is close), with Edit in the row's "⋯".

## [x] U7. Smaller things

- **Undo instead of confirm** (not done: left for when the confirm dialogs feel slow in use) for deleting a transaction: delete right away and show a toast with "Undo" for a few seconds. Needs soft deletes on `transactions` (a migration, and every total already filters by its own query, so check they leave trashed rows out). Do this last, and only if confirm dialogs feel slow in use.
- **Names**: "Recurring" in menus, "Recurring transactions" as the page title, "Transactions" in the tab bar; pick one word per thing and use it everywhere (menus, palette, breadcrumbs, empty states).
- **Remember filters per page**: when you leave Transactions and come back with the back arrow, the last filters should still be there. Inertia's `remember` or keeping the query string on the tab link does it.

---

## Next: check, test, one currency

Added on 2026-12-20, after everything above was done. Order: N1 → N2 → N3 → N5 → N6.

## [x] N1. Run the checks end to end

- In Chrome, on the local test user: tap count for a plain expense at 390px, no submenus, recent transactions within two screens on a phone, and balances after transfers and adjustments.
- Most of all: a USD → BDT transfer, a credit card payment and a balance adjustment leave every balance, the net worth report and the header pill right. The net worth report hasn't been checked against transfers between currencies yet.
- Fix whatever it finds, one commit per fix.

## [x] N2. Tests for the new logic

Feature tests (Pest) for what L3–L9 added, the parts that are easy to break:

- Transfers between currencies: `to_amount` is required only when the currencies differ, and each side gets its own amount.
- Budget alerts: one at 80%, one at 100%, never twice in one period, again in the next.
- Balance adjustment: the right type and amount for a cash account and a credit card, nothing when it's already right, no category.
- Repeat and Make recurring: `template` is filled from the user's own transaction, a transfer is read from its outgoing side, someone else's transaction gives null.
- Search by amount: "1,500" and "1500.00" match 1500.00, "12.345" doesn't.
- The user's default currency: saved from Profile and used for new budgets.

## [x] N3. Totals in one currency (plan 01 #6, option B)

- **Why**: with a USD account, net worth and the dashboard show ৳ and $ side by side, with no single figure.
- **Fix**: the user's default currency (L4) is the base. An `exchange_rates` table (user, currency, rate to the base, entered by hand) and a small page under Settings to set them. Totals that add across accounts (net worth, the dashboard balance card and This month, the net worth report) convert into the base and show one figure, with the per-currency figures still shown under it. A currency with no rate stays separate and says it's missing a rate.
- No fetching of rates from outside services.

## [x] N5. Soft deletes, with Undo and a Trash page

Decided on 2026-12-20: every table with a model gets soft deletes, users included, and deleted things come back through an Undo toast or a Trash page.

- **Schema**: `softDeletes()` on users, accounts, categories, tags, transactions, recurring_transactions, budgets, files and exchange_rates, in their create migrations. The unique indexes on tags (user, name), budgets (user, category, period) and exchange rates (user, currency, base) go, since a deleted row would block a new one; the form requests check uniqueness among rows that aren't deleted instead.
- **Queries**: Eloquent hides deleted rows by itself, but hand-written joins and `exists` rules don't. Every join to accounts, categories, tags or transactions, and every `Rule::exists` and `Rule::unique` on those tables, leaves deleted rows out.
- **What deletes together**: a transfer's two sides; an account and its recurring transactions; a category and its budgets. They are restored together too, matched by the same `deleted_at`.
- **Files**: deleting no longer removes anything from storage. Only "Delete forever" does, so a restored transaction, account or category gets its attachments and logo back.
- **Undo**: deleting a transaction, account, category, tag, budget or recurring transaction happens at once, with no confirm dialog. The toast says "… deleted" with an Undo button for a few seconds. Delete account in Profile keeps its password check.
- **Trash page** under Settings: everything deleted, newest first, grouped by kind, with Restore and Delete forever (that one asks first). Restoring something whose account or category is still deleted says so instead of bringing back a broken row.
- **Users**: Delete account only hides the user and their data. They can't log in, with a password or a passkey, and the email stays taken. The `users:prune` command runs daily and, 90 days after, deletes the user for good with every row they own in every table, deleted ones included, and their stored files.
- Tests for each of these.

## [x] N6. Split a transaction across categories

Decided on 2026-12-20: one income or expense can be split into parts, each with its own category and amount.

- **Schema**: a `transaction_splits` table (transaction, category, amount). A split transaction has no category of its own; its parts add up to its amount. Parts go to the trash and come back with their transaction, and editing replaces them.
- **Totals**: every total by category reads "lines": a left join to the parts, with the category and amount taken from the part when there is one (`Transaction::LINE_CATEGORY`, `LINE_AMOUNT`). So category totals, budgets and their alerts, top spending on the dashboard, the categories report and the monthly comparison count each part in its own category.
- **Filters**: filtering by a category finds a split transaction when any part is in it, on Transactions, Export and the category page; a category with a part in a live transaction can't be deleted.
- **Form**: "Split across categories" under the category turns the field into parts, each a category and an amount, with what's left to split; "Use one category" goes back. The server checks there are at least two parts, each in a different category, adding up to the amount.
- **Showing it**: lists show a "Split" badge, and "Split across 2 categories" when there's no description; the transaction page lists the parts; Repeat copies them; the export lists them in the Category column as "Food: 2000.00; Household: 700.00".
- Tests for saving, the checks, the totals, budgets, filters and deleting.

## [x] N4. Decide first

These need a decision from the user before any work:

- ~~**Split a transaction across categories**~~: now N6.
- ~~**Undo on delete** (U7)~~: now N5.
