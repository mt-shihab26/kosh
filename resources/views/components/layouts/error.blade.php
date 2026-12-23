@props(['code', 'title'])

{{-- Works without the database, the session or the built assets, since any of them can be what failed. --}}
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#fdfcfc" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#110c0c" media="(prefers-color-scheme: dark)" />

    <title>{{ $title }} - {{ config('app.name') }}</title>

    <x-screens.site.favicons />

    <style>
        :root {
            --background: #fdfcfc;
            --foreground: #1c1416;
            --muted: #6b5f62;
            --primary: #c70036;
        }
        @media (prefers-color-scheme: dark) {
            :root {
                --background: #110c0c;
                --foreground: #f7f1f2;
                --muted: #b3a5a8;
                --primary: #ff5c7f;
            }
        }
        body {
            display: flex;
            min-height: 100dvh;
            margin: 0;
            padding: 1.5rem;
            box-sizing: border-box;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: var(--background);
            color: var(--foreground);
            font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
            text-align: center;
        }
        svg {
            width: 4rem;
            fill: var(--primary);
        }
        .code {
            margin: 1.5rem 0 0;
            color: var(--primary);
            font-weight: 600;
        }
        h1 {
            margin: 0.5rem 0 0;
            font-size: 1.5rem;
        }
        .message {
            max-width: 24rem;
            margin: 0.75rem 0 2rem;
            color: var(--muted);
            line-height: 1.6;
        }
        .actions {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            justify-content: center;
        }
        .action {
            display: inline-flex;
            min-height: 2.75rem;
            padding: 0 1.5rem;
            box-sizing: border-box;
            align-items: center;
            border: 1px solid var(--muted);
            border-radius: 0;
            background: transparent;
            color: var(--foreground);
            font: inherit;
            font-weight: 600;
            text-decoration: none;
            cursor: pointer;
        }
        .action.primary {
            border-color: #c70036;
            background: #c70036;
            color: #fff1f2;
        }
        .action:focus-visible {
            outline: 2px solid var(--primary);
            outline-offset: 4px;
        }
    </style>
</head>
<body>
    <a href="{{ url('/') }}" aria-label="{{ config('app.name') }} home">
        <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M0 9L30 2V9ZM0 11H30V9H40V17H28L21.5 23.5L28 30H40V38H0ZM28.4 23.5A3.6 3.6 0 0 1 35.6 23.5A3.6 3.6 0 0 1 28.4 23.5Z" />
        </svg>
    </a>
    <p class="code">{{ $code }}</p>
    <h1>{{ $title }}</h1>
    <p class="message">{{ $slot }}</p>
    <div class="actions">{{ $actions }}</div>
</body>
</html>
