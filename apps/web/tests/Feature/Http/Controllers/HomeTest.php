<?php

use function Pest\Laravel\get;

describe('home', function () {
    it('returns a successful response', function () {
        $response = get(route('home'));

        $response->assertOk();
    });
});
