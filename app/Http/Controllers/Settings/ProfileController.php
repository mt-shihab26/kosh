<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Profile\ProfileDestroyRequest;
use App\Http\Requests\Settings\Profile\ProfileUpdateRequest;
use App\Notifications\Auth\AccountDeletedNotification;
use App\Notifications\Auth\EmailChangedNotification;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class ProfileController extends Controller
{
    /**
     * Redirect to the profile settings page.
     */
    public function index(): RedirectResponse
    {
        return to_route('settings.profile.edit');
    }

    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return inertia('settings/profile/index', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     *
     * A new email address is also reported to the old one, if that was confirmed, since the owner can't
     * find out any other way when someone else made the change.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $oldEmail = $request->user()->hasVerifiedEmail() ? $request->user()->email : null;

        $request->user()->fill($request->safe()->only(['name', 'email']));

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        if ($request->user()->wasChanged('email')) {
            $request->user()->sendEmailVerificationNotification();

            if ($oldEmail !== null) {
                Notification::route('mail', $oldEmail)
                    ->notify(new EmailChangedNotification($request->user()->timezone));
            }
        }

        return to_route('settings.profile.edit')->with('success', __('Profile updated.'));
    }

    /**
     * Delete the user's profile, then log them out and open the home page.
     *
     * The delete comes first, so a failed delete leaves them logged in, and the logout leaves the
     * user row alone, since Auth::logout() would save a new remember token and put the row back.
     * The email goes to the address itself, since the queue can't load a deleted user.
     */
    public function destroy(ProfileDestroyRequest $request): SymfonyResponse
    {
        $user = $request->user();

        DB::transaction(function () use ($user): void {
            $user->pushSubscriptions()->delete();
            $user->delete();
        });

        Notification::route('mail', $user->email)
            ->notify(new AccountDeletedNotification($user->timezone));

        Auth::logoutCurrentDevice();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Inertia::location(route('home'));
    }
}
