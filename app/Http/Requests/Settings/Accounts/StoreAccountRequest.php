<?php

namespace App\Http\Requests\Settings\Accounts;

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Currency;
use App\Enums\Icon;
use App\Rules\FitsStorageLimit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAccountRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'color' => ['nullable', Rule::enum(Color::class)],
            'icon' => ['nullable', Rule::enum(Icon::class)],
            'type' => ['required', Rule::enum(AccountType::class)],
            'opening_balance' => ['required', 'numeric', 'decimal:0,2', 'between:-9999999999999.99,9999999999999.99'],
            'currency' => ['required', Rule::enum(Currency::class)],
            'description' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:1024', 'dimensions:max_width=4000,max_height=4000', new FitsStorageLimit($this->user())],
            'remove_logo' => ['boolean'],
        ];
    }
}
