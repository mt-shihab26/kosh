<?php

namespace App\Rules;

use App\Support\Decimal;
use Closure;
use Illuminate\Contracts\Validation\DataAwareRule;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class SplitsAddUp implements DataAwareRule, ValidationRule
{
    /**
     * The data under validation.
     *
     * @var array<string, mixed>
     */
    private array $data = [];

    /**
     * Set the data under validation.
     *
     * @param  array<string, mixed>  $data
     */
    public function setData(array $data): static
    {
        $this->data = $data;

        return $this;
    }

    /**
     * Check that a split has at least two parts and that they add up to the transaction's amount.
     * No parts at all is fine: the transaction then has one category, or none.
     *
     * Parts with an amount that isn't a number are left to their own rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value) || $value === []) {
            return;
        }

        if (count($value) < 2) {
            $fail(__('Split it into at least two categories, or pick one category instead.'));

            return;
        }

        $amounts = array_map(fn (mixed $split): mixed => is_array($split) ? ($split['amount'] ?? null) : null, $value);
        $amount = $this->data['amount'] ?? null;

        foreach ([...$amounts, $amount] as $number) {
            if (! is_numeric($number)) {
                return;
            }
        }

        $sum = Decimal::sum(array_map(fn (mixed $number): string => Decimal::from((string) $number), $amounts));
        $total = Decimal::from((string) $amount);

        if (bccomp($sum, $total, 2) !== 0) {
            $fail(__('The parts add up to :sum, but the amount is :amount.', ['sum' => $sum, 'amount' => $total]));
        }
    }
}
