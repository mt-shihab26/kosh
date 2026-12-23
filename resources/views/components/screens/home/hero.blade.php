@php
    $transactions = [
        ['name' => 'Salary', 'account' => 'Bank', 'amount' => '+4,200.00', 'color' => 'text-[#00734c]'],
        ['name' => 'Rent', 'account' => 'Bank', 'amount' => '−1,250.00', 'color' => 'text-[#c4001d]'],
        ['name' => 'Groceries', 'account' => 'Card', 'amount' => '−86.40', 'color' => 'text-[#c4001d]'],
        ['name' => 'To savings', 'account' => 'Bank → Savings', 'amount' => '500.00', 'color' => 'text-[#0067a8]'],
        ['name' => 'Bus pass', 'account' => 'Cash', 'amount' => '−45.00', 'color' => 'text-[#c4001d]'],
    ];

    $appUrl = auth()->check() ? route('dashboard.index') : route('register');
    $appLabel = auth()->check() ? 'Open Kosh' : 'Create account';
@endphp

<section class="bg-[#c70036] text-[#fff1f2]">
    <div class="mx-auto grid max-w-6xl gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:pt-16">
        <div class="min-w-0 lg:pb-24">
            <h1 class="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
                Know what comes in, what goes out and what you have.
            </h1>
            <p class="mt-6 max-w-md text-base leading-relaxed">
                Kosh is a personal finance tracker. Write down your money as it moves, and it keeps the balances,
                budgets and reports for you.
            </p>
            <div class="mt-8 flex gap-3">
                <a
                    href="{{ $appUrl }}"
                    class="inline-flex h-12 flex-1 items-center justify-center bg-[#fff1f2] px-6 text-sm font-semibold whitespace-nowrap text-[#a3002c] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none"
                >
                    {{ $appLabel }}
                </a>
                @guest
                    <a
                        href="{{ route('login') }}"
                        class="inline-flex h-12 flex-1 items-center justify-center border border-[#fff1f2]/60 px-6 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none"
                    >
                        Log in
                    </a>
                @endguest
            </div>
        </div>

        <div
            class="relative mx-auto h-121 w-full max-w-lg min-w-0 overflow-hidden sm:h-127"
            role="img"
            aria-label="A wallet with a list of this month's transactions coming out of it"
        >
            <svg viewBox="0 0 400 90" class="absolute inset-x-0 bottom-52 w-full sm:bottom-56" aria-hidden="true">
                <path d="M0 90L400 10V90Z" fill="#7a0021" />
            </svg>
            <div
                class="absolute top-0 right-[14%] bottom-50 left-[4%] bg-white px-4 pt-5 text-[#1a1012] sm:px-6"
                aria-hidden="true"
            >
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
            <span
                class="absolute right-[13%] bottom-16.5 size-13 rounded-full bg-[#fff1f2] sm:bottom-17.25 sm:size-15"
                aria-hidden="true"
            ></span>
        </div>
    </div>
</section>
