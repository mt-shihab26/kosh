<?php

namespace App\Listeners\Auth;

use App\Support\PushDevice;
use Illuminate\Auth\Events\Logout;
use Illuminate\Http\Request;

class ForgetDeviceOnLogout
{
    /**
     * Create the event listener.
     */
    public function __construct(private Request $request) {}

    /**
     * Turn push off on the device the user logs out on, so it stops showing their notifications.
     */
    public function handle(Logout $event): void
    {
        PushDevice::forget($this->request);
    }
}
