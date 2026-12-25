<?php

namespace App\Listeners\Auth;

use App\Models\User;
use App\Support\PushDevice;
use Illuminate\Auth\Events\Login;
use Illuminate\Http\Request;

class CheckDeviceOnLogin
{
    /**
     * Create the event listener.
     */
    public function __construct(private Request $request) {}

    /**
     * Turn push off when someone else logs in on the device, such as after the last session expired
     * without a logout. When it is the same user, the cookie is renewed.
     */
    public function handle(Login $event): void
    {
        $id = PushDevice::subscriptionId($this->request);

        if ($id === null || ! $event->user instanceof User) {
            return;
        }

        if (PushDevice::isSubscribed($this->request, $event->user)) {
            PushDevice::remember($id);
        } else {
            PushDevice::forget($this->request);
        }
    }
}
