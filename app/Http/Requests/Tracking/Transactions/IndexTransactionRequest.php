<?php

namespace App\Http\Requests\Tracking\Transactions;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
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
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],
            'type' => ['nullable', Rule::in(['income', 'expense', 'transfer'])],
            'account_id' => [
                'nullable',
                'uuid',
                Rule::exists('accounts', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)),
            ],
            'category_id' => [
                'nullable',
                'uuid',
                Rule::exists('categories', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)),
            ],
            'tag_id' => [
                'nullable',
                'uuid',
                Rule::exists('tags', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)),
            ],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
            'sort' => ['nullable', Rule::in(['latest', 'oldest', 'amount_desc', 'amount_asc'])],
        ];
    }
}
