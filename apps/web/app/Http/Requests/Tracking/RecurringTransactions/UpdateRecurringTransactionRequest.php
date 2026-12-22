<?php

namespace App\Http\Requests\Tracking\RecurringTransactions;

use App\Enums\RecurringTransactionFrequency;
use App\Enums\TransactionType;
use App\Models\RecurringTransaction;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRecurringTransactionRequest extends FormRequest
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
     * The next date can be at most a year back, which caps how many transactions catching up creates.
     * Archived accounts and categories can't be chosen, except the ones it already has.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var RecurringTransaction $recurringTransaction */
        $recurringTransaction = $this->route('recurringTransaction');

        return [
            'type' => ['required', Rule::enum(TransactionType::class)],
            'account_id' => [
                'required',
                'uuid',
                Rule::exists('accounts', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->where(fn (Builder $query) => $query->whereNull('archived_at')->orWhere('id', $recurringTransaction->account_id))),
            ],
            'category_id' => [
                'nullable',
                'uuid',
                Rule::exists('categories', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->where(fn (Builder $query) => $query->whereNull('archived_at')->orWhere('id', $recurringTransaction->category_id))),
            ],
            'amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:9999999999999.99'],
            'description' => ['nullable', 'string', 'max:255'],
            'frequency' => ['required', Rule::enum(RecurringTransactionFrequency::class)],
            'interval' => ['required', 'integer', 'min:1', 'max:365'],
            'next_on' => ['required', 'date_format:Y-m-d', 'after_or_equal:-1 year'],
            'ends_on' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:next_on'],
            'auto_create' => ['boolean'],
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
            'next_on.after_or_equal' => __('The next date can be at most a year ago.'),
            'ends_on.after_or_equal' => __('The end date must be on or after the next date.'),
        ];
    }
}
