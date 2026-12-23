<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Profile\ProfileDestroyRequest;
use App\Http\Requests\Settings\Profile\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->safe()->only(['name', 'email']));

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        if ($request->user()->wasChanged('email')) {
            $request->user()->sendEmailVerificationNotification();
        }

        return to_route('settings.profile.edit')->with('success', __('Profile updated.'));
    }

    /**
     * Delete the user's profile, then log them out and open the home page.
     *
     * The delete comes first, so a failed delete leaves them logged in, and the logout leaves the
     * user row alone, since Auth::logout() would save a new remember token and put the row back.
     */
    public function destroy(ProfileDestroyRequest $request): SymfonyResponse
    {
        $user = $request->user();

        DB::transaction(fn () => $user->delete());

        Auth::logoutCurrentDevice();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Inertia::location(route('home'));
    }
}
