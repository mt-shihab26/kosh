<?php

use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

describe('home', function () {
    it('shows the public home page to guests', function () {
        $response = get(route('home'));

        $response->assertOk()->assertViewIs('pages.home');
    });

    it('shows the public home page to authenticated users', function () {
        actingAs(User::factory()->create());

        $response = get(route('home'));

        $response->assertOk()->assertViewIs('pages.home');
    });
});
