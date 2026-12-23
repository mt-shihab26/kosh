# Realistic seed data

Seed the finances of a software engineer in Dhaka, from January 1 of the current year to today. The dates follow the clock, so seeding next year also works.

## The person

- Lives in a rented flat in Dhaka. Take-home salary is ৳150,000 a month, rising to ৳165,000 in July, plus two Eid bonuses.
- Freelances for $300 to $900 in most months, paid to Payoneer and withdrawn to the bank at slightly under that day's rate.
- Spends about ৳100,000 to ৳130,000 in a normal month, and more around Eid.

## [ ] 1. Accounts and exchange rates

- [ ] Active accounts: Wallet, BRAC Bank Savings, bKash, City Bank Credit Card and Payoneer (USD).
- [ ] Archived accounts: Nagad and an old bank account.
- [ ] One exchange rate for every day since January 1, drifting slowly from about 122 to 125.04 BDT, instead of 90 days of random jumps.

## [ ] 2. Recurring transactions

- [ ] Start salary, rent and bills in January, and create their past transactions through `RecurringTransaction::process()`.
- [ ] Archive the old salary when the raise starts in July.
- [ ] Leave electricity and gym due, waiting to be confirmed.

## [ ] 3. Transactions (about 1,500 to 2,000)

- [ ] **Matching details:** give each kind of spending its own descriptions, category, price range, account and time of day. For example, a rickshaw is ৳30 to ৳120 in cash, and Foodpanda is ৳250 to ৳900 by bKash or card.
- [ ] **Weekly:** office commute and lunch from Sunday to Thursday, bazaar and outings on Friday and Saturday.
- [ ] **Monthly:** rent, service charge, broadband, electricity (higher in summer), gas, mobile recharge, DPS, money to parents and subscriptions.
- [ ] **Seasonal:** Ramadan iftar, Eid shopping and salami, Qurbani, zakat, Pohela Boishakh, a Cox's Bazar trip, winter weddings and income tax in November.
- [ ] **Eid dates:** take them from PHP's Hijri calendar plus one day, as Bangladesh usually is.
- [ ] **Balances that add up:** build the year day by day, with ATM withdrawals and bKash top-ups when money runs low, and the credit card paid monthly. No cash, bank or bKash balance goes below zero.
- [ ] **Today:** a normal day, only up to the current time. This replaces the 60 to 80 transactions per account seeded for today now.

## [ ] 4. Splits, tags, receipts and budgets

- [ ] Split supermarket trips between groceries and home items.
- [ ] Put tags such as `eid`, `trip` and `office` on the transactions they match.
- [ ] Attach receipts to larger purchases.
- [ ] Choose budget amounts so that some are fine, one is near its limit and one is over.

## [ ] 5. Factories

- [ ] Give the transaction, recurring transaction, account, category and tag factories matching Bangladeshi names and amounts.
- [ ] Keep the existing states, so current tests keep working.
- [ ] Use a fixed random seed in the seeders, so each run gives nearly the same data.

## [ ] 6. Checking

- [ ] Seed a temporary database outside the project, and check balances, dates, transfers and splits there.
- [ ] Run the existing tests. No new tests.
- [ ] Load the data with `php artisan migrate:fresh --seed`, only after the user agrees, since it **deletes everything in the database**.

## Not changing

- The category and user seeders, the default categories, and the database tables.
