<?php

namespace App\Http\Requests\Tracking\RecurringTransactions;

use App\Enums\RecurringTransactionFrequency;
use App\Enums\TransactionType;
use App\Models\RecurringTransaction;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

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
     * One that is unarchived on the date it had skips the ones it missed, so its date can be older.
     * Archived accounts and categories can't be chosen, except the ones it already has.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var RecurringTransaction $recurringTransaction */
        $recurringTransaction = $this->route('recurringTransaction');
        $skipsMissed = $recurringTransaction->archived_at !== null
            && $this->has('archived')
            && ! $this->boolean('archived')
            && $this->input('next_on') === $recurringTransaction->next_on->toDateString();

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
            'next_on' => ['required', 'date_format:Y-m-d', Rule::when(! $skipsMissed, ['after_or_equal:-1 year'])],
            'original_next_on' => ['nullable', 'date_format:Y-m-d'],
            'ends_on' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:next_on'],
            'auto_create' => ['boolean'],
            'archived' => ['boolean'],
        ];
    }

    /**
     * Refuse the form when the next date moved on after it was opened, such as by confirming the due
     * one in another tab. Saving it would bring the old date back.
     *
     * @return array<int, Closure(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var RecurringTransaction $recurringTransaction */
                $recurringTransaction = $this->route('recurringTransaction');

                if ($this->filled('original_next_on') && $this->input('original_next_on') !== $recurringTransaction->next_on->toDateString()) {
                    $validator->errors()->add('next_on', __('The next date changed after you opened this page. Reload it, then try again.'));
                }
            },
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
