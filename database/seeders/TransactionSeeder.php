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

            $categoryIds = $user->categories()->pluck('id')->all();

            $accounts->each(function (Account $account) use ($categoryIds): void {
                $factory = Transaction::factory()->state([
                    'user_id' => $account->user_id,
                    'account_id' => $account->id,
                    'category_id' => fn (): ?string => $categoryIds === [] ? null : fake()->randomElement($categoryIds),
                ]);

                $this->insert([
                    ...$factory->count(700)->expense()->raw(),
                    ...$factory->count(20)->income()->raw(),
                    ...$factory->count(fake()->numberBetween(60, 80))->expense()->raw([
                        'occurred_at' => fn (): string => fake()->dateTimeBetween('today', 'now')->format('Y-m-d H:i:00'),
                    ]),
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
     * Insert the transactions many at a time, since saving them one by one is slow.
     *
     * @param  list<array<string, mixed>>  $transactions
     */
    private function insert(array $transactions): void
    {
        foreach (array_chunk($transactions, 500) as $chunk) {
            Transaction::query()->fillAndInsert($chunk);
        }
    }

    /**
     * Create the two sides of a transfer, an expense on one account and an income on the other, each pointing at the other.
     */
    private function createTransfer(Account $from, Account $to, float $amount): void
    {
        $occurredAt = fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d H:i:00');
        $description = "Transfer from {$from->name} to {$to->name}";

        $outgoing = Transaction::factory()->forAccount($from)->expense()->transfer()->create([
            'amount' => $amount,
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
