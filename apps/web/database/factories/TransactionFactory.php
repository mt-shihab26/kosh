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
            'user_id' => User::inRandomOrder()->first()->id ?? User::factory(),
            'account_id' => fn (array $attributes) => Account::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Account::factory()->state(['user_id' => $attributes['user_id']]),
            'category_id' => fn (array $attributes) => Category::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Category::factory()->state(['user_id' => $attributes['user_id']]),
            'transaction_id' => null,
            'type' => TransactionType::Expense,
            'amount' => $this->amountFor(TransactionType::Expense),
            'occurred_at' => fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d H:i:00'),
            'description' => fake()->optional()->sentence(3),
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
     *
     * Transfers have no category. Pass the other side of the transfer, once it exists, to link the two.
     */
    public function transfer(?Transaction $transaction = null): static
    {
        return $this->state(fn (array $attributes) => [
            'transaction_id' => $transaction?->id,
            'category_id' => null,
        ]);
    }

    /**
     * Set the transaction type along with a realistic amount for it.
     */
    private function ofType(TransactionType $type): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => $type,
            'amount' => $this->amountFor($type),
        ]);
    }

    /**
     * Get a realistic amount for the type. Amounts are always positive; the type says which way the money moves.
     */
    private function amountFor(TransactionType $type): string
    {
        return match ($type) {
            TransactionType::Income => (string) fake()->randomFloat(2, 5000, 80000),
            TransactionType::Expense => (string) fake()->randomFloat(2, 50, 5000),
        };
    }
}
