<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;

class SettingsController extends Controller
{
    /**
     * Redirect to the profile settings page.
     */
    public function index(): RedirectResponse
    {
        return to_route('settings.profile.edit');
    }
}
