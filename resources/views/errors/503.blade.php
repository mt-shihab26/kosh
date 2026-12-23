<x-layouts.error code="503" title="We'll be right back">
    Kosh is being updated. This usually takes a few minutes, and your data is safe.
    <x-slot:actions>
        <a href="{{ request()->isMethod('GET') ? request()->fullUrl() : url('/') }}" class="action primary"
            >Try again</a>
    </x-slot:actions>
</x-layouts.error>
