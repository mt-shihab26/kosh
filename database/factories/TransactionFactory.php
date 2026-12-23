<?php

namespace Database\Factories;

use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => fn () => User::inRandomOrder()->first()->id ?? User::factory(),
            'account_id' => fn (array $attributes) => Account::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Account::factory()->state(['user_id' => $attributes['user_id']]),
            'category_id' => fn (array $attributes) => Category::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Category::factory()->state(['user_id' => $attributes['user_id']]),
            'transaction_id' => null,
            'type' => TransactionType::Expense,
            'exchange_rate' => null,
            'occurred_at' => fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d H:i:00'),
            ...$this->detailsFor(TransactionType::Expense),
        ];
    }

    /**
     * Indicate that the transaction is money coming in.
     */
    public function income(): static
    {
        return $this->ofType(TransactionType::Income);
    }

    /**
     * Indicate that the transaction is money going out.
     */
    public function expense(): static
    {
        return $this->ofType(TransactionType::Expense);
    }

    /**
     * Indicate that the transaction belongs to the given account and its owner.
     */
    public function forAccount(Account $account): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => $account->user_id,
            'account_id' => $account->id,
            'category_id' => $account->user->categories()->inRandomOrder()->first()->id ?? Category::factory()->for($account->user),
        ]);
    }

    /**
     * Indicate that the transaction is filed under the given category.
     */
    public function inCategory(Category $category): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => $category->user_id,
            'account_id' => $category->user->accounts()->inRandomOrder()->first()->id ?? Account::factory()->for($category->user),
            'category_id' => $category->id,
        ]);
    }

    /**
     * Indicate that the transaction is one side of a transfer between two accounts.
     */
    public function transfer(?Transaction $transaction = null): static
    {
        return $this->state(fn (array $attributes) => [
            'transaction_id' => $transaction?->id,
            'category_id' => null,
        ]);
    }

    /**
     * Set the transaction type along with a description and a realistic amount for it.
     */
    private function ofType(TransactionType $type): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => $type,
            ...$this->detailsFor($type),
        ]);
    }

    /**
     * Get a description and an amount that suit each other.
     *
     * @return array{description: string, amount: string}
     */
    private function detailsFor(TransactionType $type): array
    {
        [$description, $min, $max] = fake()->randomElement(match ($type) {
            TransactionType::Income => [
                ['Salary', 60000, 180000],
                ['Eid bonus', 30000, 90000],
                ['Freelance project', 15000, 80000],
                ['Savings interest', 500, 5000],
            ],
            TransactionType::Expense => [
                ['Rickshaw fare', 30, 120],
                ['Pathao ride', 90, 350],
                ['Lunch', 120, 300],
                ['Foodpanda', 250, 900],
                ['Kacha bazar', 300, 1500],
                ['Shwapno', 800, 4500],
                ['Mobile recharge', 100, 500],
                ['Medicine', 80, 900],
                ['Electricity bill', 1200, 4000],
            ],
        });

        return [
            'description' => $description,
            'amount' => fake()->numberBetween($min, $max).'.00',
        ];
    }
}
