# Compare every exchange rate to USD

Follows `12-multi-currency-totals.md`. Every rate Kosh keeps should answer the same question: **what is 1 USD worth in this currency?**

## The problem

- The shared daily rates are already compared to USD: `{"BDT": "125.04", "EUR": "0.9351"}`.
- The user's own rates are compared to their default currency instead: `{"BDT": {"USD": "121.50", "EUR": "133.00"}}`.
- So a user who changes their default currency has to enter all their rates again, and the app needs two ways of reading rates.

## How it will work

- The user's own rates get the same shape as the daily ones: `{"BDT": "121.50", "EUR": "0.9135"}`.
- One calculation serves both: 1 unit of a currency in the default currency = the default currency's rate ÷ that currency's rate. With BDT as the default, 1 EUR = 121.50 ÷ 0.9135 = 133.00 BDT.
- Changing the default currency needs no new rates.
- Totals and reports are still shown in the user's default currency. Only the way rates are stored and entered changes.

## When Kosh converts

- **Never for an account.** Its balance and transactions stay in the account's own currency. A USD account stays in USD.
- **Never for a transfer between accounts with the same currency.** The same amount leaves and arrives, and no rate is stored.
- **For a transfer between two different currencies.** The rate suggests the amount that arrives, the user can change it, and the rate they really got is stored on the transfer.
- **The default currency makes no difference to a transfer.** USD to BDT needs a rate even when BDT is the default, because the two accounts use different currencies.
- **For the combined totals** on the dashboard, the accounts page and the net worth report. With 5,000 BDT and 10 USD, Kosh also shows one total in BDT. This is only for display, changes no saved amount, and is skipped when all accounts use the same currency.

## [x] 1. Stored rates

- [x] Change `users.exchange_rates` to one flat list against USD, with no grouping by default currency.
- [x] No migration is needed: the column stays JSON, in the create migration of `users`. Refresh the database again if it holds rates in the old shape.

## [x] 2. Reading the rates

- [x] Move the calculation out of `DailyExchangeRate::ratesTo()` into one shared place, `ExchangeRates::toBase()`, used for both the daily rates and the user's own.
- [x] Keep `User::exchangeRatesToBase()` returning what it does now, so the dashboard, the net worth report and the transfer form don't change.
- [x] If the default currency itself has no rate, nothing can be converted. Show every other currency as missing a rate.

## [x] 3. The currency settings page

- [x] Show each row as "1 USD in BDT", "1 USD in EUR" and so on, for every currency except USD. The default currency gets a row too, since totals need it.
- [x] Mark the default currency and the ones in the user's accounts, and list them first.
- [x] Change the description to say that rates are compared to the US dollar, and that totals are still shown in the default currency.
- [x] Turning automatic updates off copies the daily rates as they are, with nothing to work out.

## [x] 4. Data download

- [x] In the exchange rates CSV, drop the `base_currency` column and name the rate column so it is clear that it is per 1 USD.

## [x] 5. Tests

- [x] Update the 11 tests that fail since plan 12, in `CurrencyControllerTest`, `UserTest` and `PruneUsersTest`. They use the removed `ExchangeRate` model or table, or expect rates to be saved while automatic updates are on.

## [x] 6. Setting the rate on a transfer

- [x] Between two different currencies, the transfer form shows the exchange rate in its own field, filled in with the user's current rate.
- [x] Changing the rate works out the amount that arrives, and changing that amount works out the rate.
- [x] When editing an old transfer, the form shows the rate it was saved with. A "Reset to 1 USD = 123.9647 BDT" button replaces it with today's.
- [x] The rate stored on the transfer is still worked out on the server from the two saved amounts, so the three always agree.

## Not changing

- **The rate on a transfer** stays between its two currencies, such as 1 EUR = 133.00 BDT. It records what the user really got, and going through USD would hide that.
