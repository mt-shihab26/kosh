<x-layouts.error code="500" title="Something went wrong">
    The problem is on our side, not yours. Try again in a moment.
    <x-slot:actions>
        <a href="{{ request()->isMethod('GET') ? request()->fullUrl() : url('/') }}" class="action primary"
            >Try again</a>
        <a href="{{ url('/') }}" class="action">Home page</a>
    </x-slot:actions>
</x-layouts.error>
