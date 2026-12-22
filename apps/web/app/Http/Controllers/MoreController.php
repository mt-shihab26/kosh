<?php

namespace App\Http\Controllers;

use Inertia\Response;

class MoreController extends Controller
{
    /**
     * Show every page that isn't in the tab bar, grouped, one tap away.
     */
    public function index(): Response
    {
        return inertia('more/index');
    }
}
