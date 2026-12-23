@props(['title', 'description', 'url' => null])

<meta property="og:type" content="website" />
<meta property="og:site_name" content="{{ config('app.name') }}" />
<meta property="og:title" content="{{ $title }}" />
<meta property="og:description" content="{{ $description }}" />
@if ($url)
    <meta property="og:url" content="{{ $url }}" />
@endif
<meta property="og:image" content="{{ asset('og-image.png') }}" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="The {{ config('app.name') }} wallet logo" />
<meta name="twitter:card" content="summary_large_image" />
