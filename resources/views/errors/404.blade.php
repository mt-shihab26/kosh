<x-layouts.error code="404" title="Page not found">
    This page doesn't exist, or it was moved or deleted.
    <x-slot:actions>
        <a href="{{ url('/') }}" class="action primary">Home page</a>
        <button type="button" class="action" onclick="history.back()">Go back</button>
    </x-slot:actions>
</x-layouts.error>
