<?php

namespace App\Http\Requests\Settings\Accounts;

use App\Enums\AccountType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexAccountRequest extends FormRequest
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
            'search' => ['nullable', 'string', 'max:255'],
            'type' => ['nullable', Rule::enum(AccountType::class)],
            'status' => ['nullable', Rule::in(['all', 'active', 'archived'])],
            'sort' => ['nullable', Rule::in(['latest', 'oldest', 'name_asc', 'name_desc'])],
        ];
    }
}
