# Kosh

A personal finance tracker that helps you see where your money comes from, where it goes and how much you have.

## Features

- **Dashboard**: see your balances, recent activity and spending at a glance.
- **Accounts**: keep track of each place you hold money, its balance and balance adjustments.
- **Categories and tags**: group your income and expenses, with categories inside categories, and label transactions with tags.
- **Transactions**: record money coming in, going out and moving between accounts, with file attachments.
- **Filters**: find transactions by text, type, account, category, tag or date.
- **Recurring transactions**: schedule repeating transactions, then confirm or skip each one.
- **Budgets**: set spending limits and follow how much is left.
- **Reports**: break down spending by category, compare periods and follow your net worth.
- **Import and export**: import transactions from CSV with column mapping and a preview, and export them to CSV.
- **Currencies**: choose your currency and set exchange rates.
- **Trash**: restore or permanently delete removed items.
- **Authentication**: sign up, sign in, two-factor authentication and passkeys.

## Stack

- PHP 8.5, Laravel 13
- Inertia.js 3 with React 19 and TypeScript
- Tailwind CSS 4
- Vite+ and Bun
- SQLite by default

## Development

```bash
composer run setup
```

`setup` installs the PHP and JavaScript dependencies, creates `.env` from `.env.example`, generates the app key, runs the migrations and builds the frontend.

Then start the development server:

```bash
composer run dev
```

This runs the Laravel server and Vite together. The app is served at the `APP_URL` in `.env` (`http://localhost:8000` by default).
