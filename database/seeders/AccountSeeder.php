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
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $user->createDefaultAccounts();

            Account::factory()->for($user)->bank()->create([
                'name' => 'Bank',
                'color' => Color::Blue,
                'icon' => Icon::Bank,
                'description' => 'Your main bank account',
            ]);

            Account::factory()->for($user)->mfs()->create([
                'name' => 'bKash',
                'color' => Color::Pink,
                'icon' => Icon::Mobile,
                'description' => 'Mobile wallet for everyday payments',
            ]);

            Account::factory()->for($user)->bank()->inCurrency(Currency::Usd)->create([
                'name' => 'Payoneer',
                'color' => Color::Orange,
                'icon' => Icon::Bank,
                'opening_balance' => '1500.00',
                'description' => 'Dollar account for freelance work',
            ]);

            Account::factory(2)->for($user)->archived()->create();
        });
    }
}
