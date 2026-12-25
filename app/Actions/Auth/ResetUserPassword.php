<?php

namespace App\Actions\Auth;

use App\Models\User;
use App\Notifications\Auth\PasswordChangedNotification;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Contracts\ResetsUserPasswords;

class ResetUserPassword implements ResetsUserPasswords
{
    /**
     * Validate and reset the user's forgotten password, log them out of every browser and email
     * them about it.
     *
     * @param  array<string, string>  $input
     */
    public function reset(User $user, array $input): void
    {
        Validator::make($input, [
            'password' => ['required', 'string', Password::default(), 'confirmed'],
        ])->validate();

        $user->forceFill([
            'password' => $input['password'],
        ])->save();

        $user->logoutOtherSessions(null);
        $user->notify(new PasswordChangedNotification($user->timezone));
    }
}
