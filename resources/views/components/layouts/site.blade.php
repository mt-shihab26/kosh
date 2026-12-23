@props(['title', 'description'])

@php
    $wideLogo = file_get_contents(resource_path('assets/logos/logo-wide.svg'));
@endphp
<!DOCTYPE html>
<html
    lang="{{ str_replace('_', '-', app()->getLocale()) }}"
    class="scroll-smooth scheme-light motion-reduce:scroll-auto"
>
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="description" content="{{ $description }}" />
    <meta name="theme-color" content="#c70036" />

    <title>{{ config('app.name') }} - {{ $title }}</title>

    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="manifest" href="/site.webmanifest" />

    @vite('resources/css/app.css')
</head>
<body class="overflow-x-clip">
    <div class="bg-[#c70036] text-[#fff1f2]">
        <header class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
            <a href="{{ route('home') }}" class="[&_g]:fill-current [&_svg]:h-7 [&_svg]:w-auto sm:[&_svg]:h-8">
                {!! $wideLogo !!}
            </a>
            <nav class="flex items-center gap-5 text-sm font-medium sm:gap-8">
                <a href="{{ route('home') }}#month" class="hidden underline-offset-4 hover:underline md:inline"
                    >Your month</a>
                <a href="{{ route('home') }}#features" class="hidden underline-offset-4 hover:underline md:inline"
                    >Features</a>
                <a href="{{ route('home') }}#details" class="hidden underline-offset-4 hover:underline md:inline"
                    >In detail</a>
                <a href="{{ route('home') }}#name" class="hidden underline-offset-4 hover:underline md:inline"
                    >The name</a>
                <a href="{{ route('home') }}#questions" class="hidden underline-offset-4 hover:underline md:inline"
                    >Q&amp;A</a>
                @auth
                    <a href="{{ route('dashboard.index') }}" class="py-2 underline-offset-4 hover:underline"
                        >Open Kosh</a>
                @else
                    <a href="{{ route('login') }}" class="py-2 underline-offset-4 hover:underline">Log in</a>
                @endauth
            </nav>
        </header>
    </div>

    <main>{{ $slot }}</main>

    <footer class="bg-[#c70036] text-[#fff1f2]">
        <div class="mx-auto max-w-6xl px-4 pt-20 pb-8 sm:px-6">
            <div class="flex flex-wrap items-center justify-between gap-4 border-t border-[#fff1f2]/40 pt-6 text-sm">
                <span class="[&_g]:fill-current [&_svg]:h-6 [&_svg]:w-auto">{!! $wideLogo !!}</span>
                <nav aria-label="Legal" class="flex flex-wrap gap-x-6 gap-y-2">
                    <a href="{{ route('privacy') }}" class="py-1 underline-offset-4 hover:underline">Privacy</a>
                    <a href="{{ route('terms') }}" class="py-1 underline-offset-4 hover:underline">Terms</a>
                    <a href="{{ route('security') }}" class="py-1 underline-offset-4 hover:underline">Security</a>
                    <a href="{{ route('contact') }}" class="py-1 underline-offset-4 hover:underline">Contact</a>
                </nav>
                <span>&copy; {{ date('Y') }} {{ config('app.name') }}</span>
            </div>
        </div>
    </footer>
</body>
</html>
