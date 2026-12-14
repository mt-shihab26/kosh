<?php

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;

use function Pest\Laravel\actingAs;

beforeEach(function () {
    skipUnlessFortifyHas(Features::emailVerification());
});

describe('verification.send', function () {
    it('sends a verification notification', function () {
        Notification::fake();

        $user = User::factory()->unverified()->create();

        actingAs($user)
            ->post(route('verification.send'))
            ->assertRedirect(route('home'));

        Notification::assertSentTo($user, VerifyEmail::class);
    });

    it('does not send a verification notification if the email is verified', function () {
        Notification::fake();

        $user = User::factory()->create();

        actingAs($user)
            ->post(route('verification.send'))
            ->assertRedirect(route('dashboard.index', absolute: false));

        Notification::assertNothingSent();
    });
});
