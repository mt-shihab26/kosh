<?php

use App\Support\Decimal;

describe('Decimal::multiply', function () {
    it('rounds the product to two places, halves away from zero', function (string $amount, string $rate, string $product) {
        expect(Decimal::multiply($amount, $rate))->toBe($product);
    })->with([
        'whole result' => ['100.00', '121.500000', '12150.00'],
        'half up' => ['10.005', '1', '10.01'],
        'half away from zero when negative' => ['-10.005', '1', '-10.01'],
        'below half' => ['0.10', '0.012345', '0.00'],
    ]);
});
