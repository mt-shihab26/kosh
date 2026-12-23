# Multi-currency totals

Accounts can be in seven currencies: BDT, USD, EUR, GBP, INR, SAR and AED. Totals across them are converted into the user's default currency.

Built already: the default currency, the user's own rates on the currency settings page, and converted totals on the dashboard and the net worth report. What's left is automatic rates. The home page already says exchange rates update automatically, so build this before launch, or change the text.

## How it works

Rates live in two places, and one setting decides which one a user's totals read:

- **Automatic updates on:** read the newest row of `daily_exchange_rates`. It is shared by everyone, and nothing is copied to the user.
- **Automatic updates off:** read the user's own rates, kept on their row in `users`. The separate `exchange_rates` table goes away.

The two are never mixed. To fix a single rate, the user turns automatic updates off and sets their own.

## [ ] 1. The daily rates table

- [ ] Make a `DailyExchangeRate` model with a `daily_exchange_rates` table. One row holds all the rates for one day:
    - `id`: uuid.
    - `date`: unique, so a day can't have two rows.
    - `rates`: JSON, what 1 USD is worth in each other currency, such as `{"BDT": "125.04", "EUR": "0.9351"}`.
    - `created_at` and `updated_at`.
- [ ] No `user_id` and no soft deletes: these rates belong to nobody.
- [ ] Keep every row. It is one small row a day, and the history can be used later.

## [ ] 2. The Frankfurter wrapper class

- [ ] Add `App\Support\Frankfurter`, made with `php artisan make:class`. It is the only place that knows the API's address and the shape of its answer.
- [ ] One public method, `latest(): array`, returns what 1 USD is worth in every other currency in the `Currency` enum, such as `["BDT" => "125.04", "EUR" => "0.9351"]`.
- [ ] Use Laravel's `Http` client, with a 10 second timeout and 3 tries. No new package.
- [ ] Send only currency codes, never user data.
- [ ] Throw an exception if the request fails, or if a currency is missing or its rate isn't above zero. It never returns part of the rates.
- [ ] It only fetches. Saving is the command's job, so moving to the backup API later means changing one class.
- [ ] Keep the address in `config/services.php`, so Kosh can point to its own copy of Frankfurter.

## [ ] 3. The daily fetch

- [ ] Add an `exchange-rates:fetch` command and schedule it in `routes/console.php` for 18:00 UTC (midnight in Bangladesh), when most central banks have published.
- [ ] Get the rates from `Frankfurter::latest()` and save them as that day's row. Running it twice in a day updates the same row.
- [ ] If the wrapper throws, log the error and save nothing. Totals keep using the newest saved row.
- [ ] Run the command once by hand after deploying, so there are rates from the start.

## [ ] 4. The setting and the user's own rates

- [ ] Add two columns to `users`:
    - `auto_exchange_rates`: a boolean that is on by default.
    - `exchange_rates`: JSON, empty by default, with the user's own rates grouped by default currency, such as `{"BDT": {"USD": "121.50", "EUR": "133.00"}}`. Grouping them means a change of default currency never uses a rate meant for another.
- [ ] In the same migration, copy every rate that isn't deleted from the `exchange_rates` table into the new column, then drop the table.
- [ ] Users who already entered rates start with automatic updates off, so their totals don't change without them asking.
- [ ] Remove what the old table needed: the `ExchangeRate` model and its factory, `User::exchangeRates()`, and its line in the code that erases a user's data. The rates now go with the user's row.
- [ ] Save rates from `CurrencyController::updateRates()` into the column. The form and its validation stay the same.

## [ ] 5. Reading the rates

- [ ] Change only `User::exchangeRatesToBase()`: pick the source from the setting and return the same array as now. The dashboard, the net worth report and the settings page all read rates through it.
- [ ] Work out each automatic rate through USD: the default currency's rate divided by the other currency's rate. With BDT as the default, 1 EUR = 125.04 ÷ 0.9351 = 133.72 BDT.
- [ ] Keep at least 10 decimals in that division. 1 BDT is about 0.008 USD, so 6 decimals would lose accuracy on large amounts.
- [ ] If there is no saved row yet, or a currency isn't in it, show that currency separately as missing a rate, as now.

## [ ] 6. The currency settings page

- [ ] Add an "Update rates automatically" switch above the exchange rates.
- [ ] **On:** show the rates as plain text, with the date they are from.
- [ ] **Off:** show the form as it is now.
- [ ] When the user turns it off, copy the newest automatic rates into their own rates for the currencies they have no rate for. Totals stay the same until they change something.
- [ ] When the user turns it back on, keep their own rates, ready for the next time.
- [ ] Refuse to save rates while automatic updates are on.

## [ ] 7. The rate on each transfer

A transfer between currencies already stores both amounts: what left and what arrived. It should also store its exchange rate, so the rate of that day stays on record.

- [ ] Add `exchange_rate` to `transactions`: a decimal with 10 decimals, empty by default. Only transfers between two currencies have one.
- [ ] Store the rate the user really got: the amount that arrived divided by the amount that left. 100 USD that arrives as 12,300 BDT has a rate of 123, even if the daily rate is 125.04, because banks add their own charge.
- [ ] Put the same number on both sides of the transfer: what 1 unit of the sending currency was worth in the receiving one.
- [ ] Work it out on the server in `TransactionController::saveTransfer()`, never from the form. Editing either amount works it out again, and it is emptied if the transfer becomes one currency or stops being a transfer.
- [ ] It never changes when the daily rates or the user's own rates change. Balances keep using the two amounts, not the rate.
- [ ] In the same migration, fill it in for existing transfers between currencies from their two amounts.
- [ ] **Transfer form:** suggest the amount that arrives, using the user's current rate for the two currencies. The user can change it to what really arrived. With no rate, leave it empty, as now.
- [ ] **Transaction page:** it already has a "Rate" row. Make it read the stored rate.
- [ ] **Data download:** add the column to the transactions CSV in `UserDataArchive`.

## [ ] 8. Texts to update

- [ ] **Home page:** it says "Fix any rate yourself, or turn off automatic updates and set your own". Change it, since fixing a rate now means turning automatic updates off.
- [ ] **Privacy page:** it says users type in or import their exchange rates. Add that Kosh can also get them from a public source, and that no user data is sent.
- [ ] **Changelog:** add an entry to `config/changelog.php`.
- [ ] **Data download:** in `UserDataArchive`, make the exchange rates CSV from the new column, and include the new setting.

## Not now

- **Past rates in the net worth report:** it uses the newest rate for every point. The daily rows make it possible to use each day's own rate, but only from the day the fetch starts.

## Where the rates come from

Use [Frankfurter](https://frankfurter.dev). Checked on December 23, 2026: it returns rates for all seven currencies.

- **Address:** `https://api.frankfurter.dev/v2/rates?base=USD&quotes=BDT,EUR,GBP,INR,SAR,AED`
- **Cost:** free, with no API key and no daily or monthly cap. Requests are only rate limited against abuse.
- **Source:** rates blended from central banks and other official sources.
- **Terms:** commercial use and storing the rates are allowed. Attribution is optional.
- **Limits:** these are daily reference rates, so they won't exactly match what a bank or card charges. There is no uptime guarantee.
- **If it shuts down:** it is open source, so Kosh can host its own copy.

Backup: [ExchangeRate-API's open endpoint](https://www.exchangerate-api.com/docs/free), `https://open.er-api.com/v6/latest/USD`. It also needs no key, covers all seven currencies and updates once a day, but the site must show a "Rates By Exchange Rate API" link.
