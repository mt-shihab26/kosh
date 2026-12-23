<x-layouts.error code="429" title="Too many tries">
    You did that too many times in a short while. Wait a minute, then try again.
    <x-slot:actions>
        <a href="{{ request()->isMethod('GET') ? request()->fullUrl() : url('/') }}" class="action primary"
            >Try again</a>
        <a href="{{ url('/') }}" class="action">Home page</a>
    </x-slot:actions>
</x-layouts.error>
