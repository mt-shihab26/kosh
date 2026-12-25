<?php

namespace App\Http\Requests\Tracking\Transactions;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class IndexTransactionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Drop the account, category and tag filters whose record is gone.
     *
     * The app remembers the last filters, so refusing them would keep the page from opening after
     * one of these is deleted.
     */
    protected function prepareForValidation(): void
    {
        $user = $this->user();

        foreach (['account_id' => $user->accounts(), 'category_id' => $user->categories(), 'tag_id' => $user->tags()] as $key => $records) {
            $id = $this->input($key);

            if (is_string($id) && Str::isUuid($id) && $records->whereKey($id)->doesntExist()) {
                $this->merge([$key => null]);
            }
        }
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
            'type' => ['nullable', Rule::in(['income', 'expense', 'transfer'])],
            'account_id' => ['nullable', 'uuid'],
            'category_id' => ['nullable', 'uuid'],
            'tag_id' => ['nullable', 'uuid'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
            'sort' => ['nullable', Rule::in(['latest', 'oldest', 'amount_desc', 'amount_asc'])],
        ];
    }
}
