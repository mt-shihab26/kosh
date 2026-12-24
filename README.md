<h1><img src="resources/assets/logos/logo-wide.svg" alt="Kosh" height="64"></h1>

**Know what comes in, what goes out and what you have.**

Kosh is a personal finance tracker. Write down your money as it moves, and it keeps the balances, budgets and reports for you.

![The dashboard on a computer, with net worth, the balance of each account and this month's income and expenses.](public/screenshots/dashboard-computer.webp)

| Transactions                                                                                                                             | Budgets                                                                                                                       | Net worth                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| ![The transactions page on a phone, listing transactions by day with the total of each day.](public/screenshots/transactions-phone.webp) | ![The budgets page on a phone, with a bar for each category showing how much is left.](public/screenshots/budgets-phone.webp) | ![The net worth report on a phone, with a line that rises from January to December.](public/screenshots/net-worth-phone.webp) |

The account in these pictures is an example.

## Features

- **Accounts**: add each place you keep money: cash, bank, mobile wallet, credit card or loan. Each one has its own balance, currency, color and icon or logo.
- **Transfers**: move money between your own accounts without it counting as income or spending.
- **Categories**: sort your income and spending, and nest categories inside each other.
- **Tags**: group anything that cuts across categories and accounts, such as a trip or a wedding, and see its total.
- **Split transactions**: divide one payment between several categories.
- **Receipts**: attach photos, PDFs or any other file to a transaction, and browse them all on one page.
- **Recurring transactions**: repeat a transaction by day, week, month or year. Let Kosh add it for you, or confirm or skip it yourself each time.
- **Budgets**: set a weekly, monthly or yearly limit for a category, and get a notification as you near it.
- **Search and filters**: find transactions by text, type, account, category, tag or date.
- **Reports**: break down income and spending by category, compare months and follow your net worth.
- **Currencies**: keep accounts in different currencies. Exchange rates update automatically every day, or you can set your own.
- **Import and export**: bring in a CSV from your bank with column matching, a preview and duplicate detection, and export your transactions to CSV.
- **Trash**: restore deleted items, or remove them for good.
- **Privacy**: hide every amount with one setting, and protect your login with a passkey or two-factor authentication.

## The name

Kosh comes from Bangla, where kosh (কোষ) is a treasury: the place where money is kept, counted and looked after. This one is yours.

## Questions

**Does Kosh connect to my bank?**
No. You add transactions yourself or import them from a CSV file. Kosh keeps records only, and it never holds or moves your money.

**Which currencies can I use?**
US dollar, Bangladeshi taka, euro, British pound, Indian rupee, Saudi riyal and UAE dirham. Each account can have its own.

**Does it work on my phone?**
Yes, in your browser. You can also add Kosh to your home screen and open it like an app.

**Can I take my data out?**
Yes. Download a complete copy of your data from your settings at any time, or export just the transactions you need as a CSV file.

**Does Kosh give financial advice?**
No. It shows you where your money goes, and the decisions stay with you.

## Stack

- PHP 8.5, Laravel 13
- Inertia.js 3 with React 19 and TypeScript
- Tailwind CSS 4
- Vite+ and Bun
- SQLite by default

## Development

### Prerequisites

- [Git](https://git-scm.com)
- [PHP](https://www.php.net) 8.5 with the `pdo_sqlite` and `gd` extensions
- [Composer](https://getcomposer.org) 2
- [Node.js](https://nodejs.org) 26
- [Bun](https://bun.sh) 1.4

### Clone and install

```bash
git clone https://github.com/mt-shihab26/kosh.git
cd kosh
```

Then install everything:

```bash
composer run setup
```

`setup` installs the PHP and JavaScript dependencies, creates `.env` from `.env.example`, generates the app key, runs the migrations and builds the frontend.

### Start the development server

```bash
composer run dev
```

This runs the Laravel server and Vite together. The app is served at the `APP_URL` in `.env` (`http://localhost:8000` by default).

## Author

Developed by [Shihab Mahamud](https://developershihab.com).

## License

Kosh is open source under the [MIT License](LICENSE).
