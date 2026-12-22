<?php

use App\Enums\Currency;
use App\Models\ExchangeRate;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseCount;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\assertSoftDeleted;

describe('currency.update', function () {
    it('saves the default currency', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->patch(route('currency.update'), ['currency' => 'USD']);

        $response->assertRedirect(route('currency.edit'))->assertSessionHas('success', 'Default currency updated.');
        expect($user->refresh()->currency)->toBe(Currency::Usd);
    });

    it('rejects a currency the app does not support', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->patch(route('currency.update'), ['currency' => 'XYZ']);

        $response->assertSessionHasErrors('currency');
        expect($user->refresh()->currency)->toBe(Currency::Bdt);
    });
});

describe('currency.rates.update', function () {
    it('saves rates against the user\'s default currency', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->put(route('currency.rates.update'), ['rates' => ['USD' => '121.5', 'EUR' => '']]);

        $response->assertRedirect(route('currency.edit'))->assertSessionHas('success', 'Exchange rates saved.');
        assertDatabaseHas('exchange_rates', ['user_id' => $user->id, 'currency' => 'USD', 'base_currency' => 'BDT', 'rate' => '121.500000']);
        assertDatabaseCount('exchange_rates', 1);
    });

    it('removes a rate left empty', function () {
        $user = User::factory()->create();
        $rate = ExchangeRate::factory()->for($user)->create(['currency' => Currency::Usd]);

        actingAs($user)->put(route('currency.rates.update'), ['rates' => ['USD' => '']]);

        assertSoftDeleted($rate);
    });

    it('rejects a currency the app does not support', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->put(route('currency.rates.update'), ['rates' => ['XYZ' => '2']]);

        $response->assertSessionHasErrors('rates');
        assertDatabaseCount('exchange_rates', 0);
    });

    it('rejects a rate of zero', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->put(route('currency.rates.update'), ['rates' => ['USD' => '0']]);

        $response->assertSessionHasErrors('rates.USD');
        assertDatabaseCount('exchange_rates', 0);
    });

    it('redirects guests to the login page', function () {
        $response = $this->put(route('currency.rates.update'), ['rates' => ['USD' => '121.5']]);

        $response->assertRedirect(route('login'));
        assertDatabaseCount('exchange_rates', 0);
    });
});
