<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Notifications\StorePushSubscriptionRequest;
use App\Http\Requests\Settings\Notifications\UpdateNotificationRequest;
use App\Support\PushDevice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * The notifications the user can turn on or off, by the key their choices are saved under, with
     * whether each channel is on until they choose. The bell in the header is always on.
     *
     * @var array<string, array{label: string, description: string, push: bool, email: bool}>
     */
    public const array TYPES = [
        'budget_warning' => ['label' => 'Budget nearly used up', 'description' => 'When you have spent 80% of a budget.', 'push' => true, 'email' => false],
        'budget_exceeded' => ['label' => 'Budget used up', 'description' => 'When you have spent all of a budget.', 'push' => true, 'email' => true],
        'recurring_reminder' => ['label' => 'Recurring transaction tomorrow', 'description' => 'The day before one is due, except for daily ones.', 'push' => true, 'email' => false],
        'recurring_due' => ['label' => 'Recurring transaction due', 'description' => 'When one needs you to confirm or skip it.', 'push' => true, 'email' => true],
        'recurring_waiting' => ['label' => 'Recurring transaction still waiting', 'description' => 'When one has waited 3 days for you.', 'push' => true, 'email' => true],
        'recurring_created' => ['label' => 'Recurring transaction added', 'description' => 'When Kosh adds one for you.', 'push' => true, 'email' => false],
        'import_finished' => ['label' => 'Import finished', 'description' => 'When your CSV file has been imported.', 'push' => true, 'email' => false],
        'import_failed' => ['label' => 'Import failed', 'description' => 'When your CSV file could not be imported.', 'push' => true, 'email' => true],
        'monthly_summary' => ['label' => 'Monthly summary', 'description' => 'Your income, spending and top categories, on the 1st of each month.', 'push' => false, 'email' => false],
    ];

    /**
     * Show which notifications the user gets as a push and by email, and whether this device gets push.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return inertia('settings/notifications/edit', [
            'types' => array_map(fn (string $type): array => [
                'value' => $type,
                'label' => self::TYPES[$type]['label'],
                'description' => self::TYPES[$type]['description'],
                'push' => $user->wantsNotification($type, 'push'),
                'email' => $user->wantsNotification($type, 'email'),
            ], array_keys(self::TYPES)),
            'pushKey' => filled(config('webpush.vapid.private_key')) ? config('webpush.vapid.public_key') : null,
            'isDeviceSubscribed' => PushDevice::isSubscribed($request, $user),
        ]);
    }

    /**
     * Turn one notification on or off over one channel.
     */
    public function update(UpdateNotificationRequest $request): RedirectResponse
    {
        $user = $request->user();
        $preferences = $user->notification_preferences ?? [];
        $preferences[$request->string('type')->value()][$request->string('channel')->value()] = $request->boolean('is_on');

        $user->update(['notification_preferences' => $preferences]);

        return back();
    }

    /**
     * Turn push on for the device the request comes from.
     */
    public function storeDevice(StorePushSubscriptionRequest $request): RedirectResponse
    {
        $subscription = $request->user()->updatePushSubscription(
            $request->validated('endpoint'),
            $request->validated('public_key'),
            $request->validated('auth_token'),
            $request->validated('content_encoding'),
        );

        PushDevice::remember($subscription->id);

        return back()->with('success', __('Push notifications are on for this device.'));
    }

    /**
     * Turn push off for the device the request comes from.
     */
    public function destroyDevice(Request $request): RedirectResponse
    {
        PushDevice::forget($request);

        return back()->with('success', __('Push notifications are off for this device.'));
    }
}
