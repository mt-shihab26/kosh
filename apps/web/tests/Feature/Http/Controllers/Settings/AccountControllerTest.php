<?php

use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseCount;
use function Pest\Laravel\assertDatabaseHas;

describe('accounts.adjust-balance', function () {
    it('records the difference as an uncategorised transaction', function (string $balance, TransactionType $type, string $amount) {
        $account = Account::factory()->cash()->create(['opening_balance' => '1000.00']);

        $response = actingAs($account->user)->post(route('accounts.adjust-balance', $account), ['balance' => $balance]);

        $response->assertRedirect()->assertSessionHas('success', 'Balance adjusted.');
        assertDatabaseHas('transactions', [
            'account_id' => $account->id,
            'type' => $type,
            'amount' => $amount,
            'category_id' => null,
            'description' => 'Balance adjustment',
        ]);
        expect($account->balance())->toBe(number_format((float) $balance, 2, '.', ''));
    })->with([
        'more than recorded' => ['1250.50', TransactionType::Income, '250.50'],
        'less than recorded' => ['940', TransactionType::Expense, '60.00'],
    ]);

    it('records more owed on a credit card as an expense', function () {
        $card = Account::factory()->creditCard()->create(['opening_balance' => '-12000.00']);

        actingAs($card->user)->post(route('accounts.adjust-balance', $card), ['balance' => '-12500']);

        assertDatabaseHas('transactions', ['account_id' => $card->id, 'type' => TransactionType::Expense, 'amount' => '500.00']);
        expect($card->balance())->toBe('-12500.00');
    });

    it('records nothing when the balance is already right', function () {
        $account = Account::factory()->cash()->create(['opening_balance' => '1000.00']);

        $response = actingAs($account->user)->post(route('accounts.adjust-balance', $account), ['balance' => '1000']);

        $response->assertSessionHas('success', 'The balance is already right.');
        assertDatabaseCount('transactions', 0);
    });

    it('refuses an archived account', function () {
        $account = Account::factory()->cash()->archived()->create(['opening_balance' => '1000.00']);

        $response = actingAs($account->user)->post(route('accounts.adjust-balance', $account), ['balance' => '500']);

        $response->assertSessionHas('error', 'Unarchive the account to adjust its balance.');
        assertDatabaseCount('transactions', 0);
    });

    it('returns 404 for another user\'s account', function () {
        $account = Account::factory()->cash()->create();

        $response = actingAs(User::factory()->create())->post(route('accounts.adjust-balance', $account), ['balance' => '500']);

        $response->assertNotFound();
        assertDatabaseCount('transactions', 0);
    });

    it('rejects a balance that is not a number', function () {
        $account = Account::factory()->cash()->create();

        $response = actingAs($account->user)->post(route('accounts.adjust-balance', $account), ['balance' => 'lots']);

        $response->assertSessionHasErrors('balance');
        assertDatabaseCount('transactions', 0);
    });
});
