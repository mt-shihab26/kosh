<?php

namespace App\Rules;

use App\Models\User;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class SameCurrency implements ValidationRule
{
    /**
     * Check that the account under validation has the same currency as another of the user's accounts.
     *
     * A transfer moves one amount, so both its accounts must count it in the same currency.
     */
    public function __construct(private User $user, private mixed $otherAccountId) {}

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! is_string($this->otherAccountId)) {
            return;
        }

        $currencies = $this->user->accounts()
            ->whereKey([$value, $this->otherAccountId])
            ->distinct()
            ->pluck('currency');

        if ($currencies->count() > 1) {
            $fail(__('A transfer needs two accounts in the same currency.'));
        }
    }
}
