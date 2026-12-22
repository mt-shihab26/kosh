<?php

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

describe('recurring-transactions.create', function () {
    it('fills the form from a transaction, starting a month after it', function () {
        $category = Category::factory()->create();
        $transaction = Transaction::factory()->inCategory($category)->expense()->create([
            'amount' => '1200.00',
            'description' => 'Internet',
            'occurred_at' => '2026-01-31 10:00:00',
        ]);

        $response = actingAs($category->user)->get(route('recurring-transactions.create', ['from' => $transaction->id]));

        $response->assertInertia(fn (Assert $page) => $page
            ->where('template.type', 'expense')
            ->where('template.account_id', $transaction->account_id)
            ->where('template.category_id', $category->id)
            ->where('template.amount', '1200.00')
            ->where('template.description', 'Internet')
            ->where('template.next_on', '2026-02-28'),
        );
    });

    it('does not fill the form from another user\'s transaction', function () {
        $transaction = Transaction::factory()->create();

        $response = actingAs(User::factory()->create())->get(route('recurring-transactions.create', ['from' => $transaction->id]));

        $response->assertInertia(fn (Assert $page) => $page->where('template', null));
    });
});
