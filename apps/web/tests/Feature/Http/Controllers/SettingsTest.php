<?php

use App\Enums\Currency;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertAuthenticatedAs;
use function Pest\Laravel\assertGuest;
use function Pest\Laravel\assertSoftDeleted;
use function Pest\Laravel\post;

describe('settings.security.edit', function () {
    it('displays the security page', function () {
        skipUnlessFortifyHas(Features::twoFactorAuthentication());

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);
        Features::passkeys([
            'confirmPassword' => true,
        ]);

        $user = User::factory()->create();

        actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('settings.security.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/security')
                ->where('canManagePasskeys', true)
                ->where('passkeys', [])
                ->where('canManageTwoFactor', true)
                ->where('twoFactorEnabled', false),
            );
    });

    it('requires password confirmation when enabled', function () {
        skipUnlessFortifyHas(Features::twoFactorAuthentication());

        $user = User::factory()->create();

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $response = actingAs($user)
            ->get(route('settings.security.edit'));

        $response->assertRedirect(route('password.confirm'));
    });

    it('renders without two factor when the feature is disabled', function () {
        skipUnlessFortifyHas(Features::twoFactorAuthentication());

        config(['fortify.features' => []]);

        $user = User::factory()->create();

        actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('settings.security.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/security')
                ->where('canManagePasskeys', false)
                ->where('passkeys', [])
                ->where('canManageTwoFactor', false)
                ->missing('twoFactorEnabled')
                ->missing('requiresConfirmation'),
            );
    });
});

describe('settings.security.password.update', function () {
    it('updates the password', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->from(route('settings.security.edit'))
            ->put(route('settings.security.password.update'), [
                'current_password' => 'password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('settings.security.edit'));

        expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();
    });

    it('requires the correct password to update the password', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->from(route('settings.security.edit'))
            ->put(route('settings.security.password.update'), [
                'current_password' => 'wrong-password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasErrors('current_password')
            ->assertRedirect(route('settings.security.edit'));
    });
});

describe('settings.profile.edit', function () {
    it('displays the profile page', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->get(route('settings.profile.edit'));

        $response->assertOk();
    });
});

describe('settings.profile.update', function () {
    it('saves the default currency', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->patch(route('settings.profile.update'), [
            'name' => $user->name,
            'email' => $user->email,
            'currency' => 'USD',
        ]);

        $response->assertSessionHasNoErrors();
        expect($user->refresh()->currency)->toBe(Currency::Usd);
    });

    it('rejects a currency the app does not support', function () {
        $user = User::factory()->create();

        $response = actingAs($user)->patch(route('settings.profile.update'), [
            'name' => $user->name,
            'email' => $user->email,
            'currency' => 'XYZ',
        ]);

        $response->assertSessionHasErrors('currency');
        expect($user->refresh()->currency)->toBe(Currency::Bdt);
    });

    it('updates the profile information', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->patch(route('settings.profile.update'), [
                'name' => 'Test User',
                'email' => 'test@example.com',
                'current_password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('settings.profile.edit'));

        $user->refresh();

        expect($user->name)->toBe('Test User');
        expect($user->email)->toBe('test@example.com');
        expect($user->email_verified_at)->toBeNull();
    });

    it('stores the email in lowercase so the user can still log in', function () {
        $user = User::factory()->create();

        actingAs($user)
            ->patch(route('settings.profile.update'), [
                'name' => 'Test User',
                'email' => 'Test@Example.com',
                'current_password' => 'password',
            ])
            ->assertSessionHasNoErrors();

        expect($user->refresh()->email)->toBe('test@example.com');

        post(route('logout'));

        post(route('login.store'), [
            'email' => 'Test@Example.com',
            'password' => 'password',
        ]);

        assertAuthenticatedAs($user);
    });

    it('requires the email to be unique regardless of case', function () {
        User::factory()->create(['email' => 'taken@example.com']);

        $user = User::factory()->create();

        $response = actingAs($user)
            ->from(route('settings.profile.edit'))
            ->patch(route('settings.profile.update'), [
                'name' => 'Test User',
                'email' => 'Taken@Example.com',
            ]);

        $response
            ->assertSessionHasErrors('email')
            ->assertRedirect(route('settings.profile.edit'));
    });

    it('keeps the email verification status when the email address is unchanged', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->patch(route('settings.profile.update'), [
                'name' => 'Test User',
                'email' => $user->email,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('settings.profile.edit'));

        expect($user->refresh()->email_verified_at)->not->toBeNull();
    });
});

describe('settings.profile.destroy', function () {
    it('soft deletes the user account, so they can no longer log in', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->delete(route('settings.profile.destroy'), [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('home'));

        assertGuest();
        assertSoftDeleted($user);
    });

    it('refuses to log in a deleted user', function () {
        $user = User::factory()->create();
        $user->delete();

        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);

        assertGuest();
    });

    it('requires the correct password to delete the account', function () {
        $user = User::factory()->create();

        $response = actingAs($user)
            ->from(route('settings.profile.edit'))
            ->delete(route('settings.profile.destroy'), [
                'password' => 'wrong-password',
            ]);

        $response
            ->assertSessionHasErrors('password')
            ->assertRedirect(route('settings.profile.edit'));

        expect($user->fresh())->not->toBeNull();
    });
});
