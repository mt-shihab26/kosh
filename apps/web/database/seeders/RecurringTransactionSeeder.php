<?php

namespace Database\Seeders;

use App\Enums\RecurringTransactionFrequency;
use App\Models\Account;
use App\Models\RecurringTransaction;
use App\Models\User;
use Database\Factories\RecurringTransactionFactory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class RecurringTransactionSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $account = $user->accounts()->whereNull('archived_at')->oldest()->first();

            if ($account === null) {
                return;
            }

            $this->recurring($account)->income()->autoCreate()->create([
                'starts_on' => Carbon::today()->addMonthNoOverflow()->startOfMonth(),
                'next_on' => Carbon::today()->addMonthNoOverflow()->startOfMonth(),
            ]);

            $this->recurring($account)->create([
                'description' => 'Rent',
                'amount' => '25000.00',
                'starts_on' => '2026-01-31',
                'next_on' => Carbon::today()->endOfMonth(),
            ]);

            $this->recurring($account)->autoCreate()->create([
                'description' => 'Internet',
                'amount' => '1200.00',
            ]);

            $this->recurring($account)->autoCreate()->create([
                'description' => 'Netflix',
                'amount' => '799.00',
            ]);

            $this->recurring($account)->due()->create([
                'description' => 'Electricity bill',
                'amount' => '2350.00',
            ]);

            $this->recurring($account)->due()->create([
                'description' => 'Gym',
                'amount' => '500.00',
                'frequency' => RecurringTransactionFrequency::Weekly,
            ]);

            $this->recurring($account)->create([
                'description' => 'Domain renewal',
                'amount' => '1500.00',
                'frequency' => RecurringTransactionFrequency::Yearly,
                'starts_on' => Carbon::today()->addMonths(4),
                'next_on' => Carbon::today()->addMonths(4),
            ]);

            $this->recurring($account)->archived()->create([
                'description' => 'Old phone plan',
                'amount' => '399.00',
            ]);
        });
    }

    /**
     * Start a recurring transaction on the account, in Dhaka time.
     */
    private function recurring(Account $account): RecurringTransactionFactory
    {
        return RecurringTransaction::factory()->forAccount($account)->state(['timezone' => 'Asia/Dhaka']);
    }
}
