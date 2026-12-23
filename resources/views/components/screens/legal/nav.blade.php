@props(['isSticky' => true, 'width' => 'max-w-3xl'])

@php
    $links = [
        ['label' => 'Changelog', 'route' => 'changelog'],
        ['label' => 'Privacy', 'route' => 'privacy'],
        ['label' => 'Terms', 'route' => 'terms'],
        ['label' => 'Security', 'route' => 'security'],
        ['label' => 'Contact', 'route' => 'contact'],
    ];
@endphp

<nav
    id="legal-nav"
    aria-label="Trust and help"
    @class([
        'overflow-x-auto border-b bg-background [scrollbar-width:none]',
        'sticky top-0 z-10' => $isSticky,
    ])
>
    <div class="{{ $width }} mx-auto flex gap-3 px-4 text-sm font-medium sm:gap-8 sm:px-6">
        @foreach ($links as $link)
            <a
                href="{{ route($link['route']) }}"
                @if (request()->routeIs($link['route'])) aria-current="page" @endif
                class="border-b-2 border-transparent py-4 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:border-primary aria-[current=page]:text-primary"
            >{{ $link['label'] }}</a>
        @endforeach
    </div>
</nav>

<script>
    (function () {
        const nav = document.getElementById('legal-nav');
        const link = nav.querySelector('[aria-current]');

        if (link) {
            nav.scrollLeft = link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2;
        }
    })();
</script>
