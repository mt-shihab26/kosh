<?php

namespace App\Providers;

use App\Actions\Auth\CreateNewUser;
use App\Actions\Auth\ResetUserPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LogoutResponse;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;
use Laravel\Passkeys\Contracts\PasskeyUser;
use Laravel\Passkeys\Passkeys;
use Symfony\Component\HttpFoundation\Response;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureRegistration();
        $this->configureLogin();
        $this->configureLogout();
        $this->configureTwoFactorChallenge();
        $this->configurePasskeys();
        $this->configurePasswordReset();
        $this->configureEmailVerification();
        $this->configurePasswordConfirmation();
        $this->configureGuestLimits();
    }

    /**
     * Configure the sign up page and how new users are created.
     */
    private function configureRegistration(): void
    {
        Fortify::registerView(fn () => inertia('auth/register', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure the login page and its rate limit.
     */
    private function configureLogin(): void
    {
        Fortify::loginView(fn (Request $request) => inertia('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });
    }

    /**
     * Send users to the home page after logging out with a full page load, since it is a Blade page
     * that Inertia can't open.
     */
    private function configureLogout(): void
    {
        $this->app->instance(LogoutResponse::class, new class implements LogoutResponse
        {
            public function toResponse($request): Response
            {
                return Inertia::location(route('home'));
            }
        });
    }

    /**
     * Configure the two-factor challenge page and its rate limit.
     */
    private function configureTwoFactorChallenge(): void
    {
        Fortify::twoFactorChallengeView(fn () => inertia('auth/two-factor-challenge'));

        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });
    }

    /**
     * Configure the passkey rate limit, and refuse a passkey whose user was deleted, which loads no
     * user since deleted users are hidden.
     */
    private function configurePasskeys(): void
    {
        Passkeys::authorizeLoginUsing(fn (Request $request, ?PasskeyUser $user): bool => $user !== null);

        RateLimiter::for('passkeys', function (Request $request) {
            return Limit::perMinute(10)->by($request->session()->getId().'|'.$request->ip());
        });
    }

    /**
     * Configure the forgot and reset password pages and how passwords are reset.
     */
    private function configurePasswordReset(): void
    {
        Fortify::requestPasswordResetLinkView(fn (Request $request) => inertia('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => inertia('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
    }

    /**
     * Configure the email verification page.
     */
    private function configureEmailVerification(): void
    {
        Fortify::verifyEmailView(fn (Request $request) => inertia('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));
    }

    /**
     * Configure the password confirmation page.
     */
    private function configurePasswordConfirmation(): void
    {
        Fortify::confirmPasswordView(fn () => inertia('auth/confirm-password'));
    }

    /**
     * Limit signing up and resetting a password by IP address, since both send emails to any address
     * that is typed in. Fortify has no setting for it, so its routes get the limit here.
     */
    private function configureGuestLimits(): void
    {
        foreach (['register', 'password-reset'] as $name) {
            RateLimiter::for($name, fn (Request $request): array => [
                Limit::perMinute(5)->by('minute|'.$request->ip()),
                Limit::perHour(30)->by('hour|'.$request->ip()),
            ]);
        }

        $this->app->booted(function (): void {
            $routes = Route::getRoutes();
            $routes->refreshNameLookups();

            $routes->getByName('register.store')?->middleware('throttle:register');
            $routes->getByName('password.email')?->middleware('throttle:password-reset');
            $routes->getByName('password.update')?->middleware('throttle:password-reset');
        });
    }
}
