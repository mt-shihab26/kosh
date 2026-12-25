<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Changelog
    |--------------------------------------------------------------------------
    |
    | What is new in the app, shown on the changelog page. Changes are grouped
    | by the date they were made, newest first, each with a title and a short
    | text in plain English.
    |
    */

    '2026-12-26' => [
        ['title' => 'Save and add another starts fresh', 'text' => 'The form is now empty after you save, apart from the account, so you no longer add the same transaction twice by mistake.'],
        ['title' => 'No more Undo in messages', 'text' => 'The message after you delete something no longer has an Undo button. You can still restore it from the Trash page.'],
        ['title' => 'Two-factor setup in dark mode', 'text' => 'The QR code is now dark on white in both themes, so every authenticator app can scan it. After a wrong code, you can type the next one right away.'],
        ['title' => 'Push in more browsers', 'text' => 'Some Chrome and Chromium browsers were told that push is not supported. You can now turn it on there too.'],
        ['title' => 'Clearer imports and exports', 'text' => 'Kosh now tells you when an import cannot reach the server or a column is missing, and when the dates of an export are the wrong way round.'],
        ['title' => 'Smoother lists and reports', 'text' => 'Search no longer drops letters while you type, category counts include their subcategories, and the report filters fit on phones.'],
    ],

    '2026-12-25' => [
        ['title' => 'Push notifications', 'text' => 'Get budget alerts and due recurring transactions on your phone or computer, even when Kosh is closed. Turn it on for each device under Notifications in your settings.'],
        ['title' => 'Notifications by email', 'text' => 'Kosh can now email you too, such as when a budget is used up or a recurring transaction needs you. Choose what you get in your settings.'],
        ['title' => 'Reminders for recurring transactions', 'text' => 'Hear about a recurring transaction the day before it is due, when Kosh adds it for you, and when it has waited 3 days for you.'],
        ['title' => 'Monthly summary', 'text' => 'Get your income, spending and top categories on the 1st of each month. It is off until you turn it on.'],
        ['title' => 'Security emails', 'text' => 'Kosh emails you when your password, email address, two-factor authentication or passkeys change, so you find out if it was not you.'],
        ['title' => '1 GB for your files', 'text' => 'Each user can now store up to 1 GB of files. Kosh tells you how much you have used when a new file does not fit.'],
        ['title' => 'Right amounts in more imports', 'text' => 'Amounts written with Tk. or Rs. in a CSV file are now read correctly.'],
        ['title' => 'No catching up after restoring', 'text' => 'When you restore or unarchive a recurring transaction, or restore its account, it skips the dates it missed and goes on from the next one.'],
        ['title' => 'Budget alerts after a change', 'text' => 'If you raise a budget after an alert, Kosh alerts you again when you reach the new limit.'],
    ],

    '2026-12-24' => [
        ['title' => 'Up to 10 files per transaction', 'text' => 'A transaction can now have up to 10 files, 20 MB each. If one already has more, it keeps them all.'],
        ['title' => 'Fresher exchange rates', 'text' => 'Kosh now checks for new exchange rates every two hours instead of once a day.'],
        ['title' => 'Better CSV imports', 'text' => 'Imports now understand short years such as 31/12/26, amounts marked Dr or Cr, and category names with a slash or colon. If an import fails, nothing is saved, so you can safely try again.'],
        ['title' => 'Deleted transfers in the trash', 'text' => 'Transfers you delete now show on the Trash page, so you can restore them or delete them forever.'],
        ['title' => 'More reliable recurring transactions', 'text' => 'A problem with one recurring transaction no longer holds up the others. Kosh also asks you to move recurring transactions out of a category before you delete it.'],
        ['title' => 'No catching up after unarchiving', 'text' => 'When you unarchive an account, its recurring transactions skip the dates they missed and go on from the next one.'],
        ['title' => 'The right day in more timezones', 'text' => 'Some browsers in places such as India, Vietnam and Ukraine were treated as UTC. Today, budgets and reports now follow your local day there too.'],
        ['title' => 'Safer uploads', 'text' => 'If a file cannot be saved, Kosh now tells you instead of losing it silently.'],
        ['title' => 'Safer profile changes', 'text' => 'Kosh now limits how many times someone can try your password when changing your profile.'],
    ],

    '2026-12-23' => [
        ['title' => 'Automatic exchange rates', 'text' => 'Kosh now gets new exchange rates every day for your totals. Prefer your own? Turn automatic updates off in your currency settings.'],
        ['title' => 'Quicker transfers between currencies', 'text' => 'Kosh fills in the exchange rate and the amount that arrives. Change either one, on a new transfer or an old one, and each transfer keeps its own rate.'],
        ['title' => 'Install Kosh as an app', 'text' => 'Add Kosh to your phone or computer from the More page, and open it from its own icon. On Android, hold the icon to add a transaction right away.'],
        ['title' => 'A clear message when you are offline', 'text' => 'If your connection drops, Kosh tells you and lets you try again. Your money data is never stored on the device.'],
        ['title' => 'Download all your data', 'text' => 'Your profile settings now have a button that gives you everything in one ZIP file: your records as CSV files, plus every file you uploaded.'],
        ['title' => 'A public site', 'text' => 'Kosh has a home page that explains every feature and answers common questions. It works on phones too.'],
        ['title' => 'Privacy, terms, security and contact pages', 'text' => 'Read what Kosh stores, how it is protected and how to reach us.'],
        ['title' => 'A new logo', 'text' => 'Kosh now has a wallet as its logo, on the site, in the app and on your browser tab.'],
    ],

    '2026-12-22' => [
        ['title' => 'A page for currency settings', 'text' => 'Your default currency and your exchange rates are now together on one page.'],
        ['title' => 'A simpler menu on phones', 'text' => 'The bottom bar on phones now has just Home, More and a button for a new transaction.'],
        ['title' => 'A tidier command menu', 'text' => 'The menu you open with Ctrl K, or ⌘K on a Mac, now sorts pages into groups and marks the one you are on.'],
    ],

    '2026-12-20' => [
        ['title' => 'Trash and undo', 'text' => 'Deleted something by mistake? Undo it right away, or bring it back later from the Trash page.'],
        ['title' => 'Split a transaction', 'text' => 'Divide one receipt between categories. Each part counts in its own category in totals, budgets and reports.'],
        ['title' => 'One total for all your currencies', 'text' => 'Enter your exchange rates in settings, and Kosh adds up your accounts in your default currency.'],
        ['title' => 'Budget alerts', 'text' => 'Kosh tells you when a budget reaches 80%, and again at 100%.'],
        ['title' => 'Category suggestions', 'text' => 'Type a description you used before, and Kosh suggests the category for it.'],
        ['title' => 'Repeat a transaction', 'text' => 'Enter the same transaction again, or make it recurring, from its page. The form is already filled in.'],
        ['title' => 'Match your real balance', 'text' => 'If an account does not match your bank or your wallet, enter the real balance and Kosh records the difference.'],
        ['title' => 'Search by amount', 'text' => 'Type a number such as 1,500 to find transactions with that amount.'],
    ],

    '2026-12-19' => [
        ['title' => 'Budgets', 'text' => 'Set a weekly, monthly or yearly limit for a category and watch the bar fill up as you spend.'],
        ['title' => 'Recurring transactions', 'text' => 'Enter rent, salary or a subscription once. Kosh adds it on time, or asks you to confirm or skip it.'],
        ['title' => 'Reports', 'text' => 'See spending by category, follow your net worth and compare one month with another.'],
        ['title' => 'Credit cards and loans', 'text' => 'Add what you owe as an account, and see what you have, what you owe and your net worth on the dashboard.'],
        ['title' => 'Transfers between currencies', 'text' => 'Move money from a dollar account to a taka account and record how much arrived.'],
        ['title' => 'Move from month to month', 'text' => 'Transactions open on the current month, with a switcher to go back and forward. Account, category and tag pages have it too.'],
        ['title' => 'A default currency', 'text' => 'Choose the currency you use most, and new accounts and budgets start with it.'],
        ['title' => 'A shorter transaction form', 'text' => 'Your most used categories are one tap away, your last account is already chosen, and extra details stay hidden until you need them.'],
        ['title' => 'More in the command menu', 'text' => 'Press Ctrl K, or ⌘K on a Mac, to add a transaction or budget, change the theme or hide your amounts, as well as open any page.'],
        ['title' => 'Better on phones', 'text' => 'The transaction list, menus and dashboard were redesigned for small screens.'],
        ['title' => 'Safer accounts', 'text' => 'Changing or resetting your password now logs you out of every other browser.'],
    ],

    '2026-12-18' => [
        ['title' => 'Import and export', 'text' => 'Bring in your bank history from a CSV file. A preview marks possible duplicates before anything is saved. You can export your transactions as CSV too.'],
        ['title' => 'Tags', 'text' => 'Tag everything from one trip or event, then filter your transactions by tag.'],
        ['title' => 'Receipts and other files', 'text' => 'Attach files to a transaction, and find them all on one page.'],
        ['title' => 'Hide your amounts', 'text' => 'One setting hides every amount in the app, for when someone is looking over your shoulder.'],
        ['title' => 'Go anywhere from the keyboard', 'text' => 'Press Ctrl K, or ⌘K on a Mac, to jump to any page.'],
        ['title' => 'Notifications', 'text' => 'A bell at the top of the app shows you what is new.'],
        ['title' => 'Light and dark themes', 'text' => 'Switch between light and dark from the profile menu, or follow your device.'],
        ['title' => 'Transactions by day', 'text' => 'Transactions are grouped by day, with the income and expenses of each day.'],
        ['title' => 'A guide for new users', 'text' => 'The dashboard shows a short guide to help you get started.'],
    ],

    '2026-12-15' => [
        ['title' => 'A fuller dashboard', 'text' => 'See totals for each period, cash flow, top spending and your latest transactions on one page.'],
        ['title' => 'Colors, icons and logos', 'text' => 'Give each account and category its own look, so you can spot it quickly in a list.'],
        ['title' => 'Time on every transaction', 'text' => 'Transactions now keep the time as well as the date, shown in your local time.'],
        ['title' => 'Currency symbols', 'text' => 'Amounts show symbols such as $ and ৳ instead of currency codes.'],
    ],

    '2026-12-14' => [
        ['title' => 'Accounts', 'text' => 'Keep your cash and bank accounts in one place, each with its own currency and opening balance.'],
        ['title' => 'Categories', 'text' => 'Sort your money into categories, and put categories inside other categories. New users start with a ready-made set.'],
        ['title' => 'Transactions and transfers', 'text' => 'Record income, expenses and transfers between your accounts, and filter them by date, account or category.'],
        ['title' => 'A protected login', 'text' => 'Log in with a password or a passkey, and add two-factor authentication for more safety.'],
    ],

];
