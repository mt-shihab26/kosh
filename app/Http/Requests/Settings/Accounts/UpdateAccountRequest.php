<?php

namespace App\Http\Requests\Settings\Accounts;

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Currency;
use App\Enums\Icon;
use App\Models\Account;
use App\Rules\FitsStorageLimit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAccountRequest extends FormRequest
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
     * The currency can't change once the account has transactions or recurring transactions.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Account $account */
        $account = $this->route('account');

        return [
            'name' => ['required', 'string', 'max:255'],
            'color' => ['nullable', Rule::enum(Color::class)],
            'icon' => ['nullable', Rule::enum(Icon::class)],
            'type' => ['required', Rule::enum(AccountType::class)],
            'opening_balance' => ['required', 'numeric', 'decimal:0,2', 'between:-9999999999999.99,9999999999999.99'],
            'currency' => [
                'required',
                Rule::enum(Currency::class),
                Rule::when($account->hasHistory(), [Rule::in([$account->currency->value])]),
            ],
            'description' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:1024', 'dimensions:max_width=4000,max_height=4000', new FitsStorageLimit($this->user())],
            'remove_logo' => ['boolean'],
            'archived' => ['boolean'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'currency.in' => __('The currency can\'t change once the account has transactions or recurring transactions, including ones in the trash.'),
        ];
    }
}
