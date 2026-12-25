<?php

namespace App\Http\Controllers\General;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * Mark a notification as read and go to the page it is about.
     */
    public function show(Request $request, string $notification): RedirectResponse
    {
        $notification = $request->user()->notifications()->find($notification);
        $notification?->markAsRead();

        return redirect()->to($notification->data['url'] ?? route('dashboard.index'));
    }

    /**
     * Mark all of the user's unread notifications as read.
     */
    public function read(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back();
    }
}
