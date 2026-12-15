<?php

namespace App\Enums;

enum FileCollection: string
{
    case AccountLogos = "account_logos";
    case CategoryLogos = "category_logos";
    case Attachments = "attachments";

    /**
     * Get the human readable label for the file collection.
     */
    public function label(): string
    {
        return match ($this) {
            self::AccountLogos => "Account logos",
            self::CategoryLogos => "Category logos",
            self::Attachments => "Attachments",
        };
    }

    /**
     * Determine if the collection holds logos, which are squared to 256×256 WebP.
     */
    public function isLogo(): bool
    {
        return $this === self::AccountLogos || $this === self::CategoryLogos;
    }
}
