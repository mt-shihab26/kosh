<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;

use function Pest\Laravel\get;
use function Pest\Laravel\post;

beforeEach(function () {
    skipUnlessFortifyHas(Features::resetPasswords());
});

describe('password.request', function () {
    it('renders the reset password link screen', function () {
        $response = get(route('password.request'));

        $response->assertOk();
    });
});

describe('password.email', function () {
    it('sends a reset password link', function () {
        Notification::fake();

        $user = User::factory()->create();

        post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class);
    });
});

describe('password.reset', function () {
    it('renders the reset password screen', function () {
        Notification::fake();

        $user = User::factory()->create();

        post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) {
            $response = get(route('password.reset', $notification->token));

            $response->assertOk();

            return true;
        });
    });
});

describe('password.update', function () {
    it('resets the password with a valid token', function () {
        Notification::fake();

        $user = User::factory()->create();

        post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $response = post(route('password.update'), [
                'token' => $notification->token,
                'email' => $user->email,
                'password' => 'password',
                'password_confirmation' => 'password',
            ]);

            $response
                ->assertSessionHasNoErrors()
                ->assertRedirect(route('login'));

            return true;
        });
    });

    it('does not reset the password with an invalid token', function () {
        $user = User::factory()->create();

        $response = post(route('password.update'), [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ]);

        $response->assertSessionHasErrors('email');
    });
});
