<?php

use App\Enums\Currency;
use App\Models\User;

use function Pest\Laravel\actingAs;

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
    it('saves what 1 USD is worth in each currency', function () {
        $user = User::factory()->create(['auto_exchange_rates' => false]);

        $response = actingAs($user)->put(route('currency.rates.update'), ['rates' => ['BDT' => '121.50', 'EUR' => '']]);

        $response->assertRedirect(route('currency.edit'))->assertSessionHas('success', 'Exchange rates saved.');
        expect($user->refresh()->exchange_rates)->toBe(['BDT' => '121.5']);
    });

    it('removes a rate left empty', function () {
        $user = User::factory()->create(['auto_exchange_rates' => false, 'exchange_rates' => ['BDT' => '121.5', 'EUR' => '0.9']]);

        actingAs($user)->put(route('currency.rates.update'), ['rates' => ['EUR' => '']]);

        expect($user->refresh()->exchange_rates)->toBe(['BDT' => '121.5']);
    });

    it('rejects a currency the app does not support', function () {
        $user = User::factory()->create(['auto_exchange_rates' => false]);

        $response = actingAs($user)->put(route('currency.rates.update'), ['rates' => ['XYZ' => '2']]);

        $response->assertSessionHasErrors('rates');
        expect($user->refresh()->exchange_rates)->toBeNull();
    });

    it('rejects a rate of zero', function () {
        $user = User::factory()->create(['auto_exchange_rates' => false]);

        $response = actingAs($user)->put(route('currency.rates.update'), ['rates' => ['BDT' => '0']]);

        $response->assertSessionHasErrors('rates.BDT');
        expect($user->refresh()->exchange_rates)->toBeNull();
    });

    it('redirects guests to the login page', function () {
        $response = $this->put(route('currency.rates.update'), ['rates' => ['BDT' => '121.5']]);

        $response->assertRedirect(route('login'));
    });
});
