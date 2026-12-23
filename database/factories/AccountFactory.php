<?php

namespace Database\Factories;

use App\Enums\AccountType;
use App\Enums\Color;
use App\Enums\Currency;
use App\Enums\Icon;
use App\Models\Account;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Account>
 */
class AccountFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = fake()->randomElement([AccountType::Cash, AccountType::Bank, AccountType::Mfs]);

        return [
            'user_id' => fn () => User::inRandomOrder()->first()->id ?? User::factory(),
            'name' => $this->nameFor($type),
            'color' => fake()->optional()->randomElement(Color::cases()),
            'icon' => fake()->optional()->randomElement(Icon::cases()),
            'type' => $type,
            'opening_balance' => (string) (fake()->numberBetween(5, 500) * 100),
            'currency' => Currency::Bdt,
            'description' => fake()->optional()->sentence(),
            'archived_at' => null,
        ];
    }

    /**
     * Indicate that the account holds physical cash.
     */
    public function cash(): static
    {
        return $this->ofType(AccountType::Cash);
    }

    /**
     * Indicate that the account is a bank account.
     */
    public function bank(): static
    {
        return $this->ofType(AccountType::Bank);
    }

    /**
     * Indicate that the account is a mobile financial service wallet.
     */
    public function mfs(): static
    {
        return $this->ofType(AccountType::Mfs);
    }

    /**
     * Indicate that the account is a credit card, whose balance goes below zero for what is owed.
     */
    public function creditCard(): static
    {
        return $this->ofType(AccountType::CreditCard);
    }

    /**
     * Indicate that the account holds money in the given currency.
     */
    public function inCurrency(Currency $currency): static
    {
        return $this->state(fn (array $attributes) => [
            'currency' => $currency,
        ]);
    }

    /**
     * Indicate that the account has been archived.
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes) => [
            'archived_at' => now(),
        ]);
    }

    /**
     * Set the account type along with a matching name.
     */
    private function ofType(AccountType $type): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => $type,
            'name' => $this->nameFor($type),
        ]);
    }

    /**
     * Get a realistic account name for the given type.
     */
    private function nameFor(AccountType $type): string
    {
        return match ($type) {
            AccountType::Cash => fake()->randomElement(['Cash', 'Wallet', 'Petty Cash']),
            AccountType::Bank => fake()->randomElement(['DBBL', 'BRAC Bank', 'City Bank', 'Eastern Bank', 'Islami Bank', 'Prime Bank']).' '.fake()->randomElement(['Savings', 'Current']),
            AccountType::Mfs => fake()->randomElement(['bKash', 'Nagad', 'Rocket', 'Upay']),
            AccountType::CreditCard => fake()->randomElement(['City Bank', 'EBL', 'BRAC Bank']).' Credit Card',
            AccountType::Loan => fake()->randomElement(['Home Loan', 'Car Loan', 'Personal Loan']),
        };
    }
}
