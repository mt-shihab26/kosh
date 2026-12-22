<?php

use App\Enums\Currency;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

describe('budgets.create', function () {
    it('starts a new budget in the user\'s default currency', function () {
        $user = User::factory()->create(['currency' => Currency::Usd]);

        $response = actingAs($user)->get(route('budgets.create'));

        $response->assertInertia(fn (Assert $page) => $page->where('currency', 'USD'));
    });
});
