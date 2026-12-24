@php
    $wideLogo = file_get_contents(resource_path('assets/logos/logo-wide.svg'));

    $groups = [
        'Explore' => [
            'Your month' => route('home').'#month',
            'Features' => route('home').'#features',
            'In detail' => route('home').'#details',
            'The name' => route('home').'#name',
            'Q&A' => route('home').'#questions',
        ],
        'Your account' => auth()->check()
            ? [
                'Dashboard' => route('dashboard.index'),
                'Transactions' => route('transactions.index'),
                'Budgets' => route('budgets.index'),
                'Settings' => route('settings.profile.edit'),
            ]
            : [
                'Log in' => route('login'),
                'Create account' => route('register'),
                'Forgot password' => route('password.request'),
            ],
        'Trust and help' => [
            'Privacy' => route('privacy'),
            'Terms' => route('terms'),
            'Security' => route('security'),
            'Contact' => route('contact'),
            'Changelog' => route('changelog'),
            'GitHub' => 'https://github.com/mt-shihab26/kosh',
        ],
    ];
@endphp

<footer class="relative bg-[#2b000c] text-[#fff1f2]">
    <svg
        viewBox="0 0 30 7"
        preserveAspectRatio="none"
        class="absolute bottom-full left-0 h-10 w-3/4 fill-[#2b000c] sm:h-16 lg:h-20"
        aria-hidden="true"
    >
        <path d="M0 7L30 0V7Z" />
    </svg>
    <div class="h-1.5 bg-[#ff5c7f] sm:h-2" aria-hidden="true"></div>
    <div class="absolute inset-x-0 top-0 mx-auto max-w-6xl px-4 sm:px-6">
        <a
            href="#top"
            aria-label="Back to top"
            title="Back to top"
            class="absolute top-1 right-4 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#ff5c7f] text-[#2b000c] transition-colors hover:bg-[#fff1f2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff5c7f] sm:right-6 sm:size-14"
        >
            <svg viewBox="0 0 16 16" class="size-5 fill-none stroke-current stroke-2" aria-hidden="true">
                <path d="M8 14V3M3 8L8 3L13 8" />
            </svg>
        </a>
    </div>

    <div class="mx-auto max-w-6xl px-4 pt-16 pb-8 sm:px-6 lg:pt-20">
        <div class="grid gap-12 lg:grid-cols-[1.4fr_2fr] lg:gap-16">
            <div>
                <a
                    href="{{ route('home') }}"
                    aria-label="{{ config('app.name') }} home"
                    class="[&_g]:fill-current [&_svg]:h-12 [&_svg]:w-auto sm:[&_svg]:h-14 inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                    {!! $wideLogo !!}
                </a>
                <p class="mt-6 max-w-xs leading-relaxed text-[#f3bcc8]">
                    A treasury for your own money: kept, counted and looked after.
                </p>
                <p class="mt-4 text-sm text-[#f3bcc8]">
                    Developed by
                    <a
                        href="https://developershihab.com/"
                        target="_blank"
                        rel="noopener"
                        class="inline-block py-3 font-semibold text-[#fff1f2] underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-white lg:py-1.5"
                    >Shihab Mahamud</a>
                </p>
            </div>

            <div class="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
                @foreach ($groups as $heading => $links)
                    <nav aria-label="{{ $heading }}">
                        <h2 class="font-semibold">{{ $heading }}</h2>
                        <ul class="mt-2 text-sm">
                            @foreach ($links as $label => $url)
                                <li>
                                    <a
                                        href="{{ $url }}"
                                        @if ($label === 'GitHub') target="_blank" rel="noopener" @endif
                                        class="block py-3 text-[#f3bcc8] underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-white lg:inline-block lg:py-1.5"
                                    >{{ $label }}</a>
                                </li>
                            @endforeach
                        </ul>
                    </nav>
                @endforeach
            </div>
        </div>

        <div class="mt-16 flex flex-col gap-3 border-t border-[#fff1f2]/20 pt-6 text-sm text-[#f3bcc8] lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div class="flex shrink-0 flex-wrap items-center gap-x-6">
                <p>
                    &copy; {{ date('Y') }}
                    <a
                        href="https://developershihab.com/"
                        target="_blank"
                        rel="noopener"
                        class="inline-block py-3 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-white lg:py-1.5"
                    >Shihab Mahamud</a>
                </p>
                @foreach (['Sitemap' => route('sitemap'), 'Robots' => route('robots')] as $label => $url)
                    <a
                        href="{{ $url }}"
                        class="py-3 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-white lg:py-1.5"
                    >{{ $label }}</a>
                @endforeach
            </div>
            <p>Kosh keeps records only. It is not a bank and doesn't give financial advice.</p>
        </div>
    </div>
</footer>
