<?php

namespace App\Notifications;

use App\Models\Account;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ImportFinishedNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Account $account,
        public int $created,
        public int $skipped,
        public bool $failed = false,
    ) {}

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
        if ($this->failed) {
            return [
                'title' => __('Import failed'),
                'body' => __('Nothing was imported into :account. Try again, or check the file.', ['account' => $this->account->name]),
                'url' => route('import-export.index'),
            ];
        }

        return [
            'title' => __('Import finished'),
            'body' => trans_choice(
                '{0} No transactions were imported into :account.|{1} 1 transaction was imported into :account.|[2,*] :count transactions were imported into :account.',
                $this->created,
                ['account' => $this->account->name],
            ).($this->skipped > 0 ? ' '.trans_choice('{1} 1 row was skipped.|[2,*] :count rows were skipped.', $this->skipped) : ''),
            'url' => route('transactions.index', ['account_id' => $this->account->id, 'from' => '', 'to' => '']),
        ];
    }
}
