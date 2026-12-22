<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Fortify\Features;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertAuthenticated;
use function Pest\Laravel\assertGuest;
use function Pest\Laravel\get;
use function Pest\Laravel\post;

describe('login', function () {
    it('renders the login screen', function () {
        $response = get(route('login'));

        $response->assertOk();
    });
});

describe('login.store', function () {
    it('authenticates users using the login screen', function () {
        $user = User::factory()->create();

        $response = post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        assertAuthenticated();
        $response->assertRedirect(route('dashboard.index', absolute: false));
    });

    it('redirects users with two factor enabled to the two factor challenge', function () {
        skipUnlessFortifyHas(Features::twoFactorAuthentication());

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $user = User::factory()->withTwoFactor()->create();

        $response = post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $response->assertRedirect(route('two-factor.login'));
        $response->assertSessionHas('login.id', $user->id);
        assertGuest();
    });

    it('does not authenticate users with an invalid password', function () {
        $user = User::factory()->create();

        post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        assertGuest();
    });

    it('rate limits users', function () {
        $user = User::factory()->create();

        RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

        $response = post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $response->assertTooManyRequests();
    });
});

describe('logout', function () {
    it('logs users out', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->post(route('logout'));

        $response->assertRedirect(route('home'));

        assertGuest();
    });
});
