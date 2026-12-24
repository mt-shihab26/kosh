# Push and email notifications

Today four notifications exist, and all go only to the bell. This is step 1 of `16-new-features.md`, and covers step 8 of `09-pwa.md`.

## Where they are sent

**Already in the bell: add push and email**

- [ ] Budget reaches 80%: bell, push. Email off by default. (`Budget::notifyIfCrossed()`)
- [ ] Budget reaches 100%: bell, push, email. (same place)
- [ ] Recurring transaction is due: bell, push, email. (`RecurringTransaction::process()`)
- [ ] Import finished or failed: bell, push. Email only when it failed. (`ImportTransactions`)
- [ ] Welcome: bell, email. No push, since no device is subscribed yet. (`CreateNewUser`)

**New: money**

- [ ] Recurring transaction added automatically: bell, push. One message per run, even when it catches up several dates.
- [ ] Recurring transaction due tomorrow: push. Needs a "reminded for" date on the row, so it goes out once.
- [ ] Due transaction still waiting after 3 days: push, email, once.
- [ ] Monthly summary on the 1st, with income, spending and top categories: email, off by default.

**New: security (email always, can't be turned off)**

- [ ] Password changed in settings, or reset by email. (`SecurityController`, `ResetUserPassword`)
- [ ] Email address changed: sent to the **old** address. (`ProfileController::update()`)
- [ ] Two-factor turned on or off, or recovery codes regenerated. (Fortify events)
- [ ] Passkey added or removed. (`PasskeyRegistered`, `PasskeyDeleted`)
- [ ] Account deleted: says the data is erased after 90 days. Sent straight to the address, since a queued job can't load a deleted user.

**Already emails, no change:** confirm your address, reset your password.

**Not notified:** exchange rate updates, exports, data downloads, trash, and anything the user just did on screen.

**Later, with their own features:** credit card payment reminders, savings goals, low balance forecast.

## How to build it

1. [ ] **Email first:** it needs no new package. Add `toMail()` and queue the notifications, sending after the database commit because imports notify inside a transaction. Only email verified addresses, except for security emails.
2. [ ] **Choices:** a `notification_preferences` JSON column on `users`, and a Settings → Notifications page with push and email switches per type. `via()` reads them; the bell always stays on.
3. [ ] **Timezone:** save it on `users` from the existing cookie. Monthly summaries need it; recurring transactions already have their own.
4. [ ] **Security emails**, then the new money notifications.
5. [ ] **Push:** install `laravel-notification-channels/webpush`, then follow step 8 of plan 09: keys, device switch, `sw.js` handlers, expired subscriptions. Check first that it supports Laravel 13 and our UUID user ids.
6. [ ] **Privacy:** leave amounts out of push and email when "hide amounts" is on. Delete a device's subscription on logout, and all of them when the account is deleted. Update the privacy page (it only mentions account emails) and the changelog.
7. [ ] **Production:** a queue worker must be running. `.env.example` uses Gmail, which limits daily sending, so consider a proper email service before the monthly summary.

## Checks

- Trigger each one locally with `MAIL_MAILER=log`, and check that turning a switch off stops only that channel.
- Test push on a real Android phone and an installed iPhone app over `https`.
- No tests unless you ask for them.

## Your decisions

- Is the new `webpush` package OK? Push can't start without a yes; email can.
- Are the on/off defaults above right, especially email for due transactions?
- Do you want "new login" emails? I left them out: Kosh doesn't track known devices, so every login would send one.
