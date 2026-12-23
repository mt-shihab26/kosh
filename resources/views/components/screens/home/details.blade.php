@php
    $details = [
        ['name' => 'Accounts', 'text' => 'Add each place you keep money: cash, bank, mobile wallet, credit card or loan. Each one has its own balance, currency, color and icon or logo.', 'example' => 'Counted your cash and it is off by 5? Adjust the balance and carry on.'],
        ['name' => 'Transfers', 'text' => 'Move money between your own accounts without it counting as income or spending, so your totals stay honest.', 'example' => 'Put 500 into savings. Your bank goes down, your savings go up, and your spending stays the same.'],
        ['name' => 'Categories', 'text' => 'Sort your income and spending, and nest categories inside each other to see the big picture or the detail.', 'example' => 'Food holds Groceries and Eating out. Open Food to see which one grew.'],
        ['name' => 'Tags for trips and events', 'text' => 'Group anything that cuts across categories and accounts: a trip, a wedding, a new baby or a home repair. Give each tag a color, see its total, then filter or export by it.', 'example' => 'Tag the flights, hotel, dinners and gifts "Beach trip", and one page tells you the whole trip cost 925.'],
        ['name' => 'Split transactions', 'text' => 'Divide one payment between several categories, so each part lands in the right place.', 'example' => 'One supermarket bill of 90 becomes 70 for groceries and 20 for the home.'],
        ['name' => 'Receipts', 'text' => 'Attach photos, PDFs or any other file to a transaction, and browse them all on one page.', 'example' => 'Your laptop breaks after ten months. The warranty is right there on the purchase.'],
        ['name' => 'Recurring transactions', 'text' => 'Repeat a transaction by day, week, month or year. Let Kosh add it for you, or confirm or skip it yourself each time.', 'example' => 'Rent on the 31st? In shorter months it moves to the last day.'],
        ['name' => 'Budgets', 'text' => 'Set a weekly, monthly or yearly limit for a category. Its subcategories count too, and you get a notification as you near the limit.', 'example' => 'Give Food 600 a month, and see what is left before you order in.'],
        ['name' => 'Search and filters', 'text' => 'Find transactions by text, type, account, category, tag or date, and combine them as you like.', 'example' => 'Everything you paid by credit card for travel last summer, in one list.'],
        ['name' => 'Reports', 'text' => 'Break down income and spending by category, compare months side by side and follow your net worth over time.', 'example' => 'See whether you really spend more in December, and on what.'],
        ['name' => 'Currencies', 'text' => 'Keep accounts in different currencies and choose your main one. Exchange rates update automatically. Fix any rate yourself, or turn off automatic updates and set your own.', 'example' => 'A dollar account and a taka account, side by side.'],
        ['name' => 'Import and export', 'text' => 'Bring in a CSV from your bank, match its columns and check a preview. Likely duplicates are skipped unless you tick them.', 'example' => 'Import last year in one go, or export a single trip to share the costs.'],
        ['name' => 'Trash', 'text' => 'Deleted items go to the trash first. Restore them, or remove them for good.', 'example' => 'Deleted the wrong account? Bring it back.'],
        ['name' => 'Privacy', 'text' => 'Hide every amount in the app with one setting, and protect your login with a passkey or two-factor authentication.', 'example' => 'Turn it on before you open Kosh on a crowded train.'],
    ];
@endphp

<section id="details" class="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-6 sm:py-20 lg:py-28">
    <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
        Every feature, and when you would use it.
    </h2>
    <div class="mt-10 border-b">
        @foreach ($details as $detail)
            <details name="features" class="group border-t" @if ($loop->first) open @endif>
                <summary class="[&::-webkit-details-marker]:hidden flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold transition-colors group-open:text-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    <h3>{{ $detail['name'] }}</h3>
                    <svg viewBox="0 0 16 16" class="size-4 shrink-0 fill-current" aria-hidden="true">
                        <path d="M0 7H16V9H0Z" />
                        <path d="M7 0H9V16H7Z" class="group-open:hidden" />
                    </svg>
                </summary>
                <div class="grid items-start gap-4 pb-8 leading-relaxed lg:grid-cols-2 lg:gap-12">
                    <p>{{ $detail['text'] }}</p>
                    <p class="bg-muted p-4 text-muted-foreground">
                        <span class="font-medium text-foreground">Example:</span> {{ $detail['example'] }}
                    </p>
                </div>
            </details>
        @endforeach
    </div>
</section>
