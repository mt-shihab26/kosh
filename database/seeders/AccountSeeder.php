<?php

namespace Database\Seeders;

use App\Enums\Color;
use App\Enums\Currency;
use App\Enums\Icon;
use App\Models\Account;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AccountSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     *
     * The opening balances are what each account held on January 1, before the transactions start.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $user->createDefaultAccounts();
            $user->accounts()->where('name', 'Wallet')->update(['opening_balance' => '3500.00']);

            Account::factory()->for($user)->bank()->create([
                'name' => 'BRAC Bank Savings',
                'color' => Color::Blue,
                'icon' => Icon::Bank,
                'opening_balance' => '185000.00',
                'description' => 'Salary account',
            ]);

            Account::factory()->for($user)->mfs()->create([
                'name' => 'bKash',
                'color' => Color::Pink,
                'icon' => Icon::Mobile,
                'opening_balance' => '4200.00',
                'description' => 'Mobile wallet for everyday payments',
            ]);

            Account::factory()->for($user)->creditCard()->create([
                'name' => 'City Bank Credit Card',
                'color' => Color::Slate,
                'icon' => Icon::Card,
                'opening_balance' => '-8640.00',
                'description' => 'Paid in full on the 18th of every month',
            ]);

            Account::factory()->for($user)->bank()->inCurrency(Currency::Usd)->create([
                'name' => 'Payoneer',
                'color' => Color::Orange,
                'icon' => Icon::Bank,
                'opening_balance' => '420.00',
                'description' => 'Dollar account for freelance work',
            ]);

            Account::factory()->for($user)->mfs()->archived()->create([
                'name' => 'Nagad',
                'color' => Color::Orange,
                'icon' => Icon::Mobile,
                'opening_balance' => '0.00',
                'description' => 'Replaced by bKash',
            ]);

            Account::factory()->for($user)->bank()->archived()->create([
                'name' => 'DBBL Savings',
                'color' => Color::Green,
                'icon' => Icon::Bank,
                'opening_balance' => '0.00',
                'description' => 'Salary account from the previous job',
            ]);
        });
    }
}
