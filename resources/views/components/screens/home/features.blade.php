@php
    $features = [
        ['name' => 'All in one place', 'text' => 'Cash, bank accounts, cards and savings each keep their own balance, and add up to one.'],
        ['name' => 'Counted', 'text' => 'Record what comes in, goes out or moves between accounts, with categories, tags and receipts attached.'],
        ['name' => 'Planned', 'text' => 'Set budgets, and schedule rent and salary once. Confirm or skip each one when it comes due.'],
        ['name' => 'Reported', 'text' => 'Break down your spending, compare one period with another and follow your net worth.'],
        ['name' => 'Protected', 'text' => 'Sign in with a passkey or two-factor authentication, and hide your balances when someone is near.'],
        ['name' => 'Yours to take', 'text' => 'Import your bank history from CSV with a preview first, and export your transactions whenever you like.'],
    ];
@endphp

<section id="features" class="scroll-mt-0 bg-muted">
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-28">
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
