<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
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
