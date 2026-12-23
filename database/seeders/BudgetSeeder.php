<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\User;
use Database\Factories\BudgetFactory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class BudgetSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * Eating Out is always close to its limit and Food always over it, whatever day the data is seeded.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $categoryIds = $user->categories()->whereNull('archived_at')->pluck('id', 'name');

            if (! $categoryIds->has('Living')) {
                return;
            }

            $budget = fn (string $category, string $amount): BudgetFactory => Budget::factory()->for($user)->state([
                'category_id' => $categoryIds[$category],
                'amount' => $amount,
            ]);

            $budget('Living', '90000.00')->create();
            $budget('Transport', '9000.00')->create();
            $budget('Snacks & Tea', '700.00')->weekly()->create();
            $budget('Occasions', '120000.00')->yearly()->create();
            $budget('Entertainment', '2000.00')->archived()->create();

            $this->fitToSpending($budget('Eating Out', '10000.00')->createOne(), 90);
            $this->fitToSpending($budget('Food', '25000.00')->createOne(), 112);
        });
    }

    /**
     * Set the budget's amount so that this much of it is spent in the current period. It keeps its
     * amount while nothing is spent yet.
     */
    private function fitToSpending(Budget $budget, int $percent): void
    {
        $spent = $budget->progress(Carbon::today('Asia/Dhaka'))['spent'];
        $amount = bcmul(bcdiv($spent, (string) $percent, 0), '100');

        if (bccomp($amount, '0') === 1) {
            $budget->update(['amount' => $amount]);
        }
    }
}
