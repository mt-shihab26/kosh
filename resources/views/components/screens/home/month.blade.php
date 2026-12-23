@php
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
@endphp

<section id="month" class="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-6 sm:py-20 lg:py-28">
    <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
        See where the month went before the next one starts.
    </h2>

    <dl class="mt-12 grid border-y-2 border-foreground sm:grid-cols-3">
        <div class="flex items-baseline justify-between gap-4 py-4 sm:block sm:py-5 sm:pr-6">
            <dt class="text-sm text-muted-foreground">Came in</dt>
            <dd class="text-2xl font-bold text-income tabular-nums sm:mt-1 sm:text-3xl lg:text-4xl">4,200</dd>
        </div>
        <div class="flex items-baseline justify-between gap-4 border-t py-4 sm:block sm:border-t-0 sm:border-l sm:px-6 sm:py-5">
            <dt class="text-sm text-muted-foreground">Went out</dt>
            <dd class="text-2xl font-bold text-expense tabular-nums sm:mt-1 sm:text-3xl lg:text-4xl">2,380</dd>
        </div>
        <div class="flex items-baseline justify-between gap-4 border-t py-4 sm:block sm:border-t-0 sm:border-l sm:py-5 sm:pl-6">
            <dt class="text-sm text-muted-foreground">Left over</dt>
            <dd class="text-2xl font-bold tabular-nums sm:mt-1 sm:text-3xl lg:text-4xl">1,820</dd>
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
                            <div class="h-full {{ $category['color'] }}" @style(["width: {$category['width']}%"])></div>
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
                            <div class="h-full {{ $budget['bar'] }}" @style(["width: {$budget['width']}%"])></div>
                        </div>
                        <p class="mt-1.5 text-sm font-medium {{ $budget['text'] }}">{{ $budget['note'] }}</p>
                    </li>
                @endforeach
            </ul>
        </div>
    </div>
    <p class="mt-12 text-sm text-muted-foreground">The figures on this page are examples.</p>
</section>
