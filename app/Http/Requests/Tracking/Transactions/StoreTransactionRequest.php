<?php

namespace App\Http\Requests\Tracking\Transactions;

use App\Rules\FitsStorageLimit;
use App\Rules\SplitsAddUp;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionRequest extends FormRequest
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
     * A transfer moves money from account_id to to_account_id and has no category. Between accounts in
     * different currencies it also needs to_amount, what arrives in the other currency.
     * Archived accounts and categories can't be chosen.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['income', 'expense', 'transfer'])],
            'account_id' => [
                'required',
                'uuid',
                Rule::exists('accounts', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->whereNull('archived_at')),
            ],
            'to_account_id' => [
                'exclude_unless:type,transfer',
                'required',
                'uuid',
                'different:account_id',
                Rule::exists('accounts', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->whereNull('archived_at')),
            ],
            'category_id' => [
                'exclude_if:type,transfer',
                'nullable',
                'uuid',
                Rule::exists('categories', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->whereNull('archived_at')),
            ],
            'splits' => ['exclude_if:type,transfer', 'array', 'list', 'max:20', new SplitsAddUp],
            'splits.*.category_id' => [
                'required',
                'uuid',
                'distinct',
                Rule::exists('categories', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->whereNull('archived_at')),
            ],
            'splits.*.amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:9999999999999.99'],
            'amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:9999999999999.99'],
            'to_amount' => [
                'exclude_unless:type,transfer',
                Rule::excludeIf(fn (): bool => ! $this->isBetweenCurrencies()),
                'required',
                'numeric',
                'decimal:0,2',
                'gt:0',
                'max:9999999999999.99',
            ],
            'occurred_at' => ['required', 'date'],
            'description' => ['nullable', 'string', 'max:255'],
            'tags' => ['array', 'max:10'],
            'tags.*' => ['string', 'max:50', 'distinct:ignore_case'],
            'attachments' => ['array', 'max:'.config()->integer('limits.attachment_count_per_transaction'), new FitsStorageLimit($this->user())],
            'attachments.*' => ['file', 'max:'.config()->integer('limits.attachment_size_mb') * 1024],
            'add_another' => ['boolean'],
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
            'to_account_id.required' => __('Choose the account the money goes to.'),
            'to_account_id.different' => __('A transfer needs two different accounts.'),
            'to_amount.required' => __('Enter the amount that arrives in the other currency.'),
            'splits.*.category_id.required' => __('Pick a category for each part.'),
            'splits.*.category_id.distinct' => __('Each part needs a different category.'),
            'attachments.max' => __('A transaction can have up to :count files.', ['count' => config()->integer('limits.attachment_count_per_transaction')]),
            'attachments.*.max' => __('Each file can be up to :size MB.', ['size' => config()->integer('limits.attachment_size_mb')]),
        ];
    }

    /**
     * Determine if the transfer's two accounts count money in different currencies.
     */
    public function isBetweenCurrencies(): bool
    {
        $ids = [$this->input('account_id'), $this->input('to_account_id')];

        if (! is_string($ids[0]) || ! is_string($ids[1])) {
            return false;
        }

        return $this->user()->accounts()->whereKey($ids)->distinct()->count('currency') > 1;
    }
}
