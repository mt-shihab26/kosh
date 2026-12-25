# Fix the bugs found in the backend review (2026-12-25)

I read the backend code in `app/`, the routes and the security config. I found no way for one user to read or change another's data. Ticked items are fixed and were checked, on SQLite only. Items marked (R) were reproduced, on SQLite only; the rest come from reading the code.

## High

1. [x] (R) **Import reads "Tk." and "Rs." amounts wrong.** `Tk. 500` becomes 0.50, `Tk. 1,500` becomes 1.50 and `Rs.500.00` becomes 50,000.00, because the dot after the currency counts as a decimal point (`TransactionImport::parseAmount()`). Fix: drop letters and the dot right after them before reading the number.
2. [x] (R) **A recurring date can be added twice, or after it was deleted.** `RecurringTransaction::process()` trusts the copy it loaded, so a save during the hourly run, or two runs at once, creates a duplicate. Fix: claim the date in the database first, as Confirm does, and only if the row isn't deleted or archived. Add `withoutOverlapping()` to the schedule.

## Medium

3. [x] (R) **Restoring or unarchiving backfills missed dates.** Restoring an account or a recurring transaction after 6 months created 7 transactions. Unarchiving a recurring transaction does the same (from reading the code). You already decided in `15-full-review-fixes.md` that missed dates are skipped when an account is unarchived. Fix: call `skipMissed()` in these cases too, so they go on from the next due date, today included.
4. [x] (R) **An import can land in a deleted account.** Queued jobs still load trashed records, so `deleteWhenMissingModels` doesn't stop them. The transactions are saved, but no total counts them. Fix: in `ImportTransactions::handle()`, stop if the user or account is deleted or the account is archived.
5. [x] (R) **An old edit form can bring a handled date back.** Open Edit, confirm the date in another tab, then save: the old next date returns and can be confirmed again. Fix: send the date the form opened with, and refuse the save if it has changed since.
6. [x] (R) **The currency lock ignores the trash.** Delete an account's transactions, change BDT to USD, then restore them: 100 BDT is now 100 USD. Fix: count trashed rows in `Account::hasHistory()`.
7. [x] **Security: sign-up and forgot password have no rate limit.** A script can create endless accounts and send emails to any address, which can get the mail account blocked. Fix: limit both, and reset password, by IP address.

## Low

8. [x] (R) **Notifications go out for deleted things.** A recurring transaction deleted before 8:00 still sends its "is due" email or push. Fix: check in `shouldSend()` that the record and the user aren't deleted.
9. [x] (R) **A raised budget stays silent.** After the 100% alert, raising the budget from 100 to 1,000 and spending it all sends nothing until the next period. Fix: clear the alert mark when the amount, category, currency or period changes.
10. [x] **Saving an edit can half succeed.** `TransactionController::update()` saves attachments after the database transaction, so a failed upload shows an error although the edit was saved. Fix: move them inside, as `store()` does.
11. [x] **Security: `spomky-labs/pki-framework` has a medium advisory** (slow certificate checks). Passkeys and push bring it in; I haven't checked if Kosh is exposed. Fix: update it (now 1.7.0). `bun audit` is clean.

## Limits, set in config

12. [x] **Limit storage per user and how often they import.** Today one user could fill the disk, or keep the server busy with imports. Fix: add `config/limits.php`, and read every limit below from it, so changing one means editing only that file.
    - `storage_per_user_mb`: 1024 (1 GB). Counts all their files, trash included, since those still use the disk.
    - `attachment_count_per_transaction`: 10, and `attachment_size_mb`: 20. Both exist today, but are written into the code in several places.
    - `imports_per_hour`: 10, and `import_previews_per_minute`: 30, since the preview reads the whole file too.
    - Over the storage limit, an upload is refused with a message saying how much is used. Files removed in the same edit free up their space first.
    - Lowering a limit never deletes files. It only stops new ones.
    - The transaction form gets its numbers from the server, so its text always matches the config.

## Order and checks

- Work in the order above. No migrations are needed. Only 5 and 12 change the frontend, both in small ways.
- Re-run the reproductions after each fix, then the existing tests and `composer run lint`. No new tests unless you ask.
- Fixing 1 and 2 doesn't correct amounts or duplicates already saved. Check past imports that used "Tk." or "Rs.".
