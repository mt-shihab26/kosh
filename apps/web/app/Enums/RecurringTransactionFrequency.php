<?php

namespace App\Enums;

enum RecurringTransactionFrequency: string
{
    case Daily = "daily";
    case Weekly = "weekly";
    case Monthly = "monthly";
    case Yearly = "yearly";

    /**
     * Get the human readable label for the frequency.
     */
    public function label(): string
    {
        return match ($this) {
            self::Daily => "Daily",
            self::Weekly => "Weekly",
            self::Monthly => "Monthly",
            self::Yearly => "Yearly",
        };
    }
}
