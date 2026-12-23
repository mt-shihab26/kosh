<?php

namespace App\Http\Requests\Settings\Currency;

use App\Enums\Currency;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateExchangeRatesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request. Rates can't be changed by hand while
     * they update automatically.
     */
    public function authorize(): bool
    {
        return ! $this->user()->auto_exchange_rates;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * The rates are keyed by currency code, each what 1 USD is worth in that currency, so USD itself
     * has none. An empty rate removes it.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $currencies = collect(Currency::cases())
            ->reject(fn (Currency $currency): bool => $currency === Currency::Usd)
            ->map(fn (Currency $currency): string => $currency->value)
            ->all();

        return [
            'rates' => ['present', 'array:'.implode(',', $currencies)],
            'rates.*' => ['nullable', 'numeric', 'decimal:0,10', 'gt:0', 'max:999999999999'],
        ];
    }

    /**
     * Get the validation attribute names that read well in messages, such as "the EUR rate".
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        $attributes = [];

        foreach (Currency::cases() as $currency) {
            $attributes["rates.{$currency->value}"] = __('the :currency rate', ['currency' => $currency->value]);
        }

        return $attributes;
    }
}
