<x-layouts.error code="419" title="This page expired">
    It was open for too long, so we couldn't send your changes. Go back, refresh the page and try again.
    <x-slot:actions>
        <button type="button" class="action primary" onclick="history.back()">Go back</button>
        <a href="{{ url('/') }}" class="action">Home page</a>
    </x-slot:actions>
</x-layouts.error>
