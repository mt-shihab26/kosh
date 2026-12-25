@php
    $pages = [
        404 => [
            'title' => 'Page not found',
            'message' => "This page doesn't exist, or it was moved or deleted.",
            'actions' => ['home', 'back'],
        ],
        419 => [
            'title' => 'This page expired',
            'message' => "It was open for too long, so we couldn't send your changes. Go back, refresh the page and try again.",
            'actions' => ['back', 'home'],
        ],
        429 => [
            'title' => 'Too many tries',
            'message' => 'You did that too many times in a short while. Wait a minute, then try again.',
            'actions' => ['retry', 'home'],
        ],
        500 => [
            'title' => 'Something went wrong',
            'message' => 'The problem is on our side, not yours. Try again in a moment.',
            'actions' => ['retry', 'home'],
        ],
        503 => [
            'title' => "We'll be right back",
            'message' => 'Kosh is being updated. This usually takes a few minutes, and your data is safe.',
            'actions' => ['retry'],
        ],
    ];
    $page = $pages[$code];
@endphp

<x-layouts.error :code="$code" :title="$page['title']">
    {{ $page['message'] }}
    <x-slot:actions>
        @foreach ($page['actions'] as $action)
            @if ($action === 'home')
                <a href="{{ url('/') }}" @class(['action', 'primary' => $loop->first])>Home page</a>
            @elseif ($action === 'back')
                <button type="button" @class(['action', 'primary' => $loop->first]) onclick="history.back()">
                    Go back
                </button>
            @else
                <a
                    href="{{ request()->isMethod('GET') ? request()->fullUrl() : url('/') }}"
                    @class(['action', 'primary' => $loop->first])
                >Try again</a>
            @endif
        @endforeach
    </x-slot:actions>
</x-layouts.error>
