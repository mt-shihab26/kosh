# Push and email notifications

Today four notifications exist, and all go only to the bell. This is step 1 of `16-new-features.md`, and covers step 8 of `09-pwa.md`.

## Where they are sent

**Already in the bell: add push and email**

- [x] Budget reaches 80%: bell, push. Email off by default. (`Budget::notifyIfCrossed()`)
- [x] Budget reaches 100%: bell, push, email. (same place)
- [x] Recurring transaction is due: bell, push, email. (`RecurringTransaction::process()`)
- [x] Import finished or failed: bell, push. Email only when it failed. (`ImportTransactions`)
- [x] Welcome: bell, email. No push, since no device is subscribed yet. (`CreateNewUser`)

**New: money**

- [x] Recurring transaction added automatically: bell, push. One message per run, even when it catches up several dates.
- [x] Recurring transaction due tomorrow: push. Needs a "reminded for" date on the row, so it goes out once.
- [x] Due transaction still waiting after 3 days: push, email, once.
- [x] Monthly summary on the 1st, with income, spending and top categories: email, off by default.

**New: security (email always, can't be turned off)**

- [x] Password changed in settings, or reset by email. (`SecurityController`, `ResetUserPassword`)
- [x] Email address changed: sent to the **old** address. (`ProfileController::update()`)
- [x] Two-factor turned on or off, or recovery codes regenerated. (Fortify events)
- [x] Passkey added or removed. (`PasskeyRegistered`, `PasskeyDeleted`)
- [x] Account deleted: says the data is erased after 90 days. Sent straight to the address, since a queued job can't load a deleted user.

**Already emails, no change:** confirm your address, reset your password.

**Not notified:** exchange rate updates, exports, data downloads, trash, and anything the user just did on screen.

**Later, with their own features:** credit card payment reminders, savings goals, low balance forecast.

## How to build it

1. [x] **Email first:** it needs no new package. Add `toMail()` and queue the notifications, sending after the database commit because imports notify inside a transaction. Only email verified addresses, except for security emails.
2. [x] **Choices:** a `notification_preferences` JSON column on `users`, and a Settings → Notifications page with push and email switches per type. `via()` reads them; the bell always stays on.
3. [x] **Timezone:** save it on `users` from the existing cookie. Monthly summaries need it; recurring transactions already have their own.
4. [x] **Security emails**, then the new money notifications.
5. [x] **Push:** install `laravel-notification-channels/webpush`, then follow step 8 of plan 09: keys, device switch, `sw.js` handlers, expired subscriptions. Check first that it supports Laravel 13 and our UUID user ids.
6. [x] **Privacy:** leave amounts out of push and email when "hide amounts" is on. Delete a device's subscription on logout, and all of them when the account is deleted. Update the privacy page (it only mentions account emails) and the changelog.
7. [ ] **Production:** a queue worker must be running. `.env.example` uses Gmail, which limits daily sending, so consider a proper email service before the monthly summary.

## Checks

- [x] Trigger each one locally with `MAIL_MAILER=log`, and check that turning a switch off stops only that channel.
- [ ] Test push on a real Android phone and an installed iPhone app over `https`.
- No tests unless you ask for them.

## Notes

- Pushes and emails wait until 8:00 in the user's timezone when it is still night, since recurring transactions become due at midnight. Import results go out right away.
- Recurring transactions that repeat every day get no "due tomorrow" reminder.
- The old address is told about an email change only if it was confirmed.
- Push also stops on every other device when the password changes.
- The `push_device` cookie holds the id of the browser's subscription, so logging out knows which one to delete.
- No "new login" emails: Kosh doesn't track known devices, so every login would send one.

### When deploying

- [ ] Run the migrations, and `php artisan webpush:vapid` once. Never change the keys after that.
- [ ] If the database already has users, add the new columns by hand **before** the new code goes live. They are in the create migrations, which do not run again, and every page fails without them:

    ```bash
    php artisan tinker --execute 'Schema::table("users", function ($table) { $table->string("timezone")->default("UTC"); $table->json("notification_preferences")->nullable(); $table->date("summarized_month")->nullable(); $table->timestamp("welcomed_at")->nullable(); }); Schema::table("recurring_transactions", function ($table) { $table->date("reminded_for")->nullable(); $table->date("followed_up_for")->nullable(); }); DB::table("users")->whereNotNull("email_verified_at")->update(["welcomed_at" => now()]);'
    ```

- [ ] If the database already has users, also give the saved notifications their new class names, or the getting-started guide forgets that a CSV was imported. The `files` migration has a new number too, so update its record or `migrate` fails on the existing table. Run this before `migrate`:

    ```bash
    php artisan tinker --execute 'foreach (["BudgetExceeded" => "Budgets", "ImportFinished" => "Imports", "RecurringTransactionDue" => "RecurringTransactions", "Welcome" => "Auth"] as $name => $folder) { DB::table("notifications")->where("type", "App\\Notifications\\{$name}Notification")->update(["type" => "App\\Notifications\\{$folder}\\{$name}Notification"]); } DB::table("migrations")->where("migration", "0001_01_01_000005_create_files_table")->update(["migration" => "0001_01_01_000007_create_files_table"]);'
    ```

- [ ] Check that `APP_URL` is the real `https` address, since `VAPID_SUBJECT` uses it. Safari needs a real one.
- [ ] Check that a queue worker and the scheduler are running, and restart the worker.
