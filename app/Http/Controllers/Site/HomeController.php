<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    /**
     * Show the public home page.
     */
    public function index(): View
    {
        return view('pages.home');
    }

    /**
     * Show what is new in the app, newest first.
     */
    public function changelog(): View
    {
        return view('pages.changelog');
    }

    /**
     * Show the privacy policy.
     */
    public function privacy(): View
    {
        return view('pages.privacy');
    }

    /**
     * Show the terms of service.
     */
    public function terms(): View
    {
        return view('pages.terms');
    }

    /**
     * Show how to contact the people who run the site.
     */
    public function contact(): View
    {
        return view('pages.contact');
    }

    /**
     * Show how user data is protected and how to report a security problem.
     */
    public function security(): View
    {
        return view('pages.security');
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
