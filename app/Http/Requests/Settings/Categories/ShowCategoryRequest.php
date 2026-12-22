<?php

namespace App\Http\Requests\Settings\Categories;

use App\Support\Timezone;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

class ShowCategoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ];
    }

    /**
     * Get the chosen days, empty when the page shows all time.
     *
     * @return array{from: string, to: string}
     */
    public function period(): array
    {
        return [
            'from' => $this->validated('from') ?? '',
            'to' => $this->validated('to') ?? '',
        ];
    }

    /**
     * Get the start and the exclusive end of the chosen days in UTC, in the user's timezone,
     * null for an open end.
     *
     * @return array{0: Carbon|null, 1: Carbon|null}
     */
    public function bounds(): array
    {
        $timezone = Timezone::of($this);
        $period = $this->period();

        return [
            $period['from'] ? Carbon::parse($period['from'], $timezone)->startOfDay()->utc() : null,
            $period['to'] ? Carbon::parse($period['to'], $timezone)->addDay()->startOfDay()->utc() : null,
        ];
    }
}
