<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

describe('password.confirm', function () {
    it('renders the confirm password screen', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->get(route('password.confirm'));

        $response->assertOk();

        $response->assertInertia(fn (Assert $page) => $page
            ->component('auth/confirm-password'),
        );
    });

    it('requires authentication', function () {
        $response = get(route('password.confirm'));

        $response->assertRedirect(route('login'));
    });
});
