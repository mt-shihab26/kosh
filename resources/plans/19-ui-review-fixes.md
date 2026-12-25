# Fix the bugs found in the UI review (2026-12-25)

I read the pages, forms, filters, layouts and hooks in `resources/js`, then tested in Chromium against a separate copy with seeded data. I also opened 31 pages at 320, 390, 768 and 1280 px, looking for overflow and console errors. Ticked items are fixed and were checked in the browser on that copy. Items marked (R) were reproduced in the browser; the rest come from reading the code.

## High

1. [x] (R) **"Save & add another" keeps the old amount and note.** The form comes back filled in, so a second click saves the same transaction again. Inertia keeps the form's state after a post, and the page it returns to is the same one. Fix: reset the form after saving, keeping the account (`transactions/form/index.tsx`).
2. [x] (R) **The Transactions tab stops working after deleting a tag you filtered by.** The tab reopens the remembered filter, the server refuses the deleted tag and sends you back to where you were, with no message. It lasts until the browser tab is closed. The same should happen with a deleted account or category. Fix: have the server ignore a filter whose record is gone, instead of refusing the page.
3. [x] (R) **On phones, the Filters button in the Categories report is off the screen.** At 390 px the date button takes the full width, so type and category can't be changed. Fix: let the date button shrink there (`date-range-filter.tsx`, which has `w-full shrink-0`).

## Medium

4. [x] (R) **"Delete forever" leaves its dialog open.** The item is deleted, but the dialog still asks about it, and a second click tries to delete it again. Fix: close it on success (`trash/index.tsx`).
5. [x] (R) **Archiving a category gives it its parent's color for good.** A subcategory with no color of its own sends the inherited one back when archived from its page, so it no longer follows the parent. Unarchive uses the same code. Fix: send only what changes, or its own color (`categories/show.tsx`).
6. [x] (R) **A category's transaction count doesn't match its list.** "Income" shows 0 transactions, but the link opens 55, because the list includes subcategories and the count doesn't. Fix: count subcategories too, and keep the direct count for the delete check.
7. [x] (R) **Import says nothing when the server can't be reached.** After choosing a file, the page just stays the same. The preview step ignores errors the same way. Fix: show an error message in both `catch` blocks (`import-form.tsx`).
8. [x] (R) **Search can drop a letter.** If you type just as results arrive, that letter disappears: "ren", a pause, then "t" left "ren". It depends on timing (1 of 4 pauses tried). It affects every list with a search. Fix: don't replace the text while the user is still typing (`search-filter.tsx`).
9. [x] (R) **Export with the dates reversed gives a web page, not a CSV.** The server refuses the dates and returns the export page, which the download link would save as the file. Fix: turn the button off and show an error when "from" is after "to".

## Low

10. [x] (R) **Going back shows an old message again.** Create a tag, open Edit, press Back: "Tag created" appears a second time. After a delete, that could bring back an old Undo. Fix: use Inertia's own flash data, which isn't kept in the history.
11. [x] (R) **Comparison report jumps into the future.** With 12 months ending Oct 2026, "Later months" opens Nov 2026 – Oct 2027, mostly empty. Fix: stop at this month.
12. [x] (R) **"Adjust balance" keeps a cancelled number.** Type 5, cancel, reopen: it shows 5, not the balance. The reset never runs, because the menu opens the dialog directly. Fix: reset when it closes, and load the current balance.
13. [x] (R) **Messages stay light after the system turns dark.** With the "System" theme, the page changes but the toasts don't. Fix: call `notify()` in `handleSystemThemeChange` (`use-appearance.ts`).
14. [x] (R) **At 320 px, "Delete forever" in the trash sticks out of its box.** Fix: let the buttons wrap.
15. [x] **Hidden amounts still show in two places.** The transaction form's "left to split" text, and the net worth chart's text for screen readers. Fix: use `Money`, or hide them the same way.
16. [x] **Saving an edited transaction drops its seconds**, so two from the same minute can swap places in the list. Fix: send the date only when it was changed.
17. [x] **Missing space in the recovery codes text**: "clickRegenerate codes" (`two-factor-recovery-codes.tsx`).
18. [x] **The dashboard has no main heading** for screen readers, unlike the other pages. Fix: add a hidden `h1`.

## Found while fixing

19. [x] (R) **Import preview went blank on a missing column.** Pressing Preview without choosing the date column crashed the page, because `useHttp` returns nothing on a validation error instead of throwing. Now the page stays and shows "Choose the date column."
20. [x] (R) **The report tabs show a small vertical scrollbar on desktop**, at the right end of the row (`report-links.tsx`).
21. [x] (R) **The two-factor QR code was inverted in dark mode**, which some authenticator apps can't scan. It is now dark on white in both themes (`two-factor-setup-modal.tsx`).
22. [x] **The cursor left the code field after a wrong two-factor code**, so you had to click it before trying again. It now goes back, at setup (R) and at login (`otp-input.tsx`).
23. [x] (R) **Push was refused in some Chromium browsers.** Their address is on `jmt17.google.com`, which wasn't on the allowed list (`PushServiceEndpoint.php`).

## Checked and fine

- No console errors on any page opened. Apart from 3 and 14, the only overflow was the transaction count on an account page at 320 px, by 5 px.
- Going back to a list after adding a tag shows the new tag.
- Firefox: 22 pages at 390 and 1280 px, login, creating a tag and search.
- Dark mode, the public site and the error pages.
- Passkeys (add, log in, confirm, cancel, remove) and two-factor (setup, wrong code, recovery code, turning it off).
- Type check and lint pass.

## Not tested

- Safari and real phones.
- A push sent from the server to a real device. Turning push on and off, and showing a message, were tested.
- Passkeys were tested with a simulated device, not a real fingerprint or security key.

## Order and checks

- Work in the order above. No migrations are needed. Items 2 and 6 change PHP, and 10 probably does too.
- Repeat the browser check after each (R) fix, then run the type check, lint and existing tests. No new tests unless you ask.
- Fixing 1 and 5 doesn't repair saved data. Look for duplicate transactions, and for archived or unarchived subcategories stuck on a parent's color.
