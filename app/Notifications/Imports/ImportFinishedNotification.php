<?php

namespace App\Notifications\Imports;

use App\Abstracts\Notifications\AbstractPreferredNotification;
use App\Models\Account;
use App\Models\User;

class ImportFinishedNotification extends AbstractPreferredNotification
{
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
     * Get the key in NotificationController::TYPES the user's choices are saved under.
     */
    public function type(): string
    {
        return $this->failed ? 'import_failed' : 'import_finished';
    }

    /**
     * Get the text of the notification and the page it opens. There are no amounts in it.
     *
     * @return array{title: string, body: string, url: string}
     */
    protected function content(User $user, bool $hasAmounts): array
    {
        if ($this->failed) {
            return [
                'title' => __('Import failed'),
                'body' => __('Nothing was imported into :account. Try again, or check the file.', ['account' => $this->account->name]),
                'url' => route('imports.index'),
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

    /**
     * Determine if a push or email waits for the morning. The user just started the import, so it doesn't.
     */
    protected function waitsForMorning(): bool
    {
        return false;
    }
}
