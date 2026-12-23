@props(['title', 'intro', 'updated' => true])

<x-screens.legal.nav />

<article class="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
    <h1 class="text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">{{ $title }}</h1>
    @if ($updated)
        <p class="mt-4 text-sm text-muted-foreground">
            Last updated and in effect since
            {{ \Illuminate\Support\Carbon::parse(config('legal.updated_on'))->format('F j, Y') }}
        </p>
    @endif
    <p class="mt-6 text-lg leading-relaxed">{{ $intro }}</p>
    <div class="mt-12 space-y-12">{{ $slot }}</div>
</article>
