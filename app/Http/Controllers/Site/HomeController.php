<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Pagination\LengthAwarePaginator;

class HomeController extends Controller
{
    /**
     * How many dates the changelog shows on one page.
     */
    private const int CHANGELOG_DATES_PER_PAGE = 5;

    /**
     * Show the public home page.
     */
    public function index(): View
    {
        return view('pages.home');
    }

    /**
     * Show what is new in the app, newest first, a few dates at a time.
     */
    public function changelog(Request $request): View
    {
        $days = collect(config()->array('changelog'));
        $page = max(1, $request->integer('page', 1));

        $paginator = new LengthAwarePaginator(
            $days->forPage($page, self::CHANGELOG_DATES_PER_PAGE),
            $days->count(),
            self::CHANGELOG_DATES_PER_PAGE,
            $page,
            ['path' => route('changelog')],
        );

        abort_if($page > $paginator->lastPage(), 404);

        return view('pages.changelog', ['days' => $paginator]);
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
     * List the public pages for search engines.
     */
    public function sitemap(): Response
    {
        $urls = array_map(
            fn (string $name): string => route($name),
            ['home', 'changelog', 'privacy', 'terms', 'security', 'contact'],
        );

        return response()
            ->view('pages.sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml');
    }

    /**
     * Allow search engines on every page and point them to the sitemap.
     */
    public function robots(): Response
    {
        return response("User-agent: *\nDisallow:\n\nSitemap: ".route('sitemap')."\n")
            ->header('Content-Type', 'text/plain');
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
