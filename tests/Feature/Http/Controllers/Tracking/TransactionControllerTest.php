<?php

use App\Enums\Currency;
use App\Enums\TransactionType;
use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\TransactionSplit;
use App\Models\User;
use App\Notifications\Budgets\BudgetExceededNotification;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseCount;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\travelTo;

describe('transactions.index', function () {
    it('finds transactions of the searched amount', function (string $search) {
        $account = Account::factory()->cash()->create();
        $match = Transaction::factory()->forAccount($account)->expense()->create(['amount' => '1500.00', 'description' => 'Rent']);
        Transaction::factory()->forAccount($account)->expense()->create(['amount' => '1500.50', 'description' => 'Rent']);

        $response = actingAs($account->user)->get(route('transactions.index', ['search' => $search, 'from' => '', 'to' => '']));

        $response->assertInertia(fn (Assert $page) => $page
            ->has('transactions.data', 1)
            ->where('transactions.data.0.id', $match->id),
        );
    })->with([
        'plain number' => '1500',
        'with a thousands comma' => '1,500',
        'with decimals' => '1500.00',
    ]);

    it('does not read a number with three decimals as an amount', function () {
        $account = Account::factory()->cash()->create();
        Transaction::factory()->forAccount($account)->expense()->create(['amount' => '12.35', 'description' => 'Tea']);

        $response = actingAs($account->user)->get(route('transactions.index', ['search' => '12.345', 'from' => '', 'to' => '']));

        $response->assertInertia(fn (Assert $page) => $page->has('transactions.data', 0));
    });
});

describe('transactions.store', function () {
    it('records each side of a transfer between currencies in its own amount', function () {
        $user = User::factory()->create();
        $dollars = Account::factory()->for($user)->bank()->inCurrency(Currency::Usd)->create();
        $taka = Account::factory()->for($user)->bank()->create();

        $response = actingAs($user)->post(route('transactions.store'), [
            'type' => 'transfer',
            'account_id' => $dollars->id,
            'to_account_id' => $taka->id,
            'amount' => '100',
            'to_amount' => '12150',
            'occurred_at' => '2026-12-20 10:00:00',
        ]);

        $response->assertSessionHasNoErrors();
        assertDatabaseHas('transactions', ['account_id' => $dollars->id, 'type' => TransactionType::Expense, 'amount' => '100.00', 'category_id' => null]);
        assertDatabaseHas('transactions', ['account_id' => $taka->id, 'type' => TransactionType::Income, 'amount' => '12150.00', 'category_id' => null]);
    });

    it('rejects a transfer between currencies without the received amount', function () {
        $user = User::factory()->create();
        $dollars = Account::factory()->for($user)->bank()->inCurrency(Currency::Usd)->create();
        $taka = Account::factory()->for($user)->bank()->create();

        $response = actingAs($user)->post(route('transactions.store'), [
            'type' => 'transfer',
            'account_id' => $dollars->id,
            'to_account_id' => $taka->id,
            'amount' => '100',
            'occurred_at' => '2026-12-20 10:00:00',
        ]);

        $response->assertSessionHasErrors(['to_amount' => 'Enter the amount that arrives in the other currency.']);
        assertDatabaseCount('transactions', 0);
    });

    it('ignores the received amount on a transfer in one currency', function () {
        $user = User::factory()->create();
        $bank = Account::factory()->for($user)->bank()->create();
        $wallet = Account::factory()->for($user)->cash()->create();

        $response = actingAs($user)->post(route('transactions.store'), [
            'type' => 'transfer',
            'account_id' => $bank->id,
            'to_account_id' => $wallet->id,
            'amount' => '500',
            'to_amount' => '999',
            'occurred_at' => '2026-12-20 10:00:00',
        ]);

        $response->assertSessionHasNoErrors();
        assertDatabaseHas('transactions', ['account_id' => $wallet->id, 'type' => TransactionType::Income, 'amount' => '500.00']);
    });

    it('alerts the user when an expense takes a budget past 80%', function () {
        travelTo('2026-12-15 12:00:00');
        Notification::fake();
        $category = Category::factory()->create();
        $account = Account::factory()->for($category->user)->cash()->create();
        $budget = Budget::factory()->forCategory($category)->create(['amount' => '1000.00']);

        actingAs($category->user)->post(route('transactions.store'), [
            'type' => 'expense',
            'account_id' => $account->id,
            'category_id' => $category->id,
            'amount' => '850',
            'occurred_at' => '2026-12-15 10:00:00',
        ])->assertSessionHasNoErrors();

        Notification::assertSentTo($category->user, BudgetExceededNotification::class, fn (BudgetExceededNotification $notification) => $notification->budget->is($budget) && $notification->progress['percent'] === 85);
    });

    it('splits an expense across categories, leaving the transaction without one', function () {
        $account = Account::factory()->cash()->create();
        [$food, $household] = Category::factory()->for($account->user)->count(2)->create();

        actingAs($account->user)->post(route('transactions.store'), [
            'type' => 'expense',
            'account_id' => $account->id,
            'category_id' => $food->id,
            'amount' => '3000',
            'occurred_at' => '2026-12-15 10:00:00',
            'splits' => [
                ['category_id' => $food->id, 'amount' => '2000'],
                ['category_id' => $household->id, 'amount' => '1000'],
            ],
        ])->assertSessionHasNoErrors();

        $transaction = Transaction::sole();
        expect($transaction->category_id)->toBeNull()
            ->and($transaction->splits->pluck('amount', 'category_id')->all())->toBe([$food->id => '2000.00', $household->id => '1000.00']);
    });

    it('rejects a split whose parts do not add up to the amount', function (array $amounts, string $message) {
        $account = Account::factory()->cash()->create();
        $categories = Category::factory()->for($account->user)->count(count($amounts))->create();

        actingAs($account->user)->post(route('transactions.store'), [
            'type' => 'expense',
            'account_id' => $account->id,
            'amount' => '3000',
            'occurred_at' => '2026-12-15 10:00:00',
            'splits' => $categories->values()->map(fn (Category $category, int $i): array => ['category_id' => $category->id, 'amount' => $amounts[$i]])->all(),
        ])->assertSessionHasErrors(['splits' => $message]);

        assertDatabaseCount('transactions', 0);
    })->with([
        'short' => [['2000', '999.99'], 'The parts add up to 2999.99, but the amount is 3000.00.'],
        'one part' => [['3000'], 'Split it into at least two categories, or pick one category instead.'],
    ]);
});

describe('transactions.update', function () {
    it('goes back to one category when the split is removed', function () {
        $transaction = Transaction::factory()->expense()->create(['category_id' => null, 'amount' => '3000.00']);
        $category = Category::factory()->for($transaction->user)->create();
        TransactionSplit::factory()->for($transaction)->count(2)->create(['amount' => '1500.00']);

        actingAs($transaction->user)->patch(route('transactions.update', $transaction), [
            'type' => 'expense',
            'account_id' => $transaction->account_id,
            'category_id' => $category->id,
            'amount' => '3000',
            'occurred_at' => '2026-12-15 10:00:00',
        ])->assertSessionHasNoErrors();

        expect($transaction->refresh()->category_id)->toBe($category->id)
            ->and($transaction->splits)->toBeEmpty();
    });
});

describe('transactions.create', function () {
    it('fills the form from the transaction to repeat', function () {
        $category = Category::factory()->create();
        $transaction = Transaction::factory()->inCategory($category)->expense()->create(['amount' => '123.45', 'description' => 'Lunch']);

        $response = actingAs($category->user)->get(route('transactions.create', ['from' => $transaction->id]));

        $response->assertInertia(fn (Assert $page) => $page
            ->where('template.type', 'expense')
            ->where('template.account_id', $transaction->account_id)
            ->where('template.category_id', $category->id)
            ->where('template.amount', '123.45')
            ->where('template.description', 'Lunch'),
        );
    });

    it('reads a transfer to repeat from the side money leaves', function () {
        $user = User::factory()->create();
        $dollars = Account::factory()->for($user)->bank()->inCurrency(Currency::Usd)->create();
        $taka = Account::factory()->for($user)->bank()->create();
        $outgoing = Transaction::factory()->forAccount($dollars)->expense()->transfer()->create(['amount' => '100.00']);
        $incoming = Transaction::factory()->forAccount($taka)->income()->transfer($outgoing)->create(['amount' => '12150.00']);
        $outgoing->update(['transaction_id' => $incoming->id]);

        $response = actingAs($user)->get(route('transactions.create', ['from' => $incoming->id]));

        $response->assertInertia(fn (Assert $page) => $page
            ->where('template.type', 'transfer')
            ->where('template.account_id', $dollars->id)
            ->where('template.to_account_id', $taka->id)
            ->where('template.amount', '100.00')
            ->where('template.to_amount', '12150.00'),
        );
    });

    it('does not fill the form from another user\'s transaction', function () {
        $transaction = Transaction::factory()->create();

        $response = actingAs(User::factory()->create())->get(route('transactions.create', ['from' => $transaction->id]));

        $response->assertInertia(fn (Assert $page) => $page->where('template', null));
    });
});
