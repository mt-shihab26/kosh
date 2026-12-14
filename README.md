# Kosh

A personal finance tracker that helps you see where your money comes from, where it goes and how much you have.

## Features

- **Accounts**: keep track of each place you hold money and its balance.
- **Categories**: group your income and expenses, with categories inside categories.
- **Transactions**: record money coming in, going out and moving between accounts.
- **Filters**: find transactions by text, type, account, category or date.
- **Balances**: see how much you have across all your accounts at a glance.
- **Authentication**: sign up, sign in and keep your account secure.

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
