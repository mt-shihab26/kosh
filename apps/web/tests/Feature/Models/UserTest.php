<?php

use App\Enums\Currency;
use App\Models\ExchangeRate;
use App\Models\User;

describe('User::toBaseCurrency', function () {
    it('adds up amounts in the default currency using the user\'s rates', function () {
        $user = User::factory()->create();
        ExchangeRate::factory()->for($user)->create(['currency' => Currency::Usd, 'rate' => '121.5']);

        $total = $user->toBaseCurrency(['BDT' => '1000.00', 'USD' => '10.00']);

        expect($total)->toBe(['currency' => 'BDT', 'amount' => '2215.00', 'missing' => []]);
    });

    it('leaves out a currency with no rate and lists it as missing', function () {
        $user = User::factory()->create();

        $total = $user->toBaseCurrency(['BDT' => '1000.00', 'EUR' => '5.00']);

        expect($total)->toBe(['currency' => 'BDT', 'amount' => '1000.00', 'missing' => ['EUR']]);
    });

    it('ignores rates entered against another default currency', function () {
        $user = User::factory()->create(['currency' => Currency::Eur]);
        ExchangeRate::factory()->for($user)->create(['currency' => Currency::Usd, 'base_currency' => Currency::Bdt, 'rate' => '121.5']);

        $total = $user->toBaseCurrency(['EUR' => '10.00', 'USD' => '10.00']);

        expect($total)->toBe(['currency' => 'EUR', 'amount' => '10.00', 'missing' => ['USD']]);
    });

    it('does not use another user\'s rates', function () {
        $user = User::factory()->create();
        ExchangeRate::factory()->create(['currency' => Currency::Usd, 'rate' => '121.5']);

        $total = $user->toBaseCurrency(['USD' => '10.00']);

        expect($total['missing'])->toBe(['USD']);
    });
});

describe('User::combinedBalance', function () {
    it('returns nothing when the balances are in one currency', function () {
        $user = User::factory()->create();

        expect($user->combinedBalance(['BDT' => '5000.00']))->toBeNull();
    });

    it('combines balances and what is owed in the default currency', function () {
        $user = User::factory()->create();
        ExchangeRate::factory()->for($user)->create(['currency' => Currency::Usd, 'rate' => '121.5']);

        $combined = $user->combinedBalance(['BDT' => '5000.00', 'USD' => '10.00'], ['BDT' => '-1000.00']);

        expect($combined)->toBe(['currency' => 'BDT', 'balance' => '6215.00', 'owed' => '-1000.00', 'missing' => []]);
    });
});
