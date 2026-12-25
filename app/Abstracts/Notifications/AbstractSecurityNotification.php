<?php

namespace App\Abstracts\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;

/**
 * An email about a change to how the user logs in. It can't be turned off, since it is how they find
 * out about a change someone else made.
 */
abstract class AbstractSecurityNotification extends Notification implements ShouldQueueAfterCommit
{
    use Queueable;

    /**
     * How many times to try sending the email.
     */
    public int $tries = 3;

    /**
     * When the change was made, in the user's timezone.
     */
    public string $happenedAt;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $timezone)
    {
        $this->happenedAt = Carbon::now($timezone)->format('F j, Y \a\t H:i')." ({$timezone})";
    }

    /**
     * Get the subject of the email.
     */
    abstract protected function subject(): string;

    /**
     * Get what the change means for the user.
     */
    abstract protected function description(): string;

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the email.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $message = (new MailMessage)
            ->subject($this->subject())
            ->greeting($this->subject())
            ->line($this->description())
            ->line(__('Time: :time', ['time' => $this->happenedAt]))
            ->line(__("If this was you, there's nothing to do."));

        if ($this->canResetPassword()) {
            return $message
                ->line(__("If it wasn't, reset your password now, then check your security settings."))
                ->action(__('Reset password'), route('password.request'));
        }

        return $message->line(__("If it wasn't, write to :email right away.", ['email' => config('legal.email')]));
    }

    /**
     * Determine if the user can still get back in with the address the email goes to, by resetting
     * their password. Otherwise they have to write to us.
     */
    protected function canResetPassword(): bool
    {
        return true;
    }
}
