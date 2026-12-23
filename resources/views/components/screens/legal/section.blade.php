@props(['title', 'id' => null])

<section @if ($id) id="{{ $id }}" @endif class="scroll-mt-20 border-t pt-8">
    <h2 class="text-2xl font-bold tracking-tight">{{ $title }}</h2>
    <div class="[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 mt-4 space-y-4 leading-relaxed">
        {{ $slot }}
    </div>
</section>
