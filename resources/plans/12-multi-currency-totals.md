# Multi-currency totals

Accounts have a `Currency` (BDT, USD, EUR, GBP, INR, SAR, AED), so totals across accounts need one of two rules:

- **A:** keep every total split by currency (what `balances()` effectively does now). Simple and exact.
- **B:** add a base currency in the user's settings and an `exchange_rates` table (manual entry or a daily fetch), then convert totals into it.

Recommendation: A for now, B once reports exist. Transfers between accounts in different currencies also need two amounts, one for each side.

- [ ] **Automatic exchange rates:** the home page says exchange rates update automatically. Build that before launch, or change the text. Advertising has to be true.
    - Get the rates from an API, and send it only currency codes, never user data.
    - Users can set a rate themselves when the automatic one is wrong.
    - Users can turn automatic updates on or off.
