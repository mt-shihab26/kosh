<?php

namespace Database\Factories;

use App\Enums\RecurringTransactionFrequency;
use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RecurringTransaction>
 */
class RecurringTransactionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $nextOn = fake()->dateTimeBetween('now', '+1 month')->format('Y-m-d');
        [$description, $amount] = fake()->randomElement([
            ['House rent', '28000.00'],
            ['Internet bill', '1200.00'],
            ['Netflix', '990.00'],
            ['Gym membership', '2000.00'],
            ['DPS instalment', '10000.00'],
        ]);

        return [
            'user_id' => fn () => User::inRandomOrder()->first()->id ?? User::factory(),
            'account_id' => fn (array $attributes) => Account::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Account::factory()->state(['user_id' => $attributes['user_id']]),
            'category_id' => fn (array $attributes) => Category::where('user_id', $attributes['user_id'])->inRandomOrder()->first()->id ?? Category::factory()->state(['user_id' => $attributes['user_id']]),
            'type' => TransactionType::Expense,
            'amount' => $amount,
            'description' => $description,
            'frequency' => RecurringTransactionFrequency::Monthly,
            'interval' => 1,
            'starts_on' => $nextOn,
            'next_on' => $nextOn,
            'ends_on' => null,
            'timezone' => 'UTC',
            'auto_create' => false,
            'archived_at' => null,
        ];
    }

    /**
     * Indicate that the recurring transaction belongs to the given account and its owner.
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
     * Indicate that the next occurrence has come and waits to be confirmed or skipped.
     */
    public function due(): static
    {
        return $this->state(function (array $attributes) {
            $nextOn = fake()->dateTimeBetween('-5 days', 'today')->format('Y-m-d');

            return [
                'starts_on' => $nextOn,
                'next_on' => $nextOn,
                'auto_create' => false,
                'due_at' => now(),
            ];
        });
    }

    /**
     * Indicate that the recurring transaction is archived, so it no longer runs.
     */
    public function archived(): static
    {
        return $this->state(fn (array $attributes) => [
            'archived_at' => now(),
        ]);
    }

    /**
     * Indicate that each occurrence creates its transaction without asking.
     */
    public function autoCreate(): static
    {
        return $this->state(fn (array $attributes) => [
            'auto_create' => true,
        ]);
    }

    /**
     * Indicate that the recurring transaction is money coming in, such as a salary.
     */
    public function income(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => TransactionType::Income,
            'description' => 'Salary',
            'amount' => fake()->numberBetween(60, 180).'000.00',
        ]);
    }
}
