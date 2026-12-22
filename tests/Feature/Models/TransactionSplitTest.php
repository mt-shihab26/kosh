<?php

use App\Models\Account;
use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use App\Models\TransactionSplit;
use Illuminate\Support\Carbon;

use function Pest\Laravel\actingAs;

/**
 * Record a ৳3,000 expense split into ৳2,000 of $food and ৳1,000 of $household.
 */
function splitExpense(Category $food, Category $household): Transaction
{
    $account = Account::factory()->for($food->user)->cash()->create();
    $transaction = Transaction::factory()->forAccount($account)->expense()->create([
        'category_id' => null,
        'amount' => '3000.00',
        'occurred_at' => '2026-12-10 10:00:00',
    ]);

    TransactionSplit::factory()->for($transaction)->create(['category_id' => $food->id, 'amount' => '2000.00']);
    TransactionSplit::factory()->for($transaction)->create(['category_id' => $household->id, 'amount' => '1000.00']);

    return $transaction;
}

it('adds each part to its own category, and to the parents of that category', function () {
    $living = Category::factory()->create();
    $food = Category::factory()->for($living->user)->create(['category_id' => $living->id]);
    $household = Category::factory()->for($living->user)->create();
    splitExpense($food, $household);

    $totals = Category::totalsFor($living->user);

    expect($totals[$food->id]['BDT']['expense'])->toBe('2000.00')
        ->and($totals[$living->id]['BDT']['expense'])->toBe('2000.00')
        ->and($totals[$household->id]['BDT']['expense'])->toBe('1000.00');
});

it('counts only the part in the budget\'s category as spent', function () {
    $food = Category::factory()->create();
    $household = Category::factory()->for($food->user)->create();
    splitExpense($food, $household);
    $budget = Budget::factory()->forCategory($food)->create();

    expect($budget->spent(Carbon::parse('2026-12-01'), Carbon::parse('2026-12-31')))->toBe('2000.00');
});

it('lists a split transaction under each of its categories once', function () {
    $food = Category::factory()->create();
    $household = Category::factory()->for($food->user)->create();
    $transaction = splitExpense($food, $household);

    actingAs($food->user)->get(route('transactions.index', ['category_id' => $household->id, 'from' => '2026-12-01', 'to' => '2026-12-31']))
        ->assertInertia(fn ($page) => $page
            ->has('transactions.data', 1)
            ->where('transactions.data.0.id', $transaction->id)
            ->where('transactions.data.0.splits_count', 2));
});

it('keeps a category with a part in a transaction from being deleted', function () {
    $food = Category::factory()->create();
    $household = Category::factory()->for($food->user)->create();
    splitExpense($food, $household);

    actingAs($food->user)->delete(route('categories.destroy', $household))
        ->assertSessionHas('error', 'Move its transactions to another category first.');

    expect($household->refresh()->trashed())->toBeFalse();
});
