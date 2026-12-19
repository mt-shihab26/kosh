<?php

use function Pest\Laravel\get;

describe('home', function () {
    it('redirects to the dashboard', function () {
        $response = get(route('home'));

        $response->assertRedirect(route('dashboard.index'));
    });
});
