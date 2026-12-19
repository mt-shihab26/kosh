<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\TransactionSplit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TransactionSplit>
 */
class TransactionSplitFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'transaction_id' => Transaction::factory(),
            'category_id' => fn (array $attributes) => Category::factory()->state([
                'user_id' => Transaction::query()->whereKey($attributes['transaction_id'])->value('user_id'),
            ]),
            'amount' => (string) fake()->randomFloat(2, 10, 2000),
        ];
    }
}
