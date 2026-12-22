<?php

namespace App\Http\Controllers\General;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

class HomeController extends Controller
{
    /**
     * Send visitors to the dashboard, which asks guests to log in first.
     */
    public function index(): RedirectResponse
    {
        return to_route('dashboard.index');
    }

    /**
     * Get the well-known passkey endpoints.
     */
    public function passkeys(): JsonResponse
    {
        return response()->json([
            'enroll' => route('settings.security.edit'),
            'manage' => route('settings.security.edit'),
        ]);
    }
}
