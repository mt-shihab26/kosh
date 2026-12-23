@props(['title', 'description', 'canonical' => url()->current()])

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
    <link rel="canonical" href="{{ $canonical }}" />

    <x-screens.site.link-preview
        :title="$title"
        :description="$description"
        :url="$canonical"
    />

    <title>{{ config('app.name') }} - {{ $title }}</title>

    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="manifest" href="/site.webmanifest" />

    @vite('resources/css/app.css')
</head>
<body class="overflow-x-clip">
    <x-screens.site.site-header />

    <main>{{ $slot }}</main>

    <x-screens.site.site-footer />
</body>
</html>
