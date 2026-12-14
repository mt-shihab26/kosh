<?php

use App\Enums\AccountType;

describe('AccountType::label', function () {
    it('returns a human readable label for each account type', function (AccountType $type, string $label) {
        expect($type->label())->toBe($label);
    })->with([
        'cash' => [AccountType::Cash, 'Cash'],
        'bank' => [AccountType::Bank, 'Bank'],
        'mfs' => [AccountType::Mfs, 'MFS'],
    ]);

    it('has a label for every account type', function () {
        expect(AccountType::cases())
            ->each(fn ($type) => $type->label()->toBeString()->not->toBeEmpty());
    });
});
