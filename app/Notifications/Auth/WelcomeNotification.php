<?php

namespace App\Notifications\Auth;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class WelcomeNotification extends Notification
{
    use Queueable;

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification, as the bell in the header shows it.
     *
     * @return array{title: string, body: string, url: string}
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => __('Welcome to :name', ['name' => config('app.name')]),
            'body' => __('Your accounts and categories are ready. Record your first transaction to get started.'),
            'url' => route('transactions.create'),
        ];
    }
}
