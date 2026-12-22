<?php

namespace App\Enums;

/**
 * A palette key, not a hex value, so the frontend can pick shades that work in light and dark mode.
 */
enum Color: string
{
    case Slate = "slate";
    case Red = "red";
    case Orange = "orange";
    case Amber = "amber";
    case Green = "green";
    case Emerald = "emerald";
    case Teal = "teal";
    case Sky = "sky";
    case Blue = "blue";
    case Indigo = "indigo";
    case Violet = "violet";
    case Pink = "pink";

    /**
     * Get the human readable label for the color.
     */
    public function label(): string
    {
        return ucfirst($this->value);
    }
}
