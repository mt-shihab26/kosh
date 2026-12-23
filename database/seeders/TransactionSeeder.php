<?php

namespace Database\Seeders;

use App\Enums\Currency;
use App\Models\Account;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Decimal;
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

            [$takaAccounts, $foreignAccounts] = $accounts->partition(fn (Account $account): bool => $account->currency === Currency::Bdt);

            $takaAccounts->each(fn (Account $account) => $this->createEveryday($account, $categoryIds));
            $foreignAccounts->each(fn (Account $account) => $this->createForeign($account, $categoryIds));

            if ($takaAccounts->count() >= 2) {
                foreach (range(1, 3) as $ignored) {
                    [$from, $to] = $takaAccounts->random(2)->all();
                    $amount = Decimal::from(fake()->randomFloat(2, 500, 20000));

                    $this->createTransfer($from, $to, $amount, $amount);
                }
            }

            if ($takaAccounts->isNotEmpty()) {
                $foreignAccounts->each(fn (Account $account) => $this->createForeignTransfers($account, $takaAccounts->first()));
            }
        });
    }

    /**
     * Create three months of everyday spending on an account, some income, and a busy today.
     *
     * @param  array<mixed>  $categoryIds
     */
    private function createEveryday(Account $account, array $categoryIds): void
    {
        $factory = Transaction::factory()->state($this->ownedBy($account, $categoryIds));

        $this->insert([
            ...$factory->count(700)->expense()->raw(),
            ...$factory->count(20)->income()->raw(),
            ...$factory->count(fake()->numberBetween(60, 80))->expense()->raw([
                'occurred_at' => fn (): string => fake()->dateTimeBetween('today', 'now')->format('Y-m-d H:i:00'),
            ]),
        ]);
    }

    /**
     * Create a few smaller transactions on an account in another currency, with amounts that suit dollars.
     *
     * @param  array<mixed>  $categoryIds
     */
    private function createForeign(Account $account, array $categoryIds): void
    {
        $factory = Transaction::factory()->state($this->ownedBy($account, $categoryIds));

        $this->insert([
            ...$factory->count(40)->expense()->raw(['amount' => fn (): string => (string) fake()->randomFloat(2, 2, 60)]),
            ...$factory->count(8)->income()->raw(['amount' => fn (): string => (string) fake()->randomFloat(2, 200, 900)]),
        ]);
    }

    /**
     * Move money from an account in another currency to one in the default currency, at close to the
     * current rate, since banks add their own charge.
     */
    private function createForeignTransfers(Account $from, Account $to): void
    {
        $currentRate = $from->user->exchangeRatesToBase()[$from->currency->value] ?? null;

        if ($currentRate === null) {
            return;
        }

        foreach (range(1, 4) as $ignored) {
            $amount = Decimal::from(fake()->randomFloat(2, 50, 500));
            $rate = bcmul($currentRate, Decimal::from(fake()->randomFloat(2, 0.96, 0.99)), 4);

            $this->createTransfer($from, $to, $amount, Decimal::multiply($amount, $rate));
        }
    }

    /**
     * Get the attributes that put a transaction on the account, in one of the user's categories.
     *
     * @param  array<mixed>  $categoryIds
     * @return array<string, mixed>
     */
    private function ownedBy(Account $account, array $categoryIds): array
    {
        return [
            'user_id' => $account->user_id,
            'account_id' => $account->id,
            'category_id' => fn (): ?string => $categoryIds === [] ? null : fake()->randomElement($categoryIds),
        ];
    }

    /**
     * Insert the transactions many at a time, since saving them one by one is slow.
     *
     * @param  array<mixed>  $transactions
     */
    private function insert(array $transactions): void
    {
        foreach (array_chunk($transactions, 500) as $chunk) {
            Transaction::query()->fillAndInsert($chunk);
        }
    }

    /**
     * Create the two sides of a transfer, an expense on one account and an income on the other, each
     * pointing at the other. Between currencies both sides get the rate the two amounts give.
     *
     * @param  numeric-string  $amount
     * @param  numeric-string  $receivedAmount
     */
    private function createTransfer(Account $from, Account $to, string $amount, string $receivedAmount): void
    {
        $shared = [
            'exchange_rate' => $from->currency === $to->currency ? null : Decimal::rate($receivedAmount, $amount),
            'occurred_at' => fake()->dateTimeBetween('-3 months', 'now')->format('Y-m-d H:i:00'),
            'description' => "Transfer from {$from->name} to {$to->name}",
        ];

        $outgoing = Transaction::factory()->forAccount($from)->expense()->transfer()->create([...$shared, 'amount' => $amount]);
        $incoming = Transaction::factory()->forAccount($to)->income()->transfer($outgoing)->create([...$shared, 'amount' => $receivedAmount]);

        $outgoing->update(['transaction_id' => $incoming->id]);
    }
}
