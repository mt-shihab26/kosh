<?php

namespace Database\Seeders;

use App\Enums\Color;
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
     * Every user gets the default Wallet plus an active bank account and a bKash wallet, so
     * transfers and per-account balances have something to show.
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
        });

        Account::factory(2)->archived()->create();
    }
}
