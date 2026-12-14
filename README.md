# Kosh

A personal finance tracker for your accounts, categories and transactions. Built for Bangladeshi taka (BDT) first, with support for other currencies.

## Features

- **Accounts**: cash, bank and MFS accounts with an opening balance and currency. Each account shows its current balance (opening balance + income − expenses).
- **Categories**: nested categories and subcategories, each with income and expense totals that include everything nested under it.
- **Transactions**: income, expenses and transfers between accounts. A transfer is stored as two linked rows: an expense on one account and income on the other.
- **Filters**: search, type, account, category and a date range picker with presets (Today, Last 7 days, This month, …). The transactions list shows today by default.
- **Balances**: the total balance of all accounts on the dashboard and accounts list, and the cash balance in the header. Archived accounts are left out of every total.
- **Authentication**: registration, email verification, password reset, two-factor authentication and passkeys (Laravel Fortify).

## Stack

- PHP 8.5, Laravel 13, Laravel Fortify
- Inertia.js 3 with React 19 and TypeScript
- Tailwind CSS 4
- Vite+ and Bun
- SQLite by default

## Getting started

The app lives in `apps/web`.

```bash
cd apps/web
composer run setup
```

`setup` installs the PHP and JavaScript dependencies, creates `.env` from `.env.example`, generates the app key, runs the migrations and builds the frontend.

Then start the development server:

```bash
composer run dev
```

This runs the Laravel server and Vite together. The app is served at the `APP_URL` in `.env` (`http://localhost:8000` by default).

### Timezone

Dates such as "today" are worked out on the server, which uses the `timezone` in `apps/web/config/app.php` (`UTC` by default). Change it to your own timezone (for example `Asia/Dhaka`) so that "today" matches your local day.

## Scripts

Run these from `apps/web`:

| Command | What it does |
| --- | --- |
| `composer run dev` | Start the Laravel server and Vite |
| `bun run build` | Build the frontend for production |
| `bun run lint` | Lint and type-check the frontend |
| `bun run format` | Format the frontend code |
| `php artisan test` | Run the test suite |

## Branches

Work happens on `dev`, and `main` is the stable branch. To update `main` and rebase `dev` onto it, run from the repository root:

```bash
./rebase.sh
```

The script pulls `main`, rebases `dev` onto it, force-pushes `dev` (with lease) and returns you to the branch you started on.
