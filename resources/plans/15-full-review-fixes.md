# Fix the bugs found in the full review (2026-12-24)

I found no way for one user to read or change another's data. Items marked (R) were reproduced on an in-memory database; the rest come from reading the code. Ticked items are fixed and were checked with the reproductions, on SQLite only.

## High

1. [x] (R) **One deleted user stops recurring transactions for others.** `ProcessRecurringTransactions.php:27` loads no user for a soft-deleted one, so an auto-create row crashes the whole run, every hour, until that user is pruned after 90 days. Fix: skip rows whose user is deleted, and report a failing row without stopping the rest.
2. [x] (R) **Deleted transfers never show in the trash.** Both sides have a `transaction_id`, but `TrashController.php:175` lists only rows without one. Once the Undo message is gone they can't be restored or erased. Fix: list one side of each transfer (the outgoing one).
3. [x] (R) **Some browsers' timezones fall back to UTC.** `Timezone.php:20` rejects older names such as `Asia/Calcutta`, `Asia/Saigon` and `Europe/Kiev`, so "today", budgets and reports use the wrong day. Fix: accept them with `DateTimeZone::ALL_WITH_BC`.

## Medium

4. [x] (R) **Deleting a category ignores its recurring transactions.** They keep creating transactions in the deleted category, and "Delete forever" then fails with a 500. Fix: block the delete in `Settings/CategoryController.php:197`, as for transactions. Clear the category on live transactions when erasing, to repair existing data.
5. [x] (R) **Import misreads two-digit years.** `31/12/26` becomes the year 0026 (`TransactionImport.php:412`). Fix: read two-digit years as 20xx.
6. [x] (R) **Import can turn expenses into income.** `−500` with a Unicode minus and `500.00 Dr` both import as income (`TransactionImport.php:331`). Fix: recognise both, plus `Cr`.
7. [x] (R) **A failed import says "Nothing was imported" after saving rows.** It saves 500 at a time, so a retry can duplicate them. Fix: import everything in one database transaction.
8. [x] (R) **A split transaction can be restored into a deleted category.** `TrashController.php:108` checks only the main category. Fix: check the split categories too.
9. [x] **Password guessing isn't limited on profile changes.** Someone with a stolen session can try passwords through `routes/web.php:114-115`. Fix: add `throttle:6,1` to both routes.

## Low

10. [x] (R) Confirming a due recurring transaction still works on an archived account. Fix: refuse it with a message.
11. [x] (R) Recurring transactions check budgets by the UTC day, so alerts can be missed around a month's start (`RecurringTransaction.php:174,192`). Fix: use the row's timezone.
12. [x] (R) Import never matches categories with `/` or `:` in the name, such as "Food/Drink". Fix: try the exact name first.
13. [ ] (R) Search misses names with accented capitals, such as "École", on SQLite. Not changed: only SQLite has this problem, and production will use another database.
14. [x] `File.php:186` ignores a failed file write, so a receipt could be lost silently. Fix: stop with an error.
15. [x] `league/commonmark` has a medium memory-exhaustion advisory. I found no direct exposure. Fix: update to 2.11.1 or later.

## Your decisions

- [x] (R) Unarchiving an account backfilled every missed auto-created transaction (101 in my test). Now the missed dates are skipped:
    - Archive the account: its recurring transactions stop.
    - Unarchive it: they start again from the next due date, today included. The ones in between are never created.
    - Example: rent is due on the 1st. Archive on Sep 15 and unarchive on Dec 15: no rent for Oct, Nov and Dec. **The next recurring rent is created on Jan 1**, then every month as normal.
- [x] Attachments had no count or storage limit per user. Now 10 per transaction, counting both sides of a transfer; a total quota can wait.

## Order and checks

- [x] Added after the review: the transaction list, attachments and export end their sort with the row id, so paging stays right on MySQL and Postgres.
- Work in the order above, starting with 1–3. No migrations are needed.
- Re-run the reproductions after each fix, then the existing tests and `composer run lint`. No new tests unless you ask.
- Leave the uncommitted factory and seeder changes alone; they aren't mine.
