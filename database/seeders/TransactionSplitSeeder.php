<?php

namespace Database\Seeders;

use App\Enums\TransactionType;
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
     * Splits some of each user's expenses between two categories. The parts add up to the amount, and
     * the transaction itself no longer has a category.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $categoryIds = $user->categories()->whereNull('archived_at')->pluck('id');

            if ($categoryIds->count() < 2) {
                return;
            }

            $user->transactions()
                ->where('type', TransactionType::Expense)
                ->whereNull('transaction_id')
                ->inRandomOrder()
                ->limit(20)
                ->get()
                ->each(function (Transaction $transaction) use ($categoryIds): void {
                    $firstAmount = bcdiv($transaction->amount, '3', 2);
                    [$firstCategoryId, $secondCategoryId] = $categoryIds->random(2)->all();

                    $transaction->update(['category_id' => null]);

                    TransactionSplit::factory()->for($transaction)->createMany([
                        ['category_id' => $firstCategoryId, 'amount' => $firstAmount],
                        ['category_id' => $secondCategoryId, 'amount' => bcsub($transaction->amount, $firstAmount, 2)],
                    ]);
                });
        });
    }
}
