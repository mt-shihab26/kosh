<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\Notifications\StorePushSubscriptionRequest;
use App\Http\Requests\Settings\Notifications\UpdateNotificationRequest;
use App\Models\User;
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
     * @var array<string, array{group: string, label: string, description: string, push: bool, email: bool}>
     */
    public const array TYPES = [
        'budget_warning' => ['group' => 'Budgets', 'label' => 'Budget nearly used up', 'description' => 'When you have spent 80% of a budget.', 'push' => true, 'email' => false],
        'budget_exceeded' => ['group' => 'Budgets', 'label' => 'Budget used up', 'description' => 'When you have spent all of a budget.', 'push' => true, 'email' => true],
        'recurring_reminder' => ['group' => 'Recurring transactions', 'label' => 'Recurring transaction tomorrow', 'description' => 'The day before one is due, except for daily ones.', 'push' => true, 'email' => false],
        'recurring_due' => ['group' => 'Recurring transactions', 'label' => 'Recurring transaction due', 'description' => 'When one needs you to confirm or skip it.', 'push' => true, 'email' => true],
        'recurring_waiting' => ['group' => 'Recurring transactions', 'label' => 'Recurring transaction still waiting', 'description' => 'When one has waited 3 days for you.', 'push' => true, 'email' => true],
        'recurring_created' => ['group' => 'Recurring transactions', 'label' => 'Recurring transaction added', 'description' => 'When Kosh adds one for you.', 'push' => true, 'email' => false],
        'import_finished' => ['group' => 'Imports', 'label' => 'Import finished', 'description' => 'When your CSV file has been imported.', 'push' => true, 'email' => false],
        'import_failed' => ['group' => 'Imports', 'label' => 'Import failed', 'description' => 'When your CSV file could not be imported.', 'push' => true, 'email' => true],
        'monthly_summary' => ['group' => 'Reports', 'label' => 'Monthly summary', 'description' => 'Your income, spending and top categories, on the 1st of each month.', 'push' => false, 'email' => false],
    ];

    /**
     * The emails about changes to the user's account, which can't be turned off, since they are how
     * the user finds out about a change someone else made.
     *
     * @var list<array{label: string, description: string}>
     */
    private const array AUTHENTICATION_EMAILS = [
        ['label' => 'Password changed', 'description' => 'When your password is changed or reset.'],
        ['label' => 'Email address changed', 'description' => 'Sent to your old address when you change it.'],
        ['label' => 'Two-factor authentication on', 'description' => 'When it is turned on.'],
        ['label' => 'Two-factor authentication off', 'description' => 'When it is turned off.'],
        ['label' => 'Recovery codes replaced', 'description' => 'When your old recovery codes stop working.'],
        ['label' => 'Passkey added', 'description' => 'When a new passkey can log in to your account.'],
        ['label' => 'Passkey removed', 'description' => 'When a passkey can no longer log in to your account.'],
        ['label' => 'Account deleted', 'description' => 'When your account is deleted.'],
    ];

    /**
     * Show which notifications the user gets as a push and by email, and whether this device gets push.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return inertia('settings/notifications/edit', [
            'groups' => $this->groups($user),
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

    /**
     * Get every notification under the title of its group, with the channels the user gets it over.
     * A channel the notification never uses is null.
     *
     * @return list<array{title: string, description: string|null, types: list<array{value: string|null, label: string, description: string, push: bool|null, email: bool}>}>
     */
    private function groups(User $user): array
    {
        $groups = [];

        foreach (self::TYPES as $type => $details) {
            $groups[$details['group']][] = [
                'value' => $type,
                'label' => $details['label'],
                'description' => $details['description'],
                'push' => $user->wantsNotification($type, 'push'),
                'email' => $user->wantsNotification($type, 'email'),
            ];
        }

        return [
            ...array_map(
                fn (string $title, array $types): array => ['title' => $title, 'description' => null, 'types' => $types],
                array_keys($groups),
                $groups,
            ),
            [
                'title' => 'Authentication',
                'description' => 'Always on, so you find out if someone else changes your account.',
                'types' => array_map(
                    fn (array $email): array => ['value' => null, ...$email, 'push' => null, 'email' => true],
                    self::AUTHENTICATION_EMAILS,
                ),
            ],
        ];
    }
}
