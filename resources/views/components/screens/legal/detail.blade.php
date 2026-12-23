@props(['name'])

@php
    $value = config("legal.{$name}");
    $label = str_replace('_', ' ', $name);
@endphp

@if (blank($value))
    <mark class="bg-[#ffe08a] px-1 text-[#3d2c00]">[{{ $label }} not set]</mark>
@elseif ($name === 'email')
    <a href="mailto:{{ $value }}">{{ $value }}</a>
@else
    {{ $value }}
@endif
