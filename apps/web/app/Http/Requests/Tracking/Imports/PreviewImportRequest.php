<?php

namespace App\Http\Requests\Tracking\Imports;

use App\Support\TransactionImport;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Validation\Rule;

class PreviewImportRequest extends ReadImportColumnsRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * Columns are given by their position in the file, starting at 0.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $column = ['integer', 'min:0', 'max:255'];

        return [
            ...parent::rules(),
            'account_id' => [
                'required',
                'uuid',
                Rule::exists('accounts', 'id')->withoutTrashed()->where(fn (Builder $query) => $query
                    ->where('user_id', $this->user()->id)
                    ->whereNull('archived_at')),
            ],
            'date' => ['required', ...$column],
            'date_format' => ['required', Rule::in(['auto', ...array_keys(TransactionImport::DATE_FORMATS)])],
            'amount_style' => ['required', Rule::in(['signed', 'type', 'split'])],
            'amount' => ['nullable', 'required_unless:amount_style,split', ...$column],
            'type' => ['nullable', 'required_if:amount_style,type', ...$column],
            'debit' => ['nullable', 'required_if:amount_style,split', ...$column],
            'credit' => ['nullable', 'required_if:amount_style,split', 'different:debit', ...$column],
            'description' => ['nullable', ...$column],
            'category' => ['nullable', ...$column],
            'guess_categories' => ['boolean'],
        ];
    }

    /**
     * Get the custom messages for the validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'date.required' => __('Choose the date column.'),
            'amount.required_unless' => __('Choose the amount column.'),
            'type.required_if' => __('Choose the type column.'),
            'debit.required_if' => __('Choose the debit column.'),
            'credit.required_if' => __('Choose the credit column.'),
            'credit.different' => __('The credit column must differ from the debit column.'),
        ];
    }

    /**
     * Get how the file's columns map to a transaction.
     *
     * @return array{date: int, date_format: string, amount_style: string, amount: int|null, type: int|null, debit: int|null, credit: int|null, description: int|null, category: int|null, guess_categories: bool}
     */
    public function mapping(): array
    {
        $column = fn (string $key): ?int => $this->filled($key) ? $this->integer($key) : null;

        return [
            'date' => $this->integer('date'),
            'date_format' => $this->string('date_format')->toString(),
            'amount_style' => $this->string('amount_style')->toString(),
            'amount' => $column('amount'),
            'type' => $column('type'),
            'debit' => $column('debit'),
            'credit' => $column('credit'),
            'description' => $column('description'),
            'category' => $column('category'),
            'guess_categories' => $this->boolean('guess_categories'),
        ];
    }
}
