@php
    $wideLogo = file_get_contents(resource_path('assets/logos/logo-wide.svg'));

    $links = [
        'Your month' => route('home').'#month',
        'Features' => route('home').'#features',
        'In detail' => route('home').'#details',
        'The name' => route('home').'#name',
        'Q&A' => route('home').'#questions',
    ];
@endphp

<div class="bg-[#c70036] text-[#fff1f2]">
    <header class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
            href="{{ route('home') }}"
            aria-label="{{ config('app.name') }} home"
            class="[&_g]:fill-current [&_svg]:h-7 [&_svg]:w-auto sm:[&_svg]:h-8 py-2"
        >
            {!! $wideLogo !!}
        </a>
        <div class="flex items-center gap-2 text-sm font-medium md:gap-6 lg:gap-8">
            <nav aria-label="Main" class="hidden items-center gap-6 md:flex lg:gap-8">
                @foreach ($links as $label => $url)
                    <a href="{{ $url }}" class="py-3 underline-offset-4 hover:underline">{{ $label }}</a>
                @endforeach
            </nav>
            @auth
                <a href="{{ route('dashboard.index') }}" class="px-2 py-3 underline-offset-4 hover:underline md:px-0"
                    >Open Kosh</a>
            @else
                <a href="{{ route('login') }}" class="px-2 py-3 underline-offset-4 hover:underline md:px-0">Log in</a>
            @endauth
            <button
                type="button"
                popovertarget="site-menu"
                aria-label="Open menu"
                class="-mr-3 flex size-12 cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-white md:hidden"
            >
                <svg viewBox="0 0 24 24" class="size-6 fill-none stroke-current stroke-2" aria-hidden="true">
                    <path d="M3 6H21M3 12H21M3 18H21" />
                </svg>
            </button>
        </div>
    </header>
</div>

<div
    id="site-menu"
    popover
    class="fixed inset-x-0 top-0 bottom-auto m-0 max-h-dvh w-full max-w-none overflow-y-auto border-b-6 border-[#ff5c7f] bg-[#2b000c] text-[#fff1f2] backdrop:bg-black/50 md:hidden"
>
    <div class="flex items-center justify-between px-4 py-3 sm:px-6">
        <span class="[&_g]:fill-current [&_svg]:h-7 [&_svg]:w-auto sm:[&_svg]:h-8 py-2">{!! $wideLogo !!}</span>
        <button
            type="button"
            popovertarget="site-menu"
            popovertargetaction="hide"
            aria-label="Close menu"
            class="-mr-3 flex size-12 cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-white"
        >
            <svg viewBox="0 0 24 24" class="size-6 fill-none stroke-current stroke-2" aria-hidden="true">
                <path d="M5 5L19 19M19 5L5 19" />
            </svg>
        </button>
    </div>
    <nav aria-label="Menu" class="px-4 pb-6 sm:px-6">
        <ul class="border-t border-[#fff1f2]/20">
            @foreach ($links as $label => $url)
                <li class="border-b border-[#fff1f2]/20">
                    <a
                        href="{{ $url }}"
                        onclick="this.closest('[popover]').hidePopover()"
                        class="block py-3.5 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-white"
                    >{{ $label }}</a>
                </li>
            @endforeach
        </ul>
        <div class="mt-6 grid gap-3 text-center text-sm font-semibold">
            @auth
                <a href="{{ route('dashboard.index') }}" class="bg-[#fff1f2] py-3.5 text-[#a3002c]">Open Kosh</a>
            @else
                <a href="{{ route('register') }}" class="bg-[#fff1f2] py-3.5 text-[#a3002c]">Create account</a>
                <a href="{{ route('login') }}" class="border border-[#fff1f2]/60 py-3.5">Log in</a>
            @endauth
        </div>
    </nav>
</div>
