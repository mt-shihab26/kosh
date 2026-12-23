@php
    $links = [
        ['label' => 'Privacy', 'route' => 'privacy'],
        ['label' => 'Terms', 'route' => 'terms'],
        ['label' => 'Security', 'route' => 'security'],
        ['label' => 'Contact', 'route' => 'contact'],
    ];
@endphp

<nav aria-label="Legal pages" class="sticky top-0 z-10 border-b bg-background">
    <div class="mx-auto flex max-w-3xl gap-6 px-4 text-sm font-medium sm:gap-8 sm:px-6">
        @foreach ($links as $link)
            <a
                href="{{ route($link['route']) }}"
                @if (request()->routeIs($link['route'])) aria-current="page" @endif
                class="-mb-px border-b-2 border-transparent py-4 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:border-primary aria-[current=page]:text-primary"
            >{{ $link['label'] }}</a>
        @endforeach
    </div>
</nav>
