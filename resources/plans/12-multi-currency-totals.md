# Multi-currency totals

Accounts have a `Currency` (BDT, USD, EUR, GBP, INR, SAR, AED), so totals across accounts need one of two rules:

- **A:** keep every total split by currency (what `balances()` effectively does now). Simple and exact.
- **B:** add a base currency in the user's settings and an `exchange_rates` table (manual entry or a daily fetch), then convert totals into it.

Recommendation: A for now, B once reports exist. Transfers between accounts in different currencies also need two amounts, one for each side.

- [ ] **Automatic exchange rates:** the home page says exchange rates update automatically. Build that before launch, or change the text. Advertising has to be true.
    - Get the rates from an API, and send it only currency codes, never user data.
    - Users can set a rate themselves when the automatic one is wrong.
    - Users can turn automatic updates on or off.

## Where the rates come from

Use [Frankfurter](https://frankfurter.dev). Checked on December 23, 2026: it returns rates for all seven currencies.

- **Address:** `https://api.frankfurter.dev/v2/rates?base=USD&quotes=BDT,EUR,GBP,INR,SAR,AED`
- **Cost:** free, with no API key and no daily or monthly cap. Requests are only rate limited against abuse.
- **Source:** rates blended from central banks and other official sources.
- **Terms:** commercial use and storing the rates are allowed. Attribution is optional.
- **Limits:** these are daily reference rates, so they won't exactly match what a bank or card charges. There is no uptime guarantee.
- **If it shuts down:** it is open source, so Kosh can host its own copy.

How to use it:

- Fetch one set of USD rates once a day in a scheduled job, for all users, and work out the other pairs from it.
- A rate the user typed in always wins over the automatic one.
- If a request fails, keep the last saved rates.

Backup: [ExchangeRate-API's open endpoint](https://www.exchangerate-api.com/docs/free), `https://open.er-api.com/v6/latest/USD`. It also needs no key, covers all seven currencies and updates once a day, but the site must show a "Rates By Exchange Rate API" link.
