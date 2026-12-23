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

    <x-screens.site.favicons />

    @vite('resources/css/app.css')
</head>
<body class="overflow-x-clip">
    <x-screens.site.site-header />

    <main>{{ $slot }}</main>

    <x-screens.site.site-footer />
</body>
</html>
