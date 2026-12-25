<?php

namespace App\Notifications\Auth;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueueAfterCommit;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class WelcomeEmailNotification extends Notification implements ShouldQueueAfterCommit
{
    use Queueable;

    /**
     * How many times to try sending the email.
     */
    public int $tries = 3;

    /**
     * Send nothing if the user was deleted in the meantime.
     */
    public bool $deleteWhenMissingModels = true;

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
     * Get the email, sent once the user has confirmed their address.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('Welcome to :name', ['name' => config('app.name')]))
            ->greeting(__('Welcome to :name', ['name' => config('app.name')]))
            ->line(__('Your accounts and categories are ready. Check that the balances match what you have, then record your first transaction.'))
            ->action(__('Open :name', ['name' => config('app.name')]), route('dashboard.index'));
    }
}
