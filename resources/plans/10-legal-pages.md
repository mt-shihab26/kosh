# Legal pages

Which pages Kosh needs before it opens to the public, in Bangladesh and the US, and what each one has to say.

This is a checklist, not legal advice. It was researched in December 2026. Have a lawyer check the finished pages, and above all the points under "Ask a lawyer".

**The short answer:** a Privacy Policy is the one page that is clearly required. Terms of Service aren't required by a law, but don't launch a money app without them. Everything else is either a small addition or can wait.

| Page                         | Needed?                                   | Address            |
| ---------------------------- | ----------------------------------------- | ------------------ |
| Privacy Policy               | Required                                  | `/privacy`         |
| Terms of Service             | Strongly recommended                      | `/terms`           |
| Contact                      | Needed by the privacy page                | `/contact`         |
| Cookies                      | A section in the Privacy Policy is enough | `/privacy#cookies` |
| Delete your account and data | A section in the Privacy Policy is enough | `/privacy#delete`  |
| Security                     | Optional, good for trust                  | `/security`        |
| Refunds and billing          | Only once Kosh charges money              | `/refunds`         |

## Before launch

The pages are built, but they show a yellow gap for every fact below until it is set in `config/legal.php`.

- [x] `operator`: the legal name of the person or company that runs Kosh.
- [x] `country`: the country they are based in.
- [x] `email`: an address someone reads.
- [x] `hosting_company`: who hosts the data.
- [x] `data_country`: the country of the server, which is the DigitalOcean region.
- [x] `email_provider`: who sends the emails.
- [x] `backup_days`: how many days backups are kept.
- [x] Set up backups that are deleted after 90 days, to match `backup_days`.
- [x] `governing_law`: whose law and courts apply. Have the lawyer confirm it.
- [x] Set `updated_on` to the launch date, and change it whenever the text changes.

The pages also make promises that people have to keep: emailing users before an important change, telling them about a leak, and erasing a deleted account sooner when asked.

## [x] 1. Privacy Policy

**Why:** California's online privacy law (CalOPPA) requires one from any commercial site that collects personal information from people in California, whatever the size of the company. Bangladesh passed its Personal Data Protection Act in 2026. Names, email addresses and financial records are all personal information.

It has to match what the app really does. In the US, a privacy promise you don't keep can be treated as deceiving customers. Today the app stores:

- **Account:** name, email, a hashed password, two-factor secrets and passkeys.
- **Money:** accounts, balances, transactions, categories, tags, budgets, recurring transactions and exchange rates, all typed in or imported by the user. Kosh never connects to a bank.
- **Files:** receipts, logos and other uploads, which can hold sensitive details such as addresses or card digits.
- **Technical:** IP address and browser for each login session, kept in the `sessions` table, and the timezone.

It also has to say:

- [x] Who runs Kosh: legal name, country and a contact email.
- [x] Why each kind of data is collected, and that it isn't sold or used for ads.
- [x] Who else handles it: the hosting company, the email provider (`.env.example` points to Gmail) and, later, the exchange rate API. Send that API only currency codes, never user data.
- [x] Which country the data is stored in. This matters for users in Bangladesh if the server is abroad.
- [x] How long it is kept. A deleted account is erased after 90 days by `users:prune`, and read notifications after 90 days. Backups need a stated limit too.
- [x] How to see, correct, export and delete your data.
- [x] How the site responds to "Do Not Track" signals, and whether others track visitors on it. Today nobody does.
- [x] That Kosh is for adults (18 and over), and never knowingly for children under 13.
- [x] The date it took effect, and how users hear about changes.

### Cookies section

Kosh only uses cookies that make it work: the login session, "remember me", form protection (CSRF), appearance, sidebar and timezone. There are no ads or analytics, so list them here and skip the cookie banner. Adding something like Google Analytics changes that.

## [x] 2. Terms of Service

**Why:** these are the rules of use, and they limit what you can be blamed for. A wrong total or a lost record matters more in a money app than in most others.

- [x] Kosh is a record-keeping tool. It is **not financial, tax, investment or legal advice**, and not a bank. It never holds or moves money.
- [x] Balances, reports and exchange rates can be wrong or out of date. Users should check them before relying on them.
- [x] Users are responsible for what they enter and upload, and for keeping their login safe.
- [x] The service comes "as is", with a limit on liability.
- [x] When an account can be suspended or closed, and what happens to its data.
- [x] Minimum age. 18 is the simplest choice.
- [x] Which country's law applies and where disputes are settled.
- [x] How changes to the terms are announced.

## [x] 3. Contact

- [x] A real email address that someone reads, for support, privacy requests and security reports. A `mailto:` link is enough to start.
- [x] Replace `hello@example.com` as the sender address in production.

## [x] 4. Changes in the app

The pages alone aren't enough. These make them true:

- [x] **Register page:** "By creating an account you agree to the Terms and Privacy Policy", with both linked. Done as a sentence under the button. For stronger proof later, use an unticked checkbox and save the date and version accepted on the user.
- [x] **Links:** Privacy, Terms and Contact in the site footer (`components/layouts/site.blade.php`), on the login and register pages, and in the app's settings.
- [x] **Delete account page:** say that data is erased for good after 90 days, and offer a way to ask for it sooner.
- [x] **Download all your data:** a section in settings, right above "Delete account", that gives the user a complete copy: accounts, transactions, categories, tags, budgets, recurring transactions, exchange rates and uploaded files. Built in `UserDataArchive`: a ZIP file with one CSV file per kind of record, plus the uploads. Records in the trash are included.
- [x] **Home page:** it says exchange rates update automatically, which is not built yet. Moved to `01-next-features.md`, under "Multi-currency totals". Build it before launch, or change the text.
- [x] **Data breach plan:** see "If data leaks" below. Every US state has a law about telling the people affected.

## [x] 5. Building the pages

- [x] Blade pages in `resources/views/pages` (`privacy`, `terms`, `contact`, `security`) that use `<x-layouts.site>`, each with its own route and outside the `/space` group.
- [x] Plain English, short sections, a "Last updated" date at the top.

## If data leaks

The person who runs Kosh does all of this, unless someone else is named here. Have a lawyer confirm the deadlines.

1. **Stop it.** Close the hole, or take the site offline. Change the database, email and hosting passwords.
2. **Log everyone out.** Empty the `sessions` table and replace the users' remember tokens. If `APP_KEY` leaked, two-factor secrets are at risk too, so get help before changing it.
3. **Keep the evidence.** Save the logs before anything clears them. Write down what happened and when you found out.
4. **Work out who is affected,** what data got out and where those people live.
5. **Call a lawyer the same day.** Deadlines for telling people and regulators depend on where users live, and some are only a few days.
6. **Tell the people affected** by email: what happened, which data, what you did and what they should do.
7. **Fix the cause,** then write down what changes so it can't happen again.

## Not needed now

- **CCPA:** California's bigger privacy law covers businesses with more than about $26.6 million in yearly revenue ($28.5 million from January 2027), or that buy, sell or share the data of 100,000 or more Californians, or that earn half their revenue from selling or sharing data.
- **Cookie banner:** see the cookies section above.
- **Unsubscribe links and a postal address in emails:** US law asks for these in marketing emails. Kosh only sends emails about the account. A newsletter would need both.
- **Refund policy:** only once there is something to pay for.

## Ask a lawyer

- [ ] **Bangladesh's Personal Data Protection Act, 2026:** Parliament passed it in April 2026, replacing the 2025 ordinance. Sources disagree about when its parts take effect, with enforcement reported to start around May 2027. Check the official gazette for its rules on consent, notices and storing data abroad.
- [ ] **The FTC Safeguards Rule (US):** it sets security rules for "financial institutions", and that term covers more than banks. Whether it covers a budgeting app that never touches a bank isn't clear. Businesses with data on fewer than 5,000 people are excused from parts of it, not all of it.
- [ ] **Europe and the UK:** the app offers EUR and GBP. If you market to people there, GDPR applies, and it asks for more: a legal basis for each use of data, faster deletion and possibly a local representative.
- [x] **Who runs Kosh:** the pages name Shihab Mahamud personally, not a company, which decides who is liable. Ask the lawyer whether registering a company first is better.

## Sources

- [California Business and Professions Code § 22575 (CalOPPA)](https://law.justia.com/codes/california/code-bpc/division-8/chapter-22/section-22575/)
- [California Attorney General: how to read a privacy policy](https://oag.ca.gov/privacy/facts/online-privacy/privacy-policy)
- [CCPA thresholds from 2027](https://www.acainternational.org/news/california-raises-ccpa-fines-and-revenue-threshold-for-2027/)
- [FTC: what your business needs to know about the Safeguards Rule](https://www.ftc.gov/business-guidance/resources/safeguards-rule-what-your-business-needs-know)
- [Overview of Bangladesh's Personal Data Protection Act, 2026](https://securiti.ai/bangladesh-personal-data-protection-act-overview/)
- [Is Bangladesh's data protection law already in force?](https://www.omnistra.io/blog/bangladesh-data-protection-law-in-force)
