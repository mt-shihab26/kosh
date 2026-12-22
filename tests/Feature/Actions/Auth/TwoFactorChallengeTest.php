<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;

use function Pest\Laravel\get;
use function Pest\Laravel\post;

beforeEach(function () {
    skipUnlessFortifyHas(Features::twoFactorAuthentication());
});

describe('two-factor.login', function () {
    it('redirects to login when not authenticated', function () {
        $response = get(route('two-factor.login'));

        $response->assertRedirect(route('login'));
    });

    it('renders the two factor challenge', function () {
        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $user = User::factory()->withTwoFactor()->create();

        post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        get(route('two-factor.login'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/two-factor-challenge'),
            );
    });
});
