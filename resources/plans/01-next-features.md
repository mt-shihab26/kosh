# Next features

Kosh is a web app only: there is no desktop or mobile app, and none is planned. Phones use the same web app, which can be installed from the browser (`09-pwa.md`).

The order to build them in: dashboard → budgets → recurring transactions → CSV import/export → reports. Decide multi-currency before reports, because every total in a report depends on it.

## [x] 1. Dashboard

Replace the `PlaceholderPattern` boxes in `resources/js/pages/dashboard.tsx` with real numbers.

- **Total balance**: already done (`TotalBalance`, `User::balances()`).
- **This month**: income, expense and net, with the change from last month. Add `User::monthSummary(Carbon $month)`.
- **Top spending categories**: this month's expenses rolled up to top-level categories with `Category::ancestors()`. Show the top 5 with share bars.
- **Cash flow**: income against expense for each of the last 12 months, as a bar chart. Add `User::cashFlow(int $months = 12)`.
- **Recent transactions**: the last 10, each linking to `transactions.show`.
- Leave transfers out of every total (`whereNull('transaction_id')`).
- Load the slower props with `Inertia::defer()` and show skeletons while they load.
- A chart library would be a new dependency and needs approval.

## [x] 2. Budgets

A spending limit per category for each period, showing spent and remaining.

- [x] `budgets` table: `user_id`, `category_id`, `amount`, `period` (`BudgetPeriod` enum: monthly/weekly/yearly), `currency`, `starts_on`, `archived_at`. Unique on `(user_id, category_id, period)`.
- [x] `Budget::spent($from, $to)` adds up expenses in the category and its descendants (`Category::descendantIds()`), leaving out transfers.
- [x] `BudgetController` with resource routes, following the layout of `CategoryController`.
- [x] Pages: `budgets/index` (progress bars: warning above 80%, red above 100%), `create`, `edit`. Also show the budget on `categories/show` and on the dashboard.
- [x] Unspent money doesn't roll over: each period starts again from zero.
- [x] A parent and its child can both have a budget, and each is tracked on its own: spending in the child counts towards both.

## [x] 3. Recurring transactions

Templates for rent, salary and subscriptions, so they don't have to be entered by hand.

- [x] `recurring_transactions` table: the same fields as a transaction (`account_id`, `category_id`, `type`, `amount`, `description`), plus `frequency` (enum: daily/weekly/monthly/yearly), `interval`, `next_on`, `ends_on`, `auto_create` (bool), `archived_at`.
- [x] A daily scheduled command (`make:command`) that, for each due template, either creates the transaction (`auto_create`) or marks it as due.
- [x] A "Due" list on the dashboard with buttons to confirm or skip.
- [x] Add `recurring_transaction_id` (nullable) to `transactions` so every created transaction links back to its template.
- [x] Handle month-end dates (31st → last day of the month).

## [x] 4. CSV import and export

Both live on one page, `/import-export` (`ImportExportController`), linked from the profile menu and the command palette. No table: the browser keeps the file and sends it with each step.

- [x] **Import** has three steps: choose the CSV, match its columns (date and date format; a signed amount, an amount plus a type column, or debit and credit columns; description; category) and pick the account, then preview. Columns are guessed from their names. Up to 5 MB and 5,000 rows.
- [x] The preview flags rows that can't be imported and likely duplicates: same account, type, local day and amount, and a similar description. Duplicates are skipped unless ticked.
- [x] Categories come from a category column (name or full path) or, optionally, from the user's latest transaction with the same description. A rules table could come later.
- [x] The import runs in a queued job (`ImportTransactions`) and sends a notification when it finishes.
- [x] **Export**: download transactions as CSV, filtered by account, type, category, tag and date range. The file can be imported again.

## [x] 5. Reports

- [x] Spending and income by category for any date range, as a bar or pie chart that you click to see subcategories.
- [x] Net worth over time: daily or monthly running balance across accounts, built from the opening balances and transactions.
- [x] A month-by-month comparison table for categories.
- [x] Each report has its own controller (`Reports\CategoryReportController`, `NetWorthReportController`, `ComparisonReportController`), page folder (`pages/reports/categories`, `net-worth`, `comparison`) and components folder, and is linked from a "Reports" submenu in the profile menu and the command palette. Each controller keeps its own queries as private methods (`categoryTotals()`, `monthlyCategoryTotals()`, `netWorth()`), along with its date-range filters.

## 6. Multi-currency totals

Accounts have a `Currency` (BDT, USD, EUR, GBP, INR, SAR, AED), so totals across accounts need one of two rules:

- **A:** keep every total split by currency (what `balances()` effectively does now). Simple and exact.
- **B:** add a base currency in the user's settings and an `exchange_rates` table (manual entry or a daily fetch), then convert totals into it.

Recommendation: A for now, B once reports exist. Transfers between accounts in different currencies also need two amounts, one for each side.

- [ ] **Automatic exchange rates:** the home page says exchange rates update automatically. Build that before launch, or change the text. Advertising has to be true.
    - Get the rates from an API, and send it only currency codes, never user data.
    - Users can set a rate themselves when the automatic one is wrong.
    - Users can turn automatic updates on or off.

## [x] 7. Tags and attachments

- [x] **Tags**: a `tags` table plus a `tag_transaction` pivot. Tags group things across categories (e.g. "trip-2026"), can be filtered on `transactions/index`, and can be shown in reports (once reports exist). Managed on their own pages under settings (`/settings/tags`: list, create, edit, delete, with a color, a description and income/expense totals), picked from a select in the transaction form, where a "New tag" button adds a new one, kept on both sides of a transfer, and matched by search. Deleting a tag keeps its transactions.
- [x] **Attachments**: receipt photos or PDFs on a transaction, kept on the configured disk with a size and type limit. Show thumbnails on `transactions/show`.

## 8. Public site

- [x] **Link previews:** sharing Kosh on Facebook, WhatsApp or X shows a card with the logo.
    - The tags are in `components/screens/site/link-preview.blade.php`, used by both the `site` and `app` layouts.
    - Every page shares one 1200×630 image, `public/og-image.png`.
- [x] **Search basics:** help search engines find the public pages.
    - `/sitemap.xml` lists the home, changelog, privacy, terms, security and contact pages. Add new public pages to `HomeController::sitemap()`.
    - Each page has a canonical address, set in `components/layouts/site.blade.php`.
    - `/robots.txt` is a route that points to the sitemap, so it always uses the live domain.
- [x] **Changelog page:** show visitors and users what is new in Kosh, at `/changelog`.
    - List changes newest first, each with a date, a title and a short text in plain English.
    - Use `<x-layouts.site>`, with its own route in `Site\HomeController`.
    - Linked in the site footer. New entries go at the top of `config/changelog.php`.
- [x] **Branded error pages:** 404 (not found), 419 (page expired), 429 (too many requests), 500 (server error) and 503 (maintenance).
    - The pages are in `resources/views/errors` and share `components/layouts/error.blade.php`, which needs no database, session or built assets.
    - Inside the app, `App\Exceptions\RespondToInertiaErrors` shows a failed action as a message, and a failed page load as the full error page.
- [ ] **Security headers:** Kosh sends none of the common ones, and a finance app should.
    - Stop other sites from showing Kosh inside a frame (`X-Frame-Options` and `frame-ancestors`).
    - Force `https` once the site is live (`Strict-Transport-Security`), in production only.
    - Add `X-Content-Type-Options: nosniff` and a `Referrer-Policy`, so links to other sites don't share the full page address.
    - Set them in one middleware for every page, public and logged in.
- [ ] **Real screenshots on the home page:** it shows no pictures of the app, and people want to see a finance app before they sign up.
    - Use the test account's data, never a real person's.
    - Show the main pages, such as the dashboard, transactions, budgets and reports, on a computer and on a phone.
    - Keep the images small so the page stays fast, and describe each one in its alt text.
- [ ] **Update the changelog:** the newest work from December 23, 2026 isn't listed yet.
    - Add installing Kosh as an app, and the offline page, to that date in `config/changelog.php`.

## Not now

- Bank syncing is bigger than everything here and doesn't block any of it.
