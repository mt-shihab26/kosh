<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TransactionSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::all()->each(function (User $user): void {
            $accounts = $user->accounts()->whereNull('archived_at')->get();

            $accounts->each(function (Account $account): void {
                Transaction::factory(700)->forAccount($account)->expense()->create();
                Transaction::factory(20)->forAccount($account)->income()->create();
                Transaction::factory(fake()->numberBetween(60, 80))->forAccount($account)->expense()->create([
                    'occurred_at' => fn (): string => fake()->dateTimeBetween('today', 'now')->format('Y-m-d H:i:00'),
                ]);
            });

            if ($accounts->count() < 2) {
                return;
            }

            foreach (range(1, 3) as $ignored) {
                [$from, $to] = $accounts->random(2)->all();

                $this->createTransfer($from, $to, fake()->randomFloat(2, 500, 20000));
            }
        });
    }

    /**
     * Create the two sides of a transfer, an expense on one account and an income on the other, each pointing at the other.
     */
    private function createTransfer(Account $from, Account $to, float $amount): void
    {
        $occurredAt = fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d H:i:00');
        $description = "Transfer from {$from->name} to {$to->name}";

        $outgoing = Transaction::factory()->forAccount($from)->expense()->transfer()->create([
            'amount' => -$amount,
            'occurred_at' => $occurredAt,
            'description' => $description,
        ]);

        $incoming = Transaction::factory()->forAccount($to)->income()->transfer($outgoing)->create([
            'amount' => $amount,
            'occurred_at' => $occurredAt,
            'description' => $description,
        ]);

        $outgoing->update(['transaction_id' => $incoming->id]);
    }
}
