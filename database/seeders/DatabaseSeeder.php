<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * The fixed random seed gives nearly the same data on every run. Everything is saved in one database
     * transaction, since saving each change on its own is slow.
     */
    public function run(): void
    {
        fake()->seed(2026);

        DB::transaction(fn () => $this->call([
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
        ]));
    }
}
