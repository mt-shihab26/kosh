<?php

namespace App\Http\Controllers;

use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Show the dashboard.
     */
    public function index(): Response
    {
        return inertia('dashboard');
    }
}
