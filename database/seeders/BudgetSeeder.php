<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class BudgetSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $categories = $user->categories()->pluck('id', 'name');

            if (! $categories->has('Living')) {
                return;
            }

            Budget::factory()->for($user)->create([
                'category_id' => $categories['Living'],
                'amount' => '60000.00',
            ]);

            Budget::factory()->for($user)->create([
                'category_id' => $categories['Food'],
                'amount' => '15000.00',
            ]);

            Budget::factory()->for($user)->create([
                'category_id' => $categories['Transport'],
                'amount' => '4000.00',
            ]);

            Budget::factory()->for($user)->weekly()->create([
                'category_id' => $categories['Eating Out'],
                'amount' => '1500.00',
            ]);

            Budget::factory()->for($user)->yearly()->create([
                'category_id' => $categories['Occasions'],
                'amount' => '30000.00',
            ]);

            Budget::factory()->for($user)->archived()->create([
                'category_id' => $categories['Entertainment'],
                'amount' => '2000.00',
            ]);
        });
    }
}
