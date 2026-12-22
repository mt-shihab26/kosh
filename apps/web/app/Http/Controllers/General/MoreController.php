<?php

namespace App\Http\Controllers\General;

use App\Http\Controllers\Controller;
use Inertia\Response;

class MoreController extends Controller
{
    /**
     * Show every page that isn't in the tab bar, grouped, one tap away.
     */
    public function index(): Response
    {
        return inertia('general/more');
    }
}
