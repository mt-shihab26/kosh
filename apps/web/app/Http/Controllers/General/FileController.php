<?php

namespace App\Http\Controllers\General;

use App\Http\Controllers\Controller;
use App\Models\File;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileController extends Controller
{
    /**
     * Serve a file, or its thumbnail, to its owner.
     *
     * Images and PDFs open in the browser, and everything else downloads. Browsers are told
     * not to sniff the type, so a file is never run as something it was not stored as.
     */
    public function show(Request $request, File $file): StreamedResponse
    {
        abort_unless($file->user_id === $request->user()->id, 404);

        $isThumbnail = $request->boolean('thumbnail') && $file->thumbnail_path !== null;
        $path = $isThumbnail ? $file->thumbnail_path : $file->path;
        $mimeType = $isThumbnail ? 'image/webp' : $file->mime_type;

        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk($file->disk);

        abort_unless($disk->exists($path), 404);

        $isInline = $isThumbnail || $file->isImage() || $file->mime_type === 'application/pdf';

        $headers = [
            'Content-Type' => $mimeType,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=31536000, immutable',
        ];

        return $disk->response($path, $file->name, $headers, $isInline ? 'inline' : 'attachment');
    }
}
