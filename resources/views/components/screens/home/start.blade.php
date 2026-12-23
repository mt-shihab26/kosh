@php
    $appUrl = auth()->check() ? route('dashboard.index') : route('register');
    $appLabel = auth()->check() ? 'Open Kosh' : 'Create account';
@endphp

<section class="bg-[#c70036] text-[#fff1f2]">
    <div class="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pt-20 sm:pb-36 lg:pb-44">
        <div class="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <h2 class="max-w-xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
                Start with one account and today's spending.
            </h2>
            <a
                href="{{ $appUrl }}"
                class="inline-flex h-12 w-full shrink-0 items-center justify-center bg-[#fff1f2] px-6 text-sm font-semibold text-[#a3002c] sm:w-auto transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
                {{ $appLabel }}
            </a>
        </div>
    </div>
</section>
