<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Show the welcome page.
     */
    public function index(): Response
    {
        return inertia('welcome');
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
