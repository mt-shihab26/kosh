<?php

use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

describe('dashboard.index', function () {
    it('redirects guests to the login page', function () {
        $response = get(route('dashboard.index'));
        $response->assertRedirect(route('login'));
    });

    it('lets authenticated users visit the dashboard', function () {
        $user = User::factory()->create();
        actingAs($user);

        $response = get(route('dashboard.index'));
        $response->assertOk();
    });
});
