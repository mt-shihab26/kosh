<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * The fixed random seed gives nearly the same data on every run.
     */
    public function run(): void
    {
        fake()->seed(2026);

        $this->call([
            DailyExchangeRateSeeder::class,
            UserSeeder::class,
            AccountSeeder::class,
            CategorySeeder::class,
            RecurringTransactionSeeder::class,
            TransactionSeeder::class,
            TransactionSplitSeeder::class,
            FileSeeder::class,
            BudgetSeeder::class,
            TagSeeder::class,
        ]);
    }
}
