@php
    $transactions = [
        ['name' => 'Salary', 'account' => 'Bank', 'amount' => '+4,200.00', 'color' => 'text-[#00734c]'],
        ['name' => 'Rent', 'account' => 'Bank', 'amount' => '−1,250.00', 'color' => 'text-[#c4001d]'],
        ['name' => 'Groceries', 'account' => 'Card', 'amount' => '−86.40', 'color' => 'text-[#c4001d]'],
        ['name' => 'To savings', 'account' => 'Bank → Savings', 'amount' => '500.00', 'color' => 'text-[#0067a8]'],
        ['name' => 'Bus pass', 'account' => 'Cash', 'amount' => '−45.00', 'color' => 'text-[#c4001d]'],
    ];

    $spending = [
        ['name' => 'Rent', 'amount' => '1,250', 'width' => 100, 'color' => 'bg-chart-1'],
        ['name' => 'Food', 'amount' => '520', 'width' => 41.6, 'color' => 'bg-chart-2'],
        ['name' => 'Bills', 'amount' => '240', 'width' => 19.2, 'color' => 'bg-chart-3'],
        ['name' => 'Transport', 'amount' => '210', 'width' => 16.8, 'color' => 'bg-chart-4'],
        ['name' => 'Fun', 'amount' => '160', 'width' => 12.8, 'color' => 'bg-chart-5'],
    ];

    $budgets = [
        ['name' => 'Transport', 'spent' => '210 of 300', 'width' => 70, 'note' => '90 left', 'bar' => 'bg-primary', 'text' => 'text-muted-foreground'],
        ['name' => 'Food', 'spent' => '520 of 600', 'width' => 87, 'note' => '80 left', 'bar' => 'bg-warning', 'text' => 'text-foreground'],
        ['name' => 'Fun', 'spent' => '160 of 150', 'width' => 100, 'note' => '10 over', 'bar' => 'bg-destructive', 'text' => 'text-destructive'],
    ];

    $features = [
        ['name' => 'All in one place', 'text' => 'Cash, bank accounts, cards and savings each keep their own balance, and add up to one.'],
        ['name' => 'Counted', 'text' => 'Record what comes in, goes out or moves between accounts, with categories, tags and receipts attached.'],
        ['name' => 'Planned', 'text' => 'Set budgets, and schedule rent and salary once. Confirm or skip each one when it comes due.'],
        ['name' => 'Reported', 'text' => 'Break down your spending, compare one period with another and follow your net worth.'],
        ['name' => 'Protected', 'text' => 'Sign in with a passkey or two-factor authentication, and hide your balances when someone is near.'],
        ['name' => 'Yours to take', 'text' => 'Import your bank history from CSV with a preview first, and export everything whenever you like.'],
    ];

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

    $appUrl = auth()->check() ? route('dashboard.index') : route('register');
    $appLabel = auth()->check() ? 'Open Kosh' : 'Create account';
    $wideLogo = file_get_contents(resource_path('assets/logos/logo-wide.svg'));
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth scheme-light motion-reduce:scroll-auto">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="description" content="Kosh is a personal finance tracker. See where your money comes from, where it goes and how much you have.">
        <meta name="theme-color" content="#c70036">

        <title>{{ config('app.name') }} - Your personal treasury</title>

        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
        <link rel="manifest" href="/site.webmanifest">

        @vite('resources/css/app.css')
    </head>
    <body class="overflow-x-clip">
        <div class="bg-[#c70036] text-[#fff1f2]">
            <header class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
                <a href="{{ route('home') }}" class="[&_g]:fill-current [&_svg]:h-7 [&_svg]:w-auto sm:[&_svg]:h-8">
                    {!! $wideLogo !!}
                </a>
                <nav class="flex items-center gap-5 text-sm font-medium sm:gap-8">
                    <a href="#month" class="hidden underline-offset-4 hover:underline md:inline">Your month</a>
                    <a href="#features" class="hidden underline-offset-4 hover:underline md:inline">Features</a>
                    <a href="#details" class="hidden underline-offset-4 hover:underline md:inline">In detail</a>
                    <a href="#name" class="hidden underline-offset-4 hover:underline md:inline">The name</a>
                    @auth
                        <a href="{{ route('dashboard.index') }}" class="py-2 underline-offset-4 hover:underline">Open Kosh</a>
                    @else
                        <a href="{{ route('login') }}" class="py-2 underline-offset-4 hover:underline">Log in</a>
                    @endauth
                </nav>
            </header>

            <main class="mx-auto grid max-w-6xl gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:pt-16">
                <div class="min-w-0 lg:pb-24">
                    <h1 class="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
                        Know what comes in, what goes out and what you have.
                    </h1>
                    <p class="mt-6 max-w-md text-base leading-relaxed">
                        Kosh is a personal finance tracker. Write down your money as it moves, and it keeps the balances, budgets and reports for you.
                    </p>
                    <div class="mt-8 flex flex-wrap gap-3">
                        <a href="{{ $appUrl }}" class="inline-flex h-12 items-center bg-[#fff1f2] px-6 text-sm font-semibold text-[#a3002c] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            {{ $appLabel }}
                        </a>
                        @guest
                            <a href="{{ route('login') }}" class="inline-flex h-12 items-center border border-[#fff1f2]/60 px-6 text-sm font-semibold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                Log in
                            </a>
                        @endguest
                    </div>
                </div>

                <div class="relative mx-auto h-121 w-full max-w-lg min-w-0 overflow-hidden sm:h-127" role="img" aria-label="A wallet with a list of this month's transactions coming out of it">
                    <svg viewBox="0 0 400 90" class="absolute inset-x-0 bottom-52 w-full sm:bottom-56" aria-hidden="true">
                        <path d="M0 90L400 10V90Z" fill="#7a0021" />
                    </svg>
                    <div class="absolute top-0 right-[14%] bottom-50 left-[4%] bg-white px-4 pt-5 text-[#1a1012] sm:px-6" aria-hidden="true">
                        <div class="flex items-baseline justify-between gap-3 border-b-2 border-[#1a1012] pb-3">
                            <span class="text-sm font-semibold">This month</span>
                            <span class="text-xl font-bold tabular-nums sm:text-2xl">+1,820.00</span>
                        </div>
                        @foreach ($transactions as $transaction)
                            <div class="flex items-center justify-between gap-3 border-b border-[#eadfe1] py-2.5 text-sm">
                                <span class="min-w-0 truncate">
                                    <span class="font-medium">{{ $transaction['name'] }}</span>
                                    <span class="hidden text-[#75666a] sm:inline">{{ $transaction['account'] }}</span>
                                </span>
                                <span class="font-medium tabular-nums {{ $transaction['color'] }}">{{ $transaction['amount'] }}</span>
                            </div>
                        @endforeach
                    </div>
                    <svg viewBox="0 0 400 230" preserveAspectRatio="none" class="absolute inset-x-0 bottom-0 h-52 w-full sm:h-56" aria-hidden="true">
                        <path d="M0 0H400V68H290L225 128L290 188H400V230H0Z" fill="#8f0028" />
                        <path d="M0 0H400V6H0Z" fill="#a90030" />
                    </svg>
                    <span class="absolute right-[13%] bottom-16.5 size-13 rounded-full bg-[#fff1f2] sm:bottom-17.25 sm:size-15" aria-hidden="true"></span>
                </div>
            </main>
        </div>

        <section id="month" class="mx-auto max-w-6xl scroll-mt-6 px-4 py-20 sm:px-6 lg:py-28">
            <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
                See where the month went before the next one starts.
            </h2>

            <dl class="mt-12 grid border-y-2 border-foreground sm:grid-cols-3">
                <div class="py-5 sm:pr-6">
                    <dt class="text-sm text-muted-foreground">Came in</dt>
                    <dd class="mt-1 text-3xl font-bold text-income tabular-nums lg:text-4xl">4,200</dd>
                </div>
                <div class="border-t py-5 sm:border-t-0 sm:border-l sm:px-6">
                    <dt class="text-sm text-muted-foreground">Went out</dt>
                    <dd class="mt-1 text-3xl font-bold text-expense tabular-nums lg:text-4xl">2,380</dd>
                </div>
                <div class="border-t py-5 sm:border-t-0 sm:border-l sm:pl-6">
                    <dt class="text-sm text-muted-foreground">Left over</dt>
                    <dd class="mt-1 text-3xl font-bold tabular-nums lg:text-4xl">1,820</dd>
                </div>
            </dl>

            <div class="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-20">
                <div class="min-w-0">
                    <h3 class="text-lg font-semibold">Spending by category</h3>
                    <ul class="mt-5 space-y-4">
                        @foreach ($spending as $category)
                            <li>
                                <div class="flex justify-between gap-3 text-sm">
                                    <span>{{ $category['name'] }}</span>
                                    <span class="font-medium tabular-nums">{{ $category['amount'] }}</span>
                                </div>
                                <div class="mt-1.5 h-3 bg-muted">
                                    <div class="h-full {{ $category['color'] }}" style="width: {{ $category['width'] }}%"></div>
                                </div>
                            </li>
                        @endforeach
                    </ul>
                </div>
                <div class="min-w-0">
                    <h3 class="text-lg font-semibold">Budgets that speak up</h3>
                    <p class="mt-2 text-sm leading-relaxed text-muted-foreground">
                        Set a limit for a category. The bar changes color as you get close, and again when you go over.
                    </p>
                    <ul class="mt-6 space-y-6">
                        @foreach ($budgets as $budget)
                            <li>
                                <div class="flex justify-between gap-3 text-sm">
                                    <span>{{ $budget['name'] }}</span>
                                    <span class="tabular-nums">{{ $budget['spent'] }}</span>
                                </div>
                                <div class="mt-1.5 h-3 bg-muted">
                                    <div class="h-full {{ $budget['bar'] }}" style="width: {{ $budget['width'] }}%"></div>
                                </div>
                                <p class="mt-1.5 text-sm font-medium {{ $budget['text'] }}">{{ $budget['note'] }}</p>
                            </li>
                        @endforeach
                    </ul>
                </div>
            </div>
            <p class="mt-12 text-sm text-muted-foreground">The figures on this page are examples.</p>
        </section>

        <section id="features" class="scroll-mt-0 bg-muted">
            <div class="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
                <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
                    What a treasury does, for your own money.
                </h2>
                <dl class="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    @foreach ($features as $feature)
                        <div class="border-t-2 border-foreground pt-4">
                            <dt class="text-lg font-semibold">{{ $feature['name'] }}</dt>
                            <dd class="mt-2 leading-relaxed text-muted-foreground">{{ $feature['text'] }}</dd>
                        </div>
                    @endforeach
                </dl>
            </div>
        </section>

        <section id="details" class="mx-auto max-w-6xl scroll-mt-6 px-4 py-20 sm:px-6 lg:py-28">
            <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
                Every feature, and when you would use it.
            </h2>
            <div class="mt-10 border-b">
                @foreach ($details as $detail)
                    <details name="features" class="group border-t" @if ($loop->first) open @endif>
                        <summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold transition-colors group-open:text-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                            <h3>{{ $detail['name'] }}</h3>
                            <svg viewBox="0 0 16 16" class="size-4 shrink-0 fill-current" aria-hidden="true">
                                <path d="M0 7H16V9H0Z" />
                                <path d="M7 0H9V16H7Z" class="group-open:hidden" />
                            </svg>
                        </summary>
                        <div class="grid items-start gap-4 pb-8 leading-relaxed lg:grid-cols-2 lg:gap-12">
                            <p>{{ $detail['text'] }}</p>
                            <p class="bg-muted p-4 text-muted-foreground"><span class="font-medium text-foreground">Example:</span> {{ $detail['example'] }}</p>
                        </div>
                    </details>
                @endforeach
            </div>
        </section>

        <section id="name" class="scroll-mt-0 overflow-hidden bg-[#2b000c] text-[#fff1f2]">
            <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-28">
                <p class="text-[7rem] leading-none font-bold tracking-tight text-[#ff5c7f] sm:text-[11rem]" aria-hidden="true">Kosh</p>
                <div class="min-w-0">
                    <h2 class="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">Kosh means treasury.<br>This one is yours.</h2>
                    <p class="mt-5 leading-relaxed">
                        The name comes from Bangla, where kosh (<span lang="bn">কোষ</span>) is a treasury: the place where money is kept, counted and looked after.
                    </p>
                    <p class="mt-4 leading-relaxed">Kosh does that for your own money, in dollars, taka, euros and more. You are the treasurer.</p>
                </div>
            </div>
        </section>

        <footer class="bg-[#c70036] text-[#fff1f2]">
            <div class="mx-auto max-w-6xl px-4 pt-20 pb-8 sm:px-6">
                <div class="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
                    <h2 class="max-w-xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
                        Start with one account and today's spending.
                    </h2>
                    <a href="{{ $appUrl }}" class="inline-flex h-12 shrink-0 items-center bg-[#fff1f2] px-6 text-sm font-semibold text-[#a3002c] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                        {{ $appLabel }}
                    </a>
                </div>
                <div class="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-[#fff1f2]/40 pt-6 text-sm">
                    <span class="[&_g]:fill-current [&_svg]:h-6 [&_svg]:w-auto">{!! $wideLogo !!}</span>
                    <span>&copy; {{ date('Y') }} {{ config('app.name') }}</span>
                </div>
            </div>
        </footer>
    </body>
</html>
