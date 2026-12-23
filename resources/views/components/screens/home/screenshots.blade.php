@php
    $phones = [
        [
            'image' => 'transactions-phone.webp',
            'alt' => 'The transactions page on a phone, listing groceries, coffee and a ride home by day with the total of each day.',
            'name' => 'Every transaction, day by day',
            'text' => 'See what you spent, where and from which account.',
        ],
        [
            'image' => 'budgets-phone.webp',
            'alt' => 'The budgets page on a phone, with a bar for food, shopping, eating out, utilities and transport showing how much is left.',
            'name' => 'Budgets with what is left',
            'text' => 'Know how much you can still spend this month.',
        ],
        [
            'image' => 'net-worth-phone.webp',
            'alt' => 'The net worth report on a phone, with a line that rises from January to December.',
            'name' => 'Your net worth over time',
            'text' => 'Watch everything you have, minus what you owe.',
        ],
    ];
@endphp

<section id="screenshots" class="scroll-mt-0 bg-[#2b000c] text-[#fff1f2]">
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:py-28">
        <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
            This is what you see when you log in.
        </h2>
        <p class="mt-4 max-w-xl leading-relaxed text-[#f3bcc8]">
            The same app on your computer and your phone. The account in these pictures is an example.
        </p>

        <div class="relative mt-12 sm:pr-16 sm:pb-12 lg:pr-24">
            <img
                src="{{ asset('screenshots/dashboard-computer.webp') }}"
                alt="The dashboard on a computer, with net worth, the balance of each account and this month's income and expenses."
                width="1800"
                height="1159"
                loading="lazy"
                decoding="async"
                class="hidden h-auto w-full sm:block"
            />
            <img
                src="{{ asset('screenshots/dashboard-phone.webp') }}"
                alt="The dashboard on a phone, with net worth, the balance of each account and this month's income and expenses."
                width="640"
                height="1280"
                loading="lazy"
                decoding="async"
                class="mx-auto h-auto w-64 max-w-full sm:absolute sm:right-0 sm:bottom-0 sm:w-44 sm:border-4 sm:border-[#2b000c] lg:w-60"
            />
        </div>

        <ul class="mt-16 grid gap-14 sm:grid-cols-3 sm:gap-8 lg:mt-20 lg:gap-16">
            @foreach ($phones as $phone)
                <li class="min-w-0">
                    <h3 class="text-lg font-semibold">{{ $phone['name'] }}</h3>
                    <p class="mt-2 leading-relaxed text-[#f3bcc8]">{{ $phone['text'] }}</p>
                    <img
                        src="{{ asset('screenshots/'.$phone['image']) }}"
                        alt="{{ $phone['alt'] }}"
                        width="640"
                        height="1280"
                        loading="lazy"
                        decoding="async"
                        class="mx-auto mt-6 h-auto w-64 max-w-full sm:mx-0 sm:w-full"
                    />
                </li>
            @endforeach
        </ul>
    </div>
</section>
