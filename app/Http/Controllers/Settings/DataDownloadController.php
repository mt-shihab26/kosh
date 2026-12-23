<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Support\Timezone;
use App\Support\UserDataArchive;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DataDownloadController extends Controller
{
    /**
     * Download a ZIP file with a complete copy of the user's data and uploaded files.
     */
    public function show(Request $request): BinaryFileResponse
    {
        $path = new UserDataArchive($request->user())->create();
        $name = 'kosh-data-'.Carbon::now(Timezone::of($request))->format('Y-m-d').'.zip';

        return response()
            ->download($path, $name, ['Content-Type' => 'application/zip', 'Cache-Control' => 'no-store, private'])
            ->deleteFileAfterSend();
    }
}
