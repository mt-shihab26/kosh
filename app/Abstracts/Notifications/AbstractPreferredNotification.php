<?php

namespace App\Abstracts\Notifications;

use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;
use Illuminate\Support\HtmlString;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * A notification the user can get in the bell, as a push and by email, and can turn off per channel.
 *
 * It goes out once the open database transaction is saved. The bell is filled in right away, and the
 * push and the email are sent by the queue.
 */
abstract class AbstractPreferredNotification extends Notification implements ShouldQueueAfterCommit
{
    use Queueable;

    /**
     * The hour of the user's day from which a push or email may arrive.
     */
    private const int MORNING_HOUR = 8;

    /**
     * How many times to try sending a push or email.
     */
    public int $tries = 3;

    /**
     * How many seconds to wait before each new try.
     *
     * @var list<int>
     */
    public array $backoff = [60, 600];

    /**
     * Send nothing if the user or a record it is about was deleted for good in the meantime.
     */
    public bool $deleteWhenMissingModels = true;

    /**
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    abstract public function type(): string;

    /**
     * Get the text of the notification and the page it opens, with or without amounts in it.
     *
     * @return array{title: string, body: string, url: string}
     */
    abstract protected function content(User $user, bool $hasAmounts): array;

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(User $notifiable): array
    {
        $channels = [];

        if ($this->isInBell()) {
            $channels[] = 'database';
        }

        if ($notifiable->wantsNotification($this->type(), 'push') && filled(config('webpush.vapid.private_key')) && $notifiable->pushSubscriptions()->exists()) {
            $channels[] = WebPushChannel::class;
        }

        if ($notifiable->wantsNotification($this->type(), 'email') && $notifiable->hasVerifiedEmail()) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    /**
     * Determine if the user and the record are still there when the queue gets to it, since the queue
     * also loads the ones in the trash.
     */
    public function shouldSend(User $notifiable, string $channel): bool
    {
        return ! $notifiable->trashed() && ! $this->isAboutDeletedRecord();
    }

    /**
     * Get the queue connection of each channel, so the bell doesn't wait for the queue.
     *
     * @return array<string, string>
     */
    public function viaConnections(): array
    {
        return ['database' => 'sync'];
    }

    /**
     * Get when a push or email may go out: right away, or at 8:00 when it is still night for the user,
     * since recurring transactions become due at midnight.
     */
    public function withDelay(User $notifiable, string $channel): ?CarbonInterface
    {
        $now = Carbon::now($notifiable->timezone);

        return $channel !== 'database' && $this->waitsForMorning() && $now->hour < self::MORNING_HOUR
            ? $now->copy()->setTime(self::MORNING_HOUR, 0)
            : null;
    }

    /**
     * Get the array representation of the notification, as the bell in the header shows it.
     *
     * @return array{title: string, body: string, url: string}
     */
    public function toArray(User $notifiable): array
    {
        return $this->content($notifiable, hasAmounts: true);
    }

    /**
     * Get the push message. Amounts are left out when the user hides them, since a lock screen is
     * even easier to look at than the app. Opening it also marks it as read in the bell.
     */
    public function toWebPush(User $notifiable): WebPushMessage
    {
        $content = $this->content($notifiable, hasAmounts: ! $notifiable->hide_amounts);

        return (new WebPushMessage)
            ->title($content['title'])
            ->body($content['body'])
            ->icon('/android-chrome-192x192.png')
            ->tag((string) $this->id)
            ->data(['url' => $this->isInBell() ? route('notifications.show', $this->id) : $content['url']])
            ->options(['TTL' => 24 * 60 * 60]);
    }

    /**
     * Get the email. Amounts are left out when the user hides them.
     */
    public function toMail(User $notifiable): MailMessage
    {
        $hasAmounts = ! $notifiable->hide_amounts;
        $content = $this->content($notifiable, $hasAmounts);

        return (new MailMessage)
            ->subject($content['title'])
            ->greeting($content['title'])
            ->lines($this->mailLines($notifiable, $hasAmounts))
            ->action(__('Open :name', ['name' => config('app.name')]), $content['url'])
            ->line(new HtmlString(__('Choose which emails you get in your [notification settings](:url).', ['url' => route('settings.notifications.edit')])));
    }

    /**
     * Get the lines of text in the email.
     *
     * @return list<string>
     */
    protected function mailLines(User $user, bool $hasAmounts): array
    {
        return [$this->content($user, $hasAmounts)['body']];
    }

    /**
     * Determine if the record the notification is about is in the trash.
     */
    protected function isAboutDeletedRecord(): bool
    {
        return false;
    }

    /**
     * Determine if the notification also shows in the bell in the header.
     */
    protected function isInBell(): bool
    {
        return true;
    }

    /**
     * Determine if a push or email waits until 8:00 when it is still night for the user.
     */
    protected function waitsForMorning(): bool
    {
        return true;
    }

    /**
     * Write an amount with its currency, such as "1,200.00 BDT".
     */
    protected function money(string $amount, string $currency): string
    {
        return number_format((float) $amount, 2).' '.$currency;
    }
}
