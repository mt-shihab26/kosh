<?php

namespace App\Enums;

use Illuminate\Support\Carbon;

enum BudgetPeriod: string
{
    case Weekly = "weekly";
    case Monthly = "monthly";
    case Yearly = "yearly";

    /**
     * Get the human readable label for the period.
     */
    public function label(): string
    {
        return match ($this) {
            self::Weekly => "Weekly",
            self::Monthly => "Monthly",
            self::Yearly => "Yearly",
        };
    }

    /**
     * Get the word for one period, as in "this week".
     */
    public function noun(): string
    {
        return match ($this) {
            self::Weekly => "Week",
            self::Monthly => "Month",
            self::Yearly => "Year",
        };
    }

    /**
     * Get the first day of the period a date falls in, so Dec 15, 2026 is in the month from Dec 1.
     */
    public function startOf(Carbon $date): Carbon
    {
        return match ($this) {
            self::Weekly => $date->copy()->startOfWeek()->startOfDay(),
            self::Monthly => $date->copy()->startOfMonth(),
            self::Yearly => $date->copy()->startOfYear(),
        };
    }

    /**
     * Get the last day of the period a date falls in, so Dec 15, 2026 is in the month to Dec 31.
     */
    public function endOf(Carbon $date): Carbon
    {
        return match ($this) {
            self::Weekly => $date->copy()->endOfWeek()->startOfDay(),
            self::Monthly => $date->copy()->endOfMonth()->startOfDay(),
            self::Yearly => $date->copy()->endOfYear()->startOfDay(),
        };
    }
}
