<?php

namespace Database\Seeders;

use App\Models\Transaction;
use App\Models\TransactionSplit;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TransactionSplitSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * Splits most supermarket trips between groceries and things for the home. The parts add up to the
     * amount, and the transaction itself no longer has a category.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $categoryIds = $user->categories()->whereNull('archived_at')->pluck('id', 'name');

            if (! $categoryIds->has(['Groceries', 'Home'])) {
                return;
            }

            $user->transactions()
                ->whereIn('description', TransactionSeeder::SUPERMARKETS)
                ->oldest('occurred_at')
                ->get()
                ->filter(fn (): bool => fake()->boolean(70))
                ->each(function (Transaction $transaction) use ($categoryIds): void {
                    $homeAmount = bcdiv(bcmul($transaction->amount, (string) fake()->numberBetween(15, 35)), '100', 0);

                    $transaction->update(['category_id' => null]);

                    TransactionSplit::factory()->for($transaction)->createMany([
                        ['category_id' => $categoryIds['Groceries'], 'amount' => bcsub($transaction->amount, $homeAmount, 2)],
                        ['category_id' => $categoryIds['Home'], 'amount' => $homeAmount],
                    ]);
                });
        });
    }
}
